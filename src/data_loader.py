"""
Data loading, preprocessing, and tokenization for Sanskrit-English translation.
Uses SentencePiece for subword tokenization on both source and target languages.
"""

import os
import io
import torch
import sentencepiece as spm
from torch.utils.data import Dataset, DataLoader
from torch.nn.utils.rnn import pad_sequence
from typing import List, Tuple, Optional
from pathlib import Path


def read_file(path: str) -> List[str]:
    with open(path, "r", encoding="utf-8") as f:
        return [line.strip() for line in f if line.strip()]


def train_sentencepiece(texts: List[str], prefix: str, vocab_size: int = 16000):
    """Train a SentencePiece model from a list of texts."""
    model_file = f"{prefix}.model"
    if os.path.exists(model_file):
        sp = spm.SentencePieceProcessor()
        sp.load(model_file)
        return sp

    temp_file = f"{prefix}_corpus.txt"
    with open(temp_file, "w", encoding="utf-8") as f:
        for line in texts:
            f.write(line + "\n")

    spm.SentencePieceTrainer.train(
        input=temp_file,
        model_prefix=prefix,
        vocab_size=vocab_size,
        model_type="bpe",
        pad_id=0,
        bos_id=1,
        eos_id=2,
        unk_id=3,
        character_coverage=1.0,
        num_threads=os.cpu_count(),
        train_extremely_large_corpus=False,
    )

    sp = spm.SentencePieceProcessor()
    sp.load(model_file)
    os.remove(temp_file)
    return sp


class TranslationDataset(Dataset):
    def __init__(
        self,
        src_texts: List[str],
        tgt_texts: List[str],
        src_sp: spm.SentencePieceProcessor,
        tgt_sp: spm.SentencePieceProcessor,
        max_len: int = 128,
    ):
        assert len(src_texts) == len(tgt_texts), (
            f"Source ({len(src_texts)}) and target ({len(tgt_texts)}) must have same length"
        )
        self.src_texts = src_texts
        self.tgt_texts = tgt_texts
        self.src_sp = src_sp
        self.tgt_sp = tgt_sp
        self.max_len = max_len
        self.bos_id = 1
        self.eos_id = 2

    def __len__(self):
        return len(self.src_texts)

    def __getitem__(self, idx):
        src_ids = self.src_sp.encode(self.src_texts[idx], out_type=int)
        tgt_ids = self.tgt_sp.encode(self.tgt_texts[idx], out_type=int)

        src_ids = [self.bos_id] + src_ids[: self.max_len - 2] + [self.eos_id]
        tgt_ids = [self.bos_id] + tgt_ids[: self.max_len - 2] + [self.eos_id]

        return torch.tensor(src_ids, dtype=torch.long), torch.tensor(tgt_ids, dtype=torch.long)


def collate_fn(batch, pad_idx=0):
    src_batch, tgt_batch = zip(*batch)
    src_padded = pad_sequence(src_batch, batch_first=True, padding_value=pad_idx)
    tgt_padded = pad_sequence(tgt_batch, batch_first=True, padding_value=pad_idx)
    return src_padded, tgt_padded


def get_dataloaders(data_cfg, model_cfg, train_cfg):
    """Build tokenizers and data loaders for train/dev/test."""
    train_src = read_file(data_cfg.train_src)
    train_tgt = read_file(data_cfg.train_tgt)
    dev_src = read_file(data_cfg.dev_src)
    dev_tgt = read_file(data_cfg.dev_tgt)
    test_src = read_file(data_cfg.test_src)
    test_tgt = read_file(data_cfg.test_tgt)

    sp_dir = os.path.join(train_cfg.output_dir, "sp_models")
    os.makedirs(sp_dir, exist_ok=True)

    src_sp = train_sentencepiece(
        train_src,
        os.path.join(sp_dir, "src_sn"),
        vocab_size=model_cfg.vocab_size_src,
    )
    tgt_sp = train_sentencepiece(
        train_tgt,
        os.path.join(sp_dir, "tgt_en"),
        vocab_size=model_cfg.vocab_size_tgt,
    )

    train_ds = TranslationDataset(train_src, train_tgt, src_sp, tgt_sp, data_cfg.max_seq_len)
    dev_ds = TranslationDataset(dev_src, dev_tgt, src_sp, tgt_sp, data_cfg.max_seq_len)
    test_ds = TranslationDataset(test_src, test_tgt, src_sp, tgt_sp, data_cfg.max_seq_len)

    train_loader = DataLoader(
        train_ds,
        batch_size=train_cfg.batch_size,
        shuffle=True,
        num_workers=train_cfg.num_workers,
        collate_fn=collate_fn,
        pin_memory=True,
        drop_last=True,
    )
    dev_loader = DataLoader(
        dev_ds,
        batch_size=train_cfg.batch_size,
        shuffle=False,
        num_workers=train_cfg.num_workers,
        collate_fn=collate_fn,
        pin_memory=True,
    )
    test_loader = DataLoader(
        test_ds,
        batch_size=train_cfg.batch_size,
        shuffle=False,
        num_workers=train_cfg.num_workers,
        collate_fn=collate_fn,
        pin_memory=True,
    )

    return train_loader, dev_loader, test_loader, src_sp, tgt_sp
