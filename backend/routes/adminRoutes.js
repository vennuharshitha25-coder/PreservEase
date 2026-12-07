import express from 'express';
import Organization from '../models/Organization.js';
import Booking from '../models/Booking.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get all organizations for admin verification
router.get('/organizations', protect(['admin']), async (req, res) => {
  const orgs = await Organization.find().select('-password').sort({ createdAt: -1 });
  res.json(orgs);
});

// Approve or Reject organization
router.patch('/organizations/:id', protect(['admin']), async (req, res) => {
  const { status } = req.body; // 'Approved' or 'Rejected'
  const org = await Organization.findByIdAndUpdate(req.params.id, { status }, { new: true });
  res.json(org);
});

// Get all bookings requiring crop photo verification
router.get('/bookings', protect(['admin']), async (req, res) => {
  const bookings = await Booking.find()
    .populate('user', 'fullName phone location email')
    .populate('organization', 'orgName location')
    .sort({ createdAt: -1 });
  res.json(bookings);
});

// Approve or Reject user crop photos
router.patch('/bookings/:id', protect(['admin']), async (req, res) => {
  const { status } = req.body; // 'Approved' or 'Rejected'
  const orgBookingStatus = status === 'Approved' ? 'Pending' : 'AwaitingAdmin';
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    { adminVerificationStatus: status, orgBookingStatus },
    { new: true }
  );
  res.json(booking);
});

export default router;