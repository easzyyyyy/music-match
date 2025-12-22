# Base image
FROM node:24
WORKDIR /app
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source
COPY . .

# Expose port
EXPOSE 8081

# Start Expo
CMD ["npx", "expo", "start", "--lan", "--clear"]
