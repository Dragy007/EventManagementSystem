const PaymentProof = require('../models/PaymentProof');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Event = require('../models/Event');
const sendEmail = require('../utils/sendEmail');

// @desc    Submit a payment proof screenshot
// @route   POST /api/payments/proof
// @access  Private/Student
const uploadProof = async (req, res) => {
  try {
    const { bookingId, screenshotUrl } = req.body;

    // Verify booking belongs to this student
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.studentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to upload proof for this booking' });
    }

    // Create the proof record
    const proof = new PaymentProof({
      bookingId,
      screenshot: screenshotUrl,
    });
    const createdProof = await proof.save();

    res.status(201).json(createdProof);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Verify (approve/reject) a payment proof
// @route   PUT /api/payments/proof/:id/verify
// @access  Private/Organizer
const verifyProof = async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const proof = await PaymentProof.findById(req.params.id);
    if (!proof) return res.status(404).json({ message: 'Payment proof not found' });

    // Update proof status
    proof.status = status;
    proof.reviewedBy = req.user._id;
    await proof.save();

    // Update associated booking status
    const booking = await Booking.findById(proof.bookingId);
    let eventName = 'Unknown Event';
    let student = null;

    if (booking) {
      booking.paymentStatus = status;
      const event = await Event.findById(booking.eventId);
      if (event) eventName = event.title;
      student = await User.findById(booking.studentId);

      // If rejected, the seat becomes available (we handle this logically in UI or we can delete booking)
      // Per instructions: If rejected: booking removed, seat becomes available
      if (status === 'rejected') {
        await Booking.findByIdAndDelete(booking._id);
      } else {
        await booking.save();
      }
    }

    // Send email to the student
    if (student) {
      await sendEmail({
        email: student.email,
        subject: `Your Payment for "${eventName}" was ${status.toUpperCase()}`,
        message: `Hello ${student.name},\n\nYour payment proof for the event "${eventName}" has been reviewed by the organizer.\nStatus: ${status.toUpperCase()}\n\n${status === 'rejected' ? 'Since it was rejected, your booking has been removed.' : 'Your seat is now confirmed!'}\n\nThank you,\nEvent Management Team`
      });
    }

    if (status === 'rejected') {
      return res.json({ message: 'Payment rejected. Booking removed.' });
    }
    res.json({ message: `Payment proof ${status}` });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get pending payment proofs for an event
// @route   GET /api/payments/proof/event/:eventId
// @access  Private/Organizer
const getPendingProofs = async (req, res) => {
  try {
    const { eventId } = req.params;

    // Verify organizer owns this event
    const event = await Event.findById(eventId);
    if (!event || event.organizerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Find all bookings for this event that are pending
    const bookings = await Booking.find({ eventId, paymentStatus: 'pending' }).populate('studentId', 'name email');
    const bookingIds = bookings.map(b => b._id);

    // Find all pending proofs for these bookings
    const proofs = await PaymentProof.find({
      bookingId: { $in: bookingIds },
      status: 'pending'
    }).populate({
      path: 'bookingId',
      populate: { path: 'studentId', select: 'name email' }
    });

    res.json(proofs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  uploadProof,
  verifyProof,
  getPendingProofs
};
