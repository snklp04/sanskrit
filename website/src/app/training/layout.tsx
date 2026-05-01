import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Training Results",
  description: "Training dynamics, loss curves, perplexity, and learning rate schedule for the Sanskrit NMT model.",
};

export default function TrainingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
