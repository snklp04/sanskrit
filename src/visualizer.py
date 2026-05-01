"""
Comprehensive visualization module for the Sanskrit-English translation pipeline.
Generates all plots needed for a research conference presentation:
- Training curves (loss, perplexity, learning rate)
- Metric comparison bar charts
- BLEU score distribution
- Length ratio analysis
- Attention heatmaps
- Quality bucket distribution
- Sample translations table
"""

import os
import json
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
from typing import Dict, List, Optional

sns.set_theme(style="whitegrid", font_scale=1.2)
COLORS = sns.color_palette("Set2", 10)


def plot_training_curves(history: Dict, output_dir: str):
    """Plot training and validation loss/perplexity curves."""
    os.makedirs(output_dir, exist_ok=True)
    epochs = range(1, len(history["train_loss"]) + 1)

    # Loss curves
    fig, axes = plt.subplots(1, 3, figsize=(20, 5))

    axes[0].plot(epochs, history["train_loss"], "o-", color=COLORS[0], label="Train Loss", linewidth=2)
    axes[0].plot(epochs, history["val_loss"], "s-", color=COLORS[1], label="Val Loss", linewidth=2)
    axes[0].set_xlabel("Epoch")
    axes[0].set_ylabel("Loss")
    axes[0].set_title("Training & Validation Loss")
    axes[0].legend()
    axes[0].grid(True, alpha=0.3)

    # Perplexity curves
    axes[1].plot(epochs, history["train_ppl"], "o-", color=COLORS[2], label="Train PPL", linewidth=2)
    axes[1].plot(epochs, history["val_ppl"], "s-", color=COLORS[3], label="Val PPL", linewidth=2)
    axes[1].set_xlabel("Epoch")
    axes[1].set_ylabel("Perplexity")
    axes[1].set_title("Training & Validation Perplexity")
    axes[1].legend()
    axes[1].grid(True, alpha=0.3)

    # Learning rate
    axes[2].plot(epochs, history["learning_rates"], "^-", color=COLORS[4], linewidth=2)
    axes[2].set_xlabel("Epoch")
    axes[2].set_ylabel("Learning Rate")
    axes[2].set_title("Learning Rate Schedule (Noam)")
    axes[2].ticklabel_format(axis="y", style="scientific", scilimits=(-4, -4))
    axes[2].grid(True, alpha=0.3)

    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, "training_curves.png"), dpi=300, bbox_inches="tight")
    plt.close()

    # Separate high-res versions for the paper/poster
    for name, train_key, val_key, ylabel in [
        ("loss_curve", "train_loss", "val_loss", "Loss"),
        ("perplexity_curve", "train_ppl", "val_ppl", "Perplexity"),
    ]:
        fig, ax = plt.subplots(figsize=(8, 5))
        ax.plot(epochs, history[train_key], "o-", color=COLORS[0], label=f"Train {ylabel}", linewidth=2, markersize=5)
        ax.plot(epochs, history[val_key], "s-", color=COLORS[1], label=f"Val {ylabel}", linewidth=2, markersize=5)
        ax.set_xlabel("Epoch", fontsize=14)
        ax.set_ylabel(ylabel, fontsize=14)
        ax.set_title(f"Training & Validation {ylabel}", fontsize=16)
        ax.legend(fontsize=12)
        ax.grid(True, alpha=0.3)
        plt.tight_layout()
        plt.savefig(os.path.join(output_dir, f"{name}.png"), dpi=300, bbox_inches="tight")
        plt.close()

    print(f"Training curves saved to {output_dir}")


def plot_metric_comparison(metrics_dict: Dict[str, Dict], output_dir: str):
    """
    Bar chart comparing metrics across different models/methods.
    metrics_dict: {"model_name": {"bleu": x, "meteor": y, ...}, ...}
    """
    os.makedirs(output_dir, exist_ok=True)

    metric_names = ["bleu", "chrf", "chrfpp", "meteor", "ter"]
    display_names = ["BLEU", "chrF", "chrF++", "METEOR", "TER"]
    model_names = list(metrics_dict.keys())

    fig, ax = plt.subplots(figsize=(12, 6))
    x = np.arange(len(metric_names))
    width = 0.8 / len(model_names)

    for i, model_name in enumerate(model_names):
        values = []
        for mn in metric_names:
            v = metrics_dict[model_name].get(mn, 0)
            values.append(v if v is not None else 0)
        bars = ax.bar(x + i * width, values, width, label=model_name, color=COLORS[i], edgecolor="black", linewidth=0.5)
        for bar, val in zip(bars, values):
            ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.5,
                    f"{val:.1f}", ha="center", va="bottom", fontsize=9, fontweight="bold")

    ax.set_xticks(x + width * (len(model_names) - 1) / 2)
    ax.set_xticklabels(display_names, fontsize=12)
    ax.set_ylabel("Score", fontsize=14)
    ax.set_title("Translation Quality Metrics Comparison", fontsize=16)
    ax.legend(fontsize=11)
    ax.grid(axis="y", alpha=0.3)
    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, "metric_comparison.png"), dpi=300, bbox_inches="tight")
    plt.close()
    print("Metric comparison chart saved.")


def plot_bleu_distribution(sentence_bleus: List[float], output_dir: str, prefix: str = "test"):
    """Histogram and KDE of sentence-level BLEU scores."""
    os.makedirs(output_dir, exist_ok=True)

    fig, axes = plt.subplots(1, 2, figsize=(14, 5))

    axes[0].hist(sentence_bleus, bins=50, color=COLORS[0], edgecolor="black", alpha=0.7)
    axes[0].axvline(np.mean(sentence_bleus), color="red", linestyle="--", linewidth=2, label=f"Mean: {np.mean(sentence_bleus):.1f}")
    axes[0].axvline(np.median(sentence_bleus), color="blue", linestyle="--", linewidth=2, label=f"Median: {np.median(sentence_bleus):.1f}")
    axes[0].set_xlabel("Sentence BLEU Score")
    axes[0].set_ylabel("Frequency")
    axes[0].set_title("Sentence-Level BLEU Distribution")
    axes[0].legend()

    sns.kdeplot(sentence_bleus, ax=axes[1], fill=True, color=COLORS[1])
    axes[1].set_xlabel("Sentence BLEU Score")
    axes[1].set_ylabel("Density")
    axes[1].set_title("BLEU Score Density (KDE)")

    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, f"{prefix}_bleu_distribution.png"), dpi=300, bbox_inches="tight")
    plt.close()
    print("BLEU distribution plots saved.")


def plot_quality_buckets(buckets: Dict[str, int], output_dir: str, prefix: str = "test"):
    """Pie chart + bar chart of quality buckets."""
    os.makedirs(output_dir, exist_ok=True)

    labels = list(buckets.keys())
    values = list(buckets.values())

    fig, axes = plt.subplots(1, 2, figsize=(14, 5))

    wedges, texts, autotexts = axes[0].pie(
        values, labels=labels, autopct="%1.1f%%", colors=COLORS[:len(labels)],
        startangle=140, textprops={"fontsize": 11}
    )
    axes[0].set_title("Translation Quality Distribution (BLEU Buckets)", fontsize=13)

    bars = axes[1].bar(labels, values, color=COLORS[:len(labels)], edgecolor="black", linewidth=0.5)
    for bar, val in zip(bars, values):
        axes[1].text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.5,
                     str(val), ha="center", va="bottom", fontweight="bold")
    axes[1].set_xlabel("BLEU Score Range")
    axes[1].set_ylabel("Number of Sentences")
    axes[1].set_title("Quality Bucket Counts")

    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, f"{prefix}_quality_buckets.png"), dpi=300, bbox_inches="tight")
    plt.close()
    print("Quality bucket charts saved.")


def plot_length_analysis(hypotheses: List[str], references: List[str], output_dir: str, prefix: str = "test"):
    """Scatter plot and histograms of hypothesis vs reference lengths."""
    os.makedirs(output_dir, exist_ok=True)

    hyp_lens = [len(h.split()) for h in hypotheses]
    ref_lens = [len(r.split()) for r in references]

    fig, axes = plt.subplots(1, 3, figsize=(18, 5))

    axes[0].scatter(ref_lens, hyp_lens, alpha=0.15, s=10, color=COLORS[0])
    max_len = max(max(ref_lens), max(hyp_lens))
    axes[0].plot([0, max_len], [0, max_len], "r--", linewidth=2, label="y = x (perfect)")
    axes[0].set_xlabel("Reference Length (words)")
    axes[0].set_ylabel("Hypothesis Length (words)")
    axes[0].set_title("Output vs Reference Length")
    axes[0].legend()

    axes[1].hist(ref_lens, bins=50, alpha=0.6, color=COLORS[1], label="Reference", edgecolor="black")
    axes[1].hist(hyp_lens, bins=50, alpha=0.6, color=COLORS[2], label="Hypothesis", edgecolor="black")
    axes[1].set_xlabel("Length (words)")
    axes[1].set_ylabel("Count")
    axes[1].set_title("Length Distribution")
    axes[1].legend()

    ratios = [h / max(r, 1) for h, r in zip(hyp_lens, ref_lens)]
    axes[2].hist(ratios, bins=50, color=COLORS[3], edgecolor="black", alpha=0.7)
    axes[2].axvline(1.0, color="red", linestyle="--", linewidth=2, label="Ratio = 1.0")
    axes[2].axvline(np.mean(ratios), color="blue", linestyle="--", linewidth=2, label=f"Mean: {np.mean(ratios):.2f}")
    axes[2].set_xlabel("Length Ratio (hyp/ref)")
    axes[2].set_ylabel("Count")
    axes[2].set_title("Length Ratio Distribution")
    axes[2].legend()

    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, f"{prefix}_length_analysis.png"), dpi=300, bbox_inches="tight")
    plt.close()
    print("Length analysis plots saved.")


def plot_ngram_precision_bars(metrics: Dict, output_dir: str, prefix: str = "test"):
    """Bar chart of n-gram precision (BLEU-1 through BLEU-4)."""
    os.makedirs(output_dir, exist_ok=True)

    ngrams = ["1-gram", "2-gram", "3-gram", "4-gram"]
    values = [metrics.get("bleu_1", 0), metrics.get("bleu_2", 0),
              metrics.get("bleu_3", 0), metrics.get("bleu_4", 0)]

    fig, ax = plt.subplots(figsize=(8, 5))
    bars = ax.bar(ngrams, values, color=[COLORS[i] for i in range(4)], edgecolor="black", linewidth=0.5)
    for bar, val in zip(bars, values):
        ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.3,
                f"{val:.1f}", ha="center", va="bottom", fontsize=12, fontweight="bold")
    ax.set_ylabel("Precision (%)")
    ax.set_title("N-gram Precision (BLEU Components)")
    ax.grid(axis="y", alpha=0.3)
    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, f"{prefix}_ngram_precision.png"), dpi=300, bbox_inches="tight")
    plt.close()
    print("N-gram precision chart saved.")


def plot_epoch_time(history: Dict, output_dir: str):
    """Bar chart of per-epoch training time."""
    os.makedirs(output_dir, exist_ok=True)

    epochs = range(1, len(history["epoch_times"]) + 1)
    fig, ax = plt.subplots(figsize=(10, 4))
    ax.bar(epochs, history["epoch_times"], color=COLORS[5], edgecolor="black", linewidth=0.5)
    ax.set_xlabel("Epoch")
    ax.set_ylabel("Time (seconds)")
    ax.set_title("Per-Epoch Training Time")
    ax.grid(axis="y", alpha=0.3)
    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, "epoch_times.png"), dpi=300, bbox_inches="tight")
    plt.close()


def create_sample_translations_table(
    sources: List[str],
    hypotheses: List[str],
    references: List[str],
    sentence_bleus: List[float],
    output_dir: str,
    n_samples: int = 20,
    prefix: str = "test",
):
    """Create a formatted table image of sample translations."""
    os.makedirs(output_dir, exist_ok=True)

    indices = np.argsort(sentence_bleus)
    # Select: 5 worst, 10 median, 5 best
    worst = indices[:5].tolist()
    mid = len(indices) // 2
    median_range = indices[mid-5:mid+5].tolist()
    best = indices[-5:].tolist()

    selected = worst + median_range + best

    fig, ax = plt.subplots(figsize=(22, len(selected) * 0.8 + 2))
    ax.axis("off")

    col_labels = ["#", "BLEU", "Source (Sanskrit)", "Hypothesis", "Reference"]
    table_data = []
    for i, idx in enumerate(selected):
        src_short = sources[idx][:60] + "..." if len(sources[idx]) > 60 else sources[idx]
        hyp_short = hypotheses[idx][:80] + "..." if len(hypotheses[idx]) > 80 else hypotheses[idx]
        ref_short = references[idx][:80] + "..." if len(references[idx]) > 80 else references[idx]
        table_data.append([str(i+1), f"{sentence_bleus[idx]:.1f}", src_short, hyp_short, ref_short])

    table = ax.table(
        cellText=table_data,
        colLabels=col_labels,
        cellLoc="left",
        loc="center",
        colWidths=[0.03, 0.05, 0.3, 0.32, 0.3],
    )
    table.auto_set_font_size(False)
    table.set_fontsize(8)
    table.scale(1, 1.8)

    for (row, col), cell in table.get_celld().items():
        if row == 0:
            cell.set_facecolor("#4472C4")
            cell.set_text_props(color="white", fontweight="bold")
        elif row <= 5:
            cell.set_facecolor("#FFCCCC")
        elif row <= 15:
            cell.set_facecolor("#FFFFCC")
        else:
            cell.set_facecolor("#CCFFCC")

    plt.title("Sample Translations (Red=Worst, Yellow=Median, Green=Best)", fontsize=14, pad=20)
    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, f"{prefix}_sample_translations.png"), dpi=200, bbox_inches="tight")
    plt.close()
    print("Sample translations table saved.")


def create_metrics_summary_table(metrics_dict: Dict[str, Dict], output_dir: str):
    """Create a publication-ready metrics summary table."""
    os.makedirs(output_dir, exist_ok=True)

    metric_display = {
        "bleu": "BLEU",
        "bleu_1": "BLEU-1",
        "bleu_2": "BLEU-2",
        "bleu_3": "BLEU-3",
        "bleu_4": "BLEU-4",
        "chrf": "chrF",
        "chrfpp": "chrF++",
        "meteor": "METEOR",
        "ter": "TER",
        "bleu_bp": "Brevity Penalty",
        "length_ratio": "Length Ratio",
        "sentence_bleu_mean": "Sent. BLEU (mean)",
        "sentence_bleu_median": "Sent. BLEU (median)",
    }

    model_names = list(metrics_dict.keys())
    rows = []
    for key, display in metric_display.items():
        row = [display]
        for model in model_names:
            val = metrics_dict[model].get(key, "-")
            if isinstance(val, float):
                row.append(f"{val:.2f}")
            else:
                row.append(str(val) if val is not None else "-")
        rows.append(row)

    fig, ax = plt.subplots(figsize=(6 + 3 * len(model_names), len(rows) * 0.5 + 1.5))
    ax.axis("off")

    col_labels = ["Metric"] + model_names
    table = ax.table(
        cellText=rows,
        colLabels=col_labels,
        cellLoc="center",
        loc="center",
    )
    table.auto_set_font_size(False)
    table.set_fontsize(11)
    table.scale(1, 1.6)

    for (row, col), cell in table.get_celld().items():
        if row == 0:
            cell.set_facecolor("#2F5496")
            cell.set_text_props(color="white", fontweight="bold", fontsize=12)
        elif row % 2 == 0:
            cell.set_facecolor("#D9E2F3")
        if col == 0 and row > 0:
            cell.set_text_props(fontweight="bold")

    plt.title("Translation Quality Metrics Summary", fontsize=16, pad=20, fontweight="bold")
    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, "metrics_summary_table.png"), dpi=300, bbox_inches="tight")
    plt.close()
    print("Metrics summary table saved.")


def generate_all_plots(
    history: Dict,
    metrics_dict: Dict[str, Dict],
    sources: List[str],
    hypotheses: List[str],
    references: List[str],
    output_dir: str,
    primary_model_key: str = None,
):
    """Generate all visualization plots at once."""
    plots_dir = os.path.join(output_dir, "plots")
    os.makedirs(plots_dir, exist_ok=True)

    # Training curves
    if history:
        plot_training_curves(history, plots_dir)
        plot_epoch_time(history, plots_dir)

    # Metrics comparison
    if metrics_dict:
        plot_metric_comparison(metrics_dict, plots_dir)
        create_metrics_summary_table(metrics_dict, plots_dir)

    # Per-model detailed plots
    if primary_model_key is None:
        primary_model_key = list(metrics_dict.keys())[0]

    primary_metrics = metrics_dict.get(primary_model_key, {})

    if "sentence_bleus" in primary_metrics:
        plot_bleu_distribution(primary_metrics["sentence_bleus"], plots_dir)

    if "quality_buckets" in primary_metrics:
        plot_quality_buckets(primary_metrics["quality_buckets"], plots_dir)

    plot_ngram_precision_bars(primary_metrics, plots_dir)
    plot_length_analysis(hypotheses, references, plots_dir)

    if "sentence_bleus" in primary_metrics:
        create_sample_translations_table(
            sources, hypotheses, references, primary_metrics["sentence_bleus"], plots_dir
        )

    print(f"\n All plots saved to {plots_dir}")
