#!/bin/bash
# Full pipeline: prepare data -> train model
# On Mac with MPS OOM: export PYTORCH_MPS_HIGH_WATERMARK_RATIO=0.0
# Or use CPU: export CUDA_VISIBLE_DEVICES=""

set -e
cd "$(dirname "$0")"

echo "=== Step 1: Preparing training data ==="
python prepare_data.py

echo ""
echo "=== Step 2: Training model (this may take 15-45 min) ==="
python train.py

echo ""
echo "=== Done! Model saved to training/output_model/ ==="
echo "To use: Update server/app.py to load from this path, or export to Ollama"
