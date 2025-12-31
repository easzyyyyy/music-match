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
RUN adduser --disabled-password --gecos "" appuser && chown -R appuser /app
USER appuser
EXPOSE 3000
CMD ["node", "--watch", "./bin/www"]
