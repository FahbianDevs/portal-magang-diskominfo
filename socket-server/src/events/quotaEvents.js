/**
 * Quota event handlers for Socket.IO
 * Manages real-time quota updates
 */
const quotaEvents = (io, socket) => {
  // Client requests current quota data
  socket.on('quota:subscribe', () => {
    socket.join('quota-updates');
    console.log(`[Quota] ${socket.id} subscribed to quota updates`);
  });

  socket.on('quota:unsubscribe', () => {
    socket.leave('quota-updates');
    console.log(`[Quota] ${socket.id} unsubscribed from quota updates`);
  });
};

/**
 * Broadcast quota update to all connected clients
 * Called from the REST /emit endpoint by Laravel
 */
const broadcastQuotaUpdate = (io, data) => {
  io.to('public').emit('quota:updated', data);
  io.to('admin').emit('quota:updated', data);
};

module.exports = quotaEvents;
module.exports.broadcastQuotaUpdate = broadcastQuotaUpdate;
