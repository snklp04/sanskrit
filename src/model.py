"""
Transformer-based Sequence-to-Sequence model for Sanskrit-English translation.
Implements a standard Encoder-Decoder Transformer with positional encoding,
following Vaswani et al. (2017) with modern enhancements.
"""

import math
import torch
import torch.nn as nn
from torch import Tensor


class PositionalEncoding(nn.Module):
    def __init__(self, d_model: int, max_len: int = 5000, dropout: float = 0.1):
        super().__init__()
        self.dropout = nn.Dropout(p=dropout)
        pe = torch.zeros(max_len, d_model)
        position = torch.arange(0, max_len, dtype=torch.float).unsqueeze(1)
        div_term = torch.exp(torch.arange(0, d_model, 2).float() * (-math.log(10000.0) / d_model))
        pe[:, 0::2] = torch.sin(position * div_term)
        pe[:, 1::2] = torch.cos(position * div_term)
        pe = pe.unsqueeze(0)  # (1, max_len, d_model)
        self.register_buffer("pe", pe)

    def forward(self, x: Tensor) -> Tensor:
        x = x + self.pe[:, : x.size(1)]
        return self.dropout(x)


class TokenEmbedding(nn.Module):
    def __init__(self, vocab_size: int, d_model: int):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, d_model)
        self.d_model = d_model

    def forward(self, tokens: Tensor) -> Tensor:
        return self.embedding(tokens) * math.sqrt(self.d_model)


class Seq2SeqTransformer(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.cfg = cfg

        self.src_embed = TokenEmbedding(cfg.vocab_size_src, cfg.d_model)
        self.tgt_embed = TokenEmbedding(cfg.vocab_size_tgt, cfg.d_model)
        self.pos_encoder = PositionalEncoding(cfg.d_model, cfg.max_seq_len, cfg.dropout)

        self.transformer = nn.Transformer(
            d_model=cfg.d_model,
            nhead=cfg.nhead,
            num_encoder_layers=cfg.num_encoder_layers,
            num_decoder_layers=cfg.num_decoder_layers,
            dim_feedforward=cfg.dim_feedforward,
            dropout=cfg.dropout,
            batch_first=True,
        )

        self.output_proj = nn.Linear(cfg.d_model, cfg.vocab_size_tgt)
        self._init_weights()

    def _init_weights(self):
        for p in self.parameters():
            if p.dim() > 1:
                nn.init.xavier_uniform_(p)

    def make_src_mask(self, src: Tensor) -> Tensor:
        return (src == self.cfg.pad_idx)

    def make_tgt_mask(self, tgt: Tensor) -> Tensor:
        sz = tgt.size(1)
        mask = torch.triu(torch.ones(sz, sz, device=tgt.device), diagonal=1).bool()
        return mask

    def make_tgt_padding_mask(self, tgt: Tensor) -> Tensor:
        return (tgt == self.cfg.pad_idx)

    def encode(self, src: Tensor, src_key_padding_mask: Tensor) -> Tensor:
        src_emb = self.pos_encoder(self.src_embed(src))
        return self.transformer.encoder(src_emb, src_key_padding_mask=src_key_padding_mask)

    def decode(
        self,
        tgt: Tensor,
        memory: Tensor,
        tgt_mask: Tensor,
        tgt_key_padding_mask: Tensor,
        memory_key_padding_mask: Tensor,
    ) -> Tensor:
        tgt_emb = self.pos_encoder(self.tgt_embed(tgt))
        return self.transformer.decoder(
            tgt_emb,
            memory,
            tgt_mask=tgt_mask,
            tgt_key_padding_mask=tgt_key_padding_mask,
            memory_key_padding_mask=memory_key_padding_mask,
        )

    def forward(self, src: Tensor, tgt: Tensor) -> Tensor:
        src_padding_mask = self.make_src_mask(src)
        tgt_mask = self.make_tgt_mask(tgt)
        tgt_padding_mask = self.make_tgt_padding_mask(tgt)

        memory = self.encode(src, src_padding_mask)
        decoder_out = self.decode(tgt, memory, tgt_mask, tgt_padding_mask, src_padding_mask)
        logits = self.output_proj(decoder_out)
        return logits

    def greedy_decode(self, src: Tensor, max_len: int = 128) -> Tensor:
        """Greedy decoding for inference."""
        self.eval()
        with torch.no_grad():
            src_padding_mask = self.make_src_mask(src)
            memory = self.encode(src, src_padding_mask)

            batch_size = src.size(0)
            ys = torch.full((batch_size, 1), self.cfg.bos_idx, dtype=torch.long, device=src.device)

            for _ in range(max_len - 1):
                tgt_mask = self.make_tgt_mask(ys)
                tgt_padding_mask = self.make_tgt_padding_mask(ys)
                out = self.decode(ys, memory, tgt_mask, tgt_padding_mask, src_padding_mask)
                logits = self.output_proj(out[:, -1:, :])
                next_token = logits.argmax(dim=-1)
                ys = torch.cat([ys, next_token], dim=1)

                if (next_token == self.cfg.eos_idx).all():
                    break

        return ys

    def beam_decode(self, src: Tensor, beam_size: int = 5, max_len: int = 128, length_penalty: float = 0.6) -> Tensor:
        """Beam search decoding for better translation quality."""
        self.eval()
        device = src.device
        batch_size = src.size(0)

        results = []
        with torch.no_grad():
            for b in range(batch_size):
                single_src = src[b:b+1]
                src_padding_mask = self.make_src_mask(single_src)
                memory = self.encode(single_src, src_padding_mask)

                # (beam_size, 1)
                ys = torch.full((beam_size, 1), self.cfg.bos_idx, dtype=torch.long, device=device)
                scores = torch.zeros(beam_size, device=device)
                memory_expanded = memory.expand(beam_size, -1, -1)
                src_pad_expanded = src_padding_mask.expand(beam_size, -1)

                complete = []

                for step in range(max_len - 1):
                    tgt_mask = self.make_tgt_mask(ys)
                    tgt_padding_mask = self.make_tgt_padding_mask(ys)
                    out = self.decode(ys, memory_expanded, tgt_mask, tgt_padding_mask, src_pad_expanded)
                    logits = self.output_proj(out[:, -1, :])
                    log_probs = torch.log_softmax(logits, dim=-1)

                    vocab_size = log_probs.size(-1)
                    next_scores = scores.unsqueeze(1) + log_probs  # (beam, vocab)

                    if step == 0:
                        next_scores = next_scores[0].unsqueeze(0)
                        flat_scores = next_scores.reshape(-1)
                        topk_scores, topk_ids = flat_scores.topk(beam_size)
                    else:
                        flat_scores = next_scores.reshape(-1)
                        topk_scores, topk_ids = flat_scores.topk(beam_size)

                    beam_ids = topk_ids // vocab_size
                    token_ids = topk_ids % vocab_size

                    ys = torch.cat([ys[beam_ids], token_ids.unsqueeze(1)], dim=1)
                    scores = topk_scores

                    # Check for EOS
                    eos_mask = (token_ids == self.cfg.eos_idx)
                    if eos_mask.any():
                        for i in range(beam_size):
                            if eos_mask[i]:
                                length = ys.size(1)
                                lp = ((5 + length) / 6) ** length_penalty
                                complete.append((scores[i].item() / lp, ys[i].clone()))
                        alive = (~eos_mask).nonzero(as_tuple=True)[0]
                        if len(alive) == 0 or len(complete) >= beam_size:
                            break
                        ys = ys[alive]
                        scores = scores[alive]
                        remaining = beam_size - len(alive)
                        if remaining > 0:
                            pad_ys = ys[:remaining]
                            pad_scores = scores[:remaining] - 1e9
                            ys = torch.cat([ys, pad_ys], dim=0)[:beam_size]
                            scores = torch.cat([scores, pad_scores], dim=0)[:beam_size]
                        memory_expanded = memory.expand(ys.size(0), -1, -1)
                        src_pad_expanded = src_padding_mask.expand(ys.size(0), -1)

                if not complete:
                    for i in range(ys.size(0)):
                        length = ys.size(1)
                        lp = ((5 + length) / 6) ** length_penalty
                        complete.append((scores[i].item() / lp, ys[i].clone()))

                complete.sort(key=lambda x: x[0], reverse=True)
                results.append(complete[0][1])

        max_result_len = max(r.size(0) for r in results)
        padded = torch.full((batch_size, max_result_len), self.cfg.pad_idx, dtype=torch.long, device=device)
        for i, r in enumerate(results):
            padded[i, :r.size(0)] = r

        return padded
