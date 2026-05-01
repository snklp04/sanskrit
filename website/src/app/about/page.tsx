"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ExternalLink, Copy, Check, BookOpen, Lightbulb, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/section-header";
import { BIBTEX_ITIHASA, BIBTEX_TRANSFORMER } from "@/lib/data";

function CopyBlock({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs"
          onClick={() => {
            navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre className="bg-muted/50 rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed whitespace-pre-wrap break-words">
        {text}
      </pre>
    </div>
  );
}

const pipeline = [
  {
    step: "1",
    title: "Data Preparation",
    desc: "The Itihasa corpus provides 93K aligned Sanskrit-English pairs. Sentences are split into train/dev/test sets following the original paper's splits.",
  },
  {
    step: "2",
    title: "Tokenization",
    desc: "SentencePiece BPE models are trained separately for Sanskrit and English, each with a 16K subword vocabulary. Character coverage is set to 100% to handle all Unicode characters.",
  },
  {
    step: "3",
    title: "Model Training",
    desc: "A 16.3M-parameter Transformer Encoder-Decoder is trained for 17 epochs with Adam optimizer, linear warmup + cosine annealing LR schedule, and label smoothing.",
  },
  {
    step: "4",
    title: "Evaluation",
    desc: "The best checkpoint (epoch 12, val_loss=4.286) is evaluated on the test set using greedy decoding. Metrics computed: BLEU, chrF, chrF++, METEOR, and TER via sacrebleu.",
  },
];

const futureWork = [
  {
    title: "Larger Models",
    desc: "Scale up d_model to 512 or 1024 with more layers; explore adding pre-layer normalization for training stability.",
  },
  {
    title: "Pre-trained Models",
    desc: "Fine-tune mBART-50 or IndicTrans2 on the Itihasa corpus, leveraging multilingual pre-training for significantly better results.",
  },
  {
    title: "Attention Visualization",
    desc: "Implement attention heatmaps showing which Sanskrit tokens the model attends to when generating each English word.",
  },
  {
    title: "Beam Search Optimization",
    desc: "Tune beam search parameters and implement length normalization strategies to improve BLEU beyond greedy decoding.",
  },
  {
    title: "Data Augmentation",
    desc: "Explore back-translation, paraphrase mining, and synthetic data generation to expand the training corpus.",
  },
  {
    title: "Morphological Analysis",
    desc: "Integrate sandhi-splitting and morphological analyzers as preprocessing to help the model handle compound words better.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16">
      <SectionHeader
        badge="Research & About"
        title="Project Overview"
        description="A neural machine translation system for Sanskrit-to-English translation, built on the Itihasa corpus and the Transformer architecture."
      />

      {/* Paper reference */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="mb-12"
      >
        <Card className="border-amber-500/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-amber-500" />
              Dataset Paper
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-medium">
                Itihasa: A large-scale corpus for Sanskrit to English translation
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Rahul Aralikatte, Miryam de Lhoneux, Anoop Kunchukuttan, Anders Søgaard
              </p>
              <p className="text-sm text-muted-foreground">
                Proceedings of the 8th Workshop on Asian Translation (WAT2021), ACL 2021
              </p>
            </div>
            <Link
              href="https://aclanthology.org/2021.wat-1.22/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm">
                Read Paper <ExternalLink className="ml-2 h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </motion.div>

      {/* Methodology */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-12"
      >
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-amber-500" />
          Methodology
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {pipeline.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
            >
              <Card className="h-full">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 font-bold text-sm shrink-0">
                      {step.step}
                    </span>
                    <div>
                      <h3 className="font-semibold text-sm mb-1">{step.title}</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Citations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-12 space-y-6"
      >
        <h2 className="text-2xl font-bold">Citations</h2>
        <CopyBlock text={BIBTEX_ITIHASA} label="Itihasa Dataset (BibTeX)" />
        <CopyBlock text={BIBTEX_TRANSFORMER} label="Transformer Architecture (BibTeX)" />
      </motion.div>

      {/* Future Work */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-12"
      >
        <h2 className="text-2xl font-bold mb-6">Future Work</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {futureWork.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
            >
              <Card className="h-full hover:border-amber-500/30 transition-colors">
                <CardContent className="p-5">
                  <h3 className="font-semibold text-sm mb-2">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Acknowledgments */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-amber-500" />
              Acknowledgments
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
            <p>
              The Itihasa dataset was created by Rahul Aralikatte, Miryam de Lhoneux,
              Anoop Kunchukuttan, and Anders Søgaard, providing the first large-scale
              parallel corpus for Sanskrit-English translation from the ancient epics.
            </p>
            <p>
              The English translations in the corpus are based on the public domain
              translations by M.N. Dutt (Rāmāyaṇa, 1891) and K.M. Ganguli
              (Mahābhārata, 1883–1896).
            </p>
            <p>
              The Transformer architecture follows{" "}
              <em>Attention is All You Need</em> by Vaswani et al. (2017).
              Subword tokenization uses SentencePiece by Kudo &amp; Richardson (2018).
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
