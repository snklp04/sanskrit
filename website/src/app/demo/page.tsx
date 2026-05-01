"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Sparkles, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/section-header";
import { EXAMPLE_SHLOKAS } from "@/lib/data";

export default function DemoPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleTranslate() {
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    setOutput("");

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Translation failed. Please try again.");
      } else {
        setOutput(data.translation);
      }
    } catch {
      setError(
        "Could not connect to the translation API. Make sure the FastAPI backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
      <SectionHeader
        badge="Interactive Demo"
        title="Translate Sanskrit"
        description="Enter a Sanskrit shloka in Devanagari script and watch the Transformer model translate it to English."
      />

      {/* Input area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <Card className="mb-6 border-amber-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Sanskrit Input
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="पेस्ट करें या टाइप करें... (Paste or type Sanskrit text here)"
              className="min-h-[120px] font-devanagari text-lg resize-none"
              dir="auto"
            />
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handleTranslate}
                disabled={loading || !input.trim()}
                className="bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-lg shadow-amber-500/20"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Translating...
                  </>
                ) : (
                  <>
                    Translate <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setInput("");
                  setOutput("");
                  setError("");
                }}
              >
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Output */}
        {(output || error || loading) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card
              className={
                error
                  ? "border-destructive/50"
                  : "border-emerald-500/20"
              }
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    {error ? "Error" : "English Translation"}
                  </CardTitle>
                  {output && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCopy}
                      className="h-8"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 mr-1" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 mr-1" />
                      )}
                      {copied ? "Copied" : "Copy"}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                    <div className="h-4 bg-muted animate-pulse rounded w-1/2" />
                    <div className="h-4 bg-muted animate-pulse rounded w-2/3" />
                  </div>
                ) : error ? (
                  <p className="text-destructive text-sm">{error}</p>
                ) : (
                  <p className="text-lg leading-relaxed">{output}</p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>

      {/* Example shlokas */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="mt-12"
      >
        <h2 className="text-xl font-semibold mb-4">Example Shlokas</h2>
        <p className="text-muted-foreground text-sm mb-6">
          Click any example to auto-fill the input field.
        </p>
        <div className="grid gap-3">
          {EXAMPLE_SHLOKAS.map((example) => (
            <button
              key={example.id}
              onClick={() => setInput(example.text)}
              className="text-left p-4 rounded-lg border border-border/50 hover:border-amber-500/30 hover:bg-amber-500/5 transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-devanagari text-base leading-relaxed truncate">
                    {example.text}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {example.label}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="shrink-0 group-hover:border-amber-500/50 group-hover:text-amber-500 transition-colors"
                >
                  Use
                </Badge>
              </div>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Info note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="mt-8"
      >
        <Card className="bg-amber-500/5 border-amber-500/20">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Note:</strong> The translation
              API requires the FastAPI backend to be running with the trained
              model checkpoint loaded. If the backend is not available, you will
              see a connection error. See the README for setup instructions.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
