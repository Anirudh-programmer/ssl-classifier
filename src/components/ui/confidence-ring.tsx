"use client";
import { motion } from "framer-motion";
import { getConfidenceColor } from "@/lib/utils";

interface ConfidenceRingProps {
  confidence: number;
  size?: number;
}

export function ConfidenceRing({ confidence, size = 120 }: ConfidenceRingProps) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - confidence);
  const color = getConfidenceColor(confidence);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* BG ring */}
      <svg width={size} height={size} className="absolute inset-0 -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f1f5f9"
          strokeWidth={8}
        />
        {/* Animated fill ring */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
        />
      </svg>

      {/* Center text */}
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 400, damping: 24 }}
        className="text-center z-10"
      >
        <span
          className="font-display font-bold text-xl"
          style={{ color }}
        >
          {Math.round(confidence * 100)}%
        </span>
      </motion.div>
    </div>
  );
}
