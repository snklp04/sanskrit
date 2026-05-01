"""
Exploratory Data Analysis for the Itihasa Sanskrit-English Dataset.
Generates comprehensive statistics and visualizations about the dataset
for research presentation purposes.
"""

import os
import sys
import io
import re
import json
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
from collections import Counter
from typing import List, Dict, Tuple

if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

sns.set_theme(style="whitegrid", font_scale=1.1)
COLORS = sns.color_palette("Set2", 10)


def load_texts(path: str) -> List[str]:
    with open(path, "r", encoding="utf-8") as f:
        return [line.strip() for line in f if line.strip()]


def compute_text_stats(texts: List[str], lang: str = "en") -> Dict:
    """Compute comprehensive statistics for a list of texts."""
    char_lengths = [len(t) for t in texts]
    word_lengths = [len(t.split()) for t in texts]

    all_words = []
    for t in texts:
        all_words.extend(t.split())
    vocab = set(all_words)
    word_freq = Counter(all_words)

    word_per_token_lengths = [len(w) for w in all_words]

    stats = {
        "num_sentences": len(texts),
        "total_words": len(all_words),
        "vocabulary_size": len(vocab),
        "type_token_ratio": len(vocab) / max(len(all_words), 1),
        "char_length_mean": np.mean(char_lengths),
        "char_length_std": np.std(char_lengths),
        "char_length_min": np.min(char_lengths),
        "char_length_max": np.max(char_lengths),
        "char_length_median": np.median(char_lengths),
        "word_length_mean": np.mean(word_lengths),
        "word_length_std": np.std(word_lengths),
        "word_length_min": np.min(word_lengths),
        "word_length_max": np.max(word_lengths),
        "word_length_median": np.median(word_lengths),
        "avg_word_len_chars": np.mean(word_per_token_lengths),
        "top_20_words": word_freq.most_common(20),
        "word_lengths_list": word_lengths,
        "char_lengths_list": char_lengths,
    }
    return stats


def run_eda(data_dir: str, output_dir: str):
    """Run full EDA and save all results."""
    plots_dir = os.path.join(output_dir, "eda_plots")
    os.makedirs(plots_dir, exist_ok=True)

    splits = {
        "train": ("train.sn", "train.en"),
        "dev": ("dev.sn", "dev.en"),
        "test": ("test.sn", "test.en"),
    }

    all_stats = {}
    all_data = {}

    for split_name, (src_file, tgt_file) in splits.items():
        src_texts = load_texts(os.path.join(data_dir, src_file))
        tgt_texts = load_texts(os.path.join(data_dir, tgt_file))

        src_stats = compute_text_stats(src_texts, "sn")
        tgt_stats = compute_text_stats(tgt_texts, "en")

        all_stats[split_name] = {"sanskrit": src_stats, "english": tgt_stats}
        all_data[split_name] = {"src": src_texts, "tgt": tgt_texts}

        print(f"\n{'='*60}")
        print(f"  {split_name.upper()} SET")
        print(f"{'='*60}")
        print(f"  Sanskrit: {src_stats['num_sentences']:,} sentences, "
              f"{src_stats['total_words']:,} words, vocab={src_stats['vocabulary_size']:,}")
        print(f"  English:  {tgt_stats['num_sentences']:,} sentences, "
              f"{tgt_stats['total_words']:,} words, vocab={tgt_stats['vocabulary_size']:,}")
        print(f"  Sanskrit avg words/sentence: {src_stats['word_length_mean']:.1f} ± {src_stats['word_length_std']:.1f}")
        print(f"  English  avg words/sentence: {tgt_stats['word_length_mean']:.1f} ± {tgt_stats['word_length_std']:.1f}")
        print(f"  Sanskrit type-token ratio: {src_stats['type_token_ratio']:.4f}")
        print(f"  English  type-token ratio: {tgt_stats['type_token_ratio']:.4f}")

    # --- Visualization 1: Dataset Split Distribution ---
    fig, ax = plt.subplots(figsize=(8, 5))
    split_names = ["Train", "Dev", "Test"]
    split_sizes = [
        all_stats["train"]["sanskrit"]["num_sentences"],
        all_stats["dev"]["sanskrit"]["num_sentences"],
        all_stats["test"]["sanskrit"]["num_sentences"],
    ]
    bars = ax.bar(split_names, split_sizes, color=[COLORS[0], COLORS[1], COLORS[2]], edgecolor="black")
    for bar, val in zip(bars, split_sizes):
        ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 200,
                f"{val:,}", ha="center", va="bottom", fontweight="bold", fontsize=12)
    ax.set_ylabel("Number of Sentence Pairs")
    ax.set_title("Itihasa Dataset Split Distribution")
    ax.grid(axis="y", alpha=0.3)
    plt.tight_layout()
    plt.savefig(os.path.join(plots_dir, "dataset_splits.png"), dpi=300, bbox_inches="tight")
    plt.close()

    # --- Visualization 2: Sentence Length Distribution (Words) ---
    fig, axes = plt.subplots(2, 3, figsize=(18, 10))
    for i, split_name in enumerate(["train", "dev", "test"]):
        src_wl = all_stats[split_name]["sanskrit"]["word_lengths_list"]
        tgt_wl = all_stats[split_name]["english"]["word_lengths_list"]

        axes[0][i].hist(src_wl, bins=60, color=COLORS[0], alpha=0.7, edgecolor="black")
        axes[0][i].set_title(f"{split_name.capitalize()} - Sanskrit Word Lengths")
        axes[0][i].set_xlabel("Words per Sentence")
        axes[0][i].set_ylabel("Frequency")
        axes[0][i].axvline(np.mean(src_wl), color="red", linestyle="--", label=f"Mean: {np.mean(src_wl):.1f}")
        axes[0][i].legend()

        axes[1][i].hist(tgt_wl, bins=60, color=COLORS[1], alpha=0.7, edgecolor="black")
        axes[1][i].set_title(f"{split_name.capitalize()} - English Word Lengths")
        axes[1][i].set_xlabel("Words per Sentence")
        axes[1][i].set_ylabel("Frequency")
        axes[1][i].axvline(np.mean(tgt_wl), color="red", linestyle="--", label=f"Mean: {np.mean(tgt_wl):.1f}")
        axes[1][i].legend()

    plt.suptitle("Sentence Length Distributions Across Splits", fontsize=16, y=1.01)
    plt.tight_layout()
    plt.savefig(os.path.join(plots_dir, "sentence_length_distributions.png"), dpi=300, bbox_inches="tight")
    plt.close()

    # --- Visualization 3: Source-Target Length Correlation ---
    fig, axes = plt.subplots(1, 3, figsize=(18, 5))
    for i, split_name in enumerate(["train", "dev", "test"]):
        src_wl = all_stats[split_name]["sanskrit"]["word_lengths_list"]
        tgt_wl = all_stats[split_name]["english"]["word_lengths_list"]
        min_len = min(len(src_wl), len(tgt_wl))
        axes[i].scatter(src_wl[:min_len], tgt_wl[:min_len], alpha=0.08, s=8, color=COLORS[2])
        max_val = max(max(src_wl[:min_len]), max(tgt_wl[:min_len]))
        axes[i].plot([0, max_val], [0, max_val], "r--", linewidth=1.5, alpha=0.7)
        corr = np.corrcoef(src_wl[:min_len], tgt_wl[:min_len])[0, 1]
        axes[i].set_title(f"{split_name.capitalize()} (r={corr:.3f})")
        axes[i].set_xlabel("Sanskrit Sentence Length (words)")
        axes[i].set_ylabel("English Sentence Length (words)")

    plt.suptitle("Sanskrit vs English Sentence Lengths", fontsize=16, y=1.02)
    plt.tight_layout()
    plt.savefig(os.path.join(plots_dir, "length_correlation.png"), dpi=300, bbox_inches="tight")
    plt.close()

    # --- Visualization 4: Vocabulary Statistics ---
    fig, axes = plt.subplots(1, 2, figsize=(14, 5))

    categories = ["Train", "Dev", "Test"]
    sn_vocabs = [all_stats[s]["sanskrit"]["vocabulary_size"] for s in ["train", "dev", "test"]]
    en_vocabs = [all_stats[s]["english"]["vocabulary_size"] for s in ["train", "dev", "test"]]
    x = np.arange(len(categories))
    w = 0.35
    axes[0].bar(x - w/2, sn_vocabs, w, label="Sanskrit", color=COLORS[3], edgecolor="black")
    axes[0].bar(x + w/2, en_vocabs, w, label="English", color=COLORS[4], edgecolor="black")
    axes[0].set_xticks(x)
    axes[0].set_xticklabels(categories)
    axes[0].set_ylabel("Vocabulary Size")
    axes[0].set_title("Vocabulary Size by Split")
    axes[0].legend()
    axes[0].grid(axis="y", alpha=0.3)

    sn_ttrs = [all_stats[s]["sanskrit"]["type_token_ratio"] for s in ["train", "dev", "test"]]
    en_ttrs = [all_stats[s]["english"]["type_token_ratio"] for s in ["train", "dev", "test"]]
    axes[1].bar(x - w/2, sn_ttrs, w, label="Sanskrit", color=COLORS[3], edgecolor="black")
    axes[1].bar(x + w/2, en_ttrs, w, label="English", color=COLORS[4], edgecolor="black")
    axes[1].set_xticks(x)
    axes[1].set_xticklabels(categories)
    axes[1].set_ylabel("Type-Token Ratio")
    axes[1].set_title("Lexical Diversity (Type-Token Ratio)")
    axes[1].legend()
    axes[1].grid(axis="y", alpha=0.3)

    plt.tight_layout()
    plt.savefig(os.path.join(plots_dir, "vocabulary_stats.png"), dpi=300, bbox_inches="tight")
    plt.close()

    # --- Visualization 5: Top-20 Most Frequent Words ---
    # Use Mangal/NirmalaUI for Devanagari if available, else use index labels
    devanagari_font = None
    try:
        from matplotlib.font_manager import FontProperties, findfont
        for font_name in ["Nirmala UI", "Mangal", "Noto Sans Devanagari"]:
            try:
                fp = FontProperties(family=font_name)
                found = findfont(fp, fallback_to_default=False)
                if found:
                    devanagari_font = fp
                    break
            except Exception:
                continue
    except Exception:
        pass

    fig, axes = plt.subplots(1, 2, figsize=(16, 6))

    train_sn_top = all_stats["train"]["sanskrit"]["top_20_words"]
    words_sn = [w for w, c in train_sn_top]
    counts_sn = [c for w, c in train_sn_top]

    if devanagari_font:
        axes[0].barh(words_sn[::-1], counts_sn[::-1], color=COLORS[0])
        for label in axes[0].get_yticklabels():
            label.set_fontproperties(devanagari_font)
    else:
        labels_sn = [f"Word_{i+1}" for i in range(len(words_sn))]
        axes[0].barh(labels_sn[::-1], counts_sn[::-1], color=COLORS[0])
    axes[0].set_title("Top-20 Sanskrit Words (Train)")
    axes[0].set_xlabel("Frequency")

    train_en_top = all_stats["train"]["english"]["top_20_words"]
    words_en = [w for w, c in train_en_top]
    counts_en = [c for w, c in train_en_top]
    axes[1].barh(words_en[::-1], counts_en[::-1], color=COLORS[1])
    axes[1].set_title("Top-20 English Words (Train)")
    axes[1].set_xlabel("Frequency")

    plt.tight_layout()
    plt.savefig(os.path.join(plots_dir, "top_words.png"), dpi=300, bbox_inches="tight")
    plt.close()

    # --- Visualization 6: Sentence Length Box Plots ---
    fig, axes = plt.subplots(1, 2, figsize=(14, 5))

    sn_data = [all_stats[s]["sanskrit"]["word_lengths_list"] for s in ["train", "dev", "test"]]
    en_data = [all_stats[s]["english"]["word_lengths_list"] for s in ["train", "dev", "test"]]

    bp1 = axes[0].boxplot(sn_data, labels=["Train", "Dev", "Test"], patch_artist=True)
    for patch, color in zip(bp1["boxes"], COLORS[:3]):
        patch.set_facecolor(color)
    axes[0].set_ylabel("Words per Sentence")
    axes[0].set_title("Sanskrit Sentence Length Distribution")

    bp2 = axes[1].boxplot(en_data, labels=["Train", "Dev", "Test"], patch_artist=True)
    for patch, color in zip(bp2["boxes"], COLORS[:3]):
        patch.set_facecolor(color)
    axes[1].set_ylabel("Words per Sentence")
    axes[1].set_title("English Sentence Length Distribution")

    plt.tight_layout()
    plt.savefig(os.path.join(plots_dir, "length_boxplots.png"), dpi=300, bbox_inches="tight")
    plt.close()

    # --- Visualization 7: Character-level analysis ---
    fig, ax = plt.subplots(figsize=(10, 5))
    sn_avg_word_lens = [all_stats[s]["sanskrit"]["avg_word_len_chars"] for s in ["train", "dev", "test"]]
    en_avg_word_lens = [all_stats[s]["english"]["avg_word_len_chars"] for s in ["train", "dev", "test"]]
    x = np.arange(3)
    w = 0.35
    ax.bar(x - w/2, sn_avg_word_lens, w, label="Sanskrit", color=COLORS[5], edgecolor="black")
    ax.bar(x + w/2, en_avg_word_lens, w, label="English", color=COLORS[6], edgecolor="black")
    ax.set_xticks(x)
    ax.set_xticklabels(["Train", "Dev", "Test"])
    ax.set_ylabel("Average Word Length (chars)")
    ax.set_title("Average Word Length in Characters")
    ax.legend()
    ax.grid(axis="y", alpha=0.3)
    plt.tight_layout()
    plt.savefig(os.path.join(plots_dir, "avg_word_length_chars.png"), dpi=300, bbox_inches="tight")
    plt.close()

    # --- Visualization 8: Length Ratio Distribution ---
    fig, ax = plt.subplots(figsize=(8, 5))
    train_src_wl = all_stats["train"]["sanskrit"]["word_lengths_list"]
    train_tgt_wl = all_stats["train"]["english"]["word_lengths_list"]
    min_len = min(len(train_src_wl), len(train_tgt_wl))
    ratios = [t / max(s, 1) for s, t in zip(train_src_wl[:min_len], train_tgt_wl[:min_len])]
    ax.hist(ratios, bins=80, color=COLORS[7], edgecolor="black", alpha=0.7)
    ax.axvline(np.mean(ratios), color="red", linestyle="--", linewidth=2, label=f"Mean: {np.mean(ratios):.2f}")
    ax.axvline(np.median(ratios), color="blue", linestyle="--", linewidth=2, label=f"Median: {np.median(ratios):.2f}")
    ax.set_xlabel("English/Sanskrit Length Ratio")
    ax.set_ylabel("Count")
    ax.set_title("English-to-Sanskrit Sentence Length Ratio (Train)")
    ax.legend()
    plt.tight_layout()
    plt.savefig(os.path.join(plots_dir, "length_ratio_distribution.png"), dpi=300, bbox_inches="tight")
    plt.close()

    # Save EDA summary as JSON
    summary = {}
    for split_name in ["train", "dev", "test"]:
        for lang in ["sanskrit", "english"]:
            key = f"{split_name}_{lang}"
            s = all_stats[split_name][lang]
            summary[key] = {
                "num_sentences": s["num_sentences"],
                "total_words": s["total_words"],
                "vocabulary_size": s["vocabulary_size"],
                "type_token_ratio": round(s["type_token_ratio"], 4),
                "word_length_mean": round(s["word_length_mean"], 2),
                "word_length_std": round(s["word_length_std"], 2),
                "word_length_min": s["word_length_min"],
                "word_length_max": s["word_length_max"],
                "word_length_median": round(s["word_length_median"], 2),
                "char_length_mean": round(s["char_length_mean"], 2),
                "char_length_std": round(s["char_length_std"], 2),
                "avg_word_len_chars": round(s["avg_word_len_chars"], 2),
            }

    class NumpyEncoder(json.JSONEncoder):
        def default(self, obj):
            if isinstance(obj, (np.integer,)):
                return int(obj)
            if isinstance(obj, (np.floating,)):
                return float(obj)
            if isinstance(obj, np.ndarray):
                return obj.tolist()
            return super().default(obj)

    with open(os.path.join(output_dir, "eda_summary.json"), "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False, cls=NumpyEncoder)

    print(f"\n EDA complete! All plots saved to {plots_dir}")
    print(f"  Summary saved to {os.path.join(output_dir, 'eda_summary.json')}")

    return all_stats


if __name__ == "__main__":
    import sys
    data_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
    output_dir = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.dirname(__file__)), "outputs")
    run_eda(data_dir, output_dir)
