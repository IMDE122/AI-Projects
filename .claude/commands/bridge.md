#!/bin/bash
# /bridge - Start IMDE Browser Bridge server

BRIDGE_DIR="$HOME/imde-browser-bridge"

if [ ! -d "$BRIDGE_DIR" ]; then
    echo "❌ Bridge directory not found at $BRIDGE_DIR"
    exit 1
fi

cd "$BRIDGE_DIR"

# Kill any existing server on port 8765
EXISTING_PID=$(lsof -ti :8765 2>/dev/null)
if [ -n "$EXISTING_PID" ]; then
    echo "🔄 Stopping existing server on port 8765 (PID: $EXISTING_PID)..."
    kill "$EXISTING_PID" 2>/dev/null
    sleep 1
fi

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 18+ required (found $NODE_VERSION)"
    exit 1
fi

# Install dependencies if needed
if [ ! -d "server/node_modules" ]; then
    echo "📦 Installing dependencies..."
    cd server && npm install && cd ..
fi

echo "🚀 Starting IMDE Browser Bridge..."
echo "📁 Bridge directory: $BRIDGE_DIR"
echo "✅ Node.js $(node --version)"

# Check IMDE ecosystem
IMDE_PATH="$HOME/.claude/imde-ecosystem"
if [ -d "$IMDE_PATH" ]; then
    echo "✅ IMDE Ecosystem found at $IMDE_PATH"
else
    echo "⚠️  IMDE Ecosystem not found at $IMDE_PATH"
    echo "   Some features may not work"
fi

echo ""
echo "🌐 Starting server on port 8765..."
echo "📱 Open in browser: http://localhost:8765"
echo "🔌 WebSocket: ws://localhost:8765"
echo ""
echo "Press Ctrl+C to stop"
echo ""

# Start server
exec node server/index.js