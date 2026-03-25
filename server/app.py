"""
Local ML Inference Server for Itinerary Generation

Supports:
1. Ollama (run: ollama run llama3.2) - no training needed
2. Hugging Face Transformers - for your custom trained model

Start: python -m uvicorn app:app --reload --host 0.0.0.0 --port 5000
"""

import os
import json
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List

app = FastAPI(title="Itinerary ML Server")

# CORS for web app (localhost:8081, etc.) and laptop/Windows
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Set to "ollama" or "transformers" (for custom model)
MODE = os.getenv("AI_MODE", "ollama")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")


class GenerateRequest(BaseModel):
    prompt: str
    trip_data: Optional[dict] = None


class GenerateResponse(BaseModel):
    response: str
    model: str = "local"


@app.get("/health")
async def health():
    return {"status": "ok", "mode": MODE}


@app.post("/generate", response_model=GenerateResponse)
async def generate(req: GenerateRequest):
    if MODE == "ollama":
        return await _generate_ollama(req)
    elif MODE == "transformers":
        return await _generate_transformers(req)
    else:
        raise HTTPException(400, f"Unknown AI_MODE: {MODE}")


async def _generate_ollama(req: GenerateRequest) -> GenerateResponse:
    """Use Ollama for inference. Run: ollama run llama3.2 (or your fine-tuned model)"""
    model_name = os.getenv("OLLAMA_MODEL", "llama3.2")
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            r = await client.post(
                f"{OLLAMA_URL}/api/generate",
                json={
                    "model": model_name,
                    "prompt": req.prompt,
                    "stream": False,
                    "options": {
                        "temperature": 0.7,
                        "num_predict": 8192,
                    },
                },
            )
            r.raise_for_status()
            data = r.json()
            text = data.get("response", "")
            return GenerateResponse(response=text, model=model_name)
    except httpx.ConnectError:
        raise HTTPException(
            503,
            f"Cannot connect to Ollama at {OLLAMA_URL}. Run: ollama serve && ollama run {model_name}",
        )
    except Exception as e:
        raise HTTPException(500, str(e))


# Cached model for transformers mode
_transformers_model = None
_transformers_tokenizer = None


async def _generate_transformers(req: GenerateRequest) -> GenerateResponse:
    """Use locally trained model from training/output_model/"""
    global _transformers_model, _transformers_tokenizer

    try:
        from transformers import AutoModelForCausalLM, AutoTokenizer
        from peft import PeftModel
    except ImportError:
        raise HTTPException(
            500,
            "Install: pip install transformers torch peft",
        )

    model_path = os.getenv("MODEL_PATH")
    if not model_path:
        # Default: use trained model from training/output_model
        script_dir = os.path.dirname(os.path.abspath(__file__))
        default_path = os.path.join(script_dir, "..", "training", "output_model")
        model_path = default_path if os.path.exists(default_path) else None

    if not model_path or not os.path.exists(model_path):
        raise HTTPException(
            503,
            f"No trained model at {model_path or 'training/output_model'}. Run: cd training && python prepare_data.py && python train.py",
        )

    if _transformers_model is None:
        tokenizer = AutoTokenizer.from_pretrained(model_path)
        # Load base model + PEFT adapter (from train.py output)
        adapter_config = os.path.join(model_path, "adapter_config.json")
        if os.path.exists(adapter_config):
            import json as _json
            with open(adapter_config) as f:
                cfg = _json.load(f)
            base_name = cfg.get("base_model_name_or_path", "gpt2-medium")
            base = AutoModelForCausalLM.from_pretrained(base_name)
            model = PeftModel.from_pretrained(base, model_path)
        else:
            model = AutoModelForCausalLM.from_pretrained(model_path)
        if tokenizer.pad_token is None:
            tokenizer.pad_token = tokenizer.eos_token
        _transformers_model = model
        _transformers_tokenizer = tokenizer

    # GPT-2/distilgpt2 max position is 1024 - truncate to leave room for generation
    inputs = _transformers_tokenizer(
        req.prompt,
        return_tensors="pt",
        truncation=True,
        max_length=400,
    )
    outputs = _transformers_model.generate(
        **inputs,
        max_new_tokens=600,
        temperature=0.8,
        do_sample=True,
        top_p=0.9,
        pad_token_id=_transformers_tokenizer.pad_token_id,
        eos_token_id=_transformers_tokenizer.eos_token_id,
    )
    new_tokens = outputs[0][inputs["input_ids"].shape[1]:]
    text = _transformers_tokenizer.decode(new_tokens, skip_special_tokens=True)

    return GenerateResponse(response=text.strip(), model="local-trained")
