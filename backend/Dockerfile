# Base image
FROM node:24 AS base
WORKDIR /app
COPY package*.json ./

# Dependencies
FROM base AS deps
RUN npm ci

# Dev image
FROM base AS dev
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm install -g pm2 && adduser --disabled-password --gecos "" appuser && chown -R appuser /app
USER appuser
EXPOSE 3000
CMD ["npx", "pm2-runtime", "start", "./bin/www", "--watch", "--name", "backend"]
