# MusicMatch Backend API

Backend server for the MusicMatch application, providing Spotify authentication and user data endpoints.

## Overview

This Express.js server handles Spotify OAuth authentication and serves as a proxy for Spotify API calls, managing user tokens and providing endpoints for user profile and music data.

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Spotify Developer Account with registered application
- ngrok (for mobile development/testing)

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create a `.env` file** in the backend directory with the following variables:
   ```env
   SPOTIFY_CLIENT_ID=your_spotify_client_id
   SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
   SPOTIFY_REDIRECT_URI=https://your-ngrok-url.ngrok-free.dev/callback
   PORT=3000
   ```

3. **Get Spotify Credentials:**
   - Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
   - Create a new app
   - Copy the Client ID and Client Secret
   - Add your redirect URI to the app settings

4. **Start the server:**
   ```bash
   node server.js
   ```

## API Endpoints

### Authentication

#### `GET /auth/spotify`
Initiates Spotify OAuth flow.

**Response:**
```json
{
  "url": "https://accounts.spotify.com/authorize?...",
  "state": "random_state_string"
}
```

#### `GET /callback`
OAuth callback endpoint. Handles the authorization code exchange and redirects users back to the app.

**Query Parameters:**
- `code` - Authorization code from Spotify
- `state` - State parameter for CSRF protection

**Behavior:**
- Exchanges code for access/refresh tokens
- Detects platform (mobile/web) via User-Agent
- Mobile: Redirects to `exp://[tunnel-url]/--/auth/callback?token=...` (Expo Go)
- Web: Redirects to `http://localhost:8081/auth/callback?token=...`

#### `GET /auth/callback`
Alternative callback route for direct token-based redirects.

**Query Parameters:**
- `token` - Access token
- `state` - State parameter

### User Endpoints

All user endpoints require authentication via Bearer token in the Authorization header:
```
Authorization: Bearer <spotify_access_token>
```

#### `GET /user/profile`
Get the authenticated user's Spotify profile.

**Response:**
```json
{
  "display_name": "User Name",
  "email": "user@example.com",
  "id": "spotify_user_id",
  "images": [...]
}
```

#### `GET /user/top/artists`
Get user's top 5 artists.

**Response:**
```json
[
  {
    "id": "artist_id",
    "name": "Artist Name",
    "image": "https://i.scdn.co/image/..."
  },
  ...
]
```

**Spotify Scopes Required:** `user-top-read`

#### `GET /user/top/tracks`
Get user's top 5 tracks.

**Response:**
```json
[
  {
    "id": "track_id",
    "name": "Track Name",
    "artist": "Artist Name",
    "image": "https://i.scdn.co/image/..."
  },
  ...
]
```

**Spotify Scopes Required:** `user-top-read`

## Authentication Flow

1. **Frontend requests auth URL:**
   ```
   GET /auth/spotify
   ```

2. **User is redirected to Spotify** to authorize the application

3. **Spotify redirects back to callback:**
   ```
   GET /callback?code=xxx&state=yyy
   ```

4. **Backend exchanges code for tokens** and redirects user back to app with token

5. **Frontend stores token** and uses it for subsequent API calls

## Spotify Scopes

The application requests the following Spotify permissions:
- `user-read-private` - Read user profile data
- `user-read-email` - Read user email
- `user-top-read` - Read user's top artists and tracks
- `playlist-read-private` - Read private playlists

## Token Management

- Tokens are stored in-memory using a simple object (`userTokens`)
- **Production Note:** Replace with a proper database (Redis, MongoDB, etc.)
- Access tokens expire after 1 hour
- Refresh tokens should be implemented for production use

## Error Handling

All endpoints include basic error handling:
- `401` - Missing or invalid token
- `500` - Server error (Spotify API issues, etc.)

Errors are logged to the console for debugging.

## Platform Detection

The server detects the requesting platform via User-Agent:
- **Mobile:** Contains `Android`, `iPhone`, `iPad`, or `iPod`
- **Web:** Desktop browsers (Chrome, Firefox, Safari, etc.)

This allows proper redirect URLs for Expo Go vs web browsers.

## Development with Expo

When developing with Expo:
- Use **tunnel mode** for WSL/remote development: `npm start -- --tunnel`
- Update `SPOTIFY_REDIRECT_URI` to use your ngrok URL
- The callback automatically redirects to Expo Go using the tunnel URL format

## Production Considerations

Before deploying to production:

1. **Implement proper token storage** (database instead of in-memory)
2. **Add refresh token logic** to handle expired access tokens
3. **Set up environment-specific configs** (development, staging, production)
4. **Add rate limiting** to prevent abuse
5. **Implement HTTPS** for all endpoints
6. **Add request validation** and sanitization
7. **Set up proper logging** (Winston, Morgan, etc.)
8. **Add CORS configuration** for your production frontend domain

## Dependencies

- `express` - Web framework
- `spotify-web-api-node` - Spotify API wrapper
- `cors` - Cross-origin resource sharing
- `dotenv` - Environment variable management

## Troubleshooting

**Issue:** Redirect URI mismatch
- Ensure the `SPOTIFY_REDIRECT_URI` in `.env` matches exactly what's configured in Spotify Developer Dashboard

**Issue:** Token not working
- Check that the Authorization header is properly formatted: `Bearer <token>`
- Verify token hasn't expired (1 hour lifetime)

**Issue:** Mobile redirect not working
- Ensure you're using tunnel mode in Expo
- Update the `expoGoLink` URL format in `/callback` to match your tunnel URL

## License

MIT
