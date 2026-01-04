# Environment Variables - Twelve-Factor App Configuration

This document describes the environment variable structure for Music Match, following [Twelve-Factor App](https://12factor.net/) principles.

## 📋 Table of Contents

-   [Overview](#overview)
-   [Twelve-Factor Principles Applied](#twelve-factor-principles-applied)
-   [Environment Structure](#environment-structure)
-   [Variable Reference](#variable-reference)
-   [Setup Instructions](#setup-instructions)
-   [Security Best Practices](#security-best-practices)

## Overview

Music Match uses a **strict environment-based configuration** system with:

-   **Zero hardcoded values** - All configuration comes from environment variables
-   **Environment parity** - Development, test, and production use the same config structure
-   **Fail-fast validation** - Application won't start with invalid/missing configuration
-   **Sensible defaults** - Only for non-sensitive values in non-production environments

## Twelve-Factor Principles Applied

### 1. Store config in environment

✅ **All configuration is in environment variables**, never in code.

```javascript
// ❌ BAD - Hardcoded
const apiUrl = 'https://api.example.com';

// ✅ GOOD - From environment
const apiUrl = env.SPOTIFY_API_URL;
```

### 2. Strict separation between environments

✅ **Separate `.env` files for each environment**:

```
.env.development.example  → Local development with Docker
.env.test.example         → Automated testing
.env.production.example   → Railway deployment
```

### 3. Granular environment variables

✅ **Each config is a separate variable**:

```bash
# ❌ BAD - Bundled config
DATABASE_CONFIG='{"host":"localhost","port":27017,"name":"db"}'

# ✅ GOOD - Granular
MONGODB_URI=mongodb://localhost:27017/musicmatch
REDIS_URL=redis://localhost:6379
```

### 4. Fail fast on misconfiguration

✅ **Validation on startup** ([backend/config/env.validation.js](../backend/config/env.validation.js)):

```javascript
// Application won't start if required vars are missing
validateEnv(); // Throws error immediately

// Example error:
// ❌ Missing required environment variables:
//    • JWT_SECRET
//    • MONGODB_URI
```

### 5. No defaults for secrets in production

✅ **Secrets must be explicitly set**:

```javascript
// Development: Can have defaults
JWT_SECRET: getEnvVar('JWT_SECRET', 'dev-insecure-secret');

// Production: No defaults, must fail if missing
if (isProduction && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required in production');
}
```

## Environment Structure

### File Organization

```
music-match/
├── .env                        # Active config (gitignored)
├── .env.test                   # Active test config (gitignored)
├── .env.development.example    # Development template (committed)
├── .env.test.example           # Test template (committed)
├── .env.production.example     # Production template (committed)
└── backend/
    └── config/
        └── env.validation.js   # Validation logic
```

### Variable Categories

| Category           | Examples                                     | Required In           |
| ------------------ | -------------------------------------------- | --------------------- |
| **Application**    | `NODE_ENV`, `PORT`, `LOG_LEVEL`              | All                   |
| **Databases**      | `MONGODB_URI`, `REDIS_URL`                   | All                   |
| **External APIs**  | `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` | All                   |
| **Authentication** | `JWT_SECRET`, `JWT_EXPIRES_IN`               | All                   |
| **Firebase**       | `FIREBASE_SERVICE_ACCOUNT_JSON`              | Production only       |
| **Monitoring**     | `SENTRY_DSN`                                 | Production (optional) |
| **Platform**       | `RAILWAY_*`, `EXPO_TOKEN`                    | Production only       |

## Variable Reference

### Application Configuration

#### `NODE_ENV` **(required)**

Application environment. **Must** be one of: `development`, `test`, `production`.

```bash
NODE_ENV=development
```

-   **Development**: Enables debug logging, verbose output
-   **Test**: Minimal logging, isolated databases
-   **Production**: Optimized for performance, error tracking

#### `PORT` (optional, default: `3000`)

Server listening port. Railway auto-assigns in production.

```bash
PORT=3000
```

#### `DEBUG` (optional, default: `false`)

Enable debug mode with verbose logging.

```bash
DEBUG=true  # Development
DEBUG=false # Production
```

#### `LOG_LEVEL` (optional, default: `info`)

Logging verbosity. Options: `error`, `warn`, `info`, `debug`.

```bash
LOG_LEVEL=debug # Development
LOG_LEVEL=info  # Production
```

### Database Configuration

#### `MONGODB_URI` **(required)**

MongoDB connection string.

```bash
# Development (Docker)
MONGODB_URI=mongodb://admin:password@mongo:27017/musicmatch?authSource=admin

# Production (MongoDB Atlas)
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/musicmatch?retryWrites=true

# Test
MONGODB_URI=mongodb://admin:password@mongo:27017/musicmatch_test?authSource=admin
```

**Validation**: Must start with `mongodb://` or `mongodb+srv://`

#### `REDIS_URL` **(required)**

Redis connection URL.

```bash
# Development (Docker)
REDIS_URL=redis://redis:6379

# Production (Railway Redis)
REDIS_URL=redis://default:password@redis.railway.app:6379

# Test (separate database)
REDIS_URL=redis://redis:6379/1
```

**Validation**: Must start with `redis://` or `rediss://`

### Spotify API Configuration

#### `SPOTIFY_CLIENT_ID` **(required)**

Spotify application client ID from [Spotify Dashboard](https://developer.spotify.com/dashboard).

```bash
SPOTIFY_CLIENT_ID=abc123def456
```

#### `SPOTIFY_CLIENT_SECRET` **(required)**

Spotify application client secret.

```bash
SPOTIFY_CLIENT_SECRET=xyz789uvw012
```

**⚠️ Security**: Never commit real secrets. Use Railway secret variables in production.

#### `SPOTIFY_REDIRECT_URI` **(required)**

OAuth callback URL. Must match Spotify dashboard configuration.

```bash
# Development (zrok tunnel)
SPOTIFY_REDIRECT_URI=https://musicmatch.share.zrok.io/api/auth/callback

# Production (Railway)
SPOTIFY_REDIRECT_URI=https://your-backend.railway.app/api/auth/callback

# Test
SPOTIFY_REDIRECT_URI=http://localhost:3001/api/auth/callback
```

**Validation**: Must start with `http://` or `https://`

#### `SPOTIFY_DATA_CACHE_DAYS` (optional, default: `7`)

Number of days to cache Spotify user data.

```bash
SPOTIFY_DATA_CACHE_DAYS=7
```

### Authentication Configuration

#### `JWT_SECRET` **(required)**

Secret key for signing JWT tokens.

```bash
# Development (insecure, for testing only)
JWT_SECRET=dev-secret-change-me-in-production

# Production (generate with: openssl rand -base64 64)
JWT_SECRET=<64-character-random-string>
```

**Production Requirements**:

-   Minimum 32 characters
-   Cryptographically random
-   Never reuse across environments

**Generate secure secret**:

```bash
# Option 1: OpenSSL
openssl rand -base64 64

# Option 2: Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('base64'))"

# Option 3: Online
https://generate-secret.vercel.app/64
```

#### `JWT_EXPIRES_IN` (optional, default: `7d`)

JWT token expiration time.

```bash
JWT_EXPIRES_IN=7d   # 7 days
JWT_EXPIRES_IN=1h   # 1 hour (test)
```

### Firebase Configuration

#### `FIREBASE_SERVICE_ACCOUNT_JSON` (required in production)

Firebase Admin SDK service account JSON.

**Get from**: Firebase Console → Project Settings → Service Accounts → Generate New Private Key

```bash
# Production (Railway)
FIREBASE_SERVICE_ACCOUNT_JSON='{"type":"service_account","project_id":"your-project",...}'
```

**Development**: Falls back to `firebase-service-account.json` file if not set.

**⚠️ Security**:

-   Never commit this file to git
-   Store in Railway environment variables
-   Can be minified JSON (one line) or multiline

### Frontend Configuration

#### `EXPO_PUBLIC_API_URL` **(required)**

Backend API URL for mobile app.

```bash
# Development (zrok tunnel)
EXPO_PUBLIC_API_URL=https://musicmatch.share.zrok.io

# Production (Railway)
EXPO_PUBLIC_API_URL=https://your-backend.railway.app

# Test
EXPO_PUBLIC_API_URL=http://localhost:3001
```

**Note**: Must be `EXPO_PUBLIC_*` to be accessible in Expo client.

### Monitoring (Optional)

#### `SENTRY_DSN`

Sentry error tracking DSN.

```bash
SENTRY_DSN=https://public@sentry.io/project-id
```

Get from: [Sentry.io](https://sentry.io)

### Platform-Specific (Auto-injected)

These are automatically set by deployment platforms:

```bash
# Railway (auto-injected, do not set manually)
RAILWAY_ENVIRONMENT=production
RAILWAY_SERVICE_NAME=music-match-backend
RAILWAY_PROJECT_ID=...
PORT=<auto-assigned>

# MongoDB Railway Plugin
MONGO_URL=<auto-assigned>  # Rename to MONGODB_URI

# Redis Railway Plugin
REDIS_URL=<auto-assigned>
```

## Setup Instructions

### Development Setup

1. **Copy the development template**:

    ```bash
    cp .env.development.example .env
    ```

2. **Configure Spotify OAuth**:

    - Go to [Spotify Dashboard](https://developer.spotify.com/dashboard)
    - Create a new app
    - Copy `Client ID` and `Client Secret`
    - Add redirect URI: `https://your-zrok-url.share.zrok.io/api/auth/callback`

3. **Update `.env`**:

    ```bash
    SPOTIFY_CLIENT_ID=<your-client-id>
    SPOTIFY_CLIENT_SECRET=<your-client-secret>
    SPOTIFY_REDIRECT_URI=https://your-zrok-url.share.zrok.io/api/auth/callback
    ZROK_SHARE_TOKEN=<your-zrok-token>
    ```

4. **Start Docker**:
    ```bash
    npm run docker:dev
    ```

### Test Setup

1. **Copy the test template**:

    ```bash
    cp .env.test.example .env.test
    ```

2. **Run tests**:

    ```bash
    npm test
    ```

    The test environment uses:

    - Separate database: `musicmatch_test`
    - Separate Redis DB: `/1`
    - Port `3001` (avoid conflicts with dev)

### Production Setup (Railway)

1. **Set environment variables in Railway dashboard**:

    **Required**:

    ```bash
    NODE_ENV=production
    MONGODB_URI=<mongodb-atlas-uri>
    REDIS_URL=<railway-redis-url>
    SPOTIFY_CLIENT_ID=<spotify-client-id>
    SPOTIFY_CLIENT_SECRET=<spotify-client-secret>
    SPOTIFY_REDIRECT_URI=https://your-backend.railway.app/api/auth/callback
    JWT_SECRET=<generate-64-char-random-string>
    FIREBASE_SERVICE_ACCOUNT_JSON=<firebase-json>
    EXPO_PUBLIC_API_URL=https://your-backend.railway.app
    ```

    **Optional**:

    ```bash
    SENTRY_DSN=<sentry-dsn>
    EXPO_TOKEN=<expo-access-token>  # For CI/CD builds
    ```

2. **Verify configuration**:
    - Check Railway logs for startup messages
    - Visit `/health` endpoint
    - Test Spotify OAuth flow

## Security Best Practices

### ✅ DO

-   **Use different secrets** for each environment
-   **Rotate secrets** periodically (JWT_SECRET, Spotify secrets)
-   **Generate strong secrets** (minimum 32 characters, cryptographically random)
-   **Use environment variables** in CI/CD (GitHub Actions secrets, Railway vars)
-   **Validate on startup** - fail fast if config is invalid

### ❌ DON'T

-   **Never commit** `.env` files to git (`.gitignore` them)
-   **Never hardcode** secrets in code
-   **Never reuse** production secrets in development
-   **Never log** sensitive values (JWT_SECRET, API keys)
-   **Never use** weak secrets in production (e.g., "password", "secret")

### Example: Secure Secret Generation

```bash
# Generate JWT_SECRET
openssl rand -base64 64 > jwt_secret.txt

# Generate Firebase service account
# Download from Firebase Console, then:
cat firebase-service-account.json | jq -c . # Minify to one line

# Store in Railway as environment variable
# Copy minified JSON and paste in Railway dashboard
```

## Troubleshooting

### "Missing required environment variables"

**Cause**: Required variable not set in `.env` file or environment.

**Solution**:

```bash
# Check which variables are missing
npm run docker:dev

# Output:
# ❌ Missing required environment variables:
#    • JWT_SECRET
#    • MONGODB_URI

# Add to .env file
echo "JWT_SECRET=dev-secret-change-me" >> .env
echo "MONGODB_URI=mongodb://admin:password@mongo:27017/musicmatch" >> .env
```

### "Invalid MONGODB_URI"

**Cause**: Connection string doesn't start with `mongodb://` or `mongodb+srv://`.

**Solution**:

```bash
# ❌ Wrong
MONGODB_URI=localhost:27017/musicmatch

# ✅ Correct
MONGODB_URI=mongodb://localhost:27017/musicmatch
```

### "JWT_SECRET must be at least 32 characters in production"

**Cause**: Production secret is too weak.

**Solution**:

```bash
# Generate a strong secret
openssl rand -base64 64

# Update Railway environment variable
RAILWAY_SERVICE_NAME=music-match-backend railway variables set JWT_SECRET=<generated-secret>
```

### Railway: "Port already in use"

**Cause**: `PORT` is manually set, conflicting with Railway's auto-assigned port.

**Solution**:

```bash
# Remove PORT from Railway environment variables
# Railway will auto-assign a port
```

## Migration Guide

If you're updating from an older configuration:

1. **Backup existing `.env`**:

    ```bash
    cp .env .env.backup
    ```

2. **Copy new template**:

    ```bash
    cp .env.development.example .env
    ```

3. **Migrate values from backup**:

    ```bash
    # Compare and copy values
    diff .env.backup .env
    ```

4. **Test configuration**:

    ```bash
    npm run docker:dev
    # Check for validation errors
    ```

5. **Update production** (Railway):
    - Go to Railway dashboard
    - Add new required variables
    - Remove deprecated variables
    - Redeploy services

## References

-   [Twelve-Factor App - Config](https://12factor.net/config)
-   [Spotify OAuth Guide](https://developer.spotify.com/documentation/general/guides/authorization/)
-   [Railway Environment Variables](https://docs.railway.app/develop/variables)
-   [Expo Environment Variables](https://docs.expo.dev/guides/environment-variables/)
