# Environment Variables Quick Reference

> **Full documentation**: See [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md)

## Setup

### Development

```bash
# 1. Copy template
cp .env.development.example .env.development

# 2. Add your Spotify credentials
# Edit .env.development and set:
#   SPOTIFY_CLIENT_ID=<your-id>
#   SPOTIFY_CLIENT_SECRET=<your-secret>
#   ZROK_SHARE_TOKEN=<your-token>

# 3. Start Docker (with zrok tunnel via dev profile)
npm run docker:dev
```

### Test

```bash
# 1. Copy template
cp .env.test.example .env.test

# 2. Run tests (uses compose.test.yaml standalone)
npm test
```

### Production (Railway)

Set in Railway dashboard:

**Required**:

-   `NODE_ENV=production`
-   `MONGODB_URI` (MongoDB Atlas)
-   `REDIS_URL` (Railway Redis plugin)
-   `SPOTIFY_CLIENT_ID`
-   `SPOTIFY_CLIENT_SECRET`
-   `SPOTIFY_REDIRECT_URI=https://your-backend.railway.app/api/auth/callback`
-   `JWT_SECRET` (generate with: `openssl rand -base64 64`)
-   `FIREBASE_SERVICE_ACCOUNT_JSON`
-   `EXPO_PUBLIC_API_URL=https://your-backend.railway.app`

## Required Variables by Environment

| Variable                        | Development | Test |    Production     |
| ------------------------------- | :---------: | :--: | :---------------: |
| `NODE_ENV`                      |     ✅      |  ✅  |        ✅         |
| `MONGODB_URI`                   |     ✅      |  ✅  |        ✅         |
| `REDIS_URL`                     |     ✅      |  ✅  |        ✅         |
| `SPOTIFY_CLIENT_ID`             |     ✅      |  ✅  |        ✅         |
| `SPOTIFY_CLIENT_SECRET`         |     ✅      |  ✅  |        ✅         |
| `SPOTIFY_REDIRECT_URI`          |     ✅      |  ✅  |        ✅         |
| `JWT_SECRET`                    |     ✅      |  ✅  | ✅ (min 32 chars) |
| `FIREBASE_SERVICE_ACCOUNT_JSON` |     ❌      |  ❌  |        ✅         |
| `EXPO_PUBLIC_API_URL`           |     ✅      |  ✅  |        ✅         |
| `ZROK_SHARE_TOKEN`              |     ✅      |  ❌  |        ❌         |

## Twelve-Factor App Principles

✅ **Store config in environment** - No hardcoded values  
✅ **Strict separation** - Different `.env` files per environment  
✅ **Fail fast** - Validation on startup  
✅ **Granular controls** - One variable per config  
✅ **No defaults for secrets** - Must be explicitly set in production

## Troubleshooting

**Missing variables error?**

```bash
# Check which are missing
npm run docker:dev

# Add to .env.development
echo "JWT_SECRET=dev-secret" >> .env.development
```

**Invalid format error?**

```bash
# MongoDB URI must start with mongodb:// or mongodb+srv://
MONGODB_URI=mongodb://localhost:27017/musicmatch

# Redis URL must start with redis:// or rediss://
REDIS_URL=redis://localhost:6379
```

**Production JWT too weak?**

```bash
# Generate strong secret (minimum 32 chars)
openssl rand -base64 64
```

## Files

```
.env.development            # Active dev config (gitignored)
.env.test                   # Active test config (gitignored)
.env.development.example    # Development template ✅ committed
.env.test.example           # Test template ✅ committed
.env.production.example     # Production template ✅ committed
```

**⚠️ Never commit `.env.development` or `.env.test`** - Only commit `.example` files

## Docker Compose Profiles

-   **Development**: Uses `compose.yaml` with `--profile dev` to include zrok tunnel
-   **Test**: Uses standalone `compose.test.yaml` (no profiles, no dependencies)

## Links

-   📖 [Full Documentation](ENVIRONMENT_VARIABLES.md)
-   🔧 [Twelve-Factor App - Config](https://12factor.net/config)
-   🎵 [Spotify OAuth Setup](https://developer.spotify.com/documentation/general/guides/authorization/)
-   🚂 [Railway Environment Variables](https://docs.railway.app/develop/variables)
