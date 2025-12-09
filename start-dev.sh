#!/bin/bash
# Colors
RED='\033[0;31m'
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

# Create logs directory
mkdir -p "$LOGS_DIR"

# Cleanup function
cleanup() {
  echo ""
  echo -e "${YELLOW}🛑 Shutting down services...${NC}"
  
  # Kill backend
  if [ ! -z "$BACKEND_PID" ] && kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${YELLOW}   Stopping backend (PID: $BACKEND_PID)...${NC}"
    kill $BACKEND_PID 2>/dev/null
    wait $BACKEND_PID 2>/dev/null
  fi
  
  # Kill ngrok
  if [ ! -z "$NGROK_PID" ] && kill -0 $NGROK_PID 2>/dev/null; then
    echo -e "${YELLOW}   Stopping ngrok (PID: $NGROK_PID)...${NC}"
    kill $NGROK_PID 2>/dev/null
    wait $NGROK_PID 2>/dev/null
  fi
  
  # Kill any remaining processes
  pkill -f "npm start" 2>/dev/null || true
  pkill -f ngrok 2>/dev/null || true
  
  echo -e "${GREEN}✅ All services stopped${NC}"
  exit 0
}

# Register cleanup on script exit
trap cleanup EXIT INT TERM

# Function to check and handle port 3000
check_port_3000() {
  if lsof -i :3000 > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Port 3000 is already in use by the following processes:${NC}"
    lsof -i :3000
    echo ""
    read -p "Do you want to kill these processes? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
      echo -e "${YELLOW}Killing processes on port 3000...${NC}"
      lsof -ti :3000 | xargs kill -9
      echo -e "${GREEN}✓ Processes killed${NC}"
    else
      echo -e "${RED}❌ Port 3000 is in use. Exiting.${NC}"
      exit 1
    fi
  fi
}

echo -e "${BLUE}🚀 Starting Music Match project${NC}"

# Check port 3000
check_port_3000

# Kill existing processes
echo -e "${YELLOW}🧹 Cleaning up existing processes...${NC}"
pkill -f "npm start" || true
pkill -f ngrok || true
pm2 delete backend 2>/dev/null || true
pm2 kill 2>/dev/null || true
sleep 2
echo -e "${GREEN}✓ Cleanup complete${NC}"

# Start ngrok
echo -e "${YELLOW}🔗 Starting ngrok...${NC}"
ngrok http 3000 > "$LOGS_DIR/ngrok.log" 2>&1 &
NGROK_PID=$!
sleep 10

# Get ngrok URL
NGROK_URL=$(curl -s http://localhost:4040/api/tunnels 2>/dev/null | grep -o '"public_url":"https://[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$NGROK_URL" ]; then
  echo -e "${RED}❌ Error: ngrok failed to start${NC}"
  cat "$LOGS_DIR/ngrok.log"
  exit 1
fi

echo -e "${GREEN}✓ ngrok started: $NGROK_URL${NC}"

# Update .env
echo -e "${YELLOW}📝 Updating .env...${NC}"
sed -i '' "s|^SPOTIFY_REDIRECT_URI=.*|SPOTIFY_REDIRECT_URI=$NGROK_URL/callback|" "$BACKEND_DIR/.env"
echo -e "${GREEN}✓ .env updated${NC}"

# Update config.ts
echo -e "${YELLOW}📝 Updating config.ts...${NC}"
if sed -i '' "s|export const backendUrl = '[^']*'|export const backendUrl = '$NGROK_URL'|g" "$FRONTEND_DIR/constants/config.ts" 2>/dev/null; then
  echo -e "${GREEN}✓ config.ts updated${NC}"
else
  echo -e "${YELLOW}⚠️  config.ts not found (optional)${NC}"
fi

echo ""
echo -e "${GREEN}✅ Configuration ready!${NC}"
echo ""
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}📍 URLs:${NC}"
echo -e "   Frontend:  ${GREEN}http://localhost:8081${NC}"
echo -e "   Backend:   ${GREEN}http://localhost:3000${NC}"
echo -e "   ngrok:     ${GREEN}$NGROK_URL${NC}"
echo ""
echo -e "${BLUE}📋 View Backend Logs:${NC}"
echo -e "   ${CYAN}tail -f $LOGS_DIR/backend.log${NC}"
echo ""
echo -e "${BLUE}💡 Or open in new terminal:${NC}"
echo -e "   ${CYAN}open -a Terminal \"$LOGS_DIR/backend.log\"${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Start Backend
echo -e "${YELLOW}📦 Starting backend...${NC}"
cd "$BACKEND_DIR"
npm run dev > "$LOGS_DIR/backend.log" 2>&1 &
BACKEND_PID=$!

echo ""
echo -e "${YELLOW}🔐 Process IDs:${NC}"
echo "   Backend:  $BACKEND_PID"
echo "   ngrok:    $NGROK_PID"
echo ""

# Wait for backend to start
echo -e "${YELLOW}⏳ Waiting for backend to initialize...${NC}"
sleep 3

# Show first few lines of backend log
echo ""
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}📄 Backend Log (first 10 lines):${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
head -n 10 "$LOGS_DIR/backend.log" 2>/dev/null || echo "Waiting for logs..."
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

echo -e "${GREEN}✅ Backend is running!${NC}"
echo -e "${YELLOW}📱 Starting frontend in foreground...${NC}"
echo ""
echo -e "${BLUE}💡 Tip: Open another terminal and run:${NC}"
echo -e "   ${CYAN}tail -f $LOGS_DIR/backend.log${NC}"
echo ""

# Start Frontend in foreground
cd "$FRONTEND_DIR"
npm start