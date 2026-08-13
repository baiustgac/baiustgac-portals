import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { BadgeCanvasModal } from '../../components/common/BadgeCanvasModal';
import { DelegateQRModal } from '../../components/common/DelegateQRModal';
import { FileUploader } from '../../components/common/FileUploader';
import { Award, Calendar, Download, QrCode, BookOpen, Clock, CheckCircle2, ShieldAlert, Smartphone } from 'lucide-react';

export const AllocationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { allocations, updateAllocation, committees } = useApp();
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const myAlloc = allocations.find((a) => a.delegateId === currentUser?.id);
  const myCommittee = committees.find((c) => c.code === myAlloc?.committeeCode);

  const handleDownloadIcs = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//BAIUSTMUN 2026//EN
BEGIN:VEVENT
SUMMARY:BAIUSTMUN 2026 Conference
DESCRIPTION:3-Day Model UN Conference at BAIUST, Cumilla 3501. Assigned Committee: ${myAlloc?.committeeCode || 'Model UN'}
LOCATION:BAIUST, Cumilla 3501
DTSTART:20261107T090000Z
DTEND:20261109T180000Z
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'BAIUST_MUN_2026_Schedule.ics';
    a.click();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Committee & Country Allocation</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Your official seat designation and conference accreditation badge.
          </p>
        </div>

        <button
          onClick={handleDownloadIcs}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-lg flex items-center gap-2 shadow-xs transition"
        >
          <Calendar className="w-4 h-4" /> Add to Calendar (.ics)
        </button>
      </div>

      {!myAlloc ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 mx-auto flex items-center justify-center">
            <Clock className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Allocation Under Secretariat Processing</h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Your registration is undergoing seat matrix pairing. Once verified, your assigned country and committee badge will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Seat Card */}
          <div className="bg-gradient-to-br from-[#173B7A] to-[#0F2B5C] text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-3">
                <span className="px-3 py-1 rounded-full bg-amber-400 text-[#173B7A] font-black text-[10px] tracking-wider uppercase">
                  Official Country Allocation
                </span>

                <div className="flex items-center gap-3">
                  <span className="text-4xl">{myAlloc.countryFlag}</span>
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-black">{myAlloc.country}</h1>
                    <p className="text-xs text-blue-200 font-semibold">{myAlloc.seatRole}</p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2 text-xs">
                  <span className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 font-bold">
                    Committee: {myAlloc.committeeCode}
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 font-mono">
                    Badge ID: {myAlloc.badgeQrCode}
                  </span>
                </div>
              </div>

              {/* Pass Action Buttons */}
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 text-center space-y-2.5 shrink-0 min-w-[190px]">
                <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#173B7A] mx-auto flex items-center justify-center shadow-sm">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-xs text-white">Delegate Pass Ready</p>
                  <p className="text-[10px] text-blue-200">Scan at Auditorium Gate</p>
                </div>
                
                <div className="space-y-1.5 pt-1">
                  <button
                    onClick={() => setShowQrModal(true)}
                    className="w-full py-2 bg-amber-400 hover:bg-amber-300 text-[#173B7A] font-black text-xs rounded-lg shadow-sm transition flex items-center justify-center gap-1.5"
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Mobile QR Pass
                  </button>

                  <button
                    onClick={() => setShowBadgeModal(true)}
                    className="w-full py-1.5 bg-white/20 hover:bg-white/30 text-white font-bold text-[11px] rounded-lg transition"
                  >
                    View & Print Badge
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Committee Details */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#173B7A]" /> Committee Details & Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-3">
                <div>
                  <span className="text-gray-400 uppercase font-bold text-[10px] block">Committee Name</span>
                  <p className="font-bold text-gray-900 text-sm">{myCommittee?.name}</p>
                </div>

                <div>
                  <span className="text-gray-400 uppercase font-bold text-[10px] block">Agenda Topic</span>
                  <p className="font-medium text-gray-800 leading-relaxed">{myCommittee?.topic}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-gray-400 uppercase font-bold text-[10px] block">Committee Chair</span>
                    <p className="font-semibold text-gray-900">{myCommittee?.chairName}</p>
                  </div>
                  <div>
                    <span className="text-gray-400 uppercase font-bold text-[10px] block">Co-Chair</span>
                    <p className="font-semibold text-gray-900">{myCommittee?.coChairName}</p>
                  </div>
                </div>

                <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-[11px] text-[#173B7A] leading-relaxed">
                  <strong>Notice:</strong> Position Papers are collected directly by the Executive Board during committee sessions. Study guides & RoP are available in the Resources section.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Badge Canvas Modal */}
      {showBadgeModal && myAlloc && (
        <BadgeCanvasModal allocation={myAlloc} onClose={() => setShowBadgeModal(false)} />
      )}

      {/* Mobile QR Pass Modal */}
      {showQrModal && myAlloc && (
        <DelegateQRModal allocation={myAlloc} onClose={() => setShowQrModal(false)} />
      )}
    </div>
  );
};
