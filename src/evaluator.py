"""
Comprehensive evaluation module for Sanskrit-English translation.
Computes:
- BLEU (1-4 gram), corpus and sentence level
- METEOR
- chrF / chrF++
- TER (Translation Edit Rate)
- Perplexity
- Length ratio analysis
- Per-sentence quality bucketing
"""

import os
import json
import torch
import numpy as np
from typing import Dict, List, Tuple, Optional
from collections import Counter
from tqdm import tqdm

import sacrebleu
from sacrebleu.metrics import BLEU, CHRF, TER

try:
    import nltk
    nltk.download("wordnet", quiet=True)
    nltk.download("omw-1.4", quiet=True)
    nltk.download("punkt_tab", quiet=True)
    from nltk.translate.meteor_score import meteor_score as nltk_meteor
    from nltk.tokenize import word_tokenize
    HAS_NLTK = True
except Exception:
    HAS_NLTK = False


def decode_ids(ids: List[int], sp, eos_id: int = 2) -> str:
    """Decode token IDs back to text, stopping at EOS."""
    tokens = []
    for id_ in ids:
        if id_ == eos_id:
            break
        if id_ > 3:  # skip pad, bos, eos, unk meta tokens
            tokens.append(id_)
    return sp.decode(tokens)


def translate_batch(model, src_batch: torch.Tensor, method: str = "greedy", 
                    beam_size: int = 5, max_len: int = 128, length_penalty: float = 0.6) -> torch.Tensor:
    """Translate a batch of source sequences."""
    if method == "beam":
        return model.beam_decode(src_batch, beam_size=beam_size, max_len=max_len, length_penalty=length_penalty)
    return model.greedy_decode(src_batch, max_len=max_len)


def compute_all_metrics(
    hypotheses: List[str],
    references: List[str],
) -> Dict:
    """Compute all translation metrics."""
    metrics = {}

    # BLEU scores (sacrebleu — standard in MT research)
    bleu = BLEU()
    bleu_result = bleu.corpus_score(hypotheses, [references])
    metrics["bleu"] = bleu_result.score
    metrics["bleu_1"] = bleu_result.precisions[0]
    metrics["bleu_2"] = bleu_result.precisions[1]
    metrics["bleu_3"] = bleu_result.precisions[2]
    metrics["bleu_4"] = bleu_result.precisions[3]
    metrics["bleu_bp"] = bleu_result.bp
    try:
        metrics["bleu_signature"] = str(bleu_result)
    except Exception:
        metrics["bleu_signature"] = "N/A"

    # chrF and chrF++
    chrf = CHRF()
    chrf_result = chrf.corpus_score(hypotheses, [references])
    metrics["chrf"] = chrf_result.score

    chrfpp = CHRF(word_order=2)
    chrfpp_result = chrfpp.corpus_score(hypotheses, [references])
    metrics["chrfpp"] = chrfpp_result.score

    # TER
    ter = TER()
    ter_result = ter.corpus_score(hypotheses, [references])
    metrics["ter"] = ter_result.score

    # METEOR (if NLTK available)
    if HAS_NLTK:
        meteor_scores = []
        for hyp, ref in zip(hypotheses, references):
            try:
                hyp_tokens = word_tokenize(hyp.lower())
                ref_tokens = word_tokenize(ref.lower())
                score = nltk_meteor([ref_tokens], hyp_tokens)
                meteor_scores.append(score)
            except Exception:
                meteor_scores.append(0.0)
        metrics["meteor"] = np.mean(meteor_scores) * 100
        metrics["meteor_scores"] = meteor_scores
    else:
        metrics["meteor"] = None

    # Length analysis
    hyp_lengths = [len(h.split()) for h in hypotheses]
    ref_lengths = [len(r.split()) for r in references]
    metrics["avg_hyp_length"] = np.mean(hyp_lengths)
    metrics["avg_ref_length"] = np.mean(ref_lengths)
    metrics["length_ratio"] = np.mean(hyp_lengths) / max(np.mean(ref_lengths), 1)

    # Sentence-level BLEU distribution
    sent_bleus = []
    for hyp, ref in zip(hypotheses, references):
        try:
            sb = BLEU(effective_order=True)
            score = sb.sentence_score(hyp, [ref])
            sent_bleus.append(score.score)
        except Exception:
            sent_bleus.append(0.0)
    metrics["sentence_bleu_mean"] = np.mean(sent_bleus)
    metrics["sentence_bleu_std"] = np.std(sent_bleus)
    metrics["sentence_bleu_median"] = np.median(sent_bleus)
    metrics["sentence_bleus"] = sent_bleus

    # Quality buckets
    buckets = {"0-10": 0, "10-20": 0, "20-30": 0, "30-40": 0, "40-50": 0, "50+": 0}
    for s in sent_bleus:
        if s < 10:
            buckets["0-10"] += 1
        elif s < 20:
            buckets["10-20"] += 1
        elif s < 30:
            buckets["20-30"] += 1
        elif s < 40:
            buckets["30-40"] += 1
        elif s < 50:
            buckets["40-50"] += 1
        else:
            buckets["50+"] += 1
    metrics["quality_buckets"] = buckets

    return metrics


def evaluate_model(
    model,
    test_loader,
    src_sp,
    tgt_sp,
    device: str,
    method: str = "greedy",
    beam_size: int = 5,
    max_len: int = 128,
    length_penalty: float = 0.6,
) -> Tuple[Dict, List[str], List[str], List[str]]:
    """
    Full evaluation pipeline.
    Returns metrics dict, source texts, hypothesis texts, reference texts.
    """
    model.eval()
    all_sources = []
    all_hypotheses = []
    all_references = []

    decode_batch_size = 8 if method == "beam" else 16

    with torch.no_grad():
        for src, tgt in tqdm(test_loader, desc=f"Evaluating ({method})"):
            src = src.to(device)

            batch_hyps = []
            for start in range(0, src.size(0), decode_batch_size):
                end = min(start + decode_batch_size, src.size(0))
                src_chunk = src[start:end]
                try:
                    pred_chunk = translate_batch(
                        model, src_chunk, method=method, beam_size=beam_size,
                        max_len=max_len, length_penalty=length_penalty
                    )
                    batch_hyps.append(pred_chunk.cpu())
                except RuntimeError as e:
                    if "out of memory" in str(e).lower():
                        torch.cuda.empty_cache()
                        pred_chunk = translate_batch(
                            model, src_chunk, method="greedy", max_len=max_len
                        )
                        batch_hyps.append(pred_chunk.cpu())
                    else:
                        raise

            max_pred_len = max(h.size(1) for h in batch_hyps)
            pred_ids = torch.zeros(src.size(0), max_pred_len, dtype=torch.long)
            offset = 0
            for h in batch_hyps:
                pred_ids[offset:offset+h.size(0), :h.size(1)] = h
                offset += h.size(0)

            for i in range(src.size(0)):
                src_text = decode_ids(src[i].cpu().tolist(), src_sp)
                hyp_text = decode_ids(pred_ids[i].tolist(), tgt_sp)
                ref_text = decode_ids(tgt[i].cpu().tolist(), tgt_sp)

                all_sources.append(src_text)
                all_hypotheses.append(hyp_text)
                all_references.append(ref_text)

            if device == "cuda":
                torch.cuda.empty_cache()

    # Filter out empty pairs
    filtered = [(s, h, r) for s, h, r in zip(all_sources, all_hypotheses, all_references) if r.strip()]
    if filtered:
        all_sources, all_hypotheses, all_references = zip(*filtered)
        all_sources = list(all_sources)
        all_hypotheses = list(all_hypotheses)
        all_references = list(all_references)

    metrics = compute_all_metrics(all_hypotheses, all_references)
    return metrics, all_sources, all_hypotheses, all_references


def save_evaluation_results(
    metrics: Dict,
    sources: List[str],
    hypotheses: List[str],
    references: List[str],
    output_dir: str,
    prefix: str = "test",
):
    """Save evaluation results to files."""
    os.makedirs(output_dir, exist_ok=True)

    # Save metrics (exclude per-sentence lists for the summary)
    summary_metrics = {
        k: v for k, v in metrics.items()
        if k not in ("sentence_bleus", "meteor_scores")
    }
    with open(os.path.join(output_dir, f"{prefix}_metrics.json"), "w") as f:
        json.dump(summary_metrics, f, indent=2, default=str)

    # Save translations
    with open(os.path.join(output_dir, f"{prefix}_translations.txt"), "w", encoding="utf-8") as f:
        for i, (s, h, r) in enumerate(zip(sources, hypotheses, references)):
            f.write(f"--- Example {i+1} ---\n")
            f.write(f"SRC: {s}\n")
            f.write(f"HYP: {h}\n")
            f.write(f"REF: {r}\n\n")

    # Save sentence-level BLEU scores
    if "sentence_bleus" in metrics:
        np.save(os.path.join(output_dir, f"{prefix}_sentence_bleus.npy"), metrics["sentence_bleus"])

    print(f"\nResults saved to {output_dir}")
