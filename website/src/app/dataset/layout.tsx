import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dataset & EDA",
  description: "Exploratory data analysis of the Itihasa corpus — 93K Sanskrit-English sentence pairs from the Rāmāyaṇa and Mahābhārata.",
};

export default function DatasetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
