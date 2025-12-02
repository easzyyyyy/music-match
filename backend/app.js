const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');

const cors = require('cors');
const mongoose = require("mongoose");

// To use @ for imports
require('module-alias/register');

// Load .env
require('dotenv').config();

const authRouter = require('@/routes/auth');
const meRouter = require('@/routes/me');
const matchesRouter = require('@/routes/matches');
const { initializeSocket } = require('@/lib/socketSetup');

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
app.use(function(req, res, next) {
    next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
    // set locals, only providing error in development
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    // render the error page
    res.status(err.status || 500).json({ message: err.message });
});

// Connect to database
mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log('📊 MongoDB connected'))
    .catch(err => console.error(`❌ MongoDB error: ${err.message}`));

/**
 * Attach Socket.io to the HTTP server
 * This function should be called after creating the HTTP server in bin/www
 */
app.attachSocket = function(server) {
    const io = initializeSocket(server);
    app.set('io', io);
    return io;
};

module.exports = app;
