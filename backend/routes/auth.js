const express = require("express");
const axios = require("axios");
const User = require("@/models/User");
const jwt = require("jsonwebtoken");

const router = express.Router();

// Spotify OAuth config
const spotifyConfig = {
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
  redirectUri: process.env.SPOTIFY_REDIRECT_URI,
  authUrl: "https://accounts.spotify.com/authorize",
  tokenUrl: "https://accounts.spotify.com/api/token",
  scope: ["user-read-email", "user-read-private", "user-top-read"].join(" "),
};

// Exchange code → access token
async function getSpotifyToken(code) {
  const res = await axios.post(
      spotifyConfig.tokenUrl,
      new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: spotifyConfig.redirectUri,
        client_id: spotifyConfig.clientId,
        client_secret: spotifyConfig.clientSecret
      }).toString(),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
  );
  return res.data.access_token;
}

// Fetch Spotify profile
async function getSpotifyProfile(token) {
  const res = await axios.get("https://api.spotify.com/v1/me", {
    headers: { Authorization: `Bearer ${token}` }
  });

  return {
    spotifyId: res.data.id,
    displayName: res.data.display_name,
    profileImage: res.data.images?.[0]?.url || null,
    spotifyAccessToken: token
  };
}

// Redirect to Spotify login
router.get("/login", (req, res) => {
  const returnUrl = req.query.returnUrl;
  if (!returnUrl) return res.status(400).send("Missing returnUrl");

  const state = encodeURIComponent(JSON.stringify({ returnUrl }));

  const query = new URLSearchParams({
    response_type: "code",
    client_id: spotifyConfig.clientId,
    redirect_uri: spotifyConfig.redirectUri,
    scope: spotifyConfig.scope,
    state
  });

  console.log(`${spotifyConfig.authUrl}?${query.toString()}`);
  res.redirect(`${spotifyConfig.authUrl}?${query.toString()}`);
});

// Spotify callback
router.get("/callback", async (req, res) => {
  const { code, state } = req.query;
  if (!code || !state) return res.status(400).send("Invalid request");

  const { returnUrl } = JSON.parse(decodeURIComponent(state));

  try {
    const accessToken = await getSpotifyToken(code);
    const profile = await getSpotifyProfile(accessToken);

    // Find or create user
    let user = await User.findOne({ spotifyId: profile.spotifyId });
    if (!user) {
      user = await User.create({
        ...profile,
        lastLogin: new Date()
      });
    } else {
      user.displayName = profile.displayName;
      user.profileImage = profile.profileImage;
      user.spotifyAccessToken = profile.spotifyAccessToken;
      user.lastLogin = new Date();
      await user.save();
    }

    // Issue JWT for app
    const appToken = jwt.sign(
        { userId: user._id, spotifyId: user.spotifyId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

    res.redirect(`${returnUrl}?token=${appToken}`);
  } catch (err) {
    console.error(err.response?.data || err);
    res.status(400).json({ error: "Authentication failed" });
  }
});

module.exports = router;
