# Music Match App

Music dating app built with Expo (frontend) and Express (backend) + Spotify integration.

## Structure

-   `frontend/` - Expo/React Native app with file-based routing
-   `backend/` - Express.js server with MongoDB

## Quick Start

### Backend

```bash
cd backend
npm install
# Create a `.env` file with your Spotify and MongoDB credentials
npm start
```

### Frontend

```bash
cd frontend
npm install
npm start
# Scan the QR code with Expo Go or use an emulator
```

### Development Workflow

```bash
# From project root
./start-dev.sh  # Sets up ngrok tunnel, updates credentials, starts backend + frontend
```

## Compatibility Algorithm

The matching algorithm compares users' music tastes using **Jaccard similarity** across three dimensions:

-   **Top Artists**: Compares favorite artists from listening history
-   **Top Tracks**: Compares most-played songs
-   **Genres**: Compares music genres (highest weight as best compatibility indicator)

Scores are computed on-demand from Spotify API using stored user credentials.

## Test Data

```bash
cd backend
npm run seed              # Create 20 test users with realistic music profiles
npm run seed:reset        # Reset database and reseed
```

Test users are distributed across 4 music profiles (rap-fr-mainstream, rap-us-drill, french-variety, mixed-eclectic) to ensure realistic compatibility scores.

## Notes

-   Backend handles Spotify OAuth and stores user music credentials
-   Frontend fetches user data directly from Spotify API client-side
-   Compatibility scores computed on-demand via backend
-   Socket.io enables real-time match notifications
-   Never share your credentials or commit `.env` files
