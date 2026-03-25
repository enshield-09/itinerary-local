# Local ML Inference Server

This server runs your locally trained (or base) ML model for itinerary generation instead of calling the Gemini API.

Works on **Windows**, **Mac**, and **Linux**.

## Quick Start (Ollama - No Training)

1. **Install Ollama**: https://ollama.ai

2. **Pull a model**:
   ```bash
   ollama pull llama3.2
   ```

3. **Start this server**:
   ```bash
   cd server
   pip install -r requirements.txt
   python -m uvicorn app:app --host 0.0.0.0 --port 5050
   ```
   **Windows**: Run `start_server.bat` instead.

4. **Configure the app** to use local model:
   - Create `.env` in project root:
     ```
     EXPO_PUBLIC_USE_LOCAL_MODEL=true
     EXPO_PUBLIC_LOCAL_AI_URL=http://localhost:5050
     ```
   - For Android emulator use: `http://10.0.2.2:5050`
   - For physical device use: `http://YOUR_IP:5050` (e.g. `http://192.168.1.100:5050`)

## Using a Fine-Tuned Model

### Option A: Fine-tune with Ollama

1. Create a Modelfile with your custom system prompt / few-shot examples
2. Build: `ollama create my-itinerary -f Modelfile`
3. Set `OLLAMA_MODEL=my-itinerary` when starting the server

### Option B: Hugging Face Transformers

1. Train a model on itinerary JSON examples (see `training/` folder)
2. Export to Hugging Face format
3. Set `AI_MODE=transformers` and `MODEL_PATH=path/to/your-model`
4. Implement model loading in `app.py` `_generate_transformers()`

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| AI_MODE | ollama | `ollama` or `transformers` |
| OLLAMA_URL | http://localhost:11434 | Ollama API URL |
| OLLAMA_MODEL | llama3.2 | Model name in Ollama |
| MODEL_PATH | - | Path for transformers model |
