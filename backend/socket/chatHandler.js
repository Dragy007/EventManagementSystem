const Message = require('../models/Message');

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected to socket: ${socket.id}`);

    // Join a public event chat room
    // Room name format: `event_${eventId}`
    socket.on('join_public_room', ({ eventId }) => {
      const room = `event_${eventId}`;
      socket.join(room);
      console.log(`Socket ${socket.id} joined public room: ${room}`);
    });

    // Join a private chat room between organizer and student
    // Room name format: `private_${eventId}_${studentId}_${organizerId}`
    // By sorting the IDs, we ensure both users always join the EXACT same room string
    socket.on('join_private_room', ({ eventId, user1Id, user2Id }) => {
      const sortedIds = [user1Id, user2Id].sort();
      const room = `private_${eventId}_${sortedIds[0]}_${sortedIds[1]}`;
      socket.join(room);
      console.log(`Socket ${socket.id} joined private room: ${room}`);
    });

    // Handle sending a public message
    socket.on('send_public_message', async (data) => {
      const { eventId, senderId, message } = data;
      const room = `event_${eventId}`;

      // Save to database
      const newMessage = new Message({
        eventId,
        senderId,
        message,
        type: 'public'
      });
      await newMessage.save();

      // Populate sender info before broadcasting
      await newMessage.populate('senderId', 'name role');

      // Broadcast to everyone in the room (including sender)
      io.to(room).emit('receive_public_message', newMessage);
    });

    // Handle sending a private message
    socket.on('send_private_message', async (data) => {
      const { eventId, senderId, receiverId, message } = data;
      const sortedIds = [senderId, receiverId].sort();
      const room = `private_${eventId}_${sortedIds[0]}_${sortedIds[1]}`;

      // Save to database
      const newMessage = new Message({
        eventId,
        senderId,
        receiverId,
        message,
        type: 'private'
      });
      await newMessage.save();

      await newMessage.populate('senderId', 'name role');

      // Broadcast to the private room
      io.to(room).emit('receive_private_message', newMessage);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected from socket: ${socket.id}`);
    });
  });
};
