import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Model Architecture",
  description: "Explore the 16.3M-parameter Transformer Encoder-Decoder architecture for Sanskrit-English translation.",
};

export default function ArchitectureLayout({ children }: { children: React.ReactNode }) {
  return children;
}
