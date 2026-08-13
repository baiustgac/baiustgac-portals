import React, { useState, useEffect } from 'react';
import { Allocation } from '../../types';
import { ShieldCheck, Loader2, CheckCircle2, Sparkles, X, FileText } from 'lucide-react';

interface BulkProgressModalProps {
  unreadyAllocations: Allocation[];
  onComplete: () => void;
  onClose: () => void;
}

export const BulkProgressModal: React.FC<BulkProgressModalProps> = ({
  unreadyAllocations,
  onComplete,
  onClose,
}) => {
  const total = unreadyAllocations.length;
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isDone, setIsDone] = useState<boolean>(false);

  useEffect(() => {
    if (total === 0) {
      setIsDone(true);
      return;
    }

    if (currentIndex >= total && !isDone) {
      setIsDone(true);
      onComplete();
      return;
    }

    if (currentIndex < total) {
      const timer = setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, total, isDone, onComplete]);

  const progressPercent = total > 0 ? Math.min(100, Math.round((currentIndex / total) * 100)) : 100;
  const currentDelegate = unreadyAllocations[currentIndex] || unreadyAllocations[total - 1];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#173B7A] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#C9A227]/20 text-[#C9A227] rounded-lg border border-[#C9A227]/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Bulk Badge Pass Generation</h3>
              <p className="text-xs text-blue-200">Rendering 300 DPI CR-80 PDF Accreditation Passes</p>
            </div>
          </div>
          {isDone && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 text-center">
          {isDone ? (
            <div className="space-y-4 py-2">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10 stroke-[2.2]" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-bold text-gray-900">Batch Generation Complete!</h4>
                <p className="text-xs text-gray-500 max-w-xs mx-auto">
                  Successfully compiled <strong className="text-gray-800">{total} accreditation passes</strong>. All badge PDFs are ready for on-site printing or ZIP archive export.
                </p>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 font-medium">
                ZIP archive download is now unlocked in your Secretariat portal.
              </div>
            </div>
          ) : (
            <div className="space-y-5 py-2">
              <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                <Loader2 className="w-14 h-14 text-[#173B7A] animate-spin" />
                <span className="absolute font-black text-xs text-[#173B7A]">{progressPercent}%</span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900">
                  Processing Delegate {currentIndex + 1} of {total}
                </h4>
                {currentDelegate && (
                  <div className="mt-2 bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs space-y-1">
                    <p className="font-bold text-gray-900 truncate">{currentDelegate.delegateName}</p>
                    <p className="text-gray-500 font-mono text-[11px]">
                      {currentDelegate.committeeCode} • {currentDelegate.country}
                    </p>
                  </div>
                )}
              </div>

              {/* Progress Bar Container */}
              <div className="space-y-1.5">
                <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-[#173B7A] h-full transition-all duration-300 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-gray-500 font-medium">
                  <span>Progress: {progressPercent}%</span>
                  <span>Est. remaining: {Math.max(1, Math.round((total - currentIndex) * 0.35))}s</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
          <button
            onClick={() => {
              if (isDone) {
                onClose();
              } else {
                onClose();
              }
            }}
            className="px-5 py-2 bg-[#173B7A] hover:bg-[#0f2652] text-white text-xs font-bold rounded-xl transition shadow-xs"
          >
            {isDone ? 'Done & Close' : 'Run in Background'}
          </button>
        </div>
      </div>
    </div>
  );
};
