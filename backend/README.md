# Music Match Backend

Express.js backend for Music Match - a music taste matching platform with Spotify integration.

## Quick Start

```bash
npm install
npm start
```

## Test Data Commands

```bash
npm run seed              # Create 8 test users with matches
npm run seed:reset        # Reset and create new test data
npm run seed:reset-only   # Delete test data only
npm run seed:custom 15    # Create 15 test users
```

All test users are isolated from real Spotify users.

## Project Structure

```
backend/
├── app.js
├── models/              # MongoDB schemas
├── routes/              # API endpoints
├── lib/                 # Business logic
├── middleware/          # Authentication
└── scripts/             # Test data seeding
```
