import express from 'express';
import Organization from '../models/Organization.js';
import Booking from '../models/Booking.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get all approved organizations (for Users)
router.get('/approved', protect(['user']), async (req, res) => {
  const { search } = req.query;
  const query = { status: 'Approved' };
  if (search) {
    query.$or = [
      { orgName: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } },
      { 'crops.cropName': { $regex: search, $options: 'i' } }
    ];
  }
  const orgs = await Organization.find(query).select('-password');
  res.json(orgs);
});

// Get logged-in organization details
router.get('/me', protect(['org']), async (req, res) => {
  const org = await Organization.findById(req.user.id).select('-password');
  res.json(org);
});

// Update crops & daily prices
router.put('/crops', protect(['org']), async (req, res) => {
  const { crops } = req.body;
  if (!crops || !crops.length) return res.status(400).json({ message: 'Minimum 1 crop required' });
  const org = await Organization.findByIdAndUpdate(req.user.id, { crops }, { new: true });
  res.json(org.crops);
});

// Get bookings for this organization (only admin-verified ones)
router.get('/bookings', protect(['org']), async (req, res) => {
  const bookings = await Booking.find({
    organization: req.user.id,
    adminVerificationStatus: 'Approved'
  }).populate('user', 'fullName phone location email').sort({ createdAt: -1 });
  res.json(bookings);
});

// Accept or Reject booking request
router.patch('/bookings/:id', protect(['org']), async (req, res) => {
  const { status } = req.body; // 'Accepted' or 'Rejected'
  const booking = await Booking.findOneAndUpdate(
    { _id: req.params.id, organization: req.user.id },
    { orgBookingStatus: status },
    { new: true }
  );
  res.json(booking);
});

export default router;