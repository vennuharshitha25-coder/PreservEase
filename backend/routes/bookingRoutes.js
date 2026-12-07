import express from 'express';
import Booking from '../models/Booking.js';
import Organization from '../models/Organization.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Create a booking request with crop photos
router.post('/', protect(['user']), upload.array('cropPhotos', 5), async (req, res) => {
  try {
    const { organizationId, items, startDate, durationDays } = req.body;
    const parsedItems = JSON.parse(items); // [{ cropName, quantityKg }]
    const days = Number(durationDays);

    // Validate duration (1 to 30 days max)
    if (!days || days < 1 || days > 30) {
      return res.status(400).json({ message: 'Duration must be between 1 and 30 days.' });
    }

    // Validate startDate is from tomorrow onwards
    const selectedStart = new Date(startDate);
    selectedStart.setHours(0, 0, 0, 0);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    if (isNaN(selectedStart.getTime()) || selectedStart < tomorrow) {
      return res.status(400).json({ message: 'Starting date must be from tomorrow onwards.' });
    }

    const org = await Organization.findById(organizationId);
    if (!org) return res.status(404).json({ message: 'Organization not found' });

    let totalCost = 0;
    const calculatedItems = parsedItems.map((item) => {
      const orgCrop = org.crops.find(
        (c) => c.cropName.toLowerCase() === item.cropName.toLowerCase()
      );
      const rate = orgCrop ? orgCrop.pricePerKgPerDay : 0;
      const itemCost = Number(item.quantityKg) * rate * days;
      totalCost += itemCost;
      return {
        cropName: item.cropName,
        quantityKg: Number(item.quantityKg),
        pricePerKgPerDay: rate,
        itemCost
      };
    });

    const photoPaths = req.files.map((f) => `/uploads/${f.filename}`);

    const booking = await Booking.create({
      user: req.user.id,
      organization: organizationId,
      items: calculatedItems,
      startDate,
      durationDays: days,
      totalCost,
      cropPhotos: photoPaths
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get logged-in user's booking history
router.get('/my-bookings', protect(['user']), async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('organization', 'orgName location phone')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Re-upload photos if admin rejected user verification
router.put('/:id/reupload', protect(['user']), upload.array('cropPhotos', 5), async (req, res) => {
  try {
    const photoPaths = req.files.map((f) => `/uploads/${f.filename}`);
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { cropPhotos: photoPaths, adminVerificationStatus: 'Pending' },
      { new: true }
    );
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;