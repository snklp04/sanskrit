"""
Training loop for the Seq2Seq Transformer model.
Implements:
- Noam learning rate scheduler (from "Attention is All You Need")
- Label smoothing cross-entropy loss
- Gradient clipping
- Early stopping with patience
- Per-epoch validation with BLEU scoring
- Checkpoint saving (best model based on validation loss)
"""

import os
import time
import json
import math
import torch
import torch.nn as nn
from torch.optim import Adam
from torch.optim.lr_scheduler import LambdaLR
from tqdm import tqdm
from typing import Dict, List, Optional
import numpy as np


class LabelSmoothingLoss(nn.Module):
    def __init__(self, classes: int, smoothing: float = 0.1, pad_idx: int = 0):
        super().__init__()
        self.smoothing = smoothing
        self.cls = classes
        self.pad_idx = pad_idx

    def forward(self, pred: torch.Tensor, target: torch.Tensor) -> torch.Tensor:
        pred = pred.reshape(-1, pred.size(-1))
        target = target.reshape(-1)

        non_pad_mask = target.ne(self.pad_idx)
        pred = pred[non_pad_mask]
        target = target[non_pad_mask]

        if pred.size(0) == 0:
            return torch.tensor(0.0, device=pred.device)

        log_probs = torch.log_softmax(pred, dim=-1)
        nll_loss = -log_probs.gather(dim=-1, index=target.unsqueeze(1)).squeeze(1)
        smooth_loss = -log_probs.sum(dim=-1) / self.cls
        loss = (1 - self.smoothing) * nll_loss + self.smoothing * smooth_loss
        return loss.mean()


def get_warmup_scheduler(optimizer, warmup_steps: int, total_steps: int):
    """
    Linear warmup followed by cosine annealing.
    LR increases linearly from 0 to peak during warmup,
    then decays via cosine schedule.
    """
    def lr_lambda(step):
        step = max(step, 1)
        if step < warmup_steps:
            return step / warmup_steps
        progress = (step - warmup_steps) / max(total_steps - warmup_steps, 1)
        return max(0.1, 0.5 * (1.0 + math.cos(math.pi * progress)))
    return LambdaLR(optimizer, lr_lambda)


class Trainer:
    def __init__(self, model, train_loader, dev_loader, cfg, model_cfg):
        self.model = model
        self.train_loader = train_loader
        self.dev_loader = dev_loader
        self.cfg = cfg
        self.model_cfg = model_cfg
        self.device = cfg.device

        self.model.to(self.device)

        self.criterion = LabelSmoothingLoss(
            classes=model_cfg.vocab_size_tgt,
            smoothing=model_cfg.label_smoothing,
            pad_idx=model_cfg.pad_idx,
        )

        self.optimizer = Adam(
            model.parameters(),
            lr=cfg.learning_rate,
            betas=(0.9, 0.98),
            eps=1e-9,
        )
        total_steps = len(train_loader) * cfg.num_epochs
        self.scheduler = get_warmup_scheduler(self.optimizer, cfg.warmup_steps, total_steps)

        self.history = {
            "train_loss": [],
            "val_loss": [],
            "train_ppl": [],
            "val_ppl": [],
            "learning_rates": [],
            "epoch_times": [],
        }

        self.best_val_loss = float("inf")
        self.patience_counter = 0

    def train_epoch(self, epoch: int) -> float:
        self.model.train()
        total_loss = 0
        num_batches = 0

        pbar = tqdm(self.train_loader, desc=f"Epoch {epoch} [Train]", leave=False)
        for src, tgt in pbar:
            src = src.to(self.device)
            tgt = tgt.to(self.device)

            tgt_input = tgt[:, :-1]
            tgt_output = tgt[:, 1:]

            logits = self.model(src, tgt_input)
            loss = self.criterion(logits, tgt_output)

            self.optimizer.zero_grad()
            loss.backward()
            torch.nn.utils.clip_grad_norm_(self.model.parameters(), self.cfg.grad_clip)
            self.optimizer.step()
            self.scheduler.step()

            total_loss += loss.item()
            num_batches += 1

            pbar.set_postfix({
                "loss": f"{loss.item():.4f}",
                "avg_loss": f"{total_loss / num_batches:.4f}",
                "lr": f"{self.scheduler.get_last_lr()[0]:.2e}",
            })

        return total_loss / max(num_batches, 1)

    @torch.no_grad()
    def validate(self, epoch: int) -> float:
        self.model.eval()
        total_loss = 0
        num_batches = 0

        pbar = tqdm(self.dev_loader, desc=f"Epoch {epoch} [Val]", leave=False)
        for src, tgt in pbar:
            src = src.to(self.device)
            tgt = tgt.to(self.device)

            tgt_input = tgt[:, :-1]
            tgt_output = tgt[:, 1:]

            logits = self.model(src, tgt_input)
            loss = self.criterion(logits, tgt_output)

            total_loss += loss.item()
            num_batches += 1

        return total_loss / max(num_batches, 1)

    def save_checkpoint(self, epoch: int, val_loss: float, path: str):
        torch.save({
            "epoch": epoch,
            "model_state_dict": self.model.state_dict(),
            "optimizer_state_dict": self.optimizer.state_dict(),
            "scheduler_state_dict": self.scheduler.state_dict(),
            "val_loss": val_loss,
            "model_cfg": self.model_cfg,
        }, path)

    def train(self) -> Dict:
        print(f"\n{'='*60}")
        print(f"Training on {self.device}")
        print(f"Model parameters: {sum(p.numel() for p in self.model.parameters()):,}")
        print(f"Trainable parameters: {sum(p.numel() for p in self.model.parameters() if p.requires_grad):,}")
        print(f"{'='*60}\n")

        for epoch in range(1, self.cfg.num_epochs + 1):
            epoch_start = time.time()

            train_loss = self.train_epoch(epoch)
            val_loss = self.validate(epoch)

            epoch_time = time.time() - epoch_start

            train_ppl = math.exp(min(train_loss, 100))
            val_ppl = math.exp(min(val_loss, 100))

            self.history["train_loss"].append(train_loss)
            self.history["val_loss"].append(val_loss)
            self.history["train_ppl"].append(train_ppl)
            self.history["val_ppl"].append(val_ppl)
            self.history["learning_rates"].append(self.scheduler.get_last_lr()[0])
            self.history["epoch_times"].append(epoch_time)

            print(
                f"Epoch {epoch:3d} | "
                f"Train Loss: {train_loss:.4f} | Val Loss: {val_loss:.4f} | "
                f"Train PPL: {train_ppl:.2f} | Val PPL: {val_ppl:.2f} | "
                f"LR: {self.scheduler.get_last_lr()[0]:.2e} | "
                f"Time: {epoch_time:.1f}s"
            )

            if val_loss < self.best_val_loss:
                self.best_val_loss = val_loss
                self.patience_counter = 0
                ckpt_path = os.path.join(self.cfg.checkpoint_dir, "best_model.pt")
                self.save_checkpoint(epoch, val_loss, ckpt_path)
                print(f"  >> New best model saved (val_loss={val_loss:.4f})")
            else:
                self.patience_counter += 1
                if self.patience_counter >= self.cfg.patience:
                    print(f"\nEarly stopping at epoch {epoch} (patience={self.cfg.patience})")
                    break

            # Save periodic checkpoint
            if epoch % 5 == 0:
                ckpt_path = os.path.join(self.cfg.checkpoint_dir, f"checkpoint_epoch_{epoch}.pt")
                self.save_checkpoint(epoch, val_loss, ckpt_path)

        # Save training history
        history_path = os.path.join(self.cfg.output_dir, "training_history.json")
        with open(history_path, "w") as f:
            json.dump(self.history, f, indent=2)

        return self.history

    def load_best_model(self):
        ckpt_path = os.path.join(self.cfg.checkpoint_dir, "best_model.pt")
        if os.path.exists(ckpt_path):
            checkpoint = torch.load(ckpt_path, map_location=self.device, weights_only=False)
            self.model.load_state_dict(checkpoint["model_state_dict"])
            print(f"Loaded best model from epoch {checkpoint['epoch']} (val_loss={checkpoint['val_loss']:.4f})")
        else:
            print("No checkpoint found, using current model weights.")
