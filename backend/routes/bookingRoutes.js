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

    const org = await Organization.findById(organizationId);
    if (!org) return res.status(404).json({ message: 'Organization not found' });

    let totalCost = 0;
    const calculatedItems = parsedItems.map((item) => {
      const orgCrop = org.crops.find((c) => c.cropName.toLowerCase() === item.cropName.toLowerCase());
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
  const bookings = await Booking.find({ user: req.user.id })
    .populate('organization', 'orgName location phone')
    .sort({ createdAt: -1 });
  res.json(bookings);
});

// Re-upload photos if admin rejected user verification
router.put('/:id/reupload', protect(['user']), upload.array('cropPhotos', 5), async (req, res) => {
  const photoPaths = req.files.map((f) => `/uploads/${f.filename}`);
  const booking = await Booking.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { cropPhotos: photoPaths, adminVerificationStatus: 'Pending' },
    { new: true }
  );
  res.json(booking);
});

export default router;