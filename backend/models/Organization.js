import mongoose from 'mongoose';

const cropSchema = new mongoose.Schema({
  cropName: { type: String, required: true },
  temperature: { type: Number, required: true },
  pricePerKgPerDay: { type: Number, required: true }
});

const organizationSchema = new mongoose.Schema({
  ownerName: { type: String, required: true },
  phone: { type: String, required: true },
  location: { type: String, required: true },
  orgName: { type: String, required: true },
  photos: [{ type: String }],
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  crops: {
    type: [cropSchema],
    validate: [(val) => val.length > 0, 'At least one crop is required']
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  }
}, { timestamps: true });

export default mongoose.model('Organization', organizationSchema);