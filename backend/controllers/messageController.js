const Message = require('../models/Message');

// @desc    Get all public messages for an event
// @route   GET /api/messages/public/:eventId
// @access  Private (Logged in users only)
const getPublicMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      eventId: req.params.eventId,
      type: 'public'
    })
    .populate('senderId', 'name role')
    .sort({ createdAt: 1 }); // Oldest first

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get private messages between student and organizer for an event
// @route   GET /api/messages/private/:eventId/:otherUserId
// @access  Private
const getPrivateMessages = async (req, res) => {
  try {
    const { eventId, otherUserId } = req.params;
    const myId = req.user._id;

    const messages = await Message.find({
      eventId,
      type: 'private',
      $or: [
        { senderId: myId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: myId }
      ]
    })
    .populate('senderId', 'name role')
    .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getPublicMessages,
  getPrivateMessages
};
