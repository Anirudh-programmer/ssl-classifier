import { Client } from "@gradio/client";
import { Dataset, Architecture, Mode, PredictionResult } from "@/types";

export async function predictImage(
  dataset: Dataset,
  arch: Architecture,
  mode: Mode,
  imageFile: File
): Promise<PredictionResult> {
  const hfDataset = dataset === "cifar10" ? "CIFAR10" : "STL10";
  const hfArch = arch === "resnet" ? "ResNet" : arch === "efficientnet" ? "EfficientNet" : "MobileNet";
  const hfMode = mode === "baseline" ? "Baseline" : "Augmented";

  const app = await Client.connect("anirudh9983/ssl");
  const response = await app.predict("//predict", [
    hfDataset,
    hfArch,
    hfMode,
    imageFile,
  ]);

  const data: any = (response as any).data[0];
  
  let conf = data.confidence !== undefined ? data.confidence : 0;
  if (conf > 1) {
    conf = conf / 100;
  }

  return {
    predicted_class: data.prediction || data.predicted_class || "Unknown",
    confidence: conf,
    model_info: data.model_info || {
      dataset: dataset,
      architecture: arch,
      mode: mode,
    },
    raw_comparisons: data.comparisons,
  };
}

export async function checkHealth(): Promise<boolean> {
  try {
    await Client.connect("anirudh9983/ssl");
    return true;
  } catch {
    return false;
  }
}

export const CIFAR10_CLASSES = [
  "airplane","automobile","bird","cat","deer",
  "dog","frog","horse","ship","truck",
];

export const STL10_CLASSES = [
  "airplane","bird","car","cat","deer",
  "dog","horse","monkey","ship","truck",
];

export const ARCH_LABELS: Record<Architecture, string> = {
  resnet: "ResNet",
  efficientnet: "EfficientNet",
  mobilenet: "MobileNet",
};

export const MODE_LABELS: Record<Mode, string> = {
  baseline: "Baseline",
  augmented: "Augmented",
};

export const DATASET_LABELS: Record<Dataset, string> = {
  cifar10: "CIFAR-10",
  stl10: "STL-10",
};
