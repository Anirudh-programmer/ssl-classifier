"use client";
import { motion } from "framer-motion";
import { CheckCircle2, Cpu, Database, Layers, Zap } from "lucide-react";
import { PredictionResult } from "@/types";
import { ARCH_LABELS, DATASET_LABELS, MODE_LABELS } from "@/lib/api";
import { ConfidenceRing } from "@/components/ui/confidence-ring";
import { getConfidenceColor, getConfidenceBg } from "@/lib/utils";

interface PredictionCardProps {
  result: PredictionResult;
}

const metaItems = [
  { icon: Database, label: "Dataset", key: "dataset" as const, labelFn: (v: string) => DATASET_LABELS[v as keyof typeof DATASET_LABELS] ?? v },
  { icon: Cpu, label: "Architecture", key: "architecture" as const, labelFn: (v: string) => ARCH_LABELS[v as keyof typeof ARCH_LABELS] ?? v },
  { icon: Layers, label: "Mode", key: "mode" as const, labelFn: (v: string) => MODE_LABELS[v as keyof typeof MODE_LABELS] ?? v },
];

export function PredictionCard({ result }: PredictionCardProps) {
  const color = getConfidenceColor(result.confidence);
  const confidenceBg = getConfidenceBg(result.confidence);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="glass-card rounded-3xl border border-white/80 shadow-xl shadow-black/5 overflow-hidden"
    >
      {/* Gradient header strip */}
      <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400" />

      <div className="p-8">
        {/* Success badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, type: "spring" }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 border border-green-200 text-green-700 text-xs font-semibold mb-6"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Inference Complete
          <Zap className="w-3 h-3 ml-0.5" />
        </motion.div>

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8">
          {/* Left: confidence ring */}
          <div className="flex flex-col items-center gap-2">
            <ConfidenceRing confidence={result.confidence} size={128} />
            <span className="text-xs text-gray-400 font-medium">Confidence</span>
          </div>

          {/* Right: result details */}
          <div className="flex-1 text-center sm:text-left">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
              Predicted Class
            </p>
            <motion.h2
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="font-display font-bold text-4xl text-gray-900 capitalize mb-3"
            >
              {result.predicted_class}
            </motion.h2>

            {/* Confidence label */}
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border ${confidenceBg}`}>
              <span className="w-2 h-2 rounded-full" style={{ background: color }} />
              {(result.confidence * 100).toFixed(1)}% confidence
            </span>

            {/* Confidence bar */}
            <div className="mt-5 w-full max-w-xs">
              <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${color}88, ${color})` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${result.confidence * 100}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Model meta */}
        <div className="mt-8 pt-6 border-t border-gray-100 grid grid-cols-3 gap-4">
          {metaItems.map(({ icon: Icon, label, key, labelFn }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              className="text-center"
            >
              <div className="flex items-center justify-center gap-1 mb-1">
                <Icon className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-xs text-gray-400">{label}</span>
              </div>
              <p className="text-sm font-semibold text-gray-700">
                {labelFn(result.model_info[key])}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
