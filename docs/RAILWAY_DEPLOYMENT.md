# Railway Deployment Guide - Music Match

Complete guide to deploy Music Match on Railway.

## 📋 Prerequisites

-   Railway account (https://railway.app)
-   GitHub repository configured
-   Environment variables ready

## 🚀 Initial Deployment (Recommended Method)

### Simple deployment via Railway Dashboard

Railway automatically detects your Dockerfile and deploys on push to `main`. No CLI needed!

**Steps:**

1. Go to https://railway.app/new
2. Click "Deploy from GitHub repo"
3. Select your `music-match` repository
4. Railway will automatically detect `backend/Dockerfile`
5. Add MongoDB and Redis services (see below)
6. Configure environment variables
7. Done! Railway auto-deploys on every push to `main` 🚀

### 1. Add required services

In the Railway dashboard:

**MongoDB**:

-   Click "New" → "Database" → "Add MongoDB"
-   Copy the generated `MONGO_URL` variable

**Redis**:

-   Click "New" → "Database" → "Add Redis"
-   Copy the generated `REDIS_URL` variable

**Backend**:

-   Already configured when you deployed from GitHub
-   Railway automatically detects the Dockerfile

### 2. Configure environment variables

In Railway dashboard → Backend service → Variables:

```bash
# Required
NODE_ENV=production
PORT=3000
MONGODB_URI=${{MongoDB.MONGO_URL}}
REDIS_URL=${{Redis.REDIS_URL}}

# Spotify OAuth
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
SPOTIFY_REDIRECT_URI=https://your-app.railway.app/api/auth/callback

# Security
JWT_SECRET=your_strong_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d

# Cache
SPOTIFY_DATA_CACHE_DAYS=7

# Optional - Monitoring
SENTRY_DSN=https://your-sentry-dsn
LOG_LEVEL=info
```

**Generate JWT_SECRET**:

```bash
openssl rand -base64 64
```

### 3. Configure public domain

In Railway dashboard → Backend service → Settings:

-   **Domain**: Generate a Railway domain (e.g., music-match-production.railway.app)
-   Copy the URL and update it in `SPOTIFY_REDIRECT_URI`
-   Update the URL in Spotify Developer Dashboard settings

### 4. Automatic deployment is enabled by default

Railway automatically deploys on every push to `main`. No additional configuration needed!

## 🔄 Deployment Workflow

### Automatic deployment (default)

```bash
# 1. Develop on dev branch
git checkout dev
# ... make changes ...
git commit -m "feat: new feature"
git push origin dev

# 2. Merge to main when ready
git checkout main
git merge dev
git push origin main

# 3. Railway automatically deploys! 🚀
```

### Manual deployment via CLI (optional)

Only needed if you want to deploy from CLI:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to your project
railway link

# Deploy manually
railway up

# View logs
railway logs
```

## 🔍 Health Checks

Railway automatically checks `/health` every 30 seconds.

**Manual check**:

```bash
curl https://your-app.railway.app/health
```

Expected response:

```json
{
    "status": "ok",
    "timestamp": "2026-01-03T16:30:00.000Z",
    "uptime": 1234.56,
    "environment": "production",
    "services": {
        "mongodb": "connected",
        "redis": "connected"
    }
}
```

## 📊 Monitoring

### Logs

In Railway dashboard → Service → Logs, or via CLI:

```bash
# View real-time logs
railway logs --follow

# Logs with filters
railway logs --service backend --tail 100
```

### Metrics in Railway Dashboard

-   CPU usage
-   Memory usage
-   Network traffic
-   Request count
-   Response times

### Environment variables

```bash
# List all variables
railway variables

# Add a variable
railway variables set KEY=value

# Delete a variable
railway variables delete KEY
```

## 🔐 Security

### Best practices

1. **JWT_SECRET**: Generate a strong secret, never commit
2. **SPOTIFY_CLIENT_SECRET**: Store only in Railway
3. **MONGODB_URI**: Use Railway's native MongoDB (encrypted)
4. **REDIS_URL**: Use Railway's native Redis (encrypted)

### Secret rotation

```bash
# Generate a new JWT secret
openssl rand -base64 64

# Update in Railway
railway variables set JWT_SECRET=new_secret

# Redeploy (automatic on variable change)
```

## 🚨 Troubleshooting

### Deployment fails

```bash
# Check build logs
railway logs --deployment

# Check environment variables
railway variables

# Rebuild from scratch
railway up --force
```

### Health check fails

```bash
# Check logs
railway logs --tail 100

# Test health endpoint locally
docker build -f backend/Dockerfile -t backend --target production .
docker run -p 3000:3000 --env-file .env.production backend

# Check in browser
open http://localhost:3000/health
```

### MongoDB connection error

-   Verify `MONGODB_URI` references correctly: `${{MongoDB.MONGO_URL}}`
-   Verify MongoDB service is running
-   Test connection: `railway connect MongoDB`

### Redis connection error

-   Verify `REDIS_URL` references correctly: `${{Redis.REDIS_URL}}`
-   Verify Redis service is running
-   Test connection: `railway connect Redis`

## 📈 Scaling

Railway auto-scales based on plan:

-   **Starter Plan**: 512 MB RAM, 1 vCPU
-   **Pro Plan**: Up to 8 GB RAM, 8 vCPU

**Configure resources**:
Dashboard → Service → Settings → Resources

## 💰 Costs

-   **Starter**: $5/month/service
-   **Pro**: $20/month + usage
-   **MongoDB**: Included in plans
-   **Redis**: Included in plans

**Estimate costs**:

-   Backend: ~$5-10/month
-   MongoDB: Included
-   Redis: Included
-   **Total**: ~$5-10/month

## 🔄 Rollback

### Via Dashboard

Railway → Deployments → Click previous deployment → Rollback

### Via CLI

```bash
# List deployments
railway deployments

# Rollback to previous deployment
railway rollback
```

## 📝 Deployment Checklist

-   [ ] Create Railway project from GitHub
-   [ ] Add MongoDB service
-   [ ] Add Redis service
-   [ ] Configure all environment variables
-   [ ] Generate Railway public domain
-   [ ] Update SPOTIFY_REDIRECT_URI
-   [ ] Update Spotify Developer Dashboard
-   [ ] Test health endpoint
-   [ ] Check logs
-   [ ] Test Spotify authentication
-   [ ] Verify auto-deployment from main

## 🎯 Key Points

-   **railway.json is optional**: Railway auto-detects Dockerfile
-   **No CLI needed**: Deploy directly from GitHub via dashboard
-   **Auto-deploy enabled**: Every push to `main` triggers deployment
-   **GitHub Actions optional**: Only needed for custom workflows

## 🔗 Resources

-   [Railway Docs](https://docs.railway.app)
-   [Railway CLI](https://docs.railway.app/develop/cli)
-   [Dockerfile Best Practices](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
