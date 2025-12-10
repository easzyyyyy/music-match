#!/bin/bash

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Paths
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$PROJECT_ROOT/frontend"
BACKEND_DIR="$PROJECT_ROOT/backend"
LOGS_DIR="$PROJECT_ROOT/.logs"
mkdir -p "$LOGS_DIR"

# Graceful shutdown
shutdown_all() {
    echo -e "\n\033[1;33mShutting down...\033[0m"

    if [[ -n "$FRONTEND_PID" ]] && ps -p $FRONTEND_PID > /dev/null 2>&1; then
        kill $FRONTEND_PID 2>/dev/null
    fi

    if [[ -n "$BACKEND_PID" ]] && ps -p $BACKEND_PID > /dev/null 2>&1; then
        kill $BACKEND_PID 2>/dev/null
    fi

    pkill -f ngrok 2>/dev/null
    redis-cli shutdown nosave 2>/dev/null

    pm2 delete all 2>/dev/null || true
    pm2 kill 2>/dev/null || true

    echo -e "\033[0;32mAll services stopped cleanly.\033[0m"
    exit 0
}

trap shutdown_all INT EXIT TERM

echo -e "${BLUE}🚀 Starting Music Match${NC}\n"

# Cleanup
echo -e "${YELLOW}🧹 Cleaning up...${NC}"
pm2 delete all 2>/dev/null || true
pm2 kill 2>/dev/null || true
lsof -ti :3000 | xargs kill -9 2>/dev/null || true
pkill -f ngrok 2>/dev/null || true
pkill -f redis-server 2>/dev/null || true
sleep 2
echo -e "${GREEN}✓ Cleanup done${NC}\n"

# Redis
echo -e "${YELLOW}🧠 Starting Redis...${NC}"
redis-server --daemonize yes --logfile "$LOGS_DIR/redis.log"
sleep 1
if ! redis-cli ping | grep -q PONG; then
    echo -e "${RED}❌ Redis failed to start${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Redis running${NC}\n"

# Ngrok
echo -e "${YELLOW}🔗 Starting ngrok...${NC}"
ngrok http 3000 > "$LOGS_DIR/ngrok.log" 2>&1 &
sleep 10
NGROK_URL=$(curl -s http://localhost:4040/api/tunnels | grep -o '"public_url":"https://[^"]*' | head -1 | cut -d'"' -f4)
if [ -z "$NGROK_URL" ]; then
    echo -e "${RED}❌ ngrok failed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ ngrok: $NGROK_URL${NC}\n"

# Config updates
echo -e "${YELLOW}📝 Updating config...${NC}"
sed -i '' "s|^SPOTIFY_REDIRECT_URI=.*|SPOTIFY_REDIRECT_URI=$NGROK_URL/callback|" "$BACKEND_DIR/.env"
sed -i '' "s|export const backendUrl = '[^']*'|export const backendUrl = '$NGROK_URL'|g" "$FRONTEND_DIR/constants/config.ts" 2>/dev/null
echo -e "${GREEN}✓ Config updated${NC}\n"

# Backend
echo -e "${YELLOW}📦 Starting backend...${NC}"
cd "$BACKEND_DIR"
npm run dev > /dev/null 2>&1 &
BACKEND_PID=$!
sleep 3
echo -e "${GREEN}✓ Backend running${NC}\n"

# Info
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}📍 URLs:${NC}"
echo -e "   Frontend:  ${GREEN}http://localhost:8081${NC}"
echo -e "   Backend:   ${GREEN}http://localhost:3000${NC}"
echo -e "   ngrok:     ${GREEN}$NGROK_URL${NC}\n"

echo -e "${BLUE}📋 Backend logs:${NC}"
echo -e "   ${CYAN}tail -f ~/.pm2/logs/backend-*.log${NC}\n"

echo -e "${BLUE}🔐 PIDs:${NC} Backend: $BACKEND_PID"
echo -e "${BLUE}🧠 Redis:${NC} $(pgrep redis-server)"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

# Frontend
echo -e "${YELLOW}📱 Starting frontend...${NC}\n"
cd "$FRONTEND_DIR"
npm start
