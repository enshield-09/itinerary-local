# 🚀 Windows Setup Guide — Itinerary AI

> **Send your friend this file!** Follow steps **1 → 4** in order.

---

## Prerequisites (install once)

| Tool | Download | Notes |
|------|----------|-------|
| **Node.js LTS** | https://nodejs.org | Check ✅ *"Add to PATH"* |
| **Python 3.10+** | https://www.python.org/downloads/ | Check ✅ *"Add Python to PATH"* |
| **Git** (optional) | https://git-scm.com | Only if cloning from GitHub |

---

## Step 1 — Get the project

**Option A – From a zip file (shared by your friend)**
1. Unzip the file somewhere, e.g. `C:\Users\YourName\itinerary-main`
2. Open the folder

**Option B – Clone from GitHub**
```
git clone <repo-url>
cd itinerary-main
```

---

## Step 2 — One-click setup

Double-click **`setup.bat`** in the project root.

This will:
- Install all Node.js packages (`npm install`)
- Create Python virtual environments for the server and training
- Install all Python packages
- Copy `.env.example` → `.env`

> ⚠️ **First run may take 5–10 minutes** (downloading Python packages including PyTorch).

---

## Step 3 — Train the AI model

Double-click **`training\train.bat`**

- Automatically uses your **NVIDIA GPU** if available (much faster!)
- Falls back to CPU if no GPU detected (~40 min on CPU, ~5–15 min on GPU)
- Saves the trained model to `training\output_model\`

> This step is optional if you want to use **Ollama** (see below) or the Gemini API instead.

---

## Step 4 — Run the app

You need **two terminal windows** (or two .bat files) running simultaneously:

### Window 1 — AI Server
Double-click **`server\start_server.bat`**

- Auto-uses your trained model if `training\output_model\` exists
- Falls back to Ollama mode otherwise
- Runs on `http://localhost:5050`

### Window 2 — Web App
Double-click **`run_web.bat`**

- Starts the Expo web app
- Open your browser at **http://localhost:8081**

---

## Environment Variables (optional)

Open `.env` and fill in any keys you need:

```env
# Use local AI model (true) or Gemini API (false)
EXPO_PUBLIC_USE_LOCAL_MODEL=true
EXPO_PUBLIC_LOCAL_AI_URL=http://localhost:5050

# Only needed if USE_LOCAL_MODEL=false
# EXPO_PUBLIC_GEMINI_API_KEY=your_key_here

# Optional: Google Places for images/search
# EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=your_key_here
```

---

## Alternative: Use Ollama (no training needed)

If you just want to skip training and use a ready-made LLM:

1. Install **Ollama**: https://ollama.ai
2. Pull a model: `ollama pull llama3.2`
3. Run: `ollama serve`
4. Start the server with: `server\start_server.bat` (Ollama mode is default when no trained model found)

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `node: not found` | Install Node.js and restart terminal |
| `python: not found` | Install Python and check "Add to PATH" |
| Port 8081 in use | Run `npx expo start --web --port 8082` |
| Port 5050 in use | Edit `start_server.bat` to use 5051 and update `.env` |
| Slow training on CPU | Get a GPU or use Ollama instead |
| `CUDA out of memory` | Set `BASE_MODEL=distilgpt2` before running `train.bat` |
| White screen in browser | Open browser console (F12), check for errors |

---

## Project structure

```
itinerary-main/
├── setup.bat           ← Run this first!
├── run_web.bat         ← Start web app
├── app/                ← Expo Router screens
├── components/         ← UI components
├── server/
│   ├── start_server.bat  ← Start AI server
│   └── app.py            ← FastAPI server
└── training/
    ├── train.bat         ← Train the model
    ├── train.py          ← Training script
    └── output_model/     ← Generated after training
```
