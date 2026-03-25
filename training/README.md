# Training the Itinerary Model Locally

Uses your app's package data to train a local ML model for itinerary generation.

Works on **Windows**, **Mac**, and **Linux**.

## Quick Start

```bash
cd training
pip install -r requirements.txt
python prepare_data.py   # Uses data from training/data/
python train.py         # Fine-tunes distilgpt2 (~15 min on CPU)
```

Or run the full pipeline:
- **Mac/Linux**: `./run_training.sh`
- **Windows**: `run_training.bat`

**On Mac with MPS memory errors:** Use CPU instead:
```bash
CUDA_VISIBLE_DEVICES="" python train.py
```

**Low memory (8GB RAM):** Use smaller model:
```bash
BASE_MODEL=distilgpt2 python train.py
```

## Data Sources

- **training/data/packages.json** – Trip packages from your app (Bali, Paris, Dubai, etc.)
- **training/data/activity_templates.json** – Hotels and activities per destination

`prepare_data.py` generates 60+ (prompt, completion) pairs with full itinerary JSON.

## Using the Trained Model

1. Start the server with transformers mode:
   ```bash
   cd server
   AI_MODE=transformers python -m uvicorn app:app --host 0.0.0.0 --port 5000
   ```

2. The server auto-loads from `training/output_model/` when it exists.

3. Configure the app: `.env` with `EXPO_PUBLIC_USE_LOCAL_MODEL=true`

## Expected Output Format

The model produces JSON matching `constants/Options.js`:

```json
{
  "travel_plan": {
    "location": "Paris, France",
    "duration": "3 Days, 3 Nights",
    "traveler_type": "Couple",
    "budget": "Moderate",
    "flight_details": { "origin": "...", "destination": "...", "booking_url": "..." },
    "hotels": [{ "name": "...", "address": "...", "image_url": "...", ... }],
    "daily_plan": [{ "day": 1, "activities": [...] }]
  }
}
```

## Adding More Data

- Edit `training/data/packages.json` to add destinations
- Edit `training/data/activity_templates.json` for hotels/activities per location
- Re-run `prepare_data.py` and `train.py`
