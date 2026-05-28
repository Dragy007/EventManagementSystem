const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  venue: { type: String, required: true },
  category: { type: String, required: true },
  fee: { type: Number, required: true, default: 0 },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  capacity: { type: Number, required: true },
  organizerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  coverImage: { type: String }, // URL from Cloudinary (Phase 11)
  paymentQR: { type: String },  // URL for the payment QR code if fee > 0
  allowCertificate: { type: Boolean, default: false },
  adminMessage: { type: String } // Message left by admin when rejecting/approving
}, {
  timestamps: true // Automatically creates 'createdAt' and 'updatedAt'
});

const Event = mongoose.model('Event', eventSchema);
module.exports = Event;
