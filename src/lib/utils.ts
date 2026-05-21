import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatConfidence(confidence: number): string {
  return `${(confidence * 100).toFixed(1)}%`;
}

export function getConfidenceColor(confidence: number): string {
  if (confidence >= 0.8) return "#10b981";
  if (confidence >= 0.6) return "#f59e0b";
  return "#ef4444";
}

export function getConfidenceBg(confidence: number): string {
  if (confidence >= 0.8) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (confidence >= 0.6) return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-red-50 text-red-700 border-red-200";
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function validateImageFile(file: File): string | null {
  const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
  if (!validTypes.includes(file.type)) {
    return "Please upload a valid image (JPG, PNG, WebP, or GIF)";
  }
  if (file.size > 10 * 1024 * 1024) {
    return "Image must be smaller than 10MB";
  }
  return null;
}
