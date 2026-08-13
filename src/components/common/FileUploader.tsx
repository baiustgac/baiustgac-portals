import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, X, AlertCircle } from 'lucide-react';

interface FileUploaderProps {
  label: string;
  acceptTypes?: string;
  maxSizeMB?: number;
  onFileUpload: (file: { name: string; size: string; url: string }) => void;
  currentUrl?: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  label,
  acceptTypes = 'image/*,application/pdf',
  maxSizeMB = 5,
  onFileUpload,
  currentUrl,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<{ name: string; size: string; url: string } | null>(
    currentUrl ? { name: 'Uploaded_Document.pdf', size: '1.5 MB', url: currentUrl } : null
  );
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (selectedFile: File) => {
    setError(null);

    if (selectedFile.size > maxSizeMB * 1024 * 1024) {
      setError(`File exceeds maximum allowed size of ${maxSizeMB} MB.`);
      return;
    }

    // Simulate upload progress
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev === null) return null;
        if (prev >= 100) {
          clearInterval(interval);
          const mockUrl = URL.createObjectURL(selectedFile);
          const sizeMB = (selectedFile.size / (1024 * 1024)).toFixed(2) + ' MB';
          const fileObj = { name: selectedFile.name, size: sizeMB, url: mockUrl };
          setFile(fileObj);
          onFileUpload(fileObj);
          return null;
        }
        return prev + 30;
      });
    }, 200);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleRemove = () => {
    setFile(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="w-full">
      <label className="block text-xs font-semibold text-gray-700 mb-1.5">{label}</label>

      {file ? (
        <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-900 truncate">{file.name}</p>
              <p className="text-[10px] text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Uploaded ({file.size})
              </p>
            </div>
          </div>
          <button
            onClick={handleRemove}
            className="p-1.5 text-gray-400 hover:text-rose-600 rounded-md hover:bg-white/80 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-[#173B7A] bg-blue-50/50'
              : 'border-gray-300 hover:border-[#173B7A] bg-gray-50/50 hover:bg-white'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleChange}
            accept={acceptTypes}
            className="hidden"
          />

          <div className="w-10 h-10 rounded-full bg-[#173B7A]/10 text-[#173B7A] mx-auto mb-2 flex items-center justify-center">
            <UploadCloud className="w-5 h-5" />
          </div>

          <p className="text-xs font-semibold text-gray-800">
            Click to upload or drag & drop file
          </p>
          <p className="text-[11px] text-gray-400 mt-0.5">
            PDF, JPG, PNG up to {maxSizeMB}MB
          </p>

          {uploadProgress !== null && (
            <div className="mt-3 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-[#173B7A] h-1.5 transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" /> {error}
        </p>
      )}
    </div>
  );
};
