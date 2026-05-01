"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Database,
  BarChart3,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { STATS, PROJECT, SAMPLE_TRANSLATIONS } from "@/lib/data";

const HERO_SHLOKA = "धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः";
const HERO_TRANSLATION =
  "On the sacred field of Kurukṣetra, assembled and eager for battle...";

function TypewriterText({ text, delay = 0 }: { text: string; delay?: number }) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const startTimeout = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(startTimeout);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    if (displayed.length >= text.length) return;
    const timeout = setTimeout(
      () => setDisplayed(text.slice(0, displayed.length + 1)),
      35
    );
    return () => clearTimeout(timeout);
  }, [displayed, started, text]);

  return (
    <span>
      {displayed}
      {displayed.length < text.length && started && (
        <span className="animate-pulse">|</span>
      )}
    </span>
  );
}

const stats = [
  {
    value: STATS.trainingPairs,
    label: "Training Pairs",
    icon: Database,
  },
  {
    value: STATS.parameters,
    label: "Parameters",
    icon: Brain,
  },
  {
    value: STATS.bleu,
    label: "BLEU Score",
    icon: BarChart3,
  },
  {
    value: STATS.meteor,
    label: "METEOR",
    icon: Sparkles,
  },
];

const features = [
  {
    title: "Interactive Demo",
    description:
      "Try translating Sanskrit shlokas in real-time with our trained model.",
    icon: Sparkles,
    href: "/demo",
  },
  {
    title: "Model Architecture",
    description:
      "Explore the Transformer Encoder-Decoder with 16.3M parameters.",
    icon: Brain,
    href: "/architecture",
  },
  {
    title: "Dataset & Analysis",
    description:
      "93K shlokas from the Rāmāyaṇa & Mahābhārata with rich EDA.",
    icon: Database,
    href: "/dataset",
  },
  {
    title: "Training & Evaluation",
    description:
      "Training curves, metrics dashboards, and detailed results.",
    icon: BarChart3,
    href: "/training",
  },
];

export default function HomePage() {
  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-orange-500/5" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-24 sm:pt-32 sm:pb-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-center"
          >
            <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-sm font-medium text-amber-600 dark:text-amber-400 mb-6">
              <BookOpen className="h-3.5 w-3.5 mr-2" />
              Transformer Encoder-Decoder &middot; Itihasa Corpus
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-6">
              <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 bg-clip-text text-transparent animate-gradient">
                {PROJECT.tagline}
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed">
              {PROJECT.description}
            </p>

            {/* Typewriter demo */}
            <div className="max-w-2xl mx-auto mb-12">
              <Card className="border-amber-500/20 bg-card/50 backdrop-blur-sm">
                <CardContent className="p-6 space-y-4">
                  <div className="text-left">
                    <span className="text-xs font-medium text-amber-500 uppercase tracking-wider">
                      Sanskrit Input
                    </span>
                    <p className="font-devanagari text-xl sm:text-2xl mt-1 text-foreground leading-relaxed">
                      <TypewriterText text={HERO_SHLOKA} />
                    </p>
                  </div>
                  <div className="border-t border-border" />
                  <div className="text-left">
                    <span className="text-xs font-medium text-amber-500 uppercase tracking-wider">
                      English Translation
                    </span>
                    <p className="text-lg sm:text-xl mt-1 text-muted-foreground italic leading-relaxed">
                      <TypewriterText text={HERO_TRANSLATION} delay={2500} />
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/demo">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-lg shadow-amber-500/20"
                >
                  Try Translation Demo <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/architecture">
                <Button variant="outline" size="lg">
                  Explore Architecture
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-border/40 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <Card className="text-center border-border/50 hover:border-amber-500/30 transition-colors">
                  <CardContent className="p-6">
                    <stat.icon className="h-6 w-6 text-amber-500 mx-auto mb-3" />
                    <p className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                      {stat.value}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {stat.label}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Explore the Project
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From dataset analysis to interactive translation — dive deep into
              every aspect of the Sanskrit NMT pipeline.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <Link href={feature.href}>
                  <Card className="group h-full border-border/50 hover:border-amber-500/30 hover:shadow-lg hover:shadow-amber-500/5 transition-all duration-300 cursor-pointer">
                    <CardContent className="p-6 flex items-start gap-4">
                      <div className="rounded-lg bg-amber-500/10 p-3 shrink-0 group-hover:bg-amber-500/20 transition-colors">
                        <feature.icon className="h-6 w-6 text-amber-500" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg mb-1 group-hover:text-amber-500 transition-colors">
                          {feature.title}
                        </h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0 mt-1 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Translations */}
      <section className="py-20 bg-muted/30 border-t border-border/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Sample Translations
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              See how the model translates shlokas from the ancient epics.
            </p>
          </motion.div>

          <div className="space-y-6 max-w-4xl mx-auto">
            {SAMPLE_TRANSLATIONS.slice(0, 3).map((sample, i) => (
              <motion.div
                key={sample.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
              >
                <Card className="border-border/50 overflow-hidden">
                  <CardContent className="p-0">
                    <div className="bg-amber-500/5 p-4 border-b border-border/50">
                      <span className="text-xs font-medium text-amber-500 uppercase tracking-wider">
                        Sanskrit
                      </span>
                      <p className="font-devanagari text-lg mt-1 leading-relaxed">
                        {sample.src}
                      </p>
                    </div>
                    <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border/50">
                      <div className="p-4">
                        <span className="text-xs font-medium text-blue-500 uppercase tracking-wider">
                          Model Output
                        </span>
                        <p className="text-sm mt-1 text-muted-foreground leading-relaxed">
                          {sample.hyp}
                        </p>
                      </div>
                      <div className="p-4">
                        <span className="text-xs font-medium text-emerald-500 uppercase tracking-wider">
                          Reference
                        </span>
                        <p className="text-sm mt-1 text-muted-foreground leading-relaxed">
                          {sample.ref}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/evaluation">
              <Button variant="outline">
                See All Results <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
