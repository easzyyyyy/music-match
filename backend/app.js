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

const { env, logEnvConfig } = require('@/config/env.validation');
const Sentry = require('./instrument');

// Log config on startup (safe - no secrets)
logEnvConfig();

const healthRouter = require('@/routes/health');
const authRouter = require('@/routes/auth');
const meRouter = require('@/routes/me');
const matchesRouter = require('@/routes/matches');
const firebaseRouter = require('@/routes/firebase');
const chatsRouter = require('@/routes/chats');

const errorHandler = require('@/middleware/errorHandler');
const { refreshOldSpotifyData } = require('@/lib/spotifyDataManager');

const app = express();

app.use(cors());
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/me', meRouter);
app.use('/api/matches', matchesRouter);
app.use('/api/firebase', firebaseRouter);
app.use('/api/chats', chatsRouter);

// catch 404 and forward to error handler
app.use((req, res, next) => {
    next(createError(404));
});

// Sentry error handler must be before other error handlers
if (env.SENTRY_DSN) {
    Sentry.setupExpressErrorHandler(app);
}

// error handler
app.use(errorHandler);

// Connect to database
if (env.NODE_ENV !== 'test') {
    mongoose
        .connect(env.MONGODB_URI)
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
}

module.exports = app;
