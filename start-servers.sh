#!/bin/bash

echo "🚀 Starting backend server on port 5001..."
cd /Users/parthtiwaskar/Desktop/internship1/Server
node index.js &
BACKEND_PID=$!

echo "Waiting 2 seconds for backend to start..."
sleep 2

echo "🚀 Starting frontend server..."
cd /Users/parthtiwaskar/Desktop/internship1/parthsapp
npm run dev &
FRONTEND_PID=$!

echo "✅ Both servers started:"
echo "   Backend PID: $BACKEND_PID"
echo "   Frontend PID: $FRONTEND_PID"
echo ""
echo "Backend: http://localhost:5001"
echo "Frontend: http://localhost:5173 (or next available port)"
echo ""
echo "Press Ctrl+C to stop all servers"

# Keep script running
wait
