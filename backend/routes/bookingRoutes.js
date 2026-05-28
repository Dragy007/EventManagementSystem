const express = require('express');
const { createBooking, getMyBookings } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Only Students can book events
router.post('/', protect, authorize('STUDENT'), createBooking);
router.get('/mybookings', protect, authorize('STUDENT'), getMyBookings);

module.exports = router;
