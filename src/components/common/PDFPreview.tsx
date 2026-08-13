import React from 'react';
import { FileText, Download, ExternalLink, ShieldCheck } from 'lucide-react';

interface PDFPreviewProps {
  src?: string;
  title?: string;
  badgeSerial?: string;
}

export const PDFPreview: React.FC<PDFPreviewProps> = ({
  src,
  title = 'Delegate Accreditation Pass PDF',
  badgeSerial = 'BAIUSTMUN2026-DEL-10928',
}) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-[#173B7A] rounded-xl border border-blue-100">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">{title}</h4>
            <span className="text-[11px] font-mono font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
              Ref: {badgeSerial}
            </span>
          </div>
        </div>

        {src && (
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-[#173B7A] hover:bg-[#0f2652] text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5" /> Download PDF
          </a>
        )}
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center space-y-3">
        <div className="w-12 h-12 bg-white rounded-full border border-gray-200 flex items-center justify-center mx-auto shadow-xs text-[#173B7A]">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <p className="text-xs font-bold text-gray-800">300 DPI CR-80 Vector PDF Preview</p>
          <p className="text-[11px] text-gray-500 max-w-sm mx-auto">
            Rendered using Cloud Functions Puppeteer PDF engine. Ready for direct thermal PVC printing.
          </p>
        </div>
      </div>
    </div>
  );
};
