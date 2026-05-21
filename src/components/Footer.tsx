"use client";
import { Brain } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 pb-10 px-4 sm:px-8 lg:px-12 xl:px-16">
      <div className="max-w-[1600px] mx-auto">
        <div className="border-t border-gray-100 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-400">
            <Brain className="w-4 h-4" />
            <span className="text-sm font-medium">SSL Classifier</span>
            <span className="text-gray-300">·</span>
            <span className="text-sm">Self-Supervised Learning Research</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <a
              href="https://huggingface.co"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gray-700 transition-colors"
            >
              Hugging Face
            </a>
            <a
              href="https://pytorch.org"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gray-700 transition-colors"
            >
              PyTorch
            </a>
            <span className="font-mono text-xs text-gray-300">v1.0.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
