const express = require("express");
const axios = require("axios");
const router = express.Router();

const clientId = process.env.SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
const redirectUri = process.env.SPOTIFY_REDIRECT_URI;

// Redirect user to Spotify
router.get("/login", (req, res) => {
  const scope = [
    "user-read-email",
    "user-read-private",
    "user-top-read"
  ].join(" ");

  const query = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    scope,
    redirect_uri: redirectUri
  });

  res.redirect("https://accounts.spotify.com/authorize?" + query.toString());
});

// Spotify callback: exchange code for tokens
router.get("/callback", async (req, res) => {
  const code = req.query.code;

  try {
    const tokenRes = await axios.post(
      "https://accounts.spotify.com/api/token",
      new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret
      }).toString(),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    // send tokens to frontend
    res.json({
      access_token: tokenRes.data.access_token,
      refresh_token: tokenRes.data.refresh_token
    });
  } catch (err) {
    res.status(400).json({ error: "Token exchange failed" });
  }
});

module.exports = router;
