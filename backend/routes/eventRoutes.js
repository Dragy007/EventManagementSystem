const express = require('express');
const { createEvent, getApprovedEvents, getOrganizerEvents, getAdminEvents, updateEvent, updateEventStatus } = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public/Student routes (but still require login)
router.route('/')
  .get(protect, getApprovedEvents)
  .post(protect, authorize('ORGANIZER'), createEvent);

// Organizer specific routes
router.get('/organizer', protect, authorize('ORGANIZER'), getOrganizerEvents);
router.put('/:id', protect, authorize('ORGANIZER'), updateEvent);

// Admin specific routes
router.get('/admin', protect, authorize('ADMIN'), getAdminEvents);
router.put('/:id/status', protect, authorize('ADMIN'), updateEventStatus);

module.exports = router;
