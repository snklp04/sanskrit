import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interactive Translation Demo",
  description: "Translate Sanskrit shlokas to English in real-time using our trained Transformer model.",
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
