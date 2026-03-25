#!/bin/bash
# Start the local ML inference server (Mac/Linux)

cd "$(dirname "$0")"

echo "Starting Itinerary ML Server on http://localhost:5050"
echo ""
echo "Modes: AI_MODE=ollama (default) or AI_MODE=transformers"
echo "For trained model: AI_MODE=transformers python -m uvicorn app:app --host 0.0.0.0 --port 5050"
echo ""
echo "Web app can connect from http://localhost:8081"
echo ""

python -m uvicorn app:app --host 0.0.0.0 --port 5050
