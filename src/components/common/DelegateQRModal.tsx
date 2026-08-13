import React, { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Allocation } from '../../types';
import { X, Download, ShieldCheck, QrCode, Smartphone, Sparkles, CheckCircle2, Copy, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface DelegateQRModalProps {
  allocation: Allocation;
  onClose: () => void;
}

export const DelegateQRModal: React.FC<DelegateQRModalProps> = ({ allocation, onClose }) => {
  const { checkInDelegateByQr } = useApp();
  const [copied, setCopied] = useState(false);
  const [checkInState, setCheckInState] = useState<{
    tested: boolean;
    success?: boolean;
    message?: string;
  }>({ tested: false });

  const handleCopyCode = () => {
    navigator.clipboard.writeText(allocation.badgeQrCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulateScan = () => {
    const res = checkInDelegateByQr(allocation.badgeQrCode);
    setCheckInState({
      tested: true,
      success: res.success,
      message: res.message,
    });
  };

  const handleDownloadQrPng = () => {
    const svgElement = document.getElementById('delegate-pass-svg-qr');
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 400, 400);
        ctx.drawImage(img, 50, 50, 300, 300);
      }
      const pngUrl = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `BAIUST_MUN_2026_QR_PASS_${allocation.delegateName.replace(/\s+/g, '_')}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 my-auto">
        {/* Header Bar */}
        <div className="bg-[#173B7A] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-amber-400 text-[#173B7A] rounded-lg">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-xs tracking-wide uppercase text-amber-300">
                Mobile Entrance QR Pass
              </h3>
              <p className="text-[10px] text-blue-200">BAIUST MUN 2026 Gate Control</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-full text-white/80 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 text-center bg-gradient-to-b from-blue-50/50 to-white">
          {/* Delegate Meta */}
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Verified Delegate Pass
            </div>
            <h2 className="text-xl font-black text-gray-900">{allocation.delegateName}</h2>
            <p className="text-xs text-gray-500 font-medium">{allocation.institution}</p>
          </div>

          {/* Committee & Country Badge */}
          <div className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-around gap-2 text-xs">
            <div className="text-center">
              <span className="text-[10px] text-gray-400 font-bold uppercase block">Committee</span>
              <span className="font-black text-[#173B7A] text-sm">{allocation.committeeCode}</span>
            </div>

            <div className="h-8 w-[1px] bg-gray-200" />

            <div className="text-center">
              <span className="text-[10px] text-gray-400 font-bold uppercase block">Country</span>
              <span className="font-extrabold text-gray-900 flex items-center justify-center gap-1">
                <span>{allocation.countryFlag}</span>
                <span>{allocation.country}</span>
              </span>
            </div>
          </div>

          {/* High-Contrast QR Code Card */}
          <div className="bg-white p-6 rounded-2xl border-2 border-[#173B7A] shadow-md space-y-3 relative">
            <div className="flex justify-center p-2 bg-white rounded-xl">
              <QRCodeSVG
                id="delegate-pass-svg-qr"
                value={allocation.badgeQrCode}
                size={200}
                bgColor="#FFFFFF"
                fgColor="#173B7A"
                level="H"
                includeMargin={true}
              />
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <span className="font-mono text-[11px] font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded-lg">
                {allocation.badgeQrCode}
              </span>
              <button
                onClick={handleCopyCode}
                className="text-[11px] text-[#173B7A] hover:underline font-bold flex items-center gap-1"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copy Serial
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Gate Scan Test Feedback */}
          {checkInState.tested && (
            <div
              className={`p-3 rounded-xl border text-xs font-bold transition flex items-center gap-2 ${
                checkInState.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{checkInState.message}</span>
            </div>
          )}

          <p className="text-[10px] text-gray-400 font-medium leading-tight">
            💡 Tip: Please maximize your mobile screen brightness when presenting this code to the Secretariat gate scanner at Cumilla Cantonment Auditorium.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row gap-2">
          <button
            onClick={handleDownloadQrPng}
            className="flex-1 py-2.5 px-3 bg-white hover:bg-gray-100 border border-gray-300 text-gray-800 font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4 text-gray-600" /> Save QR Image
          </button>

          <button
            onClick={handleSimulateScan}
            className="flex-1 py-2.5 px-3 bg-[#173B7A] hover:bg-[#0F2B5C] text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"
          >
            <QrCode className="w-4 h-4 text-amber-300" /> Test Gate Scan
          </button>
        </div>
      </div>
    </div>
  );
};
