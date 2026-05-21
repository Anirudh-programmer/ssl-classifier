"use client";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { ControlPanel } from "@/components/ControlPanel";
import { ImageUpload } from "@/components/ImageUpload";
import { PredictionCard } from "@/components/PredictionCard";
import { ModelComparison } from "@/components/ModelComparison";
import { EmptyState } from "@/components/EmptyState";
import { LoadingOverlay } from "@/components/ui/loading-overlay";
import { ToastContainer } from "@/components/ui/toast";
import { Footer } from "@/components/Footer";
import { useToast } from "@/hooks/useToast";
import { predictImage } from "@/lib/api";
import { Dataset, Architecture, Mode, PredictionResult, ComparisonResult } from "@/types";

const ALL_MODELS: Array<{ arch: Architecture; mode: Mode }> = [
  { arch: "resnet", mode: "baseline" },
  { arch: "resnet", mode: "augmented" },
  { arch: "efficientnet", mode: "baseline" },
  { arch: "efficientnet", mode: "augmented" },
  { arch: "mobilenet", mode: "baseline" },
  { arch: "mobilenet", mode: "augmented" },
];

export default function Home() {
  const [dataset, setDataset] = useState<Dataset>("cifar10");
  const [arch, setArch] = useState<Architecture>("resnet");
  const [mode, setMode] = useState<Mode>("baseline");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("Running inference...");
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [comparisons, setComparisons] = useState<ComparisonResult[]>([]);
  const { toasts, toast, dismiss } = useToast();

  const handleImageSelect = useCallback((file: File, preview: string) => {
    setImageFile(file);
    setImagePreview(preview);
    setPrediction(null);
    setComparisons([]);
  }, []);

  const handleClear = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
    setPrediction(null);
    setComparisons([]);
  }, []);

  const handlePredict = useCallback(async () => {
    if (!imageFile) {
      toast({ title: "No image selected", description: "Please upload an image first.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    setPrediction(null);
    setComparisons([]);

    // Show cold start message after 5s
    const coldStartTimer = setTimeout(() => {
      setLoadingMsg("Initializing AI models...\nThis may take ~30s on cold start.");
    }, 5000);

    try {
      const result = await predictImage(dataset, arch, mode, imageFile);
      clearTimeout(coldStartTimer);
      setPrediction(result);
      toast({
        title: "Inference complete",
        description: `Predicted: ${result.predicted_class} (${(result.confidence * 100).toFixed(1)}% confidence)`,
        variant: "success",
      });

      // Run all model comparisons in parallel (or use backend data if available)
      if (result.raw_comparisons && result.raw_comparisons.length > 0) {
        const comps: ComparisonResult[] = result.raw_comparisons.map((row: any) => {
          const archStr = String(row[1]).toLowerCase() as Architecture;
          const modeStr = String(row[2]).toLowerCase() as Mode;
          let conf = Number(row[4]);
          if (conf > 1) conf = conf / 100;
          return {
            arch: archStr,
            mode: modeStr,
            predicted_class: String(row[3]),
            confidence: conf,
            status: "success"
          };
        });
        setComparisons(comps);
      } else {
        setComparisons(ALL_MODELS.map((m) => ({ ...m, predicted_class: "", confidence: 0, status: "loading" })));
        const comparisonsPromise = ALL_MODELS.map(async ({ arch: a, mode: m }, idx) => {
          try {
            const r = await predictImage(dataset, a, m, imageFile);
            setComparisons((prev) => {
              const next = [...prev];
              next[idx] = { arch: a, mode: m, predicted_class: r.predicted_class, confidence: r.confidence, status: "success" };
              return next;
            });
          } catch {
            setComparisons((prev) => {
              const next = [...prev];
              next[idx] = { arch: a, mode: m, predicted_class: "", confidence: 0, status: "error", error: "Failed" };
              return next;
            });
          }
        });
        await Promise.allSettled(comparisonsPromise);
      }
    } catch (err: unknown) {
      console.error("Inference Error:", err);
      clearTimeout(coldStartTimer);
      const errMsg = err instanceof Error ? err.message : "Inference failed";
      const isTimeout = errMsg.includes("timeout") || errMsg.includes("ECONNABORTED");
      toast({
        title: isTimeout ? "Backend is waking up" : "Inference failed",
        description: isTimeout
          ? "The Hugging Face space is cold-starting. Please try again in a moment."
          : "An error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setLoadingMsg("Running inference...");
    }
  }, [imageFile, dataset, arch, mode, toast]);

  return (
    <>
      <Navbar />
      <LoadingOverlay isVisible={isLoading} message={loadingMsg} />
      <ToastContainer toasts={toasts} dismiss={dismiss} />

      <main className="relative z-10">
        <HeroSection />

        {/* Main demo section */}
        <section id="demo" className="py-4 px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="max-w-[1600px] mx-auto">
            {/* Grid: controls + upload */}
            <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-5 min-h-[420px]">
              <ControlPanel
                dataset={dataset}
                arch={arch}
                mode={mode}
                onDatasetChange={setDataset}
                onArchChange={setArch}
                onModeChange={setMode}
                onPredict={handlePredict}
                isLoading={isLoading}
                hasImage={!!imageFile}
              />
              <ImageUpload
                onImageSelect={handleImageSelect}
                imagePreview={imagePreview}
                onClear={handleClear}
              />
            </div>

            {/* Results */}
            <AnimatePresence mode="wait">
              {prediction ? (
                <motion.div
                  key="prediction"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-6"
                >
                  <PredictionCard result={prediction} />
                </motion.div>
              ) : !isLoading ? (
                <EmptyState key="empty" />
              ) : null}
            </AnimatePresence>

            {/* Comparison grid */}
            <AnimatePresence>
              {comparisons.length > 0 && (
                <ModelComparison key="comparisons" results={comparisons} />
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
