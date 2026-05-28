const Event = require('../models/Event');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// @desc    Create a new event
// @route   POST /api/events
// @access  Private/Organizer
const createEvent = async (req, res) => {
  try {
    const { title, description, venue, category, fee, startTime, endTime, capacity, coverImage, paymentQR } = req.body;

    const event = new Event({
      title,
      description,
      venue,
      category,
      fee,
      startTime,
      endTime,
      capacity,
      coverImage,
      paymentQR,
      organizerId: req.user._id, // Got from the protect middleware
      status: 'pending' // Enforcing pending status
    });

    const createdEvent = await event.save();
    res.status(201).json(createdEvent);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all approved events (For students to browse)
// @route   GET /api/events
// @access  Private/All
const getApprovedEvents = async (req, res) => {
  try {
    // We only want to show approved events to the general public/students
    const events = await Event.find({ status: 'approved' }).populate('organizerId', 'name email');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get events created by the logged in organizer
// @route   GET /api/events/organizer
// @access  Private/Organizer
const getOrganizerEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizerId: req.user._id });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all events regardless of status
// @route   GET /api/events/admin
// @access  Private/Admin
const getAdminEvents = async (req, res) => {
  try {
    const events = await Event.find({}).populate('organizerId', 'name email');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update an event (Organizer only, cannot change fee)
// @route   PUT /api/events/:id
// @access  Private/Organizer
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) return res.status(404).json({ message: 'Event not found' });
    
    // Ensure the user is the owner
    if (event.organizerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this event' });
    }

    const { title, description, venue, category, startTime, endTime, capacity, coverImage, paymentQR } = req.body;
    
    // Note: 'fee' is explicitly omitted from being updated as per instructions!
    event.title = title || event.title;
    event.description = description || event.description;
    event.venue = venue || event.venue;
    event.category = category || event.category;
    event.startTime = startTime || event.startTime;
    event.endTime = endTime || event.endTime;
    event.capacity = capacity || event.capacity;
    if (coverImage) event.coverImage = coverImage;
    if (paymentQR) event.paymentQR = paymentQR;
    
    // If it was rejected, resubmitting it sets it back to pending
    if (event.status === 'rejected') {
      event.status = 'pending';
      event.adminMessage = '';
    }

    const updatedEvent = await event.save();
    res.json(updatedEvent);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Approve or Reject an event
// @route   PUT /api/events/:id/status
// @access  Private/Admin
const updateEventStatus = async (req, res) => {
  try {
    const { status, adminMessage } = req.body;
    
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    event.status = status;
    if (adminMessage) event.adminMessage = adminMessage;

    const updatedEvent = await event.save();
    
    res.json(updatedEvent);

    // Notify Organizer via Email without blocking the approval response.
    const organizer = await User.findById(event.organizerId);
    if (organizer) {
      sendEmail({
        email: organizer.email,
        subject: `Your Event "${event.title}" has been ${status.toUpperCase()}`,
        message: `Hello ${organizer.name},\n\nYour event "${event.title}" has been reviewed by the Admin and the status is now: ${status.toUpperCase()}.\n\nAdmin Remarks: ${adminMessage || 'None'}\n\nThank you,\nEvent Management Team`
      });
    }
  } catch (error) {
    console.error('Event status update error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createEvent,
  getApprovedEvents,
  getOrganizerEvents,
  getAdminEvents,
  updateEvent,
  updateEventStatus
};
