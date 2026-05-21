"use client";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { ToastMessage } from "@/types";

interface ToastProps {
  toasts: ToastMessage[];
  dismiss: (id: string) => void;
}

export function ToastContainer({ toasts, dismiss }: ToastProps) {
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-80">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, x: 80 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className={`relative flex items-start gap-3 p-4 rounded-2xl border shadow-xl shadow-black/5 glass-card ${
              toast.variant === "destructive"
                ? "border-red-100"
                : toast.variant === "success"
                ? "border-green-100"
                : "border-gray-100"
            }`}
          >
            <div className="flex-shrink-0 mt-0.5">
              {toast.variant === "destructive" ? (
                <AlertCircle className="w-4 h-4 text-red-500" />
              ) : toast.variant === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-green-500" />
              ) : (
                <Info className="w-4 h-4 text-blue-500" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => dismiss(toast.id)}
              className="flex-shrink-0 text-gray-300 hover:text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
