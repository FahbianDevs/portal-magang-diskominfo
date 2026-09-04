const axios = require('axios');

/**
 * Socket.IO authentication middleware
 * Verifies user tokens via Laravel API
 */
const authMiddleware = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      // Allow anonymous connections for public quota viewing
      socket.userId = null;
      socket.userRole = 'guest';
      return next();
    }

    // Verify token with Laravel API
    const response = await axios.get(
      `${process.env.LARAVEL_API_URL}/api/v1/auth/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      }
    );

    if (response.data?.data) {
      socket.userId = response.data.data.id;
      socket.userRole = response.data.data.role;
      socket.userName = response.data.data.email;
      return next();
    }

    return next(new Error('Authentication failed'));
  } catch (error) {
    // Allow connection but as guest
    socket.userId = null;
    socket.userRole = 'guest';
    return next();
  }
};

module.exports = authMiddleware;
