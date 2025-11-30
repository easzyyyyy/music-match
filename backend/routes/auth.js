const express = require("express");
const axios = require("axios");
const router = express.Router();

const clientId = process.env.SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
const redirectUri = process.env.SPOTIFY_REDIRECT_URI;

// Redirect user to Spotify login
router.get("/login", (req, res) => {
  // Get the returnUrl passed by the frontend
  const returnUrl = req.query.returnUrl;
  if (!returnUrl) return res.status(400).send("Missing returnUrl");

  // Define the scopes for Spotify API access
  const scope = ["user-read-email", "user-read-private", "user-top-read"].join(" ");

  // Encode the returnUrl into the state parameter to retrieve it later
  const state = encodeURIComponent(returnUrl);

  // Build the query string for Spotify authorization URL
  const query = new URLSearchParams({
    response_type: "code",    // request authorization code
    client_id: clientId,
    scope,
    redirect_uri: redirectUri, // Spotify callback URL
    state                     // encode returnUrl in state
  });

  // Redirect user to Spotify login page
  res.redirect("https://accounts.spotify.com/authorize?" + query.toString());
});

// Spotify callback: exchange authorization code for access token
router.get("/callback", async (req, res) => {
  const code = req.query.code;   // authorization code returned by Spotify
  const state = req.query.state; // contains original returnUrl

  if (!code || !state) return res.status(400).send("Invalid request");

  // Decode the returnUrl from state
  const returnUrl = decodeURIComponent(state);

  try {
    // Request access token from Spotify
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

    const accessToken = tokenRes.data.access_token;

    // Redirect back to frontend app with token in query params
    const redirectUrl = `${returnUrl}?token=${accessToken}`;
    res.redirect(redirectUrl);
  } catch (err) {
    // Log error and send response
    console.error(err.response?.data || err);
    res.status(400).json({ error: "Token exchange failed" });
  }
});

module.exports = router;
