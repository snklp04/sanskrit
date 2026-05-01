import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Research & About",
  description: "Project methodology, citations, dataset acknowledgments, and future work for the Sanskrit NMT project.",
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
