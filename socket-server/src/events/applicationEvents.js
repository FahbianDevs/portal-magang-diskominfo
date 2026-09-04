/**
 * Application event handlers for Socket.IO
 * Manages real-time application notifications
 */
const applicationEvents = (io, socket) => {
  // Admin subscribes to new application notifications
  socket.on('applications:subscribe', () => {
    if (socket.userRole === 'admin') {
      socket.join('application-updates');
      console.log(`[Applications] Admin ${socket.id} subscribed to application updates`);
    }
  });

  socket.on('applications:unsubscribe', () => {
    socket.leave('application-updates');
  });
};

module.exports = applicationEvents;
