import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Search, CheckCircle2, XCircle, Globe, Building2, UserCheck, QrCode } from 'lucide-react';

export const PublicVerificationPage: React.FC = () => {
  const { allocations = [] } = useApp();
  const [serialInput, setSerialInput] = useState<string>('BAIUSTMUN2026-DEL-10928');
  const [queriedSerial, setQueriedSerial] = useState<string>('BAIUSTMUN2026-DEL-10928');

  const matchedDelegate = allocations.find(
    (a) =>
      a.badgeSerial?.toLowerCase() === queriedSerial.toLowerCase() ||
      a.badgeQrCode?.toLowerCase() === queriedSerial.toLowerCase()
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQueriedSerial(serialInput.trim());
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Header Bar */}
      <div className="max-w-3xl w-full mx-auto space-y-6">
        <div className="bg-[#173B7A] rounded-2xl p-6 text-white shadow-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/dark.svg"
              alt="BAIUSTMUN 2026 Official Logo"
              className="w-14 h-14 object-contain drop-shadow-md shrink-0"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="text-xl font-brand font-bold tracking-tight text-white">BAIUSTMUN 2026</h1>
              <p className="text-xs text-amber-300 font-bold uppercase tracking-wider">
                Official Delegate Accreditation Pass Verification
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-block px-3 py-1 rounded-full text-xs font-extrabold bg-white/10 border border-white/20 text-blue-200">
            Public Firestore Ledger
          </span>
        </div>

        {/* Verification Form */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <QrCode className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Enter Badge Serial (e.g. BAIUSTMUN2026-DEL-10928)"
                value={serialInput}
                onChange={(e) => setSerialInput(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-[#173B7A]/20 outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#173B7A] hover:bg-[#0f2652] text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-xs shrink-0"
            >
              <Search className="w-4 h-4" /> Verify Credentials
            </button>
          </form>

          {/* Verification Result Display */}
          {matchedDelegate ? (
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-6 space-y-5 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-emerald-200/80 pb-3">
                <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Accreditation Pass Authenticated</span>
                </div>
                <span className="px-3 py-1 bg-emerald-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest">
                  VERIFIED
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-5">
                <img
                  src={
                    matchedDelegate.avatarUrl ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
                  }
                  alt={matchedDelegate.delegateName}
                  className="w-20 h-20 rounded-full object-cover border-2 border-emerald-600 shadow-md"
                />

                <div className="space-y-1.5 text-center sm:text-left flex-1">
                  <h3 className="text-lg font-black text-gray-900 font-serif">{matchedDelegate.delegateName}</h3>
                  <p className="text-xs font-bold text-gray-600 uppercase tracking-wider flex items-center justify-center sm:justify-start gap-1">
                    <Building2 className="w-3.5 h-3.5 text-gray-400" /> {matchedDelegate.institution}
                  </p>

                  <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white/80 p-2 rounded-xl border border-emerald-200">
                      <span className="text-[10px] text-gray-400 block font-extrabold uppercase">Committee</span>
                      <strong className="text-[#173B7A] font-extrabold">{matchedDelegate.committeeCode}</strong>
                    </div>
                    <div className="bg-white/80 p-2 rounded-xl border border-emerald-200">
                      <span className="text-[10px] text-gray-400 block font-extrabold uppercase">Representation</span>
                      <strong className="text-gray-900 font-extrabold">
                        {matchedDelegate.countryFlag} {matchedDelegate.country}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-emerald-800 bg-white/60 p-3 rounded-xl border border-emerald-200/60 font-mono flex items-center justify-between">
                <span>Serial Ref: {matchedDelegate.badgeSerial}</span>
                <span>Role: {matchedDelegate.seatRole}</span>
              </div>
            </div>
          ) : (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-2">
              <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
              <h4 className="text-sm font-bold text-rose-900">Badge Serial Not Found</h4>
              <p className="text-xs text-rose-700 max-w-sm mx-auto">
                No matching delegate pass found for serial <code className="font-mono bg-rose-100 px-1.5 py-0.5 rounded">{queriedSerial}</code>. Please double-check the serial code printed on the card back.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="text-center text-xs text-gray-400 py-6">
        BAIUST MUN 2026 Secretariat Security Desk • Cumilla Cantonment Auditorium
      </div>
    </div>
  );
};
