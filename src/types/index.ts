export type Dataset = "cifar10" | "stl10";
export type Architecture = "resnet" | "efficientnet" | "mobilenet";
export type Mode = "baseline" | "augmented";

export interface PredictionResult {
  predicted_class: string;
  confidence: number;
  model_info: {
    dataset: Dataset;
    architecture: Architecture;
    mode: Mode;
  };
  raw_comparisons?: any[];
}

export interface ComparisonResult {
  arch: Architecture;
  mode: Mode;
  predicted_class: string;
  confidence: number;
  status: "success" | "error" | "loading";
  error?: string;
}

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "default" | "destructive" | "success";
}
