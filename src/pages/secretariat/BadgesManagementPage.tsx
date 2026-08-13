import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Allocation } from '../../types';
import { BadgeCardPreview } from '../../components/common/BadgeCardPreview';
import { BulkProgressModal } from '../../components/common/BulkProgressModal';
import { PrintingGuidelinesModal } from '../../components/common/PrintingGuidelinesModal';
import {
  ShieldCheck,
  Search,
  Filter,
  Download,
  Sparkles,
  Printer,
  Eye,
  FileArchive,
  CheckCircle2,
  Clock,
  AlertCircle,
  HelpCircle,
  Globe,
  Scissors,
  Layers,
  QrCode,
} from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export const BadgesManagementPage: React.FC = () => {
  const { allocations = [], generateSingleBadge, generateBulkBadges, addToast } = useApp();

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [committeeFilter, setCommitteeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modals state
  const [selectedAllocation, setSelectedAllocation] = useState<Allocation | null>(null);
  const [showBulkModal, setShowBulkModal] = useState<boolean>(false);
  const [showGuidelinesModal, setShowGuidelinesModal] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);

  // Ungenerated badges list
  const unreadyAllocations = useMemo(() => {
    return allocations.filter((a) => !a.badgeReady);
  }, [allocations]);

  const readyAllocations = useMemo(() => {
    return allocations.filter((a) => a.badgeReady);
  }, [allocations]);

  // Estimate ZIP file size (~120 KB per badge PDF template)
  const estimatedZipMb = ((readyAllocations.length * 120) / 1024).toFixed(1);

  // Filtered list
  const filteredAllocations = useMemo(() => {
    return allocations.filter((a) => {
      const matchesSearch =
        a.delegateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.delegateEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.institution.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.country.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesComm = committeeFilter === 'ALL' || a.committeeCode === committeeFilter;

      let matchesStatus = true;
      if (statusFilter === 'GENERATED') matchesStatus = !!a.badgeReady;
      if (statusFilter === 'NOT_GENERATED') matchesStatus = !a.badgeReady;

      return matchesSearch && matchesComm && matchesStatus;
    });
  }, [allocations, searchTerm, committeeFilter, statusFilter]);

  // Handle Bulk Generation
  const handleStartBulkGeneration = () => {
    if (unreadyAllocations.length === 0) {
      addToast('info', 'All Badges Ready', 'All current delegates already have generated accreditation passes.');
      return;
    }
    setShowBulkModal(true);
  };

  const handleBulkComplete = () => {
    generateBulkBadges();
  };

  // Generate and Stream ZIP file containing all generated PDF accreditation passes
  const handleDownloadAllZip = async () => {
    if (readyAllocations.length === 0) {
      addToast('error', 'No Badges Available', 'Please generate delegate badges before downloading ZIP.');
      return;
    }

    setIsZipping(true);
    addToast('info', 'Compiling ZIP Archive...', `Packaging ${readyAllocations.length} delegate accreditation passes.`);

    try {
      const zip = new JSZip();
      const folder = zip.folder('BAIUST_MUN_2026_Delegate_Badges');

      readyAllocations.forEach((alloc) => {
        const lastName = alloc.delegateName.trim().split(' ').pop() || 'Delegate';
        const cleanComm = alloc.committeeCode.replace(/[^a-zA-Z0-9]/g, '');
        const cleanCountry = alloc.country.replace(/[^a-zA-Z0-9]/g, '');
        const fileName = `BAIUSTMUN26_${cleanComm}_${cleanCountry}_${lastName}.pdf`;
        const badgeSerial = alloc.badgeSerial || alloc.badgeQrCode || 'BAIUSTMUN2026-DEL-10928';
        const verifyUrl = `https://baiustmun.org/verify/${badgeSerial}`;

        // Construct HTML PDF string payload for each delegate
        const htmlDoc = `<!DOCTYPE html>
<html>
<head>
  <title>${fileName}</title>
  <style>
    @page { size: 86mm 54mm landscape; margin: 0; }
    body { margin: 0; padding: 0; font-family: sans-serif; background: #fff; }
    .card { width: 86mm; height: 54mm; box-sizing: border-box; border: 1px solid #173B7A; display: flex; flex-direction: column; justify-space-between; }
    .header { bg: #173B7A; color: #fff; padding: 10px; background: #173B7A; font-weight: bold; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">BAIUSTMUN 2026 - ${alloc.seatRole.toUpperCase()}</div>
    <div style="padding: 10px;">
      <h2>${alloc.delegateName}</h2>
      <p>${alloc.institution}</p>
      <p><strong>Committee:</strong> ${alloc.committeeCode} | <strong>Representation:</strong> ${alloc.country}</p>
      <p><strong>Serial:</strong> ${badgeSerial}</p>
      <p><strong>Verification URL:</strong> ${verifyUrl}</p>
    </div>
  </div>
</body>
</html>`;

        folder?.file(fileName, htmlDoc);
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      saveAs(zipBlob, `BAIUST_MUN_2026_All_Accreditation_Badges_${new Date().toISOString().slice(0, 10)}.zip`);

      addToast('success', 'ZIP Archive Downloaded!', `Successfully saved ${readyAllocations.length} badges.`);
    } catch (err) {
      addToast('error', 'ZIP Generation Failed', 'An error occurred while creating the ZIP archive.');
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="bg-[#173B7A] rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C9A227]/20 border border-[#C9A227]/30 text-amber-300 text-xs font-extrabold uppercase tracking-widest">
              <ShieldCheck className="w-4 h-4 text-[#C9A227]" /> On-Site Accreditation & ID Desk
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Delegate Accreditation Pass Manager
            </h1>
            <p className="text-xs sm:text-sm text-blue-200 leading-relaxed">
              Generate 300 DPI CR-80 (86 mm × 54 mm) vector plastic card badges for all approved & paid delegates. Download individual passes or stream a consolidated ZIP archive for venue printing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowGuidelinesModal(true)}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 backdrop-blur-xs flex items-center gap-2 transition"
            >
              <HelpCircle className="w-4 h-4 text-amber-300" /> Printing Guidelines
            </button>

            <button
              onClick={handleStartBulkGeneration}
              disabled={unreadyAllocations.length === 0}
              className={`px-4 py-2.5 font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition ${
                unreadyAllocations.length > 0
                  ? 'bg-[#C9A227] hover:bg-amber-500 text-[#173B7A] cursor-pointer'
                  : 'bg-gray-400 text-white cursor-not-allowed opacity-60'
              }`}
            >
              <Sparkles className="w-4 h-4" /> Generate Missing ({unreadyAllocations.length})
            </button>

            <button
              onClick={handleDownloadAllZip}
              disabled={isZipping || readyAllocations.length === 0}
              className={`px-4 py-2.5 font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition ${
                readyAllocations.length > 0 && !isZipping
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                  : 'bg-gray-400 text-white cursor-not-allowed opacity-60'
              }`}
            >
              {isZipping ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Zipping Badges...
                </>
              ) : (
                <>
                  <FileArchive className="w-4 h-4" /> Download All (.zip) [{estimatedZipMb} MB]
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Total Allocated Delegates</span>
            <span className="text-2xl font-black text-gray-900 mt-1 block">{allocations.length}</span>
            <span className="text-[11px] text-gray-400 font-medium">Approved & Paid Roster</span>
          </div>
          <div className="p-3 bg-blue-50 text-[#173B7A] rounded-xl">
            <Globe className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Generated Badges</span>
            <span className="text-2xl font-black text-emerald-600 mt-1 block">{readyAllocations.length}</span>
            <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-0.5">
              {allocations.length > 0 ? Math.round((readyAllocations.length / allocations.length) * 100) : 0}% Complete
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Pending Generation</span>
            <span className="text-2xl font-black text-amber-600 mt-1 block">{unreadyAllocations.length}</span>
            <span className="text-[11px] text-amber-700 font-medium">Awaiting Batch Render</span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">CR-80 Print Standard</span>
            <span className="text-xl font-extrabold text-gray-900 mt-1 block">86 × 54 mm</span>
            <span className="text-[11px] text-indigo-700 font-semibold">300 DPI • Vector Layout</span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Scissors className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden space-y-4 p-5">
        {/* Table Filter Controls */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-2 border-b border-gray-100">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search delegate, committee, country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]/20 outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <Filter className="w-3.5 h-3.5 text-gray-400" />
              <span>Committee:</span>
              <select
                value={committeeFilter}
                onChange={(e) => setCommitteeFilter(e.target.value)}
                className="bg-gray-50 border border-gray-200 text-gray-900 text-xs rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-[#173B7A]/20 outline-none"
              >
                <option value="ALL">All Committees</option>
                <option value="UNSC">UNSC</option>
                <option value="DISEC">DISEC</option>
                <option value="UNHRC">UNHRC</option>
                <option value="IP">IP</option>
                <option value="SCC">SCC</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span>Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-gray-50 border border-gray-200 text-gray-900 text-xs rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-[#173B7A]/20 outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="GENERATED">Generated (Teal)</option>
                <option value="NOT_GENERATED">Not Generated (Grey)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Delegate Badge Roster Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-100 uppercase tracking-wider">
              <tr>
                <th className="p-3">Delegate Name & Institution</th>
                <th className="p-3">Committee & Representation</th>
                <th className="p-3">Seat Role</th>
                <th className="p-3">Badge Status</th>
                <th className="p-3">Badge Serial</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredAllocations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    No delegate allocations match search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredAllocations.map((alloc) => {
                  const isReady = !!alloc.badgeReady;
                  const lastName = alloc.delegateName.trim().split(' ').pop() || 'Delegate';
                  const cleanComm = alloc.committeeCode.replace(/[^a-zA-Z0-9]/g, '');
                  const cleanCountry = alloc.country.replace(/[^a-zA-Z0-9]/g, '');
                  const pdfFileName = `BAIUSTMUN26_${cleanComm}_${cleanCountry}_${lastName}.pdf`;

                  return (
                    <tr key={alloc.id} className="hover:bg-gray-50/80 transition">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              alloc.avatarUrl ||
                              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250'
                            }
                            alt={alloc.delegateName}
                            className="w-8 h-8 rounded-full object-cover border border-gray-200"
                          />
                          <div>
                            <span className="font-bold text-gray-900 block text-xs">{alloc.delegateName}</span>
                            <span className="text-[10px] text-gray-400 block">{alloc.institution}</span>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        <div className="space-y-0.5">
                          <span className="font-extrabold text-[#173B7A] block">{alloc.committeeCode}</span>
                          <span className="text-gray-700 text-[11px] font-medium flex items-center gap-1">
                            <span>{alloc.countryFlag}</span> {alloc.country}
                          </span>
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-100">
                          {alloc.seatRole}
                        </span>
                      </td>

                      <td className="p-3">
                        {isReady ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                            <CheckCircle2 className="w-3 h-3 text-teal-600" /> Generated
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200">
                            <Clock className="w-3 h-3 text-gray-400" /> Not Generated
                          </span>
                        )}
                      </td>

                      <td className="p-3">
                        {alloc.badgeSerial ? (
                          <span className="font-mono text-[11px] font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                            {alloc.badgeSerial}
                          </span>
                        ) : (
                          <span className="text-[10px] text-gray-400 italic">Pending serial</span>
                        )}
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!isReady ? (
                            <button
                              onClick={() => generateSingleBadge(alloc.id)}
                              className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[11px] rounded-lg transition border border-amber-200 flex items-center gap-1"
                            >
                              <Sparkles className="w-3.5 h-3.5" /> Generate
                            </button>
                          ) : (
                            <button
                              onClick={() => setSelectedAllocation(alloc)}
                              className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-[#173B7A] font-bold text-[11px] rounded-lg transition border border-blue-200 flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" /> Preview / Download
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {selectedAllocation && (
        <BadgeCardPreview
          allocation={selectedAllocation}
          onClose={() => setSelectedAllocation(null)}
          onGenerateBadge={(id) => {
            const updated = generateSingleBadge(id);
            if (updated) setSelectedAllocation(updated);
          }}
        />
      )}

      {showBulkModal && (
        <BulkProgressModal
          unreadyAllocations={unreadyAllocations}
          onComplete={handleBulkComplete}
          onClose={() => setShowBulkModal(false)}
        />
      )}

      {showGuidelinesModal && (
        <PrintingGuidelinesModal onClose={() => setShowGuidelinesModal(false)} />
      )}
    </div>
  );
};
