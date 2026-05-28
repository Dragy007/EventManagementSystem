const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    // Only required if it's a private chat
  },
  message: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['public', 'private'],
    required: true,
  },
}, {
  timestamps: true, // Automatically adds createdAt and updatedAt
});

const Message = mongoose.model('Message', messageSchema);
module.exports = Message;
