"""
FastAPI backend for Sanskrit-to-English translation inference.
Loads the trained Transformer model and SentencePiece tokenizers,
exposes a /translate endpoint for the Next.js frontend.
"""

import os
import sys
import torch
import sentencepiece as spm
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from contextlib import asynccontextmanager

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from src.model import Seq2SeqTransformer
from src.config import TransformerConfig

MODEL_DIR = PROJECT_ROOT / "outputs"
CHECKPOINT_PATH = MODEL_DIR / "checkpoints" / "best_model.pt"
SRC_SP_PATH = MODEL_DIR / "sp_models" / "src_sn.model"
TGT_SP_PATH = MODEL_DIR / "sp_models" / "tgt_en.model"

model = None
src_sp = None
tgt_sp = None
device = None


def load_model():
    global model, src_sp, tgt_sp, device

    if not CHECKPOINT_PATH.exists():
        raise FileNotFoundError(
            f"Model checkpoint not found at {CHECKPOINT_PATH}. "
            "Please train the model first using run_pipeline.py."
        )
    if not SRC_SP_PATH.exists() or not TGT_SP_PATH.exists():
        raise FileNotFoundError(
            "SentencePiece tokenizer models not found. "
            "Please run the training pipeline first."
        )

    device = "cuda" if torch.cuda.is_available() else "cpu"

    src_sp = spm.SentencePieceProcessor()
    src_sp.load(str(SRC_SP_PATH))

    tgt_sp = spm.SentencePieceProcessor()
    tgt_sp.load(str(TGT_SP_PATH))

    checkpoint = torch.load(str(CHECKPOINT_PATH), map_location=device, weights_only=False)

    # The checkpoint saves the config as a TransformerConfig dataclass under "model_cfg"
    if "model_cfg" in checkpoint:
        cfg = checkpoint["model_cfg"]
    else:
        cfg = TransformerConfig()

    model = Seq2SeqTransformer(cfg)
    model.load_state_dict(checkpoint["model_state_dict"])
    model.to(device)
    model.eval()

    param_count = sum(p.numel() for p in model.parameters())
    print(f"Model loaded: {param_count:,} parameters on {device}")


def decode_ids(ids, sp, eos_id=2):
    tokens = []
    for id_ in ids:
        if id_ == eos_id:
            break
        if id_ > 3:
            tokens.append(id_)
    return sp.decode(tokens)


def translate(text: str, method: str = "greedy", max_len: int = 128) -> str:
    if model is None:
        raise RuntimeError("Model not loaded")

    src_ids = src_sp.encode(text, out_type=int)
    src_ids = [1] + src_ids[:max_len - 2] + [2]  # BOS + tokens + EOS
    src_tensor = torch.tensor([src_ids], dtype=torch.long, device=device)

    with torch.no_grad():
        if method == "beam":
            pred = model.beam_decode(src_tensor, beam_size=5, max_len=max_len, length_penalty=0.6)
        else:
            pred = model.greedy_decode(src_tensor, max_len=max_len)

    pred_ids = pred[0].cpu().tolist()
    return decode_ids(pred_ids, tgt_sp)


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        load_model()
        print("Translation API ready.")
    except FileNotFoundError as e:
        print(f"WARNING: {e}")
        print("The /translate endpoint will return errors until the model is available.")
    yield


app = FastAPI(
    title="Sanskrit NMT API",
    description="Sanskrit-to-English Neural Machine Translation",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TranslateRequest(BaseModel):
    text: str
    method: str = "greedy"


class TranslateResponse(BaseModel):
    translation: str
    method: str
    source: str


@app.post("/translate", response_model=TranslateResponse)
async def translate_endpoint(req: TranslateRequest):
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Ensure the checkpoint exists at outputs/checkpoints/best_model.pt",
        )

    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Input text cannot be empty.")

    try:
        result = translate(req.text.strip(), method=req.method)
        return TranslateResponse(
            translation=result,
            method=req.method,
            source=req.text.strip(),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Translation error: {str(e)}")


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "device": str(device) if device else None,
    }
