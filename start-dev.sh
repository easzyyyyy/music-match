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

# Cleanup on exit
trap "pkill -f ngrok; exit" EXIT INT TERM

echo -e "${BLUE}🚀 Starting Music Match${NC}\n"

# 1. Close ports and PM2
echo -e "${YELLOW}🧹 Cleaning up...${NC}"
pm2 delete all 2>/dev/null || true
pm2 kill 2>/dev/null || true
lsof -ti :3000 | xargs kill -9 2>/dev/null || true
pkill -f ngrok 2>/dev/null || true
sleep 2
echo -e "${GREEN}✓ Cleanup done${NC}\n"

# 2. Start ngrok
echo -e "${YELLOW}🔗 Starting ngrok...${NC}"
ngrok http 3000 > "$LOGS_DIR/ngrok.log" 2>&1 &
sleep 10

NGROK_URL=$(curl -s http://localhost:4040/api/tunnels | grep -o '"public_url":"https://[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$NGROK_URL" ]; then
  echo -e "${RED}❌ ngrok failed${NC}"
  exit 1
fi

echo -e "${GREEN}✓ ngrok: $NGROK_URL${NC}\n"

# 3. Update config files
echo -e "${YELLOW}📝 Updating config...${NC}"
sed -i '' "s|^SPOTIFY_REDIRECT_URI=.*|SPOTIFY_REDIRECT_URI=$NGROK_URL/callback|" "$BACKEND_DIR/.env"
sed -i '' "s|export const backendUrl = '[^']*'|export const backendUrl = '$NGROK_URL'|g" "$FRONTEND_DIR/constants/config.ts" 2>/dev/null
echo -e "${GREEN}✓ Config updated${NC}\n"

# 4. Start backend
echo -e "${YELLOW}📦 Starting backend...${NC}"
cd "$BACKEND_DIR"
npm run dev > /dev/null 2>&1 &
BACKEND_PID=$!
sleep 3
echo -e "${GREEN}✓ Backend running${NC}\n"

# 5. Display info
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}📍 URLs:${NC}"
echo -e "   Frontend:  ${GREEN}http://localhost:8081${NC}"
echo -e "   Backend:   ${GREEN}http://localhost:3000${NC}"
echo -e "   ngrok:     ${GREEN}$NGROK_URL${NC}"
echo ""
echo -e "${BLUE}📋 Backend logs:${NC}"
echo -e "   ${CYAN}tail -f ~/.pm2/logs/backend-*.log${NC}"
echo ""
echo -e "${BLUE}🔐 PIDs:${NC} Backend: $BACKEND_PID"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

# 6. Start frontend
echo -e "${YELLOW}📱 Starting frontend...${NC}\n"
cd "$FRONTEND_DIR"
npm start
