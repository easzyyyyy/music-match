const express = require("express");
const axios = require("axios");
const router = express.Router();

// Define supported services and their auth configurations
const services = {
  spotify: {
    clientId: process.env.SPOTIFY_CLIENT_ID,
    clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
    redirectUri: process.env.SPOTIFY_REDIRECT_URI,
    authUrl: "https://accounts.spotify.com/authorize",
    tokenUrl: "https://accounts.spotify.com/api/token",
    scope: ["user-read-email", "user-read-private", "user-top-read"].join(" "),
    // Function to exchange authorization code for access token
    async getToken(code, redirectUri, clientId, clientSecret) {
      const res = await axios.post(
          this.tokenUrl,
          new URLSearchParams({
            grant_type: "authorization_code",
            code,
            redirect_uri: redirectUri,
            client_id: clientId,
            client_secret: clientSecret
          }).toString(),
          { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );
      return res.data.access_token;
    }
  },
  // Placeholders for other music services
  youtube: { /* to implement */ },
  apple: { /* to implement */ },
  soundcloud: { /* to implement */ }
};

// Redirect user to login page for a specific service
router.get("/login/:service", (req, res) => {
  const { service } = req.params;
  const svc = services[service];
  const returnUrl = req.query.returnUrl;

  if (!svc) return res.status(400).send("Unsupported service");
  if (!returnUrl) return res.status(400).send("Missing returnUrl");

  // Encode returnUrl into state parameter
  const state = encodeURIComponent(returnUrl);

  // Build authorization URL query string
  const query = new URLSearchParams({
    response_type: "code",        // request authorization code
    client_id: svc.clientId,
    redirect_uri: svc.redirectUri,
    scope: svc.scope || "",
    state                          // pass returnUrl through state
  });

  // Redirect user to service login page
  res.redirect(`${svc.authUrl}?${query.toString()}`);
});

// Callback endpoint for all services
router.get("/callback/:service", async (req, res) => {
  const { service } = req.params;
  const svc = services[service];
  if (!svc) return res.status(400).send("Unsupported service");

  const { code, state } = req.query;
  if (!code || !state) return res.status(400).send("Invalid request");

  // Decode returnUrl from state
  const returnUrl = decodeURIComponent(state);

  try {
    // Exchange authorization code for access token
    const accessToken = await svc.getToken(code, svc.redirectUri, svc.clientId, svc.clientSecret);

    // Redirect back to frontend app with token in query params
    const redirectUrl = `${returnUrl}?token=${accessToken}`;

    res.redirect(redirectUrl);
  } catch (err) {
    // Log error and send error response
    console.error(err.response?.data || err);
    res.status(400).json({ error: "Token exchange failed" });
  }
});

module.exports = router;
