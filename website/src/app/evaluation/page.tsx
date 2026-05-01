"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/section-header";
import { TEST_METRICS, SAMPLE_TRANSLATIONS } from "@/lib/data";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const mainMetrics = [
  { name: "BLEU", value: TEST_METRICS.bleu, desc: "Corpus-level, sacrebleu" },
  { name: "chrF", value: TEST_METRICS.chrf, desc: "Character F-score" },
  { name: "chrF++", value: TEST_METRICS.chrfpp, desc: "With word bigrams" },
  { name: "METEOR", value: TEST_METRICS.meteor, desc: "Synonym-aware" },
  { name: "TER", value: TEST_METRICS.ter, desc: "Translation Edit Rate" },
];

const ngramData = [
  { name: "BLEU-1", value: TEST_METRICS.bleu_1, fill: "#f59e0b" },
  { name: "BLEU-2", value: TEST_METRICS.bleu_2, fill: "#fb923c" },
  { name: "BLEU-3", value: TEST_METRICS.bleu_3, fill: "#f97316" },
  { name: "BLEU-4", value: TEST_METRICS.bleu_4, fill: "#ea580c" },
];

const bucketColors = ["#ef4444", "#f97316", "#f59e0b", "#22c55e", "#3b82f6", "#8b5cf6"];
const bucketData = Object.entries(TEST_METRICS.quality_buckets).map(
  ([range, data], i) => ({
    name: range,
    count: data.count,
    pct: data.pct,
    fill: bucketColors[i],
  })
);

const bucketBarData = Object.entries(TEST_METRICS.quality_buckets).map(
  ([range, data], i) => ({
    name: range,
    count: data.count,
    fill: bucketColors[i],
  })
);

const sentBleuStats = [
  { label: "Mean", value: TEST_METRICS.sentence_bleu_mean.toFixed(2) },
  { label: "Median", value: TEST_METRICS.sentence_bleu_median.toFixed(2) },
  { label: "Std Dev", value: TEST_METRICS.sentence_bleu_std.toFixed(2) },
  { label: "Brevity Penalty", value: TEST_METRICS.bleu_bp.toFixed(3) },
  { label: "Length Ratio", value: TEST_METRICS.length_ratio.toFixed(3) },
];

const CustomTooltipContent = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
  if (!active || !payload) return null;
  return (
    <div className="rounded-lg border bg-background p-3 shadow-lg">
      <p className="font-medium text-sm mb-1">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: {typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value}
        </p>
      ))}
    </div>
  );
};

export default function EvaluationPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <SectionHeader
        badge="Evaluation Metrics"
        title="Test Set Performance"
        description="Comprehensive evaluation on 11,721 test sentences using greedy decoding with sacrebleu metrics."
      />

      {/* Main Metrics Dashboard */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-12"
      >
        {mainMetrics.map((metric, i) => (
          <motion.div
            key={metric.name}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 * i, duration: 0.4 }}
          >
            <Card className={`text-center ${metric.name === "BLEU" ? "border-amber-500/40 bg-amber-500/5" : ""}`}>
              <CardContent className="p-4">
                <p className="text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400">
                  {metric.value.toFixed(2)}
                </p>
                <p className="font-medium text-sm mt-1">{metric.name}</p>
                <p className="text-xs text-muted-foreground">{metric.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* N-gram Precision + Quality Buckets */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">N-gram Precision (BLEU Components)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ngramData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} label={{ value: "%", position: "insideLeft", fontSize: 12 }} />
                    <Tooltip content={<CustomTooltipContent />} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {ngramData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Unigram precision is 33.8% — the model gets individual words right ~1/3 of the time.
                4-gram precision drops to 1.8%, typical for MT systems.
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Quality Distribution (BLEU Buckets)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={bucketData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={85}
                      paddingAngle={2}
                      dataKey="count"
                      label={({ name }: { name?: string }) => name ?? ""}
                    >
                      {bucketData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quality Bucket Bar Chart + Sentence BLEU Stats */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Quality Bucket Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bucketBarData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} label={{ value: "BLEU range", position: "insideBottom", offset: -5, fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                    <Tooltip content={<CustomTooltipContent />} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {bucketBarData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Sentence-Level BLEU Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sentBleuStats.map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">{stat.label}</span>
                    <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                      {stat.value}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm font-medium">Avg Hypothesis Length</span>
                  <span className="font-mono">{TEST_METRICS.avg_hyp_length.toFixed(1)} words</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Avg Reference Length</span>
                  <span className="font-mono">{TEST_METRICS.avg_ref_length.toFixed(1)} words</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Length Analysis */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-12">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Length Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-3 gap-6">
              <div className="text-center p-4 rounded-lg bg-muted/30">
                <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">
                  {TEST_METRICS.avg_hyp_length.toFixed(1)}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Avg Hypothesis Length</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/30">
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {TEST_METRICS.avg_ref_length.toFixed(1)}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Avg Reference Length</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/30">
                <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                  {TEST_METRICS.length_ratio.toFixed(3)}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Length Ratio (≈1.0 is ideal)</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4 text-center">
              A length ratio of 1.05 indicates the model produces slightly longer outputs than references — no brevity penalty (BP = 1.0).
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Sample Translations */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
        <h2 className="text-2xl font-bold mb-6">Sample Translations</h2>
        <div className="space-y-4">
          {SAMPLE_TRANSLATIONS.map((sample, i) => (
            <motion.div
              key={sample.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="bg-amber-500/5 p-4 border-b border-border/50">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-[10px]">
                        #{sample.id}
                      </Badge>
                      <span className="text-xs font-medium text-amber-500 uppercase tracking-wider">
                        Sanskrit Source
                      </span>
                    </div>
                    <p className="font-devanagari text-base leading-relaxed">
                      {sample.src}
                    </p>
                  </div>
                  <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border/50">
                    <div className="p-4">
                      <span className="text-xs font-medium text-blue-500 uppercase tracking-wider">
                        Model Hypothesis
                      </span>
                      <p className="text-sm mt-1 text-muted-foreground leading-relaxed">
                        {sample.hyp}
                      </p>
                    </div>
                    <div className="p-4">
                      <span className="text-xs font-medium text-emerald-500 uppercase tracking-wider">
                        Reference (M.N. Dutt)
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
      </motion.div>
    </div>
  );
}
