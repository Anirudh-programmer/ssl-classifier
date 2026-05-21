"use client";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="mt-8 rounded-3xl border-2 border-dashed border-gray-200 bg-gray-50/50 p-12 text-center"
    >
      <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center mb-5">
        <Sparkles className="w-7 h-7 text-blue-400" />
      </div>
      <h3 className="font-display font-bold text-lg text-gray-700 mb-2">
        Ready to classify
      </h3>
      <p className="text-sm text-gray-400 max-w-xs mx-auto leading-relaxed">
        Upload an image and click <span className="text-blue-500 font-medium">Run Inference</span> to see the prediction results here.
      </p>
    </motion.div>
  );
}
