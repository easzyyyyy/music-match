# Music Match App

Music dating app built with Expo (frontend) and Express (backend) + Spotify integration.

## Structure

-   `frontend/` - Expo/React Native app with file-based routing
-   `backend/` - Express.js server with MongoDB

## Tech Stack

### Backend

-   **Framework**: Express.js
-   **Database**: MongoDB with Mongoose ODM
-   **Real-time Communication**: Socket.io for match notifications
-   **Caching**: Redis for performance optimization (caching Spotify data and compatibility scores)
-   **Authentication**: JWT for session management, Spotify OAuth for user login
-   **API Integration**: Axios for Spotify Web API calls
-   **Other Libraries**: PM2 for process management in development

### Frontend

-   **Framework**: Expo/React Native with TypeScript
-   **Routing**: File-based routing with Expo Router
-   **Styling**: NativeWind (Tailwind CSS for React Native)
-   **State Management**: React Context for user data
-   **Real-time**: Socket.io-client for receiving notifications
-   **Authentication**: Expo Auth Session for Spotify OAuth
-   **Storage**: Expo Secure Store for sensitive data

### External Services

-   **Spotify Web API**: For OAuth authentication and fetching user music data (top artists, tracks, genres)
-   **Ngrok**: For local tunneling in development to expose backend to Spotify callbacks

## Quick Start

### Prerequisites

-   Node.js (v16 or higher)
-   MongoDB (local or cloud instance)
-   Redis (local or cloud instance)
-   Spotify Developer Account (for API credentials)

### Backend Setup

```bash
cd backend
npm install

# Create a /backend/.env file with the following variables:
# SPOTIFY_CLIENT_ID=
# SPOTIFY_CLIENT_SECRET=
# SPOTIFY_REDIRECT_URI=https://yourngrok.ngrok-free.app/callback
# SPOTIFY_DATA_CACHE_DAYS=7

# MONGODB_URI=
# REDIS_URL=redis://localhost:6379

# JWT_SECRET=

npm start  # Starts server on port 3000
```

### Frontend Setup

```bash
cd frontend
npm install
# Update constants/config.ts with backend URL (localhost:3000 or ngrok URL)
npm start  # Starts Expo dev server on port 8081
# Scan the QR code with Expo Go or use an emulator
```

### Development Workflow

```bash
# From project root
./start-dev.sh  # Automates ngrok setup, updates .env and config.ts with tunnel URL, starts backend (PM2) and frontend (Expo)
```

## Configuration

### Environment Variables

-   **Backend (.env)**: Contains Spotify credentials, MongoDB URI, Redis URL, JWT secret, and cache settings.
-   **Frontend (constants/config.ts)**: Defines API base URL and other app constants.

### Aliases and Conventions

-   **Backend Imports**: Use `@/` alias for root-level imports (configured in package.json).
-   **Frontend Styling**: Use NativeWind classes (e.g., `className="bg-accent p-4 rounded-lg"`).
-   **Error Handling**: Custom middleware in backend; try-catch in frontend components.
-   **Data Caching**: Spotify data cached in MongoDB (`User.spotifyData`) and Redis; compatibility scores cached in Redis for 1 hour.

### Build and Run

-   **Backend**: `npm run dev` for watch mode with PM2.
-   **Frontend**: `npm start` launches Expo CLI.
-   **Formatting**: `npm run format` in both directories (Prettier).

## Compatibility Algorithm

The matching algorithm compares users' music tastes using **Jaccard similarity** across three dimensions:

-   **Top Artists**: Compares favorite artists from listening history (25% weight)
-   **Top Tracks**: Compares most-played songs (5% weight)
-   **Genres**: Compares music genres (highest weight as best compatibility indicator, 70% weight)

Scores are computed on-demand from Spotify API using stored user credentials. Data is cached to improve performance.

## Test Data

```bash
cd backend
npm run seed              # Reset and create 20 test users with matches
npm run seed:reset-only   # Reset only by removing users and matches
```

Test users are distributed across 4 music profiles (rap-fr-mainstream, rap-us-drill, french-variety, mixed-eclectic) to ensure realistic compatibility scores.

## Notes

-   Backend handles Spotify OAuth and stores user music credentials securely server-side
-   Frontend fetches user data directly from Spotify API client-side for privacy
-   Compatibility scores computed on-demand via backend with caching for efficiency
-   Socket.io enables real-time match notifications
-   Swipe sessions cache viewed profiles and scores for better performance
-   Never share your credentials or commit `.env` files
