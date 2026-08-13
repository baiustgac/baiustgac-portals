import React, { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Allocation } from '../../types';
import { Download, Printer, X, Check, Globe, Shield, Sparkles, Scissors, FileText } from 'lucide-react';

interface BadgeCardPreviewProps {
  allocation: Allocation;
  onClose: () => void;
  onGenerateBadge?: (allocId: string) => void;
}

export const BadgeCardPreview: React.FC<BadgeCardPreviewProps> = ({
  allocation,
  onClose,
  onGenerateBadge,
}) => {
  const [showCropMarks, setShowCropMarks] = useState<boolean>(true);
  const [downloading, setDownloading] = useState<boolean>(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const lastName = allocation.delegateName.trim().split(' ').pop() || 'Delegate';
  const cleanComm = allocation.committeeCode.replace(/[^a-zA-Z0-9]/g, '');
  const cleanCountry = allocation.country.replace(/[^a-zA-Z0-9]/g, '');
  const fileName = `BAIUSTMUN26_${cleanComm}_${cleanCountry}_${lastName}.pdf`;
  const badgeSerial = allocation.badgeSerial || allocation.badgeQrCode || 'BAIUSTMUN2026-DEL-10928';
  const verificationUrl = `https://baiustmun.org/verify/${badgeSerial}`;

  const handleDownloadSinglePdf = () => {
    setDownloading(true);

    // Create an invisible SVG or HTML blob representation formatted as 300 DPI CR-80 card
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      setDownloading(false);
      alert('Please allow popups to download or print your PDF badge pass.');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${fileName}</title>
          <style>
            @page {
              size: 86mm 54mm landscape;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
              background-color: #ffffff;
              font-family: 'Inter', system-ui, -apple-system, sans-serif;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .cr80-card {
              width: 86mm;
              height: 54mm;
              box-sizing: border-box;
              background: #ffffff;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              position: relative;
              overflow: hidden;
              page-break-after: always;
            }
            .header-bar {
              background-color: #173B7A;
              color: #ffffff;
              padding: 3.5mm 4mm;
              display: flex;
              align-items: center;
              justify-content: space-between;
            }
            .header-title {
              font-size: 8pt;
              font-weight: 800;
              letter-spacing: 0.5px;
              color: #ffffff;
              margin: 0;
            }
            .header-sub {
              font-size: 5.5pt;
              color: #C9A227;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.8px;
            }
            .body-section {
              padding: 2.5mm 4mm;
              display: flex;
              gap: 3mm;
              align-items: center;
              flex: 1;
            }
            .avatar-col {
              display: flex;
              flex-direction: column;
              align-items: center;
              width: 22mm;
            }
            .avatar-img {
              width: 19mm;
              height: 19mm;
              border-radius: 50%;
              object-fit: cover;
              border: 1.5pt solid #173B7A;
            }
            .info-col {
              flex: 1;
              display: flex;
              flex-direction: column;
              gap: 1.5mm;
            }
            .delegate-name {
              font-family: 'Georgia', 'Merriweather', serif;
              font-size: 11pt;
              font-weight: 800;
              color: #111827;
              line-height: 1.1;
              margin: 0;
            }
            .institution-name {
              font-size: 6.5pt;
              font-weight: 700;
              color: #4b5563;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin: 0;
            }
            .meta-card {
              background-color: #F0F5FF;
              border: 0.8pt solid #D9E3FF;
              border-radius: 2mm;
              padding: 1.5mm 2mm;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }
            .meta-label {
              font-size: 5pt;
              color: #6b7280;
              text-transform: uppercase;
              font-weight: 700;
            }
            .meta-val {
              font-size: 7.5pt;
              font-weight: 800;
              color: #173B7A;
            }
            .qr-col {
              width: 17mm;
              display: flex;
              flex-direction: column;
              align-items: center;
            }
            .qr-box {
              width: 16mm;
              height: 16mm;
              background: #ffffff;
              border: 0.5pt solid #e5e7eb;
              padding: 0.5mm;
            }
            .serial-text {
              font-size: 4.5pt;
              font-family: monospace;
              color: #6b7280;
              margin-top: 1mm;
              text-align: center;
            }
            .footer-strip {
              background-color: #0f2652;
              color: #d1d5db;
              font-size: 5pt;
              padding: 1.5mm 4mm;
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-weight: 600;
            }
          </style>
        </head>
        <body>
          <div class="cr80-card">
            <div className="header-bar">
              <div style="display: flex; align-items: center; gap: 2mm;">
                <img src="/dark.svg" style="width: 7mm; height: 7mm; object-fit: contain;" />
                <div>
                  <h1 class="header-title" style="font-family: 'Good Times', sans-serif;">BAIUSTMUN 2026</h1>
                  <div class="header-sub">Official Accreditation Pass</div>
                </div>
              </div>
              <div style="font-size: 6pt; font-weight: bold; color: #fcd34d; background: rgba(255,255,255,0.15); padding: 1mm 2mm; border-radius: 1mm;">
                ${allocation.seatRole.toUpperCase()}
              </div>
            </div>

            <div class="body-section">
              <div class="avatar-col">
                <img src="${allocation.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'}" class="avatar-img" />
              </div>

              <div class="info-col">
                <div>
                  <h2 class="delegate-name">${allocation.delegateName}</h2>
                  <p class="institution-name">${allocation.institution}</p>
                </div>

                <div class="meta-card">
                  <div>
                    <div class="meta-label">Committee</div>
                    <div class="meta-val">${allocation.committeeCode}</div>
                  </div>
                  <div>
                    <div class="meta-label">Representation</div>
                    <div class="meta-val">${allocation.countryFlag || '🌐'} ${allocation.country}</div>
                  </div>
                </div>
              </div>

              <div class="qr-col">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(verificationUrl)}" class="qr-box" />
                <div class="serial-text">${badgeSerial}</div>
              </div>
            </div>

            <div class="footer-strip">
              <span>BAIUST, Cumilla 3501</span>
              <span>November 7-9, 2026</span>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    setDownloading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 max-w-2xl w-full overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#173B7A] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#C9A227]/20 text-[#C9A227] rounded-lg border border-[#C9A227]/30">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Accreditation Pass Preview
                {allocation.badgeReady ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500 text-white flex items-center gap-1">
                    <Check className="w-3 h-3" /> Ready
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-amber-950">
                    Draft
                  </span>
                )}
              </h3>
              <p className="text-xs text-blue-200">
                CR-80 Standard ID Card Spec (86 mm × 54 mm @ 300 DPI)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body & Badge Canvas */}
        <div className="p-6 overflow-y-auto space-y-6 bg-gray-50 flex-1">
          {/* Controls bar above badge */}
          <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-gray-200 text-xs">
            <div className="flex items-center gap-2 text-gray-700 font-semibold">
              <FileText className="w-4 h-4 text-[#173B7A]" />
              <span>Output File: <code className="bg-gray-100 px-2 py-0.5 rounded font-mono text-[11px] text-gray-900">{fileName}</code></span>
            </div>
            <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
              <input
                type="checkbox"
                checked={showCropMarks}
                onChange={(e) => setShowCropMarks(e.target.checked)}
                className="w-4 h-4 text-[#173B7A] rounded focus:ring-[#173B7A]"
              />
              <Scissors className="w-3.5 h-3.5 text-gray-500" /> Show Print Crop Marks
            </label>
          </div>

          {/* Badge Display Stage */}
          <div className="flex justify-center items-center py-4">
            <div
              className={`relative bg-white shadow-2xl transition-all duration-300 ${
                showCropMarks ? 'p-6 bg-dashed border-2 border-dashed border-gray-300 rounded-xl' : ''
              }`}
            >
              {/* Optional Crop Marks Corners */}
              {showCropMarks && (
                <>
                  <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-gray-800" />
                  <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-gray-800" />
                  <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-gray-800" />
                  <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-gray-800" />
                </>
              )}

              {/* Exact CR-80 Card Preview Container (86mm x 54mm aspect ratio 1.593) */}
              <div
                ref={cardRef}
                className="w-[430px] h-[270px] bg-white rounded-xl border border-gray-300 shadow-md flex flex-col justify-between overflow-hidden relative select-none"
              >
                {/* Header Bar (Midnight Blue #173B7A + Soft Gold Accent) */}
                <div className="bg-[#173B7A] text-white px-4 py-2.5 flex items-center justify-between border-b-2 border-[#C9A227]">
                  <div className="flex items-center gap-2">
                    <img src="/dark.svg" alt="Logo" className="w-6 h-6 object-contain" referrerPolicy="no-referrer" />
                    <div>
                      <h4 className="font-brand font-extrabold text-sm tracking-wide leading-none text-white">BAIUSTMUN 2026</h4>
                      <p className="text-[9px] font-bold text-[#C9A227] tracking-wider uppercase mt-0.5">
                        Official Delegate Accreditation Pass
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black bg-white/10 text-amber-200 border border-white/20 uppercase tracking-widest">
                    {allocation.seatRole}
                  </span>
                </div>

                {/* Card Main Body */}
                <div className="px-4 py-2 flex items-center gap-3 flex-1">
                  {/* Photo (300 x 300 px circle spec) */}
                  <div className="shrink-0 flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#173B7A] shadow-sm bg-gray-100">
                      <img
                        src={
                          allocation.avatarUrl ||
                          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
                        }
                        alt={allocation.delegateName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Name + Institution + Meta Card */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div>
                      <h3 className="text-sm font-black text-gray-900 leading-tight font-serif truncate">
                        {allocation.delegateName}
                      </h3>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider truncate">
                        {allocation.institution}
                      </p>
                    </div>

                    {/* Light Card (#F0F5FF, border #D9E3FF) */}
                    <div className="bg-[#F0F5FF] border border-[#D9E3FF] rounded-lg p-2 text-xs grid grid-cols-2 gap-2">
                      <div>
                        <span className="block text-[8px] font-extrabold text-gray-400 uppercase tracking-wider">Committee</span>
                        <span className="font-extrabold text-[#173B7A] text-[11px] truncate block">
                          {allocation.committeeCode}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[8px] font-extrabold text-gray-400 uppercase tracking-wider">Representation</span>
                        <span className="font-extrabold text-gray-900 text-[11px] truncate block">
                          {allocation.countryFlag} {allocation.country}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* QR Code Column (150x150 px spec) */}
                  <div className="shrink-0 flex flex-col items-center justify-center pl-1 border-l border-gray-100">
                    <div className="p-1 bg-white border border-gray-200 rounded shadow-2xs">
                      <QRCodeSVG
                        value={verificationUrl}
                        size={54}
                        level="M"
                        includeMargin={false}
                      />
                    </div>
                    <span className="text-[8px] font-mono text-gray-400 font-bold mt-1 tracking-tight">
                      {badgeSerial.slice(-8)}
                    </span>
                  </div>
                </div>

                {/* Footer Strip */}
                <div className="bg-[#0f2652] text-gray-300 text-[9px] px-4 py-1 flex items-center justify-between font-semibold">
                  <span>BAIUST, Cumilla 3501</span>
                  <span className="text-amber-300">November 7-9, 2026</span>
                </div>
              </div>
            </div>
          </div>

          {/* Badge Specifications Callout */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 text-xs space-y-2 text-gray-600">
            <div className="flex items-center justify-between font-bold text-gray-900">
              <span className="flex items-center gap-1.5 text-[#173B7A]">
                <Sparkles className="w-4 h-4 text-amber-500" /> CR-80 High-Res Badge Specifications
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-gray-100 text-gray-600 font-mono">300 DPI Ready</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
              <div>
                <span className="text-gray-400 block text-[10px]">Physical Dimensions:</span>
                <span className="font-semibold text-gray-900">86 mm × 54 mm</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">Pixel Grid (300 DPI):</span>
                <span className="font-semibold text-gray-900">1016 × 638 px</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">Badge Serial Ref:</span>
                <span className="font-mono font-bold text-indigo-700">{badgeSerial}</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">Verification Target:</span>
                <span className="font-semibold text-gray-900 truncate block">baiustmun.org/verify</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 bg-gray-100 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-gray-500">
            Click <strong>Download PDF</strong> to generate the print-ready vector file.
          </div>

          <div className="flex items-center gap-3">
            {!allocation.badgeReady && onGenerateBadge && (
              <button
                onClick={() => onGenerateBadge(allocation.id)}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" /> Issue Badge
              </button>
            )}

            <button
              onClick={handleDownloadSinglePdf}
              disabled={downloading}
              className="px-4 py-2 bg-[#173B7A] hover:bg-[#0f2652] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" /> Print / Save Single Pass (.pdf)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
