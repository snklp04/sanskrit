"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/section-header";
import { MODEL_CONFIG } from "@/lib/data";

const configRows = [
  { param: "Architecture", value: MODEL_CONFIG.architecture },
  { param: "d_model (embedding dim)", value: MODEL_CONFIG.d_model },
  { param: "Attention Heads", value: MODEL_CONFIG.nhead },
  { param: "Encoder Layers", value: MODEL_CONFIG.num_encoder_layers },
  { param: "Decoder Layers", value: MODEL_CONFIG.num_decoder_layers },
  { param: "Feed-Forward Dim", value: MODEL_CONFIG.dim_feedforward },
  { param: "Dropout", value: MODEL_CONFIG.dropout },
  { param: "Source Vocab Size", value: MODEL_CONFIG.vocab_size_src.toLocaleString() },
  { param: "Target Vocab Size", value: MODEL_CONFIG.vocab_size_tgt.toLocaleString() },
  { param: "Max Sequence Length", value: `${MODEL_CONFIG.max_seq_len} tokens` },
  { param: "Label Smoothing", value: MODEL_CONFIG.label_smoothing },
  { param: "Total Parameters", value: MODEL_CONFIG.totalParams },
];

const trainingRows = [
  { param: "Tokenization", value: MODEL_CONFIG.tokenization },
  { param: "Optimizer", value: MODEL_CONFIG.optimizer },
  { param: "Peak Learning Rate", value: MODEL_CONFIG.peakLR },
  { param: "LR Schedule", value: MODEL_CONFIG.lrSchedule },
  { param: "Batch Size", value: MODEL_CONFIG.batchSize },
  { param: "Early Stopping Patience", value: `${MODEL_CONFIG.earlyStoppingPatience} epochs` },
];

const paramBreakdown = [
  { component: "Source Embedding", params: "16,000 × 256 = 4,096,000", pct: 25.2 },
  { component: "Target Embedding", params: "16,000 × 256 = 4,096,000", pct: 25.2 },
  { component: "Positional Encoding", params: "Precomputed (no params)", pct: 0 },
  { component: "3× Encoder Layers", params: "~1,842,176", pct: 11.3 },
  { component: "3× Decoder Layers", params: "~2,364,672", pct: 14.6 },
  { component: "Output Projection", params: "256 × 16,000 = 4,096,000", pct: 25.2 },
];

const archBlocks = [
  {
    title: "Token Embedding",
    description:
      "Maps discrete token IDs to dense 256-dimensional vectors. The embedding values are scaled by √d_model to preserve gradient magnitudes during training.",
    color: "amber",
  },
  {
    title: "Positional Encoding",
    description:
      "Adds sinusoidal position information to embeddings so the model understands token order. Uses fixed (non-learned) sin/cos functions at different frequencies, allowing generalization to unseen sequence lengths.",
    color: "orange",
  },
  {
    title: "Multi-Head Attention",
    description:
      "8 parallel attention heads each learn different relationship patterns between tokens. The heads attend to 32-dimensional subspaces (256/8), then concatenate and project back to 256 dimensions.",
    color: "blue",
  },
  {
    title: "Feed-Forward Network",
    description:
      "A two-layer MLP (256→512→256) with ReLU activation applied position-wise. This gives the model capacity to learn complex token-level transformations beyond what attention captures.",
    color: "emerald",
  },
  {
    title: "Cross-Attention",
    description:
      "In the decoder, cross-attention layers allow each target token to attend to all source tokens in the encoder output. This is the mechanism that \"reads\" the Sanskrit input while generating English output.",
    color: "purple",
  },
  {
    title: "Output Projection",
    description:
      "A linear layer mapping the 256-dim decoder output to logits over the 16K target vocabulary, followed by softmax to produce next-token probabilities.",
    color: "rose",
  },
];

const colorMap: Record<string, string> = {
  amber: "border-amber-500/30 bg-amber-500/5",
  orange: "border-orange-500/30 bg-orange-500/5",
  blue: "border-blue-500/30 bg-blue-500/5",
  emerald: "border-emerald-500/30 bg-emerald-500/5",
  purple: "border-purple-500/30 bg-purple-500/5",
  rose: "border-rose-500/30 bg-rose-500/5",
};

const badgeColorMap: Record<string, string> = {
  amber: "border-amber-500/50 text-amber-600 dark:text-amber-400",
  orange: "border-orange-500/50 text-orange-600 dark:text-orange-400",
  blue: "border-blue-500/50 text-blue-600 dark:text-blue-400",
  emerald: "border-emerald-500/50 text-emerald-600 dark:text-emerald-400",
  purple: "border-purple-500/50 text-purple-600 dark:text-purple-400",
  rose: "border-rose-500/50 text-rose-600 dark:text-rose-400",
};

export default function ArchitecturePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <SectionHeader
        badge="Model Architecture"
        title="Transformer Encoder-Decoder"
        description="A faithful implementation of Vaswani et al. (2017) with 16.3M parameters, adapted for Sanskrit-to-English translation."
      />

      {/* Architecture Diagram */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="mb-16"
      >
        <Card className="overflow-hidden border-amber-500/20">
          <CardContent className="p-8">
            <div className="flex flex-col lg:flex-row gap-8 items-stretch">
              {/* Encoder */}
              <div className="flex-1 space-y-3">
                <h3 className="font-bold text-center text-lg mb-4">
                  <Badge variant="outline" className="text-sm px-3 py-1">Encoder (×3)</Badge>
                </h3>
                <div className="space-y-2">
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-center text-sm font-medium">
                    Input Embedding + Positional Encoding
                  </div>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="rounded-lg border border-border p-3 space-y-2">
                      <p className="text-xs text-muted-foreground text-center">Layer {i}</p>
                      <div className="rounded border border-blue-500/30 bg-blue-500/5 p-2 text-center text-xs">
                        Multi-Head Self-Attention (8 heads)
                      </div>
                      <div className="rounded border border-muted-foreground/20 bg-muted/30 p-2 text-center text-xs">
                        Add & Norm
                      </div>
                      <div className="rounded border border-emerald-500/30 bg-emerald-500/5 p-2 text-center text-xs">
                        Feed-Forward (256→512→256)
                      </div>
                      <div className="rounded border border-muted-foreground/20 bg-muted/30 p-2 text-center text-xs">
                        Add & Norm
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Arrow */}
              <div className="hidden lg:flex items-center justify-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <div className="w-px h-8 bg-border" />
                  <span className="text-xs font-medium">Memory</span>
                  <span className="text-lg">→</span>
                  <div className="w-px h-8 bg-border" />
                </div>
              </div>

              {/* Decoder */}
              <div className="flex-1 space-y-3">
                <h3 className="font-bold text-center text-lg mb-4">
                  <Badge variant="outline" className="text-sm px-3 py-1">Decoder (×3)</Badge>
                </h3>
                <div className="space-y-2">
                  <div className="rounded-lg border border-orange-500/30 bg-orange-500/5 p-3 text-center text-sm font-medium">
                    Output Embedding + Positional Encoding
                  </div>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="rounded-lg border border-border p-3 space-y-2">
                      <p className="text-xs text-muted-foreground text-center">Layer {i}</p>
                      <div className="rounded border border-blue-500/30 bg-blue-500/5 p-2 text-center text-xs">
                        Masked Multi-Head Self-Attention
                      </div>
                      <div className="rounded border border-muted-foreground/20 bg-muted/30 p-2 text-center text-xs">
                        Add & Norm
                      </div>
                      <div className="rounded border border-purple-500/30 bg-purple-500/5 p-2 text-center text-xs">
                        Multi-Head Cross-Attention (8 heads)
                      </div>
                      <div className="rounded border border-muted-foreground/20 bg-muted/30 p-2 text-center text-xs">
                        Add & Norm
                      </div>
                      <div className="rounded border border-emerald-500/30 bg-emerald-500/5 p-2 text-center text-xs">
                        Feed-Forward (256→512→256)
                      </div>
                      <div className="rounded border border-muted-foreground/20 bg-muted/30 p-2 text-center text-xs">
                        Add & Norm
                      </div>
                    </div>
                  ))}
                  <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3 text-center text-sm font-medium">
                    Linear → Softmax (16K vocab)
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Component explanations */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
        {archBlocks.map((block, i) => (
          <motion.div
            key={block.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
          >
            <Card className={`h-full ${colorMap[block.color]}`}>
              <CardContent className="p-5">
                <Badge variant="outline" className={`mb-3 ${badgeColorMap[block.color]}`}>
                  {block.title}
                </Badge>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {block.description}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Hyperparameter Table */}
      <div className="grid lg:grid-cols-2 gap-8 mb-16">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Model Hyperparameters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Parameter</th>
                      <th className="text-right py-2 font-medium text-muted-foreground">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {configRows.map((row) => (
                      <tr key={row.param} className="border-b border-border/50">
                        <td className="py-2.5 pr-4">{row.param}</td>
                        <td className="py-2.5 text-right font-mono text-amber-600 dark:text-amber-400">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Training Configuration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Setting</th>
                        <th className="text-right py-2 font-medium text-muted-foreground">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trainingRows.map((row) => (
                        <tr key={row.param} className="border-b border-border/50">
                          <td className="py-2.5 pr-4">{row.param}</td>
                          <td className="py-2.5 text-right font-mono text-amber-600 dark:text-amber-400">
                            {row.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Parameter Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {paramBreakdown.map((item) => (
                    <div key={item.component} className="flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="truncate">{item.component}</span>
                          <span className="text-muted-foreground shrink-0 ml-2">
                            {item.pct > 0 ? `${item.pct}%` : "—"}
                          </span>
                        </div>
                        {item.pct > 0 && (
                          <div className="h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
                              style={{ width: `${item.pct}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-4 text-right">
                  Total: {MODEL_CONFIG.totalParams} parameters (~16.3M)
                </p>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>

      {/* Special Tokens */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle className="text-lg">Tokenization Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Both Sanskrit and English text are tokenized using{" "}
              <strong>SentencePiece BPE</strong> (Byte-Pair Encoding) with a vocabulary
              of 16,000 subword units per language. BPE is essential for handling
              Sanskrit&apos;s rich morphology — compound words and sandhi forms are split
              into meaningful subword pieces, enabling the model to generalize across
              unseen word forms.
            </p>
            <div className="flex flex-wrap gap-3">
              {Object.entries(MODEL_CONFIG.specialTokens).map(([name, id]) => (
                <div
                  key={name}
                  className="inline-flex items-center gap-2 rounded-lg border border-border/50 bg-background px-3 py-1.5"
                >
                  <span className="font-mono text-xs text-amber-500">{id}</span>
                  <span className="text-sm text-muted-foreground uppercase">{name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
