const jwt = require('jsonwebtoken');
const { env } = require('@/config/env.validation');

// Middleware to verify JWT and attach user payload to req.user
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1]; // Expect "Bearer <token>"

    try {
        const payload = jwt.verify(token, env.JWT_SECRET);
        // Ensure the payload contains a userId
        if (!payload.userId) {
            return res
                .status(401)
                .json({ message: 'Invalid or expired token' });
        }
        req.user = payload;
        next();
    } catch (err) {
        console.error('Auth error:', err);
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

module.exports = authMiddleware;
