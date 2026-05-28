const mongoose = require('mongoose');

const galleryImageSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  imageUrl: {
    type: String, // Cloudinary URL
    required: true,
  },
  approved: {
    type: Boolean,
    default: false, // Must be approved by Organizer before becoming public
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  }
}, {
  timestamps: true,
});

const GalleryImage = mongoose.model('GalleryImage', galleryImageSchema);
module.exports = GalleryImage;
