"use client";
import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, ImageIcon, X, CheckCircle2 } from "lucide-react";
import { validateImageFile } from "@/lib/utils";

interface ImageUploadProps {
  onImageSelect: (file: File, preview: string) => void;
  imagePreview: string | null;
  onClear: () => void;
}

export function ImageUpload({ onImageSelect, imagePreview, onClear }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      const validationError = validateImageFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
      setError(null);
      const reader = new FileReader();
      reader.onload = (e) => {
        onImageSelect(file, e.target?.result as string);
      };
      reader.readAsDataURL(file);
    },
    [onImageSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-card rounded-3xl p-6 border border-white/80 shadow-xl shadow-black/5 h-full flex flex-col"
    >
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2.5 mb-1.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm">
            <ImageIcon className="w-4 h-4 text-white" />
          </div>
          <h2 className="font-display font-bold text-[17px] text-gray-900">
            Upload Image
          </h2>
        </div>
        <p className="text-sm text-gray-400 ml-10">
          Drag & drop or click to upload · JPG, PNG, WebP
        </p>
      </div>

      {/* Upload Zone */}
      <div className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          {imagePreview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className="relative flex-1 rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 min-h-[260px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-full object-contain"
                style={{ minHeight: 260 }}
              />
              {/* Overlay controls */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200 flex items-end justify-between p-4">
                <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                  <span className="text-xs font-semibold text-gray-700">Image ready</span>
                </div>
                <button
                  onClick={onClear}
                  className="bg-white/90 backdrop-blur-sm rounded-lg p-1.5 hover:bg-red-50 transition-colors group"
                >
                  <X className="w-4 h-4 text-gray-500 group-hover:text-red-500 transition-colors" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.label
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              htmlFor="image-upload"
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex-1 flex flex-col items-center justify-center min-h-[260px] rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 group ${
                isDragging
                  ? "border-blue-400 bg-blue-50/60 upload-active scale-[1.01]"
                  : "border-gray-200 hover:border-blue-300 hover:bg-blue-50/30"
              }`}
            >
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleInputChange}
              />

              {/* Upload Icon */}
              <motion.div
                animate={isDragging ? { scale: 1.15, y: -4 } : { scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="mb-4"
              >
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                  isDragging
                    ? "bg-blue-100 shadow-lg shadow-blue-200"
                    : "bg-gray-100 group-hover:bg-blue-50 group-hover:shadow-md group-hover:shadow-blue-100"
                }`}>
                  <Upload className={`w-7 h-7 transition-colors duration-200 ${
                    isDragging ? "text-blue-600" : "text-gray-400 group-hover:text-blue-500"
                  }`} />
                </div>
              </motion.div>

              <div className="text-center px-6">
                <p className={`text-sm font-semibold transition-colors duration-150 ${
                  isDragging ? "text-blue-700" : "text-gray-600 group-hover:text-gray-900"
                }`}>
                  {isDragging ? "Drop to upload" : "Click to upload or drag & drop"}
                </p>
                <p className="text-xs text-gray-400 mt-1.5">
                  JPG, PNG, WebP up to 10MB
                </p>
                <p className="text-xs text-gray-300 mt-3">
                  Works best with object-centric images
                </p>
              </div>
            </motion.label>
          )}
        </AnimatePresence>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-xs text-red-500 mt-2 text-center font-medium"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
