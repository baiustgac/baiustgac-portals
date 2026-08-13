import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { QrCode, CheckCircle2, AlertTriangle, Search, Scan, ShieldCheck, Camera, Sparkles, UserCheck } from 'lucide-react';

export const OnSiteCheckInPage: React.FC = () => {
  const { allocations, checkInDelegateByQr } = useApp();
  const [inputQr, setInputQr] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [lastCheckInResult, setLastCheckInResult] = useState<{
    success: boolean;
    delegateName?: string;
    message: string;
  } | null>(null);

  const handleScanSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputQr.trim()) return;

    const res = checkInDelegateByQr(inputQr.trim());
    setLastCheckInResult(res);
    setInputQr('');
  };

  const handleQuickCheckIn = (badgeQrCode: string) => {
    const res = checkInDelegateByQr(badgeQrCode);
    setLastCheckInResult(res);
  };

  const checkedInList = allocations.filter((a) => a.checkedIn);

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-purple-950 text-white rounded-2xl p-6 shadow-sm flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300 mb-1">
            <ShieldCheck className="w-4 h-4" /> Official Gate Entrance Control
          </div>
          <h2 className="text-xl font-extrabold">On-Site QR Pass Scanner</h2>
          <p className="text-xs text-purple-200 mt-0.5">
            Cumilla Cantonment Auditorium Venue Access. Scan delegate phone QR pass or enter badge serial code.
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-purple-800 text-amber-300 flex items-center justify-center font-bold shadow-inner">
          <QrCode className="w-7 h-7" />
        </div>
      </div>

      {/* Result Status Banner */}
      {lastCheckInResult && (
        <div
          className={`p-4 rounded-2xl border shadow-sm transition animate-in fade-in zoom-in-95 flex items-start justify-between gap-3 ${
            lastCheckInResult.success
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-xl shrink-0 ${
                lastCheckInResult.success ? 'bg-emerald-200 text-emerald-800' : 'bg-rose-200 text-rose-800'
              }`}
            >
              {lastCheckInResult.success ? <UserCheck className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
            </div>
            <div>
              <h4 className="font-extrabold text-sm">
                {lastCheckInResult.success ? 'Entrance Verified & Checked In' : 'Gate Pass Verification Error'}
              </h4>
              <p className="text-xs font-medium mt-0.5 leading-relaxed">{lastCheckInResult.message}</p>
            </div>
          </div>

          <button
            onClick={() => setLastCheckInResult(null)}
            className="text-xs font-bold px-2 py-1 bg-white/60 hover:bg-white rounded-lg transition"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Scanner Input & Camera Simulator Pane */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
              <Scan className="w-4 h-4 text-[#173B7A]" /> Scanner Control
            </h3>

            <button
              onClick={() => setIsScanning(!isScanning)}
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition ${
                isScanning ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              {isScanning ? 'Viewfinder Active' : 'Start Camera Scan'}
            </button>
          </div>

          {/* Interactive Simulated Camera Viewfinder */}
          {isScanning && (
            <div className="relative bg-gray-950 rounded-2xl h-48 overflow-hidden border-2 border-purple-500 shadow-inner flex flex-col items-center justify-center text-center p-4">
              <div className="absolute inset-0 bg-gradient-to-b from-purple-500/10 via-transparent to-purple-500/10 pointer-events-none" />
              {/* Laser Line Animation */}
              <div className="absolute left-0 right-0 h-0.5 bg-amber-400 shadow-[0_0_15px_#f59e0b] animate-bounce" />

              <div className="border-2 border-dashed border-amber-400/80 rounded-xl w-32 h-32 flex items-center justify-center p-2 bg-black/30">
                <QrCode className="w-16 h-16 text-amber-300/60 animate-pulse" />
              </div>
              <p className="text-[11px] text-amber-200 font-bold mt-2 z-10">
                Position delegate phone QR pass within target area
              </p>
            </div>
          )}

          <form onSubmit={handleScanSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Badge Serial Code (e.g. BAIUSTMUN2026-DEL-10928)
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  required
                  value={inputQr}
                  onChange={(e) => setInputQr(e.target.value)}
                  placeholder="Scan QR or enter serial..."
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-[#173B7A] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#173B7A] hover:bg-[#0F2B5C] text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Verify Entrance Pass
            </button>
          </form>

          {/* Quick Preset Buttons for Testing */}
          <div className="pt-3 border-t border-gray-100 space-y-2">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Quick Delegate Scan Presets:</p>
            <div className="flex flex-wrap gap-2">
              {allocations.map((a) => (
                <button
                  key={a.id}
                  onClick={() => handleQuickCheckIn(a.badgeQrCode)}
                  className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-bold transition flex items-center gap-1 ${
                    a.checkedIn
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-200'
                  }`}
                >
                  <span>{a.delegateName.split(' ')[0]}</span>
                  <span className="text-gray-400">({a.badgeQrCode})</span>
                  {a.checkedIn && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Checked In Roster Summary */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-gray-900 border-b border-gray-100 pb-3 flex items-center justify-between">
            <span>Checked-In Venue Roster</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs">
              {checkedInList.length} Checked In
            </span>
          </h3>

          <div className="space-y-2 max-h-96 overflow-y-auto divide-y divide-gray-100 text-xs">
            {checkedInList.length === 0 ? (
              <p className="text-gray-400 py-12 text-center text-xs">
                No delegates checked in yet. Present phone QR code or scan badge serial.
              </p>
            ) : (
              checkedInList.map((a) => (
                <div key={a.id} className="pt-2.5 pb-1 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-gray-900">{a.delegateName}</p>
                    <p className="text-[10px] text-gray-500 font-medium">
                      {a.countryFlag} {a.country} • <span className="font-bold text-[#173B7A]">{a.committeeCode}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Gate Pass Verified
                    </span>
                    <span className="text-[9px] text-gray-400 block mt-0.5">
                      {a.checkedInAt ? new Date(a.checkedInAt).toLocaleTimeString() : 'Just now'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

