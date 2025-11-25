const express = require('express');
const SpotifyWebApi = require('spotify-web-api-node');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const spotifyApi = new SpotifyWebApi({
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
  redirectUri: process.env.SPOTIFY_REDIRECT_URI || 'http://localhost:3000/callback'
});

// In-memory store for tokens, replace with DB in production
const userTokens = {};

app.get('/auth/spotify', (req, res) => {
  const scopes = ['user-read-private', 'user-read-email', 'user-top-read', 'playlist-read-private'];
  const state = Math.random().toString(36).substring(7);
  const authorizeURL = spotifyApi.createAuthorizeURL(scopes, state);
  res.json({ url: authorizeURL, state });
});

app.get('/callback', async (req, res) => {
  const { code, state } = req.query;
  console.log('[Callback] Received auth callback, code:', code ? 'present' : 'missing', 'state:', state);
  try {
    const data = await spotifyApi.authorizationCodeGrant(code);
    const { access_token, refresh_token, expires_in } = data.body;
    console.log('[Callback] Token obtained, expires in:', expires_in, 'seconds');
    // Store tokens with state as key for simplicity
    userTokens[state] = { access_token, refresh_token };
    
    // Check user agent to determine platform
    const userAgent = req.headers['user-agent'] || '';
    const isMobile = /Android|iPhone|iPad|iPod/i.test(userAgent);
    
    // For Expo Go, use the tunnel URL
    const expoGoLink = `exp://bcsfbdy-t3nsho-8081.exp.direct/--/auth/callback?token=${access_token}&state=${state}`;
    const customSchemeLink = `musicmatch://auth/callback?token=${access_token}&state=${state}`;
    const webCallbackUrl = `http://localhost:8081/auth/callback?token=${access_token}&state=${state}`;
    
    console.log('User agent:', userAgent);
    console.log('Is mobile:', isMobile);
    
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Redirecting...</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              text-align: center;
              padding: 20px;
            }
            .spinner {
              border: 4px solid rgba(255,255,255,0.3);
              border-top: 4px solid white;
              border-radius: 50%;
              width: 50px;
              height: 50px;
              animation: spin 1s linear infinite;
              margin-bottom: 20px;
            }
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            h1 { font-size: 2em; margin-bottom: 10px; }
            p { font-size: 1.1em; opacity: 0.9; }
            .button {
              background: white;
              color: #667eea;
              padding: 15px 30px;
              border-radius: 25px;
              text-decoration: none;
              font-weight: bold;
              font-size: 16px;
              display: inline-block;
              margin: 10px;
              cursor: pointer;
              border: none;
            }
          </style>
        </head>
        <body>
          <div class="spinner"></div>
          <h1>✓ Success!</h1>
          <p id="message">Redirecting you back to the app...</p>
          <button onclick="manualRedirect()" class="button">Click here if not redirected</button>
          
          <script>
            const isMobile = ${isMobile};
            const expoGoLink = '${expoGoLink}';
            const customSchemeLink = '${customSchemeLink}';
            const webCallbackUrl = '${webCallbackUrl}';
            
            function manualRedirect() {
              if (isMobile) {
                window.location.href = expoGoLink;
              } else {
                window.location.href = webCallbackUrl;
              }
            }
            
            // Auto redirect based on platform
            setTimeout(() => {
              if (isMobile) {
                // Try Expo Go link first for mobile
                window.location.href = expoGoLink;
                
                // Fallback to custom scheme
                setTimeout(() => {
                  window.location.href = customSchemeLink;
                }, 1500);
              } else {
                // For web browser, redirect to localhost
                window.location.href = webCallbackUrl;
              }
            }, 500);
          </script>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Error getting tokens:', error);
    res.status(500).send('Authentication failed');
  }
});

// Alternative route for /auth/callback (in case the redirect includes /auth prefix)
app.get('/auth/callback', async (req, res) => {
  const { token, state } = req.query;
  
  // If token is already in query params, handle based on platform
  if (token) {
    const deepLink = `musicmatch://auth?token=${token}&state=${state}`;
    const webCallbackUrl = `http://localhost:8081/auth/callback?token=${token}&state=${state}`;
    
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Authentication Successful</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              text-align: center;
              padding: 20px;
            }
            h1 { margin-bottom: 10px; font-size: 2em; }
            p { opacity: 0.9; margin-bottom: 20px; font-size: 1.1em; }
            .button {
              background: white;
              color: #667eea;
              padding: 15px 30px;
              border-radius: 25px;
              text-decoration: none;
              font-weight: bold;
              display: inline-block;
              margin: 10px;
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
              cursor: pointer;
              border: none;
              font-size: 16px;
            }
            .button:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 8px rgba(0,0,0,0.15);
            }
          </style>
        </head>
        <body>
          <h1>✓ Authentication Successful!</h1>
          <p id="message">Click the button below to continue</p>
          <button onclick="redirectToApp()" class="button">Continue to MusicMatch</button>
          <script>
            function redirectToApp() {
              // Check if we're on a web browser by trying to detect localhost or standard browser
              const isWebBrowser = window.location.hostname === 'localhost' || 
                                   window.location.hostname === '127.0.0.1' ||
                                   !(/Android|webOS|iPhone|iPad|iPod/i.test(navigator.userAgent));
              
              if (isWebBrowser && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
                // We're on the web dev server, use web callback
                window.location.href = '${webCallbackUrl}';
              } else {
                // Try deep link for mobile
                window.location.href = '${deepLink}';
              }
            }
            
            // Don't auto-redirect, let user click to avoid gesture issues
          </script>
        </body>
      </html>
    `);
  } else {
    res.status(400).send('Missing token parameter');
  }
});

app.get('/user/profile', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    console.log('[Profile] No token provided');
    return res.status(401).send('No token');
  }
  console.log('[Profile] Fetching profile with token:', token.substring(0, 20) + '...');
  spotifyApi.setAccessToken(token);
  try {
    const data = await spotifyApi.getMe();
    console.log('[Profile] Successfully fetched profile for user:', data.body.display_name || data.body.id);
    res.json(data.body);
  } catch (error) {
    console.error('[Profile] Error:', error.statusCode, error.message);
    console.error('[Profile] Error body:', JSON.stringify(error.body));
    console.error('[Profile] Error headers:', JSON.stringify(error.headers));
    // Return 401 for auth errors (expired/invalid token)
    if (error.statusCode === 401 || error.statusCode === 403) {
      const errorMessage = error.statusCode === 403 
        ? 'Your account is not authorized to use this app yet. Please contact the app administrator to be added.'
        : 'Invalid or expired token';
      return res.status(401).json({ error: errorMessage, statusCode: error.statusCode, details: error.body });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/user/top/artists', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    console.log('[Top Artists] No token provided');
    return res.status(401).send('No token');
  }
  console.log('[Top Artists] Fetching for token:', token.substring(0, 20) + '...');
  spotifyApi.setAccessToken(token);
  try {
    const data = await spotifyApi.getMyTopArtists({ limit: 5, time_range: 'medium_term' });
    console.log('[Top Artists] Received', data.body.items?.length || 0, 'artists');
    
    if (!data.body.items || data.body.items.length === 0) {
      console.log('[Top Artists] No top artists found, user may not have enough listening history');
      return res.json([]);
    }
    
    const artists = data.body.items.map(artist => ({
      id: artist.id,
      name: artist.name,
      image: artist.images[0]?.url || 'https://via.placeholder.com/400'
    }));
    res.json(artists);
  } catch (error) {
    console.error('[Top Artists] Error:', error.statusCode, error.message);
    console.error('[Top Artists] Error body:', JSON.stringify(error.body));
    // Return 401 for auth errors (expired/invalid token)
    if (error.statusCode === 401 || error.statusCode === 403) {
      const errorMessage = error.statusCode === 403 
        ? 'Your account is not authorized to use this app yet. Please contact the app administrator to be added.'
        : 'Invalid or expired token';
      return res.status(401).json({ error: errorMessage, statusCode: error.statusCode, details: error.body });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/user/top/tracks', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    console.log('[Top Tracks] No token provided');
    return res.status(401).send('No token');
  }
  console.log('[Top Tracks] Fetching for token:', token.substring(0, 20) + '...');
  spotifyApi.setAccessToken(token);
  try {
    const data = await spotifyApi.getMyTopTracks({ limit: 5, time_range: 'medium_term' });
    console.log('[Top Tracks] Received', data.body.items?.length || 0, 'tracks');
    
    if (!data.body.items || data.body.items.length === 0) {
      console.log('[Top Tracks] No top tracks found, user may not have enough listening history');
      return res.json([]);
    }
    
    const tracks = data.body.items.map(track => ({
      id: track.id,
      name: track.name,
      artist: track.artists[0]?.name || 'Unknown',
      image: track.album.images[0]?.url || 'https://via.placeholder.com/400'
    }));
    res.json(tracks);
  } catch (error) {
    console.error('[Top Tracks] Error:', error.statusCode, error.message);
    console.error('[Top Tracks] Error body:', JSON.stringify(error.body));
    // Return 401 for auth errors (expired/invalid token)
    if (error.statusCode === 401 || error.statusCode === 403) {
      const errorMessage = error.statusCode === 403 
        ? 'Your account is not authorized to use this app yet. Please contact the app administrator to be added.'
        : 'Invalid or expired token';
      return res.status(401).json({ error: errorMessage, statusCode: error.statusCode, details: error.body });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});