import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Allocation } from '../../types';
import { X, Download, Printer, QrCode, Globe, Shield } from 'lucide-react';

interface BadgeCanvasModalProps {
  allocation: Allocation;
  onClose: () => void;
}

export const BadgeCanvasModal: React.FC<BadgeCanvasModalProps> = ({ allocation, onClose }) => {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (!printRef.current) return;
    const printContent = printRef.current.innerHTML;
    const windowUrl = 'about:blank';
    const uniqueName = new Date().getTime();
    const printWindow = window.open(windowUrl, '_blank', 'left=100,top=100,width=800,height=900');

    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Delegate Pass - ${allocation.delegateName}</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
              body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; padding: 40px; background: #fff; }
              @media print {
                body { padding: 0; }
              }
            </style>
          </head>
          <body>
            <div>${printContent}</div>
            <script>
              setTimeout(() => { window.print(); window.close(); }, 500);
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-200 animate-in fade-in zoom-in-95">
        {/* Modal Header */}
        <div className="bg-[#173B7A] px-5 py-3.5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-300" />
            <h3 className="font-bold text-sm tracking-wide">Official Delegate Accreditation Pass</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-md">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Badge Card Container */}
        <div className="p-6 bg-gray-100 flex justify-center">
          <div
            ref={printRef}
            className="w-80 bg-white rounded-2xl shadow-xl border-2 border-[#173B7A]/20 overflow-hidden relative font-sans text-gray-800"
          >
            {/* Lanyard Punch Hole */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-8 h-2.5 rounded-full bg-gray-200 border border-gray-300" />

            {/* Top Banner */}
            <div className="bg-[#173B7A] pt-6 pb-4 px-4 text-center text-white">
              <div className="flex justify-center mb-2">
                <img src="/dark.svg" alt="Logo" className="w-12 h-12 object-contain drop-shadow-md" referrerPolicy="no-referrer" />
              </div>
              <h2 className="font-brand font-black text-lg tracking-wider text-amber-300 uppercase">BAIUSTMUN 2026</h2>
              <p className="text-[10px] text-blue-100 uppercase tracking-widest font-semibold">
                Delegate Credential Pass
              </p>
            </div>

            {/* Photo & Delegate Meta */}
            <div className="p-5 text-center relative">
              <div className="w-24 h-24 rounded-full border-4 border-[#173B7A] bg-amber-50 mx-auto -mt-12 overflow-hidden shadow-md">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250"
                  alt={allocation.delegateName}
                  className="w-full h-full object-cover"
                />
              </div>

              <h3 className="text-base font-black text-gray-900 mt-2">{allocation.delegateName}</h3>
              <p className="text-xs text-gray-500 font-medium">{allocation.institution}</p>

              {/* Committee & Country Box */}
              <div className="mt-4 p-3 rounded-xl bg-blue-50/80 border border-blue-200 text-left space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500 font-semibold uppercase text-[10px]">Committee:</span>
                  <span className="font-bold text-[#173B7A] bg-white px-2 py-0.5 rounded border border-blue-200">
                    {allocation.committeeCode}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500 font-semibold uppercase text-[10px]">Assigned Country:</span>
                  <span className="font-bold text-gray-900 flex items-center gap-1">
                    <span>{allocation.countryFlag}</span>
                    <span>{allocation.country}</span>
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500 font-semibold uppercase text-[10px]">Role / Rank:</span>
                  <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    {allocation.seatRole}
                  </span>
                </div>
              </div>

              {/* QR Code & Barcode */}
              <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-around">
                <div className="p-1.5 bg-white rounded-lg border border-gray-300 shadow-xs">
                  <QRCodeSVG
                    value={allocation.badgeQrCode}
                    size={64}
                    bgColor="#FFFFFF"
                    fgColor="#173B7A"
                    level="M"
                  />
                </div>
                <div className="text-left">
                  <p className="text-[10px] uppercase text-gray-400 font-bold tracking-wider">Badge Serial</p>
                  <p className="font-mono text-xs font-bold text-gray-800">{allocation.badgeQrCode}</p>
                  <p className="text-[10px] text-emerald-600 font-semibold mt-1">
                    ✓ Verified Secretariat Seal
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Footer Band */}
            <div className="bg-gray-900 text-gray-300 py-1.5 px-4 text-[10px] text-center font-medium">
              BAIUST, Cumilla 3501 • November 7-9, 2026
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-200 rounded-lg transition"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 text-xs font-semibold bg-[#173B7A] hover:bg-[#0F2B5C] text-white rounded-lg flex items-center gap-1.5 shadow-sm transition"
          >
            <Printer className="w-4 h-4" /> Print / Save Badge PDF
          </button>
        </div>
      </div>
    </div>
  );
};
