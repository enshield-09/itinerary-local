#!/usr/bin/env python3
"""
Train the itinerary model locally using the prepared data.
Uses Hugging Face Transformers + PEFT (LoRA) for efficient fine-tuning.

Requirements: pip install transformers datasets peft accelerate torch
"""

import json
import os
from pathlib import Path

from datasets import Dataset
from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    TrainingArguments,
    Trainer,
    DataCollatorForLanguageModeling,
)
from peft import LoraConfig, get_peft_model, TaskType

# Paths
TRAINING_DIR = Path(__file__).parent
DATA_FILE = TRAINING_DIR / "training_data.jsonl"
OUTPUT_DIR = TRAINING_DIR / "output_model"
OUTPUT_DIR.mkdir(exist_ok=True)

# Model - gpt2-medium (355M) for better quality; distilgpt2 (82M) if low memory
BASE_MODEL = os.getenv("BASE_MODEL", "distilgpt2")


def load_training_data():
    """Load prompt/completion pairs and format for causal LM."""
    examples = []
    with open(DATA_FILE, encoding="utf-8") as f:
        for line in f:
            if line.strip():
                ex = json.loads(line)
                examples.append(ex)

    # Format: "prompt" + "completion" as single text for causal LM
    texts = []
    for ex in examples:
        text = ex["prompt"] + "\n\n" + ex["completion"]
        texts.append(text)

    return Dataset.from_dict({"text": texts})


def main():
    if not DATA_FILE.exists():
        print(f"Run prepare_data.py first. Expected: {DATA_FILE}")
        return

    print(f"Loading base model: {BASE_MODEL}")
    tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL)
    model = AutoModelForCausalLM.from_pretrained(BASE_MODEL)

    # Add pad token if missing (GPT-2 doesn't have one)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token
        model.config.pad_token_id = model.config.eos_token_id

    # LoRA for efficient fine-tuning
    lora_config = LoraConfig(
        r=8,
        lora_alpha=32,
        target_modules=["c_attn", "c_proj"] if "gpt2" in BASE_MODEL else ["q_proj", "v_proj"],
        lora_dropout=0.1,
        bias="none",
        task_type=TaskType.CAUSAL_LM,
    )
    model = get_peft_model(model, lora_config)
    model.print_trainable_parameters()

    dataset = load_training_data()
    print(f"Training examples: {len(dataset)}")

    def tokenize(examples):
        return tokenizer(
            examples["text"],
            truncation=True,
            max_length=1024,
            padding="max_length",
            return_tensors=None,
        )

    tokenized = dataset.map(tokenize, batched=True, remove_columns=["text"])

    training_args = TrainingArguments(
        output_dir=str(OUTPUT_DIR),
        num_train_epochs=5,
        per_device_train_batch_size=1,
        gradient_accumulation_steps=8,
        learning_rate=2e-5,
        warmup_ratio=0.1,
        logging_steps=10,
        save_strategy="epoch",
        fp16=bool(os.getenv("CUDA_VISIBLE_DEVICES")),
    )

    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=tokenized,
        data_collator=DataCollatorForLanguageModeling(tokenizer=tokenizer, mlm=False),
    )

    trainer.train()
    trainer.save_model(str(OUTPUT_DIR))
    tokenizer.save_pretrained(str(OUTPUT_DIR))

    print(f"\nModel saved to {OUTPUT_DIR}")
    print("To use: set MODEL_PATH in server and AI_MODE=transformers")


if __name__ == "__main__":
    main()
