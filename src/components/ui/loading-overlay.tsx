"use client";
import { motion, AnimatePresence } from "framer-motion";
import { Brain } from "lucide-react";

interface LoadingOverlayProps {
  isVisible: boolean;
  message?: string;
}

export function LoadingOverlay({ isVisible, message = "Running inference..." }: LoadingOverlayProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-white/70 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="glass-card rounded-3xl p-10 flex flex-col items-center gap-6 shadow-2xl shadow-black/10 border border-white/80 max-w-sm mx-4"
          >
            {/* Animated logo */}
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg">
                <Brain className="w-8 h-8 text-white" />
              </div>
              {/* Orbiting ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute -inset-2 rounded-full border-2 border-transparent border-t-blue-400 border-r-blue-200"
              />
            </div>

            {/* Text */}
            <div className="text-center space-y-2">
              <h3 className="font-display font-bold text-lg text-gray-900">
                {message}
              </h3>
              <p className="text-sm text-gray-400">
                Cold starts may take ~30 seconds
              </p>
            </div>

            {/* Progress dots */}
            <div className="flex gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.4, 1], opacity: [0.3, 1, 0.3] }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: "easeInOut",
                  }}
                  className="w-2 h-2 rounded-full bg-blue-400"
                />
              ))}
            </div>

            {/* Skeleton loaders */}
            <div className="w-full space-y-2.5">
              <div className="skeleton h-3 rounded-full w-full" />
              <div className="skeleton h-3 rounded-full w-4/5" />
              <div className="skeleton h-3 rounded-full w-3/5" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
