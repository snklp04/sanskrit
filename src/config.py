"""
Central configuration for the Sanskrit-English Translation pipeline.
All hyperparameters and paths are defined here for reproducibility.
"""

import os
import torch
from dataclasses import dataclass, field
from pathlib import Path


@dataclass
class DataConfig:
    base_dir: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
    train_src: str = field(default=None)
    train_tgt: str = field(default=None)
    dev_src: str = field(default=None)
    dev_tgt: str = field(default=None)
    test_src: str = field(default=None)
    test_tgt: str = field(default=None)
    max_seq_len: int = 128
    min_seq_len: int = 1
    src_lang: str = "sn"
    tgt_lang: str = "en"

    def __post_init__(self):
        self.train_src = os.path.join(self.base_dir, f"train.{self.src_lang}")
        self.train_tgt = os.path.join(self.base_dir, f"train.{self.tgt_lang}")
        self.dev_src = os.path.join(self.base_dir, f"dev.{self.src_lang}")
        self.dev_tgt = os.path.join(self.base_dir, f"dev.{self.tgt_lang}")
        self.test_src = os.path.join(self.base_dir, f"test.{self.src_lang}")
        self.test_tgt = os.path.join(self.base_dir, f"test.{self.tgt_lang}")


@dataclass
class TransformerConfig:
    d_model: int = 256
    nhead: int = 8
    num_encoder_layers: int = 3
    num_decoder_layers: int = 3
    dim_feedforward: int = 512
    dropout: float = 0.1
    vocab_size_src: int = 16000
    vocab_size_tgt: int = 16000
    pad_idx: int = 0
    bos_idx: int = 1
    eos_idx: int = 2
    unk_idx: int = 3
    max_seq_len: int = 128
    label_smoothing: float = 0.1


@dataclass
class TrainingConfig:
    batch_size: int = 64
    num_epochs: int = 30
    learning_rate: float = 5e-4
    warmup_steps: int = 2000
    grad_clip: float = 1.0
    patience: int = 5
    seed: int = 42
    num_workers: int = 2
    device: str = field(default=None)
    output_dir: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "outputs")
    checkpoint_dir: str = field(default=None)
    log_interval: int = 100
    eval_interval: int = 1
    beam_size: int = 5
    length_penalty: float = 0.6

    def __post_init__(self):
        if self.device is None:
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.checkpoint_dir = os.path.join(self.output_dir, "checkpoints")
        os.makedirs(self.output_dir, exist_ok=True)
        os.makedirs(self.checkpoint_dir, exist_ok=True)


@dataclass
class FineTuneConfig:
    model_name: str = "facebook/mbart-large-50-many-to-many-mmt"
    src_lang_code: str = "hi_IN"  # closest available proxy for Sanskrit in mBART
    tgt_lang_code: str = "en_XX"
    max_length: int = 128
    batch_size: int = 8
    num_epochs: int = 5
    learning_rate: float = 2e-5
    warmup_ratio: float = 0.1
    weight_decay: float = 0.01
    fp16: bool = True
    gradient_accumulation_steps: int = 4
    device: str = field(default=None)
    output_dir: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "outputs", "mbart_finetuned")

    def __post_init__(self):
        if self.device is None:
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
        os.makedirs(self.output_dir, exist_ok=True)
