import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Organization from '../models/Organization.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();
const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });

// User Registration
router.post('/register/user', async (req, res) => {
  try {
    const { fullName, phone, location, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName,
      phone,
      location,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      token: generateToken(user._id, 'user'),
      role: 'user',
      name: user.fullName
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Organization Registration
router.post('/register/org', upload.array('photos', 5), async (req, res) => {
  try {
    const { ownerName, phone, location, orgName, email, password, crops } = req.body;
    const exists = await Organization.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Organization email already exists' });

    const parsedCrops = JSON.parse(crops);
    if (!parsedCrops.length) {
      return res.status(400).json({ message: 'At least one crop is required' });
    }

    const photoPaths = req.files.map((f) => `/uploads/${f.filename}`);
    const hashedPassword = await bcrypt.hash(password, 10);

    await Organization.create({
      ownerName,
      phone,
      location,
      orgName,
      email,
      password: hashedPassword,
      photos: photoPaths,
      crops: parsedCrops,
      status: 'Pending'
    });

    res.status(201).json({ message: 'Registration submitted. Awaiting admin approval.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Single Unified Login (Automatically detects Admin, User, or Organization)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check Admin credentials
    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      return res.json({
        token: generateToken('admin', 'admin'),
        role: 'admin',
        name: 'System Admin'
      });
    }

    // 2. Check User account
    const user = await User.findOne({ email });
    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });
      return res.json({
        token: generateToken(user._id, 'user'),
        role: 'user',
        name: user.fullName
      });
    }

    // 3. Check Organization account
    const org = await Organization.findOne({ email });
    if (org) {
      const isMatch = await bcrypt.compare(password, org.password);
      if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

      if (org.status === 'Pending') {
        return res.status(403).json({ message: 'Your organization is still pending admin approval.' });
      }
      if (org.status === 'Rejected') {
        return res.status(403).json({ message: 'Your organization registration was rejected by admin.' });
      }
      return res.json({
        token: generateToken(org._id, 'org'),
        role: 'org',
        name: org.orgName
      });
    }

    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get Logged-in User or Organization Profile
router.get('/profile', protect(['user', 'org']), async (req, res) => {
  try {
    if (req.user.role === 'user') {
      const user = await User.findById(req.user.id).select('-password');
      return res.json(user);
    }
    const org = await Organization.findById(req.user.id).select('-password');
    res.json(org);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;