#!/bin/bash
# IMDE Browser Bridge - Startup Script

set -e

BRIDGE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVER_DIR="$BRIDGE_DIR/server"

echo "🚀 Starting IMDE Browser Bridge..."
echo "📁 Bridge directory: $BRIDGE_DIR"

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

echo "✅ Node.js $(node --version)"

# Install dependencies
cd "$SERVER_DIR"
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check IMDE ecosystem
IMDE_PATH="$HOME/.claude/imde-ecosystem"
if [ -d "$IMDE_PATH" ]; then
    echo "✅ IMDE Ecosystem found at $IMDE_PATH"
else
    echo "⚠️  IMDE Ecosystem not found at $IMDE_PATH"
    echo "   Some features may not work"
fi

# Start server
echo ""
echo "🌐 Starting server on port 8765..."
echo "📱 Open in browser: http://localhost:8765"
echo "🔌 WebSocket: ws://localhost:8765"
echo ""
echo "Press Ctrl+C to stop"
echo ""

node index.js