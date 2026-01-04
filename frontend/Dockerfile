# Base image
FROM node:24-alpine AS base
WORKDIR /app

# Copy package files from frontend directory (Railway builds from root)
COPY frontend/package*.json ./

# Dependencies for production
FROM base AS deps
RUN npm install --only=production --workspaces=false && npm cache clean --force

# Dependencies for development
FROM base AS deps-dev
RUN npm install --workspaces=false

# Build stage for web
FROM base AS builder
COPY --from=deps-dev /app/node_modules ./node_modules
COPY frontend/ .
RUN npx expo export -p web

# Production web image (default target for Railway)
FROM nginx:alpine AS production
WORKDIR /usr/share/nginx/html

# Copy built web app
COPY --from=builder /app/dist ./

# Copy custom nginx config
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

# Dev image - for local development (Metro bundler)
FROM base AS dev
COPY --from=deps-dev /app/node_modules ./node_modules
COPY frontend/ .
EXPOSE 8081
CMD ["npx", "expo", "start", "--lan", "--clear"]
