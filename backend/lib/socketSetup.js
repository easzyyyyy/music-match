const { Server } = require('socket.io');

/**
 * Initialize Socket.io with the given HTTP server
 * @param {http.Server} server - HTTP server instance
 * @returns {Server} Socket.io server instance
 */
function initializeSocket(server) {
    const io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
            credentials: true
        },
        transports: ["websocket", "polling"]
    });

    // Middleware to authenticate socket connections
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;

        if (!token) {
            return next(new Error('Authentication token required'));
        }

        next();
    });

    /**
     * Socket.io connection handler
     */
    io.on('connection', (socket) => {
        // When a user joins, associate their userId with their socketId
        socket.on('joinRoom', (userId) => {
            socket.userId = userId;
            socket.join(`user_${userId}`);
            console.log(`✅ User ${userId} joined`);
        });

        socket.on('disconnect', () => {
            if (socket.userId) {
                console.log(`⏹️ User ${socket.userId} disconnected`);
            }
        });

        socket.on('error', (error) => {
            console.error(`⚠️ Socket error: ${error.message}`);
        });
    });

    console.log('🔌 Socket.io initialized');
    return io;
}

module.exports = { initializeSocket };
