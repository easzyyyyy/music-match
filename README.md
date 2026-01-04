# Music Match App

Music dating app built with Expo (frontend) and Express (backend) + Spotify integration.

## Quick Start

```bash
# 1. Setup environment variables
cp .env.development.example .env
# Edit .env and add your Spotify credentials

# 2. Start development environment
npm run docker:dev
```

📖 **Environment Setup**: See [ENV_SETUP.md](ENV_SETUP.md) for quick setup or [docs/ENVIRONMENT_VARIABLES.md](docs/ENVIRONMENT_VARIABLES.md) for detailed documentation.

## Structure

-   `frontend/` - Expo/React Native app with file-based routing
-   `backend/` - Express.js server with MongoDB

## Environments: dev/prod & test

The project is structured to work with two main environments:

-   **Development / Production**:

    -   Uses the standard configuration (`compose.yaml`).
    -   Data is persisted (MongoDB, Redis, etc.).
    -   Environment variables must be set in `/backend/.env`.
    -   Standard launch for development or production.

-   **Test**:
    -   Uses a dedicated configuration (`compose.test.yaml` in addition to `compose.yaml`).
    -   Databases are isolated and reset for each test run.
    -   Test scripts use this context to ensure test independence.

## NPM scripts & environment management

The main scripts are defined at the root in `package.json`:

-   **Start the project in development**:

    ```bash
    npm run docker:dev
    ```

    (or `npm run docker:dev:build` to force a rebuild)

-   **Stop the project**:

    ```bash
    npm run docker:dev:down
    ```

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

-   **Backend (.env)**: Contains Spotify credentials, MongoDB URI, Redis URL, JWT secret, and cache settings. Add your Zrok tokens if needed.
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

-   Backend handles Spotify OAuth and stores credentials server-side
-   Frontend fetches Spotify data client-side for privacy
-   Compatibility scores are calculated on demand and cached
-   Socket.io for real-time notifications
-   Already viewed profiles and scores are cached on swipe
-   Never commit your credentials or `.env`

## Zrok Tunnel Setup

1. Create an account at https://zrok.io and get your ZROK_TOKEN.
2. Install zrok (brew install zrok or from their website).
3. In the project folder, create a public reservation for the backend:
    ```bash
    zrok reserve public 3000 --unique-name "musicmatch"
    # Note the URL and reservation name (e.g. musicmatch)
    ```
4. Add to your .env:
    ```
    ZROK_SHARE_TOKEN=musicmatch  # Your reservation name
    ```
5. Update SPOTIFY_REDIRECT_URI and EXPO_PUBLIC_API_URL with the provided URL (e.g. https://musicmatch.share.zrok.io)
6. Start docker-compose:
    ```bash
    docker-compose up
    ```
    The tunnel will be active automatically.
