import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Evaluation & Metrics",
  description: "BLEU, chrF, METEOR, and TER metrics with quality distribution analysis for the Sanskrit-English translation model.",
};

export default function EvaluationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
