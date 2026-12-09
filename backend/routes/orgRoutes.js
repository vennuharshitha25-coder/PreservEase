import express from 'express';
import Organization from '../models/Organization.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Escape special regex characters safely
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Get all approved organizations
// - `nameSearch`: Case-insensitive prefix (starts-with) search by Organization Name
// - `filterBy`: 'location' (default, sorted nearest to user's location first) or 'crop'
router.get('/approved', protect(['user']), async (req, res) => {
  try {
    const { nameSearch, filterBy, cropItem } = req.query;
    const query = { status: 'Approved' };

    // Starts-with (^) case-insensitive search so 'H' matches 'Harshitha' and NOT 'Keerthana'
    if (nameSearch && nameSearch.trim() !== '') {
      query.orgName = {
        $regex: `^${escapeRegex(nameSearch.trim())}`,
        $options: 'i'
      };
    }

    // Filter by specific crop/flower/spice (case-insensitive)
    if (filterBy === 'crop' && cropItem && cropItem.trim() !== '') {
      query['crops.cropName'] = {
        $regex: `^${escapeRegex(cropItem.trim())}$`,
        $options: 'i'
      };
    }

    let orgs = await Organization.find(query).select('-password').lean();

    // Sort by Location proximity (User's location first, then nearest alphabetical order)
    if (filterBy !== 'crop') {
      const currentUser = await User.findById(req.user.id).select('location').lean();
      const userLoc = (currentUser?.location || '').trim().toLowerCase();

      orgs.sort((a, b) => {
        const locA = (a.location || '').trim().toLowerCase();
        const locB = (b.location || '').trim().toLowerCase();

        // Priority 1: Exact location match with user's city/district
        const exactA = userLoc && locA === userLoc ? 0 : 1;
        const exactB = userLoc && locB === userLoc ? 0 : 1;
        if (exactA !== exactB) return exactA - exactB;

        // Priority 2: Partial location match (e.g., same city/district substring)
        const partialA = userLoc && (locA.includes(userLoc) || userLoc.includes(locA)) ? 0 : 1;
        const partialB = userLoc && (locB.includes(userLoc) || userLoc.includes(locB)) ? 0 : 1;
        if (partialA !== partialB) return partialA - partialB;

        // Priority 3: Alphabetical order by location
        return locA.localeCompare(locB);
      });
    }

    res.json(orgs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get logged-in organization details
router.get('/me', protect(['org']), async (req, res) => {
  try {
    const org = await Organization.findById(req.user.id).select('-password');
    res.json(org);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update crops & daily prices
router.put('/crops', protect(['org']), async (req, res) => {
  try {
    const { crops } = req.body;
    if (!crops || !crops.length) {
      return res.status(400).json({ message: 'Minimum 1 crop required' });
    }
    const org = await Organization.findByIdAndUpdate(
      req.user.id,
      { crops },
      { new: true }
    );
    res.json(org.crops);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get bookings for this organization (only admin-verified ones)
router.get('/bookings', protect(['org']), async (req, res) => {
  try {
    const bookings = await Booking.find({
      organization: req.user.id,
      adminVerificationStatus: 'Approved'
    })
      .populate('user', 'fullName phone location email')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Accept or Reject booking request
router.patch('/bookings/:id', protect(['org']), async (req, res) => {
  try {
    const { status } = req.body; // 'Accepted' or 'Rejected'
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, organization: req.user.id },
      { orgBookingStatus: status },
      { new: true }
    );
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;