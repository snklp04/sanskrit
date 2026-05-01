"""
Main Pipeline Runner for Sanskrit-English Translation
=====================================================
Itihāsa Dataset — Conference-Grade Machine Translation

This script orchestrates the complete pipeline:
1. Exploratory Data Analysis (EDA)
2. SentencePiece tokenizer training
3. Custom Transformer training (Encoder-Decoder)
4. Evaluation with greedy & beam search decoding
5. Comprehensive metric computation (BLEU, METEOR, chrF, TER, etc.)
6. Publication-quality visualization generation

Usage:
    python run_pipeline.py                    # Full pipeline
    python run_pipeline.py --eda-only         # Only EDA
    python run_pipeline.py --eval-only        # Only evaluation (requires trained model)
    python run_pipeline.py --skip-eda         # Skip EDA, run training + eval

Reference:
    Aralikatte et al. (2021) "Itihasa: A large-scale corpus for Sanskrit to English translation"
    Proceedings of WAT 2021, ACL.
"""

import os
import sys
import io
import json
import time
import argparse
import random
import numpy as np
import torch

# Force UTF-8 stdout/stderr on Windows to handle Sanskrit characters
if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

# Project imports
from src.config import DataConfig, TransformerConfig, TrainingConfig
from src.data_loader import get_dataloaders, read_file
from src.model import Seq2SeqTransformer
from src.trainer import Trainer
from src.evaluator import evaluate_model, save_evaluation_results
from src.visualizer import generate_all_plots
from src.eda import run_eda


def set_seed(seed: int):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)
        torch.backends.cudnn.deterministic = True
        torch.backends.cudnn.benchmark = False


def print_banner():
    print("\n" + "=" * 70)
    print("   Sanskrit-English Neural Machine Translation Pipeline")
    print("   Dataset: Itihasa (93K shlokas from Ramayana & Mahabharata)")
    print("   Model: Transformer Encoder-Decoder (Vaswani et al., 2017)")
    print("=" * 70 + "\n")


def print_system_info(device: str):
    print(f"PyTorch version: {torch.__version__}")
    print(f"Device: {device}")
    if device == "cuda":
        print(f"GPU: {torch.cuda.get_device_name(0)}")
        props = torch.cuda.get_device_properties(0)
        total_mem = getattr(props, "total_memory", getattr(props, "total_mem", 0))
        print(f"GPU Memory: {total_mem / 1e9:.1f} GB")
    print()


def run_full_pipeline(args):
    print_banner()

    # --- Configuration ---
    data_cfg = DataConfig()
    model_cfg = TransformerConfig(
        d_model=args.d_model,
        nhead=args.nhead,
        num_encoder_layers=args.enc_layers,
        num_decoder_layers=args.dec_layers,
        dim_feedforward=args.ffn_dim,
        dropout=args.dropout,
        vocab_size_src=args.vocab_size,
        vocab_size_tgt=args.vocab_size,
        max_seq_len=args.max_seq_len,
    )
    train_cfg = TrainingConfig(
        batch_size=args.batch_size,
        num_epochs=args.epochs,
        learning_rate=args.lr,
        warmup_steps=args.warmup_steps,
        patience=args.patience,
        seed=args.seed,
        num_workers=args.num_workers,
        beam_size=args.beam_size,
    )

    set_seed(train_cfg.seed)
    print_system_info(train_cfg.device)

    # --- Step 1: EDA ---
    if not args.skip_eda and not args.eval_only:
        print("\n" + "=" * 60)
        print("  STEP 1: Exploratory Data Analysis")
        print("=" * 60)
        eda_start = time.time()
        run_eda(data_cfg.base_dir, train_cfg.output_dir)
        print(f"  EDA completed in {time.time() - eda_start:.1f}s")

        if args.eda_only:
            print("\n EDA-only mode complete. Exiting.")
            return

    # --- Step 2: Data Loading & Tokenization ---
    print("\n" + "=" * 60)
    print("  STEP 2: Data Loading & Tokenization")
    print("=" * 60)
    data_start = time.time()
    train_loader, dev_loader, test_loader, src_sp, tgt_sp = get_dataloaders(
        data_cfg, model_cfg, train_cfg
    )
    print(f"  Source vocab size: {src_sp.get_piece_size()}")
    print(f"  Target vocab size: {tgt_sp.get_piece_size()}")
    print(f"  Train batches: {len(train_loader)}")
    print(f"  Dev batches: {len(dev_loader)}")
    print(f"  Test batches: {len(test_loader)}")
    print(f"  Data loading completed in {time.time() - data_start:.1f}s")

    # Update vocab sizes to match actual SP model
    model_cfg.vocab_size_src = src_sp.get_piece_size()
    model_cfg.vocab_size_tgt = tgt_sp.get_piece_size()

    # --- Step 3: Model Creation ---
    print("\n" + "=" * 60)
    print("  STEP 3: Model Creation")
    print("=" * 60)
    model = Seq2SeqTransformer(model_cfg)
    total_params = sum(p.numel() for p in model.parameters())
    trainable_params = sum(p.numel() for p in model.parameters() if p.requires_grad)
    print(f"  Model: Seq2Seq Transformer")
    print(f"  d_model={model_cfg.d_model}, heads={model_cfg.nhead}, "
          f"enc_layers={model_cfg.num_encoder_layers}, dec_layers={model_cfg.num_decoder_layers}")
    print(f"  FFN dim={model_cfg.dim_feedforward}, dropout={model_cfg.dropout}")
    print(f"  Total parameters: {total_params:,}")
    print(f"  Trainable parameters: {trainable_params:,}")

    # --- Step 4: Training ---
    if not args.eval_only:
        print("\n" + "=" * 60)
        print("  STEP 4: Training")
        print("=" * 60)
        trainer = Trainer(model, train_loader, dev_loader, train_cfg, model_cfg)
        train_start = time.time()
        history = trainer.train()
        train_time = time.time() - train_start
        print(f"\n  Training completed in {train_time:.1f}s ({train_time/60:.1f} min)")

        # Load best model for evaluation
        trainer.load_best_model()
    else:
        # Load existing checkpoint
        ckpt_path = os.path.join(train_cfg.checkpoint_dir, "best_model.pt")
        if not os.path.exists(ckpt_path):
            print(f"ERROR: No checkpoint found at {ckpt_path}")
            print("Please run training first (without --eval-only)")
            sys.exit(1)
        checkpoint = torch.load(ckpt_path, map_location=train_cfg.device, weights_only=False)
        model_cfg_loaded = checkpoint["model_cfg"]
        model = Seq2SeqTransformer(model_cfg_loaded)
        model.load_state_dict(checkpoint["model_state_dict"])
        model.to(train_cfg.device)
        print(f"  Loaded checkpoint from epoch {checkpoint['epoch']}")

        history_path = os.path.join(train_cfg.output_dir, "training_history.json")
        if os.path.exists(history_path):
            with open(history_path) as f:
                history = json.load(f)
        else:
            history = {}

    # --- Step 5: Evaluation ---
    print("\n" + "=" * 60)
    print("  STEP 5: Evaluation")
    print("=" * 60)

    metrics_dict = {}

    # 5a: Greedy decoding evaluation
    print("\n--- Greedy Decoding ---")
    eval_start = time.time()
    greedy_metrics, sources, greedy_hyps, references = evaluate_model(
        model, test_loader, src_sp, tgt_sp,
        device=train_cfg.device, method="greedy", max_len=model_cfg.max_seq_len,
    )
    print(f"  Greedy eval completed in {time.time() - eval_start:.1f}s")
    metrics_dict["Greedy"] = greedy_metrics

    save_evaluation_results(
        greedy_metrics, sources, greedy_hyps, references,
        os.path.join(train_cfg.output_dir, "eval_greedy"), prefix="test"
    )

    # 5b: Beam search evaluation (with fallback)
    print("\n--- Beam Search Decoding (beam={}) ---".format(train_cfg.beam_size))
    try:
        eval_start = time.time()
        beam_metrics, _, beam_hyps, _ = evaluate_model(
            model, test_loader, src_sp, tgt_sp,
            device=train_cfg.device, method="beam",
            beam_size=train_cfg.beam_size, max_len=model_cfg.max_seq_len,
            length_penalty=train_cfg.length_penalty,
        )
        print(f"  Beam eval completed in {time.time() - eval_start:.1f}s")
        metrics_dict["Beam Search"] = beam_metrics

        save_evaluation_results(
            beam_metrics, sources, beam_hyps, references,
            os.path.join(train_cfg.output_dir, "eval_beam"), prefix="test"
        )
    except Exception as e:
        print(f"  Beam search failed: {e}")
        print("  Continuing with greedy results only.")
        beam_metrics = None
        beam_hyps = None

    # --- Print Results Summary ---
    print("\n" + "=" * 70)
    print("  EVALUATION RESULTS SUMMARY")
    print("=" * 70)
    
    if beam_metrics:
        print(f"{'Metric':<25} {'Greedy':>12} {'Beam Search':>12}")
        print("-" * 50)
        for metric_name in ["bleu", "bleu_1", "bleu_2", "bleu_3", "bleu_4",
                             "chrf", "chrfpp", "meteor", "ter",
                             "bleu_bp", "length_ratio",
                             "sentence_bleu_mean", "sentence_bleu_median"]:
            g_val = greedy_metrics.get(metric_name, "-")
            b_val = beam_metrics.get(metric_name, "-")
            g_str = f"{g_val:.2f}" if isinstance(g_val, (int, float)) and g_val is not None else str(g_val)
            b_str = f"{b_val:.2f}" if isinstance(b_val, (int, float)) and b_val is not None else str(b_val)
            print(f"  {metric_name:<23} {g_str:>12} {b_str:>12}")
    else:
        print(f"{'Metric':<25} {'Greedy':>12}")
        print("-" * 38)
        for metric_name in ["bleu", "bleu_1", "bleu_2", "bleu_3", "bleu_4",
                             "chrf", "chrfpp", "meteor", "ter",
                             "bleu_bp", "length_ratio",
                             "sentence_bleu_mean", "sentence_bleu_median"]:
            g_val = greedy_metrics.get(metric_name, "-")
            g_str = f"{g_val:.2f}" if isinstance(g_val, (int, float)) and g_val is not None else str(g_val)
            print(f"  {metric_name:<23} {g_str:>12}")
    print("-" * 50)

    # --- Step 6: Visualization ---
    print("\n" + "=" * 60)
    print("  STEP 6: Generating Visualizations")
    print("=" * 60)

    # Use beam search results as primary if available
    if beam_metrics and beam_metrics.get("bleu", 0) >= greedy_metrics.get("bleu", 0):
        primary_key = "Beam Search"
        primary_hyps = beam_hyps
    else:
        primary_key = "Greedy"
        primary_hyps = greedy_hyps

    generate_all_plots(
        history=history,
        metrics_dict=metrics_dict,
        sources=sources,
        hypotheses=primary_hyps,
        references=references,
        output_dir=train_cfg.output_dir,
        primary_model_key=primary_key,
    )

    # --- Final Summary ---
    print("\n" + "=" * 70)
    print("  PIPELINE COMPLETE")
    print("=" * 70)
    print(f"\n  All outputs saved to: {train_cfg.output_dir}")
    print(f"  Plots:        {os.path.join(train_cfg.output_dir, 'plots')}")
    print(f"  EDA plots:    {os.path.join(train_cfg.output_dir, 'eda_plots')}")
    print(f"  Checkpoints:  {train_cfg.checkpoint_dir}")
    print(f"  Eval results: {os.path.join(train_cfg.output_dir, 'eval_greedy')}")
    print(f"                {os.path.join(train_cfg.output_dir, 'eval_beam')}")
    print()

    return metrics_dict


def main():
    parser = argparse.ArgumentParser(
        description="Sanskrit-English Translation Pipeline (Itihāsa Dataset)"
    )

    # Mode flags
    parser.add_argument("--eda-only", action="store_true", help="Run only EDA")
    parser.add_argument("--eval-only", action="store_true", help="Run only evaluation (needs trained model)")
    parser.add_argument("--skip-eda", action="store_true", help="Skip EDA step")

    # Model architecture
    parser.add_argument("--d-model", type=int, default=256, help="Transformer d_model")
    parser.add_argument("--nhead", type=int, default=8, help="Number of attention heads")
    parser.add_argument("--enc-layers", type=int, default=3, help="Encoder layers")
    parser.add_argument("--dec-layers", type=int, default=3, help="Decoder layers")
    parser.add_argument("--ffn-dim", type=int, default=512, help="Feed-forward dimension")
    parser.add_argument("--dropout", type=float, default=0.1, help="Dropout rate")
    parser.add_argument("--vocab-size", type=int, default=16000, help="SentencePiece vocab size")
    parser.add_argument("--max-seq-len", type=int, default=128, help="Maximum sequence length")

    # Training
    parser.add_argument("--batch-size", type=int, default=64, help="Batch size")
    parser.add_argument("--epochs", type=int, default=30, help="Maximum epochs")
    parser.add_argument("--lr", type=float, default=3e-4, help="Learning rate")
    parser.add_argument("--warmup-steps", type=int, default=4000, help="Warmup steps for Noam scheduler")
    parser.add_argument("--patience", type=int, default=5, help="Early stopping patience")
    parser.add_argument("--seed", type=int, default=42, help="Random seed")
    parser.add_argument("--num-workers", type=int, default=2, help="DataLoader workers")

    # Decoding
    parser.add_argument("--beam-size", type=int, default=5, help="Beam search beam size")

    args = parser.parse_args()
    run_full_pipeline(args)


if __name__ == "__main__":
    main()
