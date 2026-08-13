import React from 'react';
import { X, Printer, CheckCircle2, ShieldAlert, Sparkles, Sliders, Scissors, FileCheck } from 'lucide-react';

interface PrintingGuidelinesModalProps {
  onClose: () => void;
}

export const PrintingGuidelinesModal: React.FC<PrintingGuidelinesModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 max-w-xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#173B7A] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#C9A227]/20 text-[#C9A227] rounded-lg border border-[#C9A227]/30">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">On-Site Accreditation Pass Printing Guidelines</h3>
              <p className="text-xs text-blue-200">Official CR-80 PVC Card & Paper Printing Standard</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-gray-600">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-amber-900 text-xs">Critical Printing Instruction</h4>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Always print at <strong>100% Scale (Actual Size)</strong> in your PDF printer dialog. <strong>DO NOT</strong> select "Fit to Printable Area" or "Shrink to Page", as this will distort the 86 mm × 54 mm physical card dimensions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Box 1: Specs */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2">
              <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5 text-[#173B7A]">
                <FileCheck className="w-4 h-4" /> Physical Card Dimensions
              </h4>
              <ul className="space-y-1.5 text-[11px] text-gray-700">
                <li className="flex items-center justify-between border-b border-gray-200/60 pb-1">
                  <span>Standard Format:</span>
                  <strong className="text-gray-900 font-mono">CR-80 PVC plastic</strong>
                </li>
                <li className="flex items-center justify-between border-b border-gray-200/60 pb-1">
                  <span>Millimeters:</span>
                  <strong className="text-gray-900 font-mono">86 mm × 54 mm</strong>
                </li>
                <li className="flex items-center justify-between border-b border-gray-200/60 pb-1">
                  <span>Inches:</span>
                  <strong className="text-gray-900 font-mono">3.375" × 2.125"</strong>
                </li>
                <li className="flex items-center justify-between">
                  <span>Resolution (300 DPI):</span>
                  <strong className="text-gray-900 font-mono">1016 × 638 px</strong>
                </li>
              </ul>
            </div>

            {/* Box 2: Hardware */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2">
              <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5 text-[#173B7A]">
                <Sliders className="w-4 h-4" /> Recommended Printers
              </h4>
              <ul className="space-y-1 text-[11px] text-gray-700">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Evolis Primacy / Zenius Direct-to-Card</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Fargo DTC1250e / HDP5000 Retransfer</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Zebra ZXP Series 7 / ZC300 Card Printers</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Standard A4 Heavy Cardstock (300 gsm) + Trimmer</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-2">
            <h4 className="font-bold text-blue-900 text-xs flex items-center gap-1.5">
              <Scissors className="w-4 h-4 text-[#173B7A]" /> Crop Marks & Lanyard Hole Margin
            </h4>
            <p className="text-[11px] text-blue-800 leading-relaxed">
              When printing on A4 cardstock paper for badge pouch holders, enable the <strong>"Show Print Crop Marks"</strong> toggle in the badge preview modal. A 6 mm clearance margin is pre-allocated at the top border for standard single-slot lanyard hole punches.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#173B7A] hover:bg-[#0f2652] text-white text-xs font-bold rounded-xl transition shadow-xs"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
