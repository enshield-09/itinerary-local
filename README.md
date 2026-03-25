# Itinerary App

A cross-platform travel itinerary app built with [Expo](https://expo.dev) and [React Native](https://reactnative.dev). Plan trips, browse curated packages, generate AI-powered itineraries, and save trips to Firebase.

**Runs on:** iOS, Android, and **web** (laptop/desktop browser).

---

## Features

- **Discover** – Curated trip packages, search, and popular destinations  
- **Create trip** – Pick destination, dates, travelers, budget, attractions  
- **Itinerary generation** – Gemini API, or a **local ML server** (Ollama / fine-tuned model)  
- **My trips** – Trips stored in Firestore (signed-in users)  
- **Trip details** – Daily plan, hotels, flight/hotel links, notes, map (native; web shows a placeholder)

---

## Tech stack

| Layer | Tech |
|--------|------|
| App | Expo ~54, Expo Router, React 19, React Native |
| Backend / auth | Firebase (Auth, Firestore) |
| Optional AI | Google Gemini (`@google/generative-ai`) |
| Local AI | Python FastAPI server (`server/`) + Ollama or Hugging Face |
| Training | `training/` – data prep + LoRA fine-tuning |

---

## Prerequisites

- **Node.js** (LTS) and **npm**
- **Python 3.10+** (only for the local ML server and training)

---

## Quick start

```bash
git clone <your-repo-url>
cd itinerary-main
npm install
```

### Run on phone / simulator

```bash
npx expo start
```

Then press `i` (iOS), `a` (Android), or scan the QR code with Expo Go.

### Run in the browser (web)

```bash
npm run web
```

Open **http://localhost:8081** (or the URL Expo prints).

If the dev server hangs, try:

```bash
npx expo start --web --clear
```

---

## Environment variables

Copy the example file and fill in keys:

```bash
cp .env.example .env
```

| Variable | Purpose |
|----------|---------|
| `EXPO_PUBLIC_GOOGLE_PLACES_API_KEY` | Place search, photos, maps-related features |
| `EXPO_PUBLIC_USE_LOCAL_MODEL` | `true` to use the local ML server for generation |
| `EXPO_PUBLIC_LOCAL_AI_URL` | Default `http://localhost:5050` (ML server) |
| `EXPO_PUBLIC_GEMINI_API_KEY` | Used when **not** using local model |

**Note:** On Android emulator, use `http://10.0.2.2:5050` for the local server URL. On a physical device, use your computer’s LAN IP.

---

## Local ML server (optional)

Trip generation can call a **local** API instead of Gemini.

1. Install server deps:

   ```bash
   cd server
   pip install -r requirements.txt
   ```

2. **Ollama** (simplest): install [Ollama](https://ollama.ai), then `ollama pull llama3.2`, and start the server:

   ```bash
   python -m uvicorn app:app --host 0.0.0.0 --port 5050
   ```

   Port **5050** avoids macOS **AirPlay** reserving port 5000.

3. Start the app pointed at local AI:

   ```bash
   npm run web:local
   ```

More detail: [`server/README.md`](server/README.md).

---

## Train the itinerary model (optional)

```bash
cd training
pip install -r requirements.txt
python prepare_data.py
CUDA_VISIBLE_DEVICES="" python train.py   # CPU-friendly on Mac
```

See [`training/README.md`](training/README.md).  
Windows: `training\run_training.bat`.

---

## Scripts (npm)

| Command | Description |
|---------|-------------|
| `npm start` | Expo dev server |
| `npm run web` | Web only |
| `npm run web:local` | Web + env for local ML URL |
| `npm run android` / `npm run ios` | Native run (dev build) |
| `npm run lint` | ESLint |

---

## Project layout

```
app/                 # Screens & routes (Expo Router)
components/          # UI components
configs/             # Firebase, AI (Gemini / local)
constants/           # Theme, trip options, packages
context/             # React context (theme, trip data)
server/              # FastAPI local inference
training/            # Data + fine-tuning scripts
```

---

## Troubleshooting

- **Web won’t start** – Run `cd` and `npm run web` on **separate** lines; use `npx expo start --web --clear` if Metro is stuck.  
- **Port in use** – ML server uses **5050** by default.  
- **Maps on web** – Map screen shows a placeholder on web; full map is for native builds.

---

## License

Private / unlicensed unless you add a `LICENSE` file.

---

## Learn more

- [Expo documentation](https://docs.expo.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
