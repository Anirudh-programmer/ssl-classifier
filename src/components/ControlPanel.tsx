"use client";
import { motion } from "framer-motion";
import { Sparkles, Database, Cpu, Layers } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Dataset, Architecture, Mode } from "@/types";

interface ControlPanelProps {
  dataset: Dataset;
  arch: Architecture;
  mode: Mode;
  onDatasetChange: (v: Dataset) => void;
  onArchChange: (v: Architecture) => void;
  onModeChange: (v: Mode) => void;
  onPredict: () => void;
  isLoading: boolean;
  hasImage: boolean;
}

const SectionLabel = ({ icon: Icon, label }: { icon: React.ElementType; label: string }) => (
  <div className="flex items-center gap-2 mb-2">
    <div className="w-5 h-5 rounded-md bg-blue-50 flex items-center justify-center">
      <Icon className="w-3 h-3 text-blue-600" />
    </div>
    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{label}</span>
  </div>
);

export function ControlPanel({
  dataset, arch, mode,
  onDatasetChange, onArchChange, onModeChange,
  onPredict, isLoading, hasImage,
}: ControlPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="glass-card rounded-3xl p-5 border border-white/80 shadow-xl shadow-black/5 h-full flex flex-col"
    >
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2.5 mb-1.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <h2 className="font-display font-bold text-[17px] text-gray-900">
            Model Config
          </h2>
        </div>
        <p className="text-sm text-gray-400 ml-10">
          Select dataset, architecture, and training mode
        </p>
      </div>

      {/* Controls */}
      <div className="space-y-4 flex-1">
        {/* Dataset */}
        <div>
          <SectionLabel icon={Database} label="Dataset" />
          <Select value={dataset} onValueChange={(v) => onDatasetChange(v as Dataset)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cifar10">
                CIFAR-10
                <span className="ml-2 text-xs text-gray-400">60K images · 32×32</span>
              </SelectItem>
              <SelectItem value="stl10">
                STL-10
                <span className="ml-2 text-xs text-gray-400">13K images · 96×96</span>
              </SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-gray-400 mt-1.5 ml-0.5">
            {dataset === "cifar10"
              ? "10 classes: airplane, automobile, bird, cat, deer, dog, frog, horse, ship, truck"
              : "10 classes: airplane, bird, car, cat, deer, dog, horse, monkey, ship, truck"}
          </p>
        </div>

        {/* Architecture */}
        <div>
          <SectionLabel icon={Cpu} label="Architecture" />
          <Select value={arch} onValueChange={(v) => onArchChange(v as Architecture)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="resnet">ResNet</SelectItem>
              <SelectItem value="efficientnet">EfficientNet</SelectItem>
              <SelectItem value="mobilenet">MobileNet</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Mode */}
        <div>
          <SectionLabel icon={Layers} label="Training Mode" />
          <div className="grid grid-cols-2 gap-2 mt-1">
            {(["baseline", "augmented"] as Mode[]).map((m) => (
              <motion.button
                key={m}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onModeChange(m)}
                className={`py-2.5 px-4 rounded-xl text-sm font-semibold border transition-all duration-150 ${
                  mode === m
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </motion.button>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-1.5 ml-0.5">
            {mode === "augmented"
              ? "SSL with aggressive augmentation pipeline"
              : "Standard supervised learning baseline"}
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-5 pt-5 border-t border-gray-100">
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}>
          <Button
            onClick={onPredict}
            disabled={isLoading || !hasImage}
            size="lg"
            className="w-full gap-2 rounded-xl font-bold shadow-md hover:shadow-lg disabled:opacity-40"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spin-smooth" />
                Classifying...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Run Inference
              </>
            )}
          </Button>
        </motion.div>
        {!hasImage && (
          <p className="text-xs text-gray-400 text-center mt-2">
            Upload an image to run inference
          </p>
        )}
      </div>
    </motion.div>
  );
}
