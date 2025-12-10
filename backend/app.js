const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cron = require('node-cron');

const cors = require('cors');
const mongoose = require('mongoose');

// To use @ for imports
require('module-alias/register');

// Load .env
require('dotenv').config();

// Initialize Redis
const redisClient = require('@/lib/redisClient');

const authRouter = require('@/routes/auth');
const meRouter = require('@/routes/me');
const matchesRouter = require('@/routes/matches');

const { initializeSocket } = require('@/lib/socketSetup');
const errorHandler = require('@/middleware/errorHandler');
const { refreshOldSpotifyData } = require('@/lib/spotifyDataManager');

const app = express();

app.use(cors());
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', authRouter);
app.use('/me', meRouter);
app.use('/matches', matchesRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
    next(createError(404));
});

// error handler
app.use(errorHandler);

// Connect to database
mongoose
    .connect(process.env.MONGO_URL)
    .then(() => {
        console.log('📊 MongoDB connected');
        refreshOldSpotifyData();

        // Schedule weekly Spotify data refresh every Sunday at 3 AM
        cron.schedule('0 3 * * 0', () => {
            console.log('🕒 Running weekly Spotify data refresh...');
            refreshOldSpotifyData();
        });
    })
    .catch((err) => console.error(`❌ MongoDB error: ${err.message}`));

/**
 * Attach Socket.io to the HTTP server
 * This function should be called after creating the HTTP server in bin/www
 */
app.attachSocket = function (server) {
    const io = initializeSocket(server);
    app.set('io', io);
    return io;
};

module.exports = app;
