const express = require('express');
const axios = require('axios');
const { makeSpotifyApiCall } = require('@/lib/spotifyRequest');
const User = require('@/models/User');
const jwt = require('jsonwebtoken');
const { updateSpotifyData } = require('@/lib/spotifyDataManager');
const { env } = require('@/config/env.validation');

const router = express.Router();

// Spotify OAuth config
const spotifyConfig = {
    clientId: env.SPOTIFY_CLIENT_ID,
    clientSecret: env.SPOTIFY_CLIENT_SECRET,
    redirectUri: env.SPOTIFY_REDIRECT_URI,
    authUrl: 'https://accounts.spotify.com/authorize',
    tokenUrl: 'https://accounts.spotify.com/api/token',
    scope: ['user-read-email', 'user-read-private', 'user-top-read'].join(' '),
};

// Exchange code → access token and refresh token
async function getSpotifyToken(code) {
    const res = await axios.post(
        spotifyConfig.tokenUrl,
        new URLSearchParams({
            grant_type: 'authorization_code',
            code,
            redirect_uri: spotifyConfig.redirectUri,
            client_id: spotifyConfig.clientId,
            client_secret: spotifyConfig.clientSecret,
        }).toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );
    return {
        accessToken: res.data.access_token,
        refreshToken: res.data.refresh_token,
    };
}

// Fetch Spotify profile
async function getSpotifyProfile(token) {
    const res = await makeSpotifyApiCall(token, '/me', {});
    return {
        spotifyId: res.data.id,
        username: res.data.display_name,
        avatar: res.data.images?.[0]?.url || null,
        spotifyAccessToken: token,
    };
}

// Redirect to Spotify login
router.get('/login', (req, res) => {
    const returnUrl = req.query.returnUrl;
    if (!returnUrl) {
        return res.status(400).send('Missing returnUrl');
    }

    const state = encodeURIComponent(JSON.stringify({ returnUrl }));

    const query = new URLSearchParams({
        response_type: 'code',
        client_id: spotifyConfig.clientId,
        redirect_uri: spotifyConfig.redirectUri,
        scope: spotifyConfig.scope,
        state,
    });

    res.redirect(`${spotifyConfig.authUrl}?${query.toString()}`);
});

// Spotify callback
router.get('/callback', async (req, res) => {
    const { code, state } = req.query;
    if (!code || !state) {
        return res.status(400).send('Invalid request');
    }

    const { returnUrl } = JSON.parse(decodeURIComponent(state));

    try {
        const { accessToken, refreshToken } = await getSpotifyToken(code);
        const profile = await getSpotifyProfile(accessToken);

        // Find or create user
        let user = await User.findOne({ spotifyId: profile.spotifyId });
        if (!user) {
            user = await User.create({
                ...profile,
                spotifyRefreshToken: refreshToken,
                lastLogin: new Date(),
            });
            // Update Spotify data for new user
            await updateSpotifyData(user._id);
        } else {
            user.username = profile.username;
            user.avatar = profile.avatar;
            user.spotifyAccessToken = profile.spotifyAccessToken;
            user.spotifyRefreshToken = refreshToken;
            user.lastLogin = new Date();
            await user.save();
        }

        // Issue JWT for app
        const appToken = jwt.sign(
            { userId: user._id, spotifyId: user.spotifyId },
            env.JWT_SECRET,
            { expiresIn: env.JWT_EXPIRES_IN || '7d' }
        );

        res.redirect(`${returnUrl}?token=${appToken}`);
    } catch (err) {
        console.error(err.response?.data || err);
        res.status(400).json({ error: 'Authentication failed' });
    }
});

module.exports = router;
