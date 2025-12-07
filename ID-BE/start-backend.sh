#!/bin/bash

echo "🚀 Starting Avant Space Interiors Backend Services..."

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "❌ MongoDB is not running. Please start MongoDB first."
    echo "   Run: brew services start mongodb-community"
    exit 1
fi

echo "✅ MongoDB is running"

# Start Node Service
echo "📦 Starting Node Service (Port 3001)..."
cd "$(dirname "$0")/node-service"
npm install > /dev/null 2>&1 &
npm run dev &
NODE_PID=$!

# Wait a bit for node service to start
sleep 3

# Start API Gateway
echo "🌐 Starting API Gateway (Port 3000)..."
cd "$(dirname "$0")/api-gateway"
npm install > /dev/null 2>&1 &
npm run dev &
GATEWAY_PID=$!

echo ""
echo "✨ Backend services started!"
echo "   📡 API Gateway: http://localhost:3000"
echo "   📊 Node Service: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop all services"

# Handle cleanup
cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    kill $NODE_PID $GATEWAY_PID 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

# Wait for processes
wait
