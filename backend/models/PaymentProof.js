const mongoose = require('mongoose');

const paymentProofSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
  },
  screenshot: {
    type: String, // Cloudinary URL
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

const PaymentProof = mongoose.model('PaymentProof', paymentProofSchema);
module.exports = PaymentProof;
