import Link from "next/link";
import { ExternalLink, Languages, GitFork } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-bold text-lg">
              <Languages className="h-5 w-5 text-amber-500" />
              <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                Sanskrit NMT
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Neural Machine Translation for Sanskrit epics using a Transformer
              Encoder-Decoder architecture trained on the Itihasa corpus.
            </p>
          </div>

          {/* Links */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Resources
            </h3>
            <div className="flex flex-col gap-2">
              <Link
                href="https://aclanthology.org/2021.wat-1.22/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-amber-500 transition-colors inline-flex items-center gap-1"
              >
                Itihasa Paper <ExternalLink className="h-3 w-3" />
              </Link>
              <Link
                href="https://github.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-amber-500 transition-colors inline-flex items-center gap-1"
              >
                GitHub Repository <GitFork className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Built With
            </h3>
            <div className="flex flex-wrap gap-2">
              {["PyTorch", "Transformers", "SentencePiece", "Next.js", "Tailwind CSS", "FastAPI"].map(
                (tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground"
                  >
                    {tech}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>Sanskrit-English Neural Machine Translation Project</p>
          <p>
            Dataset:{" "}
            <Link
              href="https://aclanthology.org/2021.wat-1.22/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-500 transition-colors"
            >
              Aralikatte et al. (2021)
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
