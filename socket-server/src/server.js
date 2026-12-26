require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const authMiddleware = require('./middleware/authMiddleware');
const quotaEvents = require('./events/quotaEvents');
const applicationEvents = require('./events/applicationEvents');
const notificationEvents = require('./events/notificationEvents');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

if (
  process.env.NODE_ENV === 'production' &&
  !process.env.SOCKET_INTERNAL_SECRET
) {
  throw new Error('SOCKET_INTERNAL_SECRET must be configured in production');
}

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    connections: io.engine.clientsCount,
  });
});

const onlineUsers = new Set();
const emitRequestsByIp = new Map();

const isEmitRateLimited = (ip) => {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const limit = 60;
  const entries = (emitRequestsByIp.get(ip) || []).filter((time) => now - time < windowMs);

  if (entries.length >= limit) {
    emitRequestsByIp.set(ip, entries);
    return true;
  }

  entries.push(now);
  emitRequestsByIp.set(ip, entries);
  return false;
};

const broadcastOnlineStats = () => {
  const statsData = {
    count: io.engine.clientsCount,
    authenticatedUsers: onlineUsers.size,
    timestamp: new Date().toISOString(),
  };
  io.to('admin').emit('users:online_count', statsData);
};

// REST endpoint for Laravel to push events
app.post('/emit', (req, res) => {
  const expectedSecret = process.env.SOCKET_INTERNAL_SECRET;
  const providedSecret = req.header('x-internal-secret');

  if (!expectedSecret) {
    return res.status(503).json({
      error: 'Socket internal secret is not configured',
    });
  }

  if (!providedSecret || providedSecret !== expectedSecret) {
    return res.status(401).json({
      error: 'Unauthorized internal emit request',
    });
  }

  if (isEmitRateLimited(req.ip)) {
    return res.status(429).json({
      error: 'Too many internal emit requests',
    });
  }

  const { event, room, data } = req.body;

  if (!event) {
    return res.status(400).json({ error: 'Event name is required' });
  }

  if (room) {
    if (Array.isArray(room)) {
      room.forEach((r) => io.to(r).emit(event, data));
    } else {
      io.to(room).emit(event, data);
    }
  } else {
    io.emit(event, data);
  }

  console.log(`[Emit] Event: ${event} -> Room: ${JSON.stringify(room || 'broadcast')}`);
  res.json({ success: true, event, room: room || 'broadcast' });
});

app.get('/online-users', (req, res) => {
  res.json({
    success: true,
    count: io.engine.clientsCount,
    authenticatedUsers: onlineUsers.size,
  });
});

// Socket.IO connection handling
io.use(authMiddleware);

io.on('connection', (socket) => {
  console.log(`[Socket] User connected: ${socket.id} (User ID: ${socket.userId || 'anonymous'})`);

  // Join user-specific room
  if (socket.userId) {
    socket.join(`user:${socket.userId}`);
    onlineUsers.add(socket.userId);
  }

  // Join role-based rooms
  if (socket.userRole === 'admin') {
    socket.join('admin');
    console.log(`[Socket] User ${socket.userId} joined admin room`);
  }

  // Join public room for quota updates
  socket.join('public');

  // Broadcast updated active users count to admins
  broadcastOnlineStats();

  // Register event handlers
  quotaEvents(io, socket);
  applicationEvents(io, socket);
  notificationEvents(io, socket);

  // Handle disconnection
  socket.on('disconnect', (reason) => {
    console.log(`[Socket] User disconnected: ${socket.id} (Reason: ${reason})`);
    if (socket.userId) {
      // Check if user has no other open tabs/sockets
      let stillConnected = false;
      io.sockets.sockets.forEach((s) => {
        if (s.id !== socket.id && s.userId === socket.userId) {
          stillConnected = true;
        }
      });
      if (!stillConnected) {
        onlineUsers.delete(socket.userId);
      }
    }
    broadcastOnlineStats();
  });

  // Handle errors
  socket.on('error', (error) => {
    console.error(`[Socket] Error for ${socket.id}:`, error);
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`[Socket Server] Running on port ${PORT}`);
  console.log(`[Socket Server] CORS origin: ${process.env.CORS_ORIGIN || 'http://localhost:5173'}`);
});

module.exports = { io, app, server };
