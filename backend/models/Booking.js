import mongoose from 'mongoose';

const bookingItemSchema = new mongoose.Schema({
  cropName: { type: String, required: true },
  quantityKg: { type: Number, required: true },
  pricePerKgPerDay: { type: Number, required: true },
  itemCost: { type: Number, required: true }
});

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  items: [bookingItemSchema],
  startDate: { type: Date, required: true },
  durationDays: { type: Number, required: true },
  totalCost: { type: Number, required: true },
  cropPhotos: [{ type: String, required: true }],
  adminVerificationStatus: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  orgBookingStatus: {
    type: String,
    enum: ['AwaitingAdmin', 'Pending', 'Accepted', 'Rejected'],
    default: 'AwaitingAdmin'
  }
}, { timestamps: true });

export default mongoose.model('Booking', bookingSchema);