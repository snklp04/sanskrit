# Sanskrit-English Neural Machine Translation — Results Documentation

**Project**: Seq2Seq Transformer for Sanskrit-to-English Translation  
**Dataset**: Itihasa — 93,033 Sanskrit shlokas from the Ramayana & Mahabharata  
**Reference**: Aralikatte et al. (2021), "Itihasa: A large-scale corpus for Sanskrit to English translation", WAT 2021, ACL  

---

## 1. Directory Structure

```
outputs/
├── eda_plots/                    # Exploratory Data Analysis visualizations (8 images)
│   ├── dataset_splits.png
│   ├── sentence_length_distributions.png
│   ├── length_correlation.png
│   ├── vocabulary_stats.png
│   ├── top_words.png
│   ├── length_boxplots.png
│   ├── avg_word_length_chars.png
│   └── length_ratio_distribution.png
│
├── plots/                        # Training & Evaluation visualizations (11 images)
│   ├── training_curves.png
│   ├── loss_curve.png
│   ├── perplexity_curve.png
│   ├── epoch_times.png
│   ├── metric_comparison.png
│   ├── metrics_summary_table.png
│   ├── test_bleu_distribution.png
│   ├── test_quality_buckets.png
│   ├── test_ngram_precision.png
│   ├── test_length_analysis.png
│   └── test_sample_translations.png
│
├── eval_greedy/                  # Evaluation results (greedy decoding)
│   ├── test_metrics.json
│   ├── test_translations.txt
│   └── test_sentence_bleus.npy
│
├── checkpoints/                  # Saved model weights
│   ├── best_model.pt
│   ├── checkpoint_epoch_5.pt
│   ├── checkpoint_epoch_10.pt
│   └── checkpoint_epoch_15.pt
│
├── sp_models/                    # SentencePiece tokenizer models
│   ├── src_sn.model
│   ├── src_sn.vocab
│   ├── tgt_en.model
│   └── tgt_en.vocab
│
├── eda_summary.json              # Dataset statistics in JSON
├── training_history.json         # Per-epoch training metrics in JSON
└── RESULTS_DOCUMENTATION.md      # This file
```

---

## 2. Dataset Overview

| Split | Sentence Pairs | Sanskrit Words | English Words | Sanskrit Vocab | English Vocab |
|-------|---------------|----------------|---------------|----------------|---------------|
| Train | 75,161 | 844,761 | 2,335,257 | 267,523 | 81,823 |
| Dev   | 6,148  | 71,130  | 195,956   | 36,193  | 20,429  |
| Test  | 11,721 | 130,816 | 359,532   | 60,526  | 29,509  |
| **Total** | **93,030** | **1,046,707** | **2,890,745** | — | — |

**Key observations**:
- Sanskrit sentences average **11.2 words** (median 10), English averages **31.1 words** (median 27) — a ~2.8x expansion ratio
- Sanskrit has a much higher type-token ratio (0.317 vs 0.035) due to its highly inflected morphology
- Average Sanskrit word length is 7.8 characters vs 4.8 for English, reflecting Sanskrit's agglutinative compound words

---

## 3. Model Configuration

| Parameter | Value |
|-----------|-------|
| Architecture | Transformer Encoder-Decoder (Vaswani et al., 2017) |
| d_model | 256 |
| Attention heads | 8 |
| Encoder layers | 3 |
| Decoder layers | 3 |
| Feed-forward dim | 512 |
| Dropout | 0.1 |
| Total parameters | **16,258,688** (~16.3M) |
| Tokenization | SentencePiece BPE, 16K vocab per language |
| Max sequence length | 128 subword tokens |
| Optimizer | Adam (betas=0.9, 0.98) |
| Peak learning rate | 5e-4 |
| LR schedule | Linear warmup (2000 steps) + cosine annealing |
| Label smoothing | 0.1 |
| Batch size | 64 |
| Early stopping patience | 5 epochs |
| Training device | NVIDIA GeForce RTX 5050 Laptop GPU (8 GB) |

---

## 4. Training Results

Best model saved at **epoch 12** (val_loss = 4.286).  
Early stopping triggered at **epoch 17** (patience = 5).  
Total training time: **66.6 minutes**.

| Epoch | Train Loss | Val Loss | Train PPL | Val PPL | Learning Rate |
|-------|-----------|---------|-----------|---------|---------------|
| 1     | 6.861     | 5.626   | 954.6     | 277.6   | 2.94e-4       |
| 2     | 5.372     | 5.061   | 215.3     | 157.8   | 5.00e-4       |
| 3     | 4.920     | 4.735   | 137.0     | 113.9   | 4.97e-4       |
| 4     | 4.621     | 4.552   | 101.6     | 94.9    | 4.92e-4       |
| 5     | 4.417     | 4.445   | 82.8      | 85.2    | 4.83e-4       |
| 6     | 4.267     | 4.378   | 71.3      | 79.6    | 4.72e-4       |
| 7     | 4.150     | 4.338   | 63.4      | 76.5    | 4.58e-4       |
| 8     | 4.052     | 4.313   | 57.5      | 74.7    | 4.41e-4       |
| 9     | 3.968     | 4.298   | 52.9      | 73.6    | 4.22e-4       |
| 10    | 3.895     | 4.289   | 49.2      | 72.9    | 4.01e-4       |
| 11    | 3.828     | 4.288   | 46.0      | 72.8    | 3.78e-4       |
| **12**| **3.767** | **4.286** | **43.2** | **72.7** | **3.54e-4** |
| 13    | 3.713     | 4.290   | 41.0      | 73.0    | 3.28e-4       |
| 14    | 3.659     | 4.302   | 38.8      | 73.8    | 3.01e-4       |
| 15    | 3.611     | 4.310   | 37.0      | 74.4    | 2.74e-4       |
| 16    | 3.565     | 4.316   | 35.4      | 74.9    | 2.46e-4       |
| 17    | 3.522     | 4.324   | 33.9      | 75.5    | 2.18e-4       |

---

## 5. Evaluation Metrics (Test Set — Greedy Decoding)

| Metric | Score | Description |
|--------|-------|-------------|
| **BLEU** | **7.09** | Corpus-level BLEU (sacrebleu, case-sensitive) |
| BLEU-1 | 33.83 | Unigram precision |
| BLEU-2 | 10.18 | Bigram precision |
| BLEU-3 | 4.09 | Trigram precision |
| BLEU-4 | 1.80 | 4-gram precision |
| Brevity Penalty | 1.00 | No brevity penalty (output slightly longer than reference) |
| **chrF** | **29.41** | Character-level F-score |
| chrF++ | 27.91 | chrF with word-level bigrams |
| **METEOR** | **27.10** | METEOR score (synonym-aware) |
| TER | 100.04 | Translation Edit Rate |
| Length Ratio | 1.05 | Hypothesis/Reference length ratio (1.0 = perfect) |
| Sentence BLEU (mean) | 7.33 | Average per-sentence BLEU |
| Sentence BLEU (median) | 5.17 | Median per-sentence BLEU |
| Sentence BLEU (std) | 6.51 | Standard deviation of per-sentence BLEU |

**Quality bucket distribution** (sentence-level BLEU ranges):

| BLEU Range | Count | Percentage |
|------------|-------|------------|
| 0–10       | 9,019 | 76.9%      |
| 10–20      | 2,034 | 17.4%      |
| 20–30      | 543   | 4.6%       |
| 30–40      | 85    | 0.7%       |
| 40–50      | 33    | 0.3%       |
| 50+        | 7     | 0.06%      |

---

## 6. EDA Plots — Detailed Descriptions

All EDA images are in `eda_plots/`. Resolution: 300 DPI.

### 6.1 `dataset_splits.png`
**Title**: Itihasa Dataset Split Distribution  
**Type**: Bar chart  
**Shows**: The number of parallel sentence pairs in each data split — Train (75,161), Dev (6,148), and Test (11,721). Each bar is labeled with the exact count. This plot visually demonstrates the standard ~80/7/13 train/dev/test split ratio used in the dataset.

### 6.2 `sentence_length_distributions.png`
**Title**: Sentence Length Distributions Across Splits  
**Type**: 2x3 grid of histograms (6 plots)  
**Shows**: Word-count-per-sentence distributions for Sanskrit (top row) and English (bottom row), across Train, Dev, and Test splits. Each histogram includes a red dashed line marking the mean. Key insight: Sanskrit sentences are compact (~11 words on average) while English translations are ~3x longer (~31 words), reflecting the dense, inflected nature of Sanskrit.

### 6.3 `length_correlation.png`
**Title**: Sanskrit vs English Sentence Lengths  
**Type**: 1x3 grid of scatter plots  
**Shows**: Source (Sanskrit) sentence length on the X-axis vs target (English) sentence length on the Y-axis, one plot per split. A red dashed y=x reference line is included. The Pearson correlation coefficient (r) is displayed in each title. This reveals the strong positive correlation between source and target lengths and the consistent ~2.8x expansion factor.

### 6.4 `vocabulary_stats.png`
**Title**: Vocabulary Size by Split / Lexical Diversity (Type-Token Ratio)  
**Type**: Two side-by-side grouped bar charts  
**Shows**: (Left) Vocabulary sizes for Sanskrit and English across Train/Dev/Test — Sanskrit has a dramatically larger vocabulary (267K vs 82K in train) due to its rich morphology. (Right) Type-token ratio comparison — Sanskrit's ratio (0.32) is 9x higher than English (0.035), quantifying its lexical diversity.

### 6.5 `top_words.png`
**Title**: Top-20 Sanskrit Words (Train) / Top-20 English Words (Train)  
**Type**: Two horizontal bar charts side by side  
**Shows**: The 20 most frequent words in each language from the training set, with frequency counts. For English, common function words like "the", "of", "and" dominate. For Sanskrit, high-frequency grammatical particles and common verb forms appear most often.

### 6.6 `length_boxplots.png`
**Title**: Sanskrit / English Sentence Length Distribution  
**Type**: Two side-by-side box plots (3 boxes each for Train/Dev/Test)  
**Shows**: Statistical summary of words-per-sentence across splits — median, quartiles, and outliers. The boxes highlight that length distributions are consistent across splits (no distribution shift), validating the random split quality. Sanskrit has tight distributions while English shows more variance and more outliers.

### 6.7 `avg_word_length_chars.png`
**Title**: Average Word Length in Characters  
**Type**: Grouped bar chart  
**Shows**: Mean character count per word for Sanskrit (~7.8 chars) vs English (~4.8 chars) across Train/Dev/Test. This reflects Sanskrit's agglutinative compound word formation (sandhi), where multiple morphemes fuse into long surface forms, making subword tokenization essential.

### 6.8 `length_ratio_distribution.png`
**Title**: English-to-Sanskrit Sentence Length Ratio (Train)  
**Type**: Histogram with mean and median lines  
**Shows**: Distribution of per-sentence English/Sanskrit word count ratios. The mean ratio is ~2.8 and the median is similar, confirming that English translations are roughly 2.8x longer than their Sanskrit sources. The distribution is right-skewed with some extreme outliers.

---

## 7. Training & Evaluation Plots — Detailed Descriptions

All training/evaluation images are in `plots/`. Resolution: 300 DPI.

### 7.1 `training_curves.png`
**Title**: Training & Validation Loss / Perplexity / Learning Rate Schedule  
**Type**: 1x3 grid of line plots  
**Shows**: A combined overview of all three training dynamics in one figure:
- **(Left)** Train and validation loss over 17 epochs — both decrease sharply then diverge as the model begins overfitting after epoch 12
- **(Center)** Train and validation perplexity — mirrors the loss curves; train PPL drops from 955 to 34, val PPL from 278 to 73
- **(Right)** Learning rate schedule — linear warmup to peak 5e-4 over 2000 steps (~1.7 epochs), followed by cosine decay

### 7.2 `loss_curve.png`
**Title**: Training & Validation Loss  
**Type**: Single high-resolution line plot  
**Shows**: Detailed view of cross-entropy loss over all 17 epochs. Train loss decreases monotonically from 6.86 to 3.52. Validation loss decreases until epoch 12 (4.286) then rises, indicating the onset of overfitting. The gap between train and val loss widens after epoch 8, which is characteristic of a model learning the training distribution well but starting to memorize.

### 7.3 `perplexity_curve.png`
**Title**: Training & Validation Perplexity  
**Type**: Single high-resolution line plot  
**Shows**: Perplexity (exp of loss) over epochs. Train PPL drops from 954.6 to 33.9. Val PPL drops from 277.6 to a minimum of 72.7 at epoch 12 (best model), then rises. Perplexity directly measures how "surprised" the model is by the next token — lower is better. A val PPL of 72.7 means the model narrows down the next word to roughly 73 candidates on average.

### 7.4 `epoch_times.png`
**Title**: Per-Epoch Training Time  
**Type**: Bar chart  
**Shows**: Wall-clock time in seconds for each of the 17 training epochs. Most epochs took 130–155 seconds (~2.2–2.6 minutes). One epoch (16) shows a spike to ~1685 seconds, likely due to system background activity. Total training time was 66.6 minutes on a single RTX 5050 Laptop GPU.

### 7.5 `metric_comparison.png`
**Title**: Translation Quality Metrics Comparison  
**Type**: Grouped bar chart with value labels  
**Shows**: Side-by-side comparison of all five main translation metrics — BLEU (7.09), chrF (29.41), chrF++ (27.91), METEOR (27.10), and TER (100.04). Each bar is annotated with its numeric value. This is useful for comparing against baselines or other models at a glance.

### 7.6 `metrics_summary_table.png`
**Title**: Translation Quality Metrics Summary  
**Type**: Publication-ready formatted table image  
**Shows**: A comprehensive table listing 13 metrics with their values in a clean, color-coded layout suitable for direct inclusion in a research paper or conference poster. Metrics include BLEU (1 through 4), chrF, chrF++, METEOR, TER, brevity penalty, length ratio, and sentence-level BLEU statistics.

### 7.7 `test_bleu_distribution.png`
**Title**: Sentence-Level BLEU Distribution / BLEU Score Density (KDE)  
**Type**: Two side-by-side plots — histogram and kernel density estimation  
**Shows**: (Left) Histogram of per-sentence BLEU scores across all 11,721 test sentences with mean (7.33, red line) and median (5.17, blue line) marked. The distribution is heavily right-skewed — most sentences score below 10, but a long tail extends to 50+. (Right) Smoothed KDE density plot of the same distribution showing the probability density shape.

### 7.8 `test_quality_buckets.png`
**Title**: Translation Quality Distribution (BLEU Buckets)  
**Type**: Pie chart + bar chart side by side  
**Shows**: Sentences grouped into quality ranges based on their sentence-level BLEU:
- 0–10: 9,019 sentences (76.9%) — low quality translations
- 10–20: 2,034 sentences (17.4%) — moderate quality
- 20–30: 543 sentences (4.6%) — good quality
- 30–40: 85 sentences (0.7%) — very good
- 40–50: 33 sentences (0.3%) — excellent
- 50+: 7 sentences (0.06%) — near-perfect

This reflects the inherent difficulty of Sanskrit-English translation.

### 7.9 `test_ngram_precision.png`
**Title**: N-gram Precision (BLEU Components)  
**Type**: Bar chart with 4 bars  
**Shows**: Individual precision scores for 1-grams through 4-grams — BLEU-1 (33.83%), BLEU-2 (10.18%), BLEU-3 (4.09%), BLEU-4 (1.80%). The steep drop-off from unigram to 4-gram is typical for machine translation — the model gets individual words right ~34% of the time but producing exact 4-word sequences matching the reference is much harder.

### 7.10 `test_length_analysis.png`
**Title**: Output vs Reference Length / Length Distribution / Length Ratio Distribution  
**Type**: 1x3 grid of plots  
**Shows**: 
- **(Left)** Scatter plot of hypothesis length vs reference length (words). Points cluster around the y=x diagonal, indicating the model produces outputs of appropriate length. The length ratio of 1.05 is nearly perfect.
- **(Center)** Overlapping histograms of reference and hypothesis word lengths — the distributions closely match, confirming no length bias.
- **(Right)** Histogram of per-sentence length ratios (hyp/ref) centered near 1.0 with mean marked.

### 7.11 `test_sample_translations.png`
**Title**: Sample Translations (Red=Worst, Yellow=Median, Green=Best)  
**Type**: Color-coded table with 20 example translations  
**Shows**: A curated selection of 20 translations from the test set — 5 worst (red), 10 median (yellow), and 5 best (green), sorted by sentence-level BLEU. Each row shows the sentence number, BLEU score, truncated Sanskrit source, model hypothesis, and reference translation. This provides qualitative evidence of translation quality at different performance levels.

---

## 8. Other Output Files

### `eda_summary.json`
Machine-readable JSON containing all dataset statistics — sentence counts, word counts, vocabulary sizes, type-token ratios, and length statistics (mean, std, min, max, median) for both languages across all three splits.

### `training_history.json`
Machine-readable JSON containing per-epoch training metrics — train_loss, val_loss, train_ppl, val_ppl, learning_rates, and epoch_times for all 17 epochs. Can be loaded into Python/pandas for further analysis.

### `eval_greedy/test_metrics.json`
All evaluation metrics in JSON format — BLEU (corpus and per-n-gram), chrF, chrF++, METEOR, TER, length statistics, sentence-level BLEU statistics, and quality bucket counts.

### `eval_greedy/test_translations.txt`
Full test set translations (11,721 examples), each showing:
- **SRC**: Original Sanskrit shloka
- **HYP**: Model's predicted English translation
- **REF**: Ground truth English translation (M.N. Dutt's translation)

### `eval_greedy/test_sentence_bleus.npy`
NumPy array of per-sentence BLEU scores for all 11,721 test sentences. Load with `numpy.load("test_sentence_bleus.npy")`.

### `checkpoints/best_model.pt`
PyTorch checkpoint of the best model (epoch 12, val_loss=4.286). Contains model_state_dict, optimizer_state_dict, scheduler_state_dict, and model configuration. Load with:
```python
checkpoint = torch.load("best_model.pt", map_location="cpu", weights_only=False)
model.load_state_dict(checkpoint["model_state_dict"])
```

### `sp_models/src_sn.model` and `tgt_en.model`
SentencePiece BPE tokenizer models (16K vocab each). Required for encoding new Sanskrit input and decoding model output back to English text.

---

## 9. Sample Translations

| # | Sanskrit (Source) | Model Output (Hypothesis) | Reference (M.N. Dutt) |
|---|-------------------|--------------------------|----------------------|
| 1 | विश्वामित्रवचः श्रुत्वा राघवः सहलक्ष्मणः। विस्मयं परमं गत्वा विश्वामित्रमथाब्रवीत्॥ | Hearing Visvamitra's words, Raghava, with Laksmana, said to Visvamitra, "O you having gone to the great ascetic, I have been greatly astonished. | Hearing the words of Visvamitra, Raghava, together with Laksmana, was struck with amazement, and spoke to Visvamitra, saying, |
| 2 | अत्यद्भुतमिदं ब्रह्मन् कथितं परमं त्वया। गङ्गावतरणं पुण्यं सागरस्यापि पूरणम्॥ | O Brahmana, you have described to me the great and excellent history of Ganga. It is also the sacred ocean of the waters of the Ganges. | O Brahmana, wonderful is the story that you have recited to us, viz; that of Ganga's sacred dissension and the replenishing of the Ocean. |
| 3 | ततः प्रभाते विमले विश्वामित्रं तपोधनम्। उवाच राघवो वाक्यं कृताह्निकमरिंदमः॥ | Then Raghava, the subduer of foes, having performed the morning rites, addressed Visvamitra, saying. | Then in the morning which happened to be bright, that subduer of his foes, Raghu's descendant, addressed the ascetic Visvamitra, who had finished his devotion. |

---

## 10. How to Reproduce

```bash
# Full pipeline (EDA + Training + Evaluation + Visualization)
python run_pipeline.py

# EDA only
python run_pipeline.py --eda-only

# Evaluation only (requires trained model in outputs/checkpoints/)
python run_pipeline.py --eval-only --num-workers 0

# Custom hyperparameters
python run_pipeline.py --epochs 30 --batch-size 64 --d-model 256 --lr 5e-4 --warmup-steps 2000
```

---

*Generated by the Sanskrit-English NMT Pipeline. All images are 300 DPI, suitable for conference papers and posters.*
