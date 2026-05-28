const express = require('express');
const { 
  uploadGalleryImage, 
  getEventGallery, 
  getPendingGalleryImages, 
  approveGalleryImage, 
  deleteGalleryImage 
} = require('../controllers/galleryController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All gallery routes require login
router.use(protect);

// Public (Event participants)
router.get('/:eventId', getEventGallery);
router.post('/', uploadGalleryImage);

// Organizer specific
router.get('/:eventId/pending', authorize('ORGANIZER'), getPendingGalleryImages);
router.put('/:id/approve', authorize('ORGANIZER'), approveGalleryImage);

// Organizer & Admin can delete
// Note: We handle the logic to allow Admins inside the controller itself
router.delete('/:id', deleteGalleryImage);

module.exports = router;
