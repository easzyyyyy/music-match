# Music Match App

Music dating app built with Expo (frontend) and Express (backend) + Spotify integration.

## App Overview

### 🔐 Login & Music Streaming Services  
The login screen allows users to sign in using their preferred music streaming service: **Spotify**, **YouTube Music**, **Apple Music**, or **SoundCloud**.  
At the moment, **only Spotify is fully supported**.

<img width="203" height="381" alt="1" src="https://github.com/user-attachments/assets/042877bf-29a0-4697-940e-57021be9e985" />

### 👤 User Profile  
The profile page highlights the user’s musical identity.  
It displays:
- The user’s **Top 5 favorite artists**
- The user’s **Top 5 most listened tracks**

This data is automatically fetched from the Spotify API and serves as the foundation of the matching system.

<img width="203" height="381" alt="2" src="https://github.com/user-attachments/assets/110b82a9-a76e-4211-9e4e-eaf833701cca" />

### 💘 Matching & Compatibility  
On the match screen, users can discover other profiles and decide who they want to connect with.  
The interaction is inspired by Tinder:
- **Swipe right** to like  
- **Swipe left** to skip  
- Dedicated buttons for like or dislike  

A **music compatibility score** (displayed as a percentage) shows how similar two users are based on their musical tastes (artists, tracks, and genres).

<img width="203" height="381" alt="3" src="https://github.com/user-attachments/assets/f5f00e67-74b7-4e15-82df-b92a74c5fac4" />

### 💬 Real-Time Chat  
Once a match is made, users can start chatting through a **real-time messaging system**.  
The chat is powered by **Firebase** and includes:
- Instant message delivery
- Display of the **last message seen** by the other user
- A smooth, responsive experience similar to modern messaging apps  

The goal is to encourage meaningful conversations built around a shared passion for music.

<img width="203" height="381" alt="4" src="https://github.com/user-attachments/assets/e68bff03-0f49-4d8d-9b1e-f61bf99e306c" />

## Quick Start

```bash
# 1. Setup environment variables
cp .env.development.example .env.development
# Edit .env.development and add your Spotify credentials + ZROK_SHARE_TOKEN

# 2. Start development environment (with zrok tunnel)
npm run docker:dev
```

📖 **Environment Setup**: See [docs/ENV_SETUP.md](docs/ENV_SETUP.md) for quick setup or [docs/ENVIRONMENT_VARIABLES.md](docs/ENVIRONMENT_VARIABLES.md) for detailed documentation.

## Structure

-   `frontend/` - Expo/React Native app with file-based routing
-   `backend/` - Express.js server with MongoDB

## Environments: dev/prod & test

The project follows **Twelve-Factor App** principles with strict environment separation:

-   **Development**:

    -   Uses `compose.yaml` with optional services via profiles (zrok tunnel with `--profile dev`)
    -   Data is persisted (MongoDB, Redis volumes)
    -   Environment variables in `.env.development` (root directory)
    -   Includes zrok tunnel for Spotify OAuth callbacks

-   **Test**:

    -   Uses standalone `compose.test.yaml` (no dependency on compose.yaml)
    -   Isolated databases with test-specific ports (MongoDB: 27018, Redis: 6380, backend: 3001)
    -   Environment variables in `.env.test` (root directory)
    -   Databases reset for each test run

-   **Production** (Railway):

    -   Environment variables configured in Railway dashboard
    -   Uses MongoDB Atlas, Railway Redi (with zrok tunnel):

    ```bash
    npm run docker:dev
    ```

    This starts all services including the zrok tunnel for Spotify OAuth callbacks.
    (or `npm run docker:dev:build` to force a rebuild)

-   **Stop the project**:

    ```bash
    npm run docker:dev:down
    ```

-   **Run tests** (standalone isolated environment):

    ```bash
    npm test
    ```

    Uses `compose.test.yaml` standalone - starts test containers, runs backend tests with coverage, then cleans up

-   **Run tests (isolated environment)**:

    ```bash
    npm run test
    ```

    This starts the test environment, runs backend tests, then stops and cleans up containers.

-   **View logs**:
    ```bash
    npm run docker:dev:logs
    # or for tests:
    npm run docker:test:logs
    ```

## Husky, lint-staged & commit quality control

The project uses **Husky** and **lint-staged** to ensure code quality and commit message conventions:

-   Before each commit:

    -   Tests are run automatically (via Husky `pre-commit` hook).
    -   Code is formatted and linted on staged files (`lint-staged`).

-   Before each push:
    -   The commit message is checked to ensure it follows the **Conventional Commits** format (via `commit-msg` hook and **commitlint**).

### Example of a valid commit message

```
feat(auth): add Spotify OAuth callback
fix(match): correct compatibility score calculation
chore: update dependencies
```

## Tech Stack

### Backend

-   **Framework**: Express.js
-   **Database**: MongoDB with Mongoose ODM
-   **Real-time Communication**: Socket.io for match notifications
-   **Caching**: Redis for performance optimization (caching Spotify data and compatibility scores)
-   **Authentication**: JWT for session management, Spotify OAuth for user login
-   **API Integration**: Axios for Spotify Web API calls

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
-   **Zrok**: For local/public tunneling in development to expose backend to Spotify callbacks (see below)

## Configuration

### Environment Variables

Follows **Twelve-Factor App** principles:

-   **Development** (`.env.development`): Spotify credentials, MongoDB URI, Redis URL, JWT secret, ZROK_SHARE_TOKEN, and cache settings.
-   **Test** (`.env.test`): Isolated test credentials with test-specific connection strings.
-   **Production** (Railway dashboard): All variables set as Railway environment variables.
-   **Frontend** (`frontend/config/env.ts`): Exposes `EXPO_PUBLIC_*` variables from environment.

**⚠️ Never commit `.env.development` or `.env.test`** - Only commit `.example` templateand cache settings. Add your Zrok tokens if needed.

-   **Frontend (constants/config.ts)**: Defines the backend API URL and other app constants.

### Aliases and conventions

-   **Backend Imports**: Uses the `@/` alias for root imports (see backend package.json).
-   **Frontend Styling**: Uses NativeWind classes (e.g. `className="bg-accent p-4 rounded-lg"`).
-   **Error Handling**: Centralized middleware on the backend; try/catch in frontend components.
-   **Data Caching**: Spotify data and compatibility scores cached in MongoDB and Redis.

### Manual build and launch

-   **Backend**: `npm run dev` (in `backend/`).
-   **Frontend**: `npm start` (in `frontend/`) to launch Expo CLI.
-   **Tunnel (Zrok)**: Use Docker Compose, the zrok service will automatically expose the backend at https://musicmatch.share.zrok.io (or your reserved URL)
-   **Formatting**: `npm run format` in each directory (Prettier).

## Compatibility Algorithm

The matching algorithm compares users' music tastes using Jaccard similarity across three dimensions:

-   **Top Artists**: 25%
-   **Top Tracks**: 5%
-   **Genres**: 70%

The score is calculated on demand from the Spotify API and cached.

## Test Data

```bash
cd backend
npm run seed              # Resets and creates 20 test users with matches
npm run seed:reset-only   # Only resets (removes users and matches)
```

Test users are distributed across 4 music profiles to ensure realistic scores.

## Notes

-   Backend handles (Development Only)

Zrok provides a public tunnel for Spotify OAuth callbacks during local development. The zrok service uses Docker Compose **profiles** and only starts when explicitly requested.

1. Create an account at https://zrok.io and get your ZROK_SHARE_TOKEN.
2. Get your reserved share token from the zrok dashboard.
3. Add to your `.env.development`:
    ```bash
    ZROK_SHARE_TOKEN=your-token-here
    ```
4. Update `SPOTIFY_REDIRECT_URI` and `EXPO_PUBLIC_API_URL` in `.env.development` with your zrok URL (e.g. https://musicmatch.share.zrok.io)
5. Start development with the `dev` profile:
    ```bash
    npm run docker:dev  # Includes zrok via --profile dev
    ```
    The tunnel will be active automatically and route traffic to the backend.

**Note**: The zrok service is **optional** and only runs with the `dev` profile. Tests run without it (using `compose.test.yaml` standalone)ervation name
`5. Update SPOTIFY_REDIRECT_URI and EXPO_PUBLIC_API_URL with the provided URL (e.g. https://musicmatch.share.zrok.io)
6. Start docker-compose:
   `bash
docker-compose up

```
The tunnel will be active automatically.
```
