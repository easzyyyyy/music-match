// Centralized error handler middleware
function errorHandler(err, req, res, next) {
    // Handle Spotify refresh token expiration
    if (err.code === 'SPOTIFY_REFRESH_EXPIRED') {
        return res.status(200).json({
            code: 'SPOTIFY_REFRESH_EXPIRED',
            message: 'Spotify refresh token expired, user must re-login.',
        });
    }

    // Handle 401 Unauthorized (e.g., invalid Spotify token)
    if (err.response?.status === 401) {
        return res
            .status(401)
            .json({ message: 'Invalid or expired Spotify token' });
    }

    // Log error in development
    if (req.app.get('env') === 'development') {
        console.error('Error:', err);
    }

    // Default error response
    res.status(err.status || 500).json({
        message:
            req.app.get('env') === 'development'
                ? err.message
                : 'Internal server error',
    });
}

module.exports = errorHandler;
