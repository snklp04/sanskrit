"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader } from "@/components/section-header";
import { DATASET_STATS } from "@/lib/data";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
  PieChart,
  Pie,
} from "recharts";

const splitData = [
  { name: "Train", pairs: DATASET_STATS.train.pairs, fill: "#f59e0b" },
  { name: "Dev", pairs: DATASET_STATS.dev.pairs, fill: "#fb923c" },
  { name: "Test", pairs: DATASET_STATS.test.pairs, fill: "#fbbf24" },
];

const vocabData = [
  {
    name: "Train",
    Sanskrit: DATASET_STATS.train.sanskrit.vocab,
    English: DATASET_STATS.train.english.vocab,
  },
  {
    name: "Dev",
    Sanskrit: DATASET_STATS.dev.sanskrit.vocab,
    English: DATASET_STATS.dev.english.vocab,
  },
  {
    name: "Test",
    Sanskrit: DATASET_STATS.test.sanskrit.vocab,
    English: DATASET_STATS.test.english.vocab,
  },
];

const sentLenData = [
  {
    name: "Train",
    Sanskrit: DATASET_STATS.train.sanskrit.avgSentLen,
    English: DATASET_STATS.train.english.avgSentLen,
  },
  {
    name: "Dev",
    Sanskrit: DATASET_STATS.dev.sanskrit.avgSentLen,
    English: DATASET_STATS.dev.english.avgSentLen,
  },
  {
    name: "Test",
    Sanskrit: DATASET_STATS.test.sanskrit.avgSentLen,
    English: DATASET_STATS.test.english.avgSentLen,
  },
];

const ttrData = [
  {
    name: "Train",
    Sanskrit: DATASET_STATS.train.sanskrit.ttr,
    English: DATASET_STATS.train.english.ttr,
  },
  {
    name: "Dev",
    Sanskrit: DATASET_STATS.dev.sanskrit.ttr,
    English: DATASET_STATS.dev.english.ttr,
  },
  {
    name: "Test",
    Sanskrit: DATASET_STATS.test.sanskrit.ttr,
    English: DATASET_STATS.test.english.ttr,
  },
];

const wordLenData = [
  {
    name: "Train",
    Sanskrit: DATASET_STATS.train.sanskrit.avgWordLen,
    English: DATASET_STATS.train.english.avgWordLen,
  },
  {
    name: "Dev",
    Sanskrit: DATASET_STATS.dev.sanskrit.avgWordLen,
    English: DATASET_STATS.dev.english.avgWordLen,
  },
  {
    name: "Test",
    Sanskrit: DATASET_STATS.test.sanskrit.avgWordLen,
    English: DATASET_STATS.test.english.avgWordLen,
  },
];

const totalWords = [
  {
    name: "Train",
    Sanskrit: DATASET_STATS.train.sanskrit.words,
    English: DATASET_STATS.train.english.words,
  },
  {
    name: "Dev",
    Sanskrit: DATASET_STATS.dev.sanskrit.words,
    English: DATASET_STATS.dev.english.words,
  },
  {
    name: "Test",
    Sanskrit: DATASET_STATS.test.sanskrit.words,
    English: DATASET_STATS.test.english.words,
  },
];

const splitPie = [
  { name: "Train (80.8%)", value: 75161, fill: "#f59e0b" },
  { name: "Dev (6.6%)", value: 6148, fill: "#fb923c" },
  { name: "Test (12.6%)", value: 11721, fill: "#fbbf24" },
];

function ChartCard({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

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

export default function DatasetPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <SectionHeader
        badge="Dataset & EDA"
        title="Itihasa Corpus"
        description="93,030 parallel Sanskrit-English sentence pairs from the Rāmāyaṇa and the Mahābhārata, compiled by Aralikatte et al. (2021)."
      />

      {/* Overview Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="mb-12"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Dataset Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Split</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">Pairs</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">SN Words</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">EN Words</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">SN Vocab</th>
                    <th className="text-right py-2 pl-3 font-medium text-muted-foreground">EN Vocab</th>
                  </tr>
                </thead>
                <tbody>
                  {(["train", "dev", "test"] as const).map((split) => {
                    const d = DATASET_STATS[split];
                    return (
                      <tr key={split} className="border-b border-border/50">
                        <td className="py-2.5 pr-4 font-medium capitalize">{split}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{d.pairs.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{d.sanskrit.words.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{d.english.words.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{d.sanskrit.vocab.toLocaleString()}</td>
                        <td className="py-2.5 pl-3 text-right font-mono">{d.english.vocab.toLocaleString()}</td>
                      </tr>
                    );
                  })}
                  <tr className="font-semibold">
                    <td className="py-2.5 pr-4">Total</td>
                    <td className="py-2.5 px-3 text-right font-mono">93,030</td>
                    <td className="py-2.5 px-3 text-right font-mono">1,046,707</td>
                    <td className="py-2.5 px-3 text-right font-mono">2,890,745</td>
                    <td className="py-2.5 px-3 text-right text-muted-foreground">—</td>
                    <td className="py-2.5 pl-3 text-right text-muted-foreground">—</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Key observations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-12"
      >
        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              stat: "~2.8×",
              label: "Expansion Ratio",
              desc: "English translations average 31 words vs Sanskrit's 11 words per sentence.",
            },
            {
              stat: "9×",
              label: "Higher Lexical Diversity",
              desc: "Sanskrit's TTR (0.32) is 9× English's (0.035) due to rich morphology.",
            },
            {
              stat: "7.8 vs 4.8",
              label: "Avg Word Length (chars)",
              desc: "Sanskrit's agglutinative compounds create longer surface forms than English.",
            },
          ].map((item) => (
            <Card key={item.label} className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="p-5 text-center">
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mb-1">
                  {item.stat}
                </p>
                <p className="font-medium text-sm mb-2">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <ChartCard title="Dataset Split Distribution">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={splitData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                  <Tooltip content={<CustomTooltipContent />} />
                  <Bar dataKey="pairs" radius={[4, 4, 0, 0]}>
                    {splitData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
          <ChartCard title="Split Proportion">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={splitPie}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name }) => name}
                  >
                    {splitPie.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <ChartCard title="Avg Sentence Length (words)">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sentLenData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltipContent />} />
                  <Legend />
                  <Bar dataKey="Sanskrit" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="English" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
          <ChartCard title="Vocabulary Size">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={vocabData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                  <Tooltip content={<CustomTooltipContent />} />
                  <Legend />
                  <Bar dataKey="Sanskrit" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="English" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <ChartCard title="Lexical Diversity (Type-Token Ratio)">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ttrData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltipContent />} />
                  <Legend />
                  <Bar dataKey="Sanskrit" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="English" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
          <ChartCard title="Avg Word Length (characters)">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wordLenData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltipContent />} />
                  <Legend />
                  <Bar dataKey="Sanskrit" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="English" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="md:col-span-2">
          <ChartCard title="Total Words per Split">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={totalWords}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                  <Tooltip content={<CustomTooltipContent />} />
                  <Legend />
                  <Bar dataKey="Sanskrit" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="English" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </motion.div>
      </div>

      {/* Citation */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
        <Card className="bg-muted/30">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong>Dataset citation:</strong> Aralikatte, R., de Lhoneux, M.,
              Kunchukuttan, A., &amp; Søgaard, A. (2021). Itihasa: A large-scale
              corpus for Sanskrit to English translation. In{" "}
              <em>Proceedings of the 8th Workshop on Asian Translation (WAT2021)</em>,
              pp. 191–197. ACL.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
