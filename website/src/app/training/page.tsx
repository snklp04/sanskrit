"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/section-header";
import { TRAINING_HISTORY, STATS } from "@/lib/data";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  ReferenceLine,
  Cell,
} from "recharts";

const epochs = TRAINING_HISTORY.train_loss.map((_, i) => i + 1);

const lossData = epochs.map((epoch, i) => ({
  epoch,
  "Train Loss": TRAINING_HISTORY.train_loss[i],
  "Val Loss": TRAINING_HISTORY.val_loss[i],
}));

const pplData = epochs.map((epoch, i) => ({
  epoch,
  "Train PPL": TRAINING_HISTORY.train_ppl[i],
  "Val PPL": TRAINING_HISTORY.val_ppl[i],
}));

const lrData = epochs.map((epoch, i) => ({
  epoch,
  "Learning Rate": TRAINING_HISTORY.learning_rates[i],
}));

const epochTimeData = epochs.map((epoch, i) => ({
  epoch,
  time: TRAINING_HISTORY.epoch_times[i],
  label: `${(TRAINING_HISTORY.epoch_times[i] / 60).toFixed(1)} min`,
}));

const epochTable = epochs.map((epoch, i) => ({
  epoch,
  trainLoss: TRAINING_HISTORY.train_loss[i],
  valLoss: TRAINING_HISTORY.val_loss[i],
  trainPPL: TRAINING_HISTORY.train_ppl[i],
  valPPL: TRAINING_HISTORY.val_ppl[i],
  lr: TRAINING_HISTORY.learning_rates[i],
  isBest: epoch === 12,
}));

const CustomTooltipContent = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
  if (!active || !payload) return null;
  return (
    <div className="rounded-lg border bg-background p-3 shadow-lg">
      <p className="font-medium text-sm mb-1">Epoch {label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: {typeof entry.value === "number" ? entry.value.toFixed(4) : entry.value}
        </p>
      ))}
    </div>
  );
};

export default function TrainingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <SectionHeader
        badge="Training Results"
        title="Training Dynamics"
        description="17 epochs of training on an NVIDIA RTX 5050 Laptop GPU, with early stopping at epoch 17 (best model at epoch 12)."
      />

      {/* Training Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12"
      >
        {[
          { label: "Total Epochs", value: `${STATS.epochs}` },
          { label: "Best Epoch", value: `${STATS.bestEpoch}` },
          { label: "Best Val Loss", value: STATS.bestValLoss.toFixed(3) },
          { label: "Training Time", value: STATS.totalTrainingTime },
        ].map((item) => (
          <Card key={item.label} className="border-amber-500/20">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {item.value}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* Loss Curves */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Training & Validation Loss</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lossData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="epoch" tick={{ fontSize: 12 }} label={{ value: "Epoch", position: "insideBottom", offset: -5, fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltipContent />} />
                    <Legend />
                    <ReferenceLine x={12} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: "Best", fill: "#f59e0b", fontSize: 11 }} />
                    <Line type="monotone" dataKey="Train Loss" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="Val Loss" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Perplexity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={pplData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="epoch" tick={{ fontSize: 12 }} label={{ value: "Epoch", position: "insideBottom", offset: -5, fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltipContent />} />
                    <Legend />
                    <ReferenceLine x={12} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: "Best", fill: "#f59e0b", fontSize: 11 }} />
                    <Line type="monotone" dataKey="Train PPL" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="Val PPL" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Learning Rate + Epoch Times */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Learning Rate Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lrData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="epoch" tick={{ fontSize: 12 }} label={{ value: "Epoch", position: "insideBottom", offset: -5, fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => v.toExponential(1)} />
                    <Tooltip content={<CustomTooltipContent />} />
                    <Line type="monotone" dataKey="Learning Rate" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Linear warmup over 2,000 steps (~1.7 epochs), followed by cosine annealing decay
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Per-Epoch Training Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={epochTimeData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="epoch" tick={{ fontSize: 12 }} label={{ value: "Epoch", position: "insideBottom", offset: -5, fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} label={{ value: "Seconds", angle: -90, position: "insideLeft", fontSize: 12 }} />
                    <Tooltip content={<CustomTooltipContent />} />
                    <Bar dataKey="time" radius={[4, 4, 0, 0]}>
                      {epochTimeData.map((entry) => (
                        <Cell
                          key={entry.epoch}
                          fill={entry.time > 500 ? "#ef4444" : "#f59e0b"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Most epochs: ~2.2–2.5 min. Epoch 16 spike likely due to system load.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Epoch-by-Epoch Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Epoch-by-Epoch Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Epoch</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">Train Loss</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">Val Loss</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">Train PPL</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">Val PPL</th>
                    <th className="text-right py-2 pl-3 font-medium text-muted-foreground">Learning Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {epochTable.map((row) => (
                    <tr
                      key={row.epoch}
                      className={`border-b border-border/50 ${
                        row.isBest ? "bg-amber-500/10 font-semibold" : ""
                      }`}
                    >
                      <td className="py-2 pr-4">
                        {row.epoch}
                        {row.isBest && (
                          <Badge variant="outline" className="ml-2 text-[10px] border-amber-500/50 text-amber-500">
                            Best
                          </Badge>
                        )}
                      </td>
                      <td className="py-2 px-3 text-right font-mono">{row.trainLoss.toFixed(3)}</td>
                      <td className="py-2 px-3 text-right font-mono">{row.valLoss.toFixed(3)}</td>
                      <td className="py-2 px-3 text-right font-mono">{row.trainPPL.toFixed(1)}</td>
                      <td className="py-2 px-3 text-right font-mono">{row.valPPL.toFixed(1)}</td>
                      <td className="py-2 pl-3 text-right font-mono">{row.lr.toExponential(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Training config summary */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-8">
        <Card className="bg-muted/30">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-3">Training Configuration</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2 text-sm">
              {[
                ["Device", STATS.device],
                ["Batch Size", "64"],
                ["Optimizer", "Adam (β₁=0.9, β₂=0.98)"],
                ["Peak LR", "5e-4"],
                ["Warmup Steps", "2,000"],
                ["LR Schedule", "Warmup + Cosine Decay"],
                ["Gradient Clipping", "1.0"],
                ["Label Smoothing", "0.1"],
                ["Early Stopping", "Patience = 5 epochs"],
              ].map(([key, val]) => (
                <div key={key} className="flex justify-between py-1.5 border-b border-border/30">
                  <span className="text-muted-foreground">{key}</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400">{val}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
