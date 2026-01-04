# Base image
FROM node:24-alpine AS base
WORKDIR /app

# Copy package files from backend directory
COPY backend/package*.json ./

# Dependencies for production
FROM base AS deps
RUN npm install --only=production && npm cache clean --force

# Dependencies for development
FROM base AS deps-dev
RUN npm install

# Production image (default target for Railway)
FROM node:24-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

# Copy only production dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy backend source code
COPY backend/ .

# Create non-root user for security
RUN adduser -D -u 1001 appuser && \
    chown -R appuser:appuser /app

USER appuser
EXPOSE 3000

# Health check - Railway uses this
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

CMD ["node", "./bin/www"]

# Dev image - for local development
FROM base AS dev
COPY --from=deps-dev /app/node_modules ./node_modules
COPY backend/ .
RUN adduser -D -u 1001 appuser && chown -R appuser:appuser /app
USER appuser
EXPOSE 3000
CMD ["node", "--watch", "./bin/www"]
