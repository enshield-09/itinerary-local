#!/bin/bash
# Start web app + local ML server (Mac/Linux)
# Opens app at http://localhost:8081

cd "$(dirname "$0")/.."

echo "=== Starting Local ML Server (port 5050) ==="
(cd server && python -m uvicorn app:app --host 0.0.0.0 --port 5050) &
SERVER_PID=$!

sleep 3

echo "=== Starting Web App (port 8081) ==="
echo "Open http://localhost:8081 in your browser"
echo ""
export EXPO_PUBLIC_USE_LOCAL_MODEL=true
export EXPO_PUBLIC_LOCAL_AI_URL=http://localhost:5050
npx expo start --web

kill $SERVER_PID 2>/dev/null
