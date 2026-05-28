const Booking = require('../models/Booking');
const Event = require('../models/Event');

// @desc    Create a new booking for an event
// @route   POST /api/bookings
// @access  Private/Student
const createBooking = async (req, res) => {
  try {
    const { eventId } = req.body;
    const studentId = req.user._id;

    // Verify the event exists and is approved
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (event.status !== 'approved') {
      return res.status(400).json({ message: 'Cannot book an unapproved event' });
    }

    // Check if the student has already booked this event
    const alreadyBooked = await Booking.findOne({ studentId, eventId });
    if (alreadyBooked) {
      return res.status(400).json({ message: 'You have already booked this event' });
    }

    // Phase 7: Time Overlap Validation
    const existingBookings = await Booking.find({ studentId }).populate('eventId');
    
    for (const booking of existingBookings) {
      const existingEvent = booking.eventId;
      if (!existingEvent) continue; // Safety check if event was deleted
      
      const existingStart = new Date(existingEvent.startTime).getTime();
      const existingEnd = new Date(existingEvent.endTime).getTime();
      const newStart = new Date(event.startTime).getTime();
      const newEnd = new Date(event.endTime).getTime();

      // existing.start < new.end && existing.end > new.start
      if (existingStart < newEnd && existingEnd > newStart) {
        return res.status(400).json({ 
          message: 'Time overlap detected. You cannot book this event because it conflicts with another booked event.' 
        });
      }
    }

    // Create the booking
    const booking = new Booking({
      studentId,
      eventId,
      paymentStatus: event.fee > 0 ? 'pending' : 'approved' // Free events are instantly approved
    });

    const createdBooking = await booking.save();
    res.status(201).json(createdBooking);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all bookings for the logged-in student
// @route   GET /api/bookings/mybookings
// @access  Private/Student
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ studentId: req.user._id }).populate('eventId');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createBooking,
  getMyBookings
};
