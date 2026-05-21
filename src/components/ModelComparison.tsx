"use client";
import { motion } from "framer-motion";
import { Cpu, BarChart3, AlertCircle, Loader2 } from "lucide-react";
import { ComparisonResult } from "@/types";
import { ARCH_LABELS, MODE_LABELS } from "@/lib/api";
import { getConfidenceColor, getConfidenceBg } from "@/lib/utils";

interface ModelComparisonProps {
  results: ComparisonResult[];
}

function ComparisonCard({ result, index }: { result: ComparisonResult; index: number }) {
  const color = result.status === "success" ? getConfidenceColor(result.confidence) : "#9ca3af";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, type: "spring", stiffness: 300, damping: 30 }}
      whileHover={{ y: -3, boxShadow: "0 16px 48px rgba(0,0,0,0.08)" }}
      className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm transition-all duration-200 hover-lift relative overflow-hidden"
    >
      {/* Top color strip */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
        style={{ background: color }}
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <Cpu className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              {ARCH_LABELS[result.arch]}
            </span>
          </div>
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${
            result.mode === "augmented"
              ? "bg-blue-50 text-blue-600"
              : "bg-gray-100 text-gray-500"
          }`}>
            {MODE_LABELS[result.mode]}
          </span>
        </div>

        {result.status === "loading" && (
          <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
        )}
        {result.status === "error" && (
          <AlertCircle className="w-4 h-4 text-red-400" />
        )}
      </div>

      {/* Result */}
      {result.status === "loading" && (
        <div className="space-y-2">
          <div className="skeleton h-5 rounded-lg w-3/4" />
          <div className="skeleton h-3 rounded-lg w-full" />
          <div className="skeleton h-2 rounded-full w-full mt-3" />
        </div>
      )}

      {result.status === "error" && (
        <div className="text-sm text-red-400 font-medium">
          {result.error ?? "Inference failed"}
        </div>
      )}

      {result.status === "success" && (
        <>
          <p className="font-display font-bold text-xl text-gray-900 capitalize mb-1">
            {result.predicted_class}
          </p>
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${getConfidenceBg(result.confidence)}`}>
              {(result.confidence * 100).toFixed(1)}%
            </span>
          </div>

          {/* Confidence bar */}
          <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: color }}
              initial={{ width: 0 }}
              animate={{ width: `${result.confidence * 100}%` }}
              transition={{ duration: 1, ease: "easeOut", delay: index * 0.07 + 0.2 }}
            />
          </div>
        </>
      )}
    </motion.div>
  );
}

export function ModelComparison({ results }: ModelComparisonProps) {
  if (results.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mt-10"
      id="results"
    >
      {/* Section header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-sm">
          <BarChart3 className="w-4 h-4 text-white" />
        </div>
        <div>
          <h2 className="font-display font-bold text-xl text-gray-900">Model Comparison</h2>
          <p className="text-sm text-gray-400">All architectures × training modes</p>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.map((result, i) => (
          <ComparisonCard key={`${result.arch}-${result.mode}`} result={result} index={i} />
        ))}
      </div>
    </motion.section>
  );
}
