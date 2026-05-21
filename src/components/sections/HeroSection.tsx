"use client";
import { motion } from "framer-motion";

const badges = [
  { label: "PyTorch", color: "bg-orange-50 text-orange-600 border-orange-200" },
  { label: "Self-Supervised Learning", color: "bg-blue-50 text-blue-600 border-blue-200" },
  { label: "CIFAR-10", color: "bg-purple-50 text-purple-600 border-purple-200" },
  { label: "STL-10", color: "bg-cyan-50 text-cyan-600 border-cyan-200" },
  { label: "ResNet", color: "bg-green-50 text-green-600 border-green-200" },
  { label: "EfficientNet", color: "bg-amber-50 text-amber-600 border-amber-200" },
  { label: "MobileNet", color: "bg-rose-50 text-rose-600 border-rose-200" },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.2 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 400, damping: 28 } },
};

export function HeroSection() {
  return (
    <section id="overview" className="pt-10 pb-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto text-center">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50/80 border border-blue-100 text-blue-600 text-xs font-mono font-medium mb-4 shadow-sm"
          whileHover={{ scale: 1.05, backgroundColor: "rgba(239, 246, 255, 1)" }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          Research Project · Dec 2025
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-gray-950 tracking-tight leading-[1.1] mb-3"
        >
          SSL under{" "}
          <span className="gradient-text">Low Data</span> Regime
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="text-base sm:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed mb-6"
        >
          Exploring how self-supervised learning generalizes under scarce labeled data
          using contrastive and generative pretraining on CIFAR-10 and STL-10 benchmarks.
        </motion.p>

        {/* Badges */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-wrap justify-center gap-2"
        >
          {badges.map((badge) => (
            <motion.span
              key={badge.label}
              variants={item}
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${badge.color} cursor-default select-none`}
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.97 }}
            >
              {badge.label}
            </motion.span>
          ))}
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="mt-6 flex justify-center gap-4 max-w-2xl mx-auto"
        >
          {[
            { value: "6", label: "Models" },
            { value: "2", label: "Datasets" },
            { value: "10", label: "Classes" },
          ].map(({ value, label }) => (
            <motion.div 
              key={label} 
              className="px-6 py-3 rounded-2xl bg-white/50 border border-white shadow-sm hover:shadow-md transition-shadow cursor-default"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="font-display font-bold text-2xl text-gray-900">{value}</div>
              <div className="text-xs font-semibold uppercase tracking-widest text-gray-400 mt-1">{label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
