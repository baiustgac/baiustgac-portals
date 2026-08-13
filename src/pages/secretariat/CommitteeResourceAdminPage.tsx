import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Layers, Plus, BookOpen, Download, Trash2, FileText } from 'lucide-react';
import { FileUploader } from '../../components/common/FileUploader';
import { ResourceCategory } from '../../types';

export const CommitteeResourceAdminPage: React.FC = () => {
  const { committees, resources, addCommittee, addResource } = useApp();

  const [showAddComm, setShowAddComm] = useState(false);
  const [showAddRes, setShowAddRes] = useState(false);

  // New Comm state
  const [commCode, setCommCode] = useState('');
  const [commName, setCommName] = useState('');
  const [commTopic, setCommTopic] = useState('');
  const [commSeats, setCommSeats] = useState(25);
  const [commChair, setCommChair] = useState('');
  const [commCoChair, setCommCoChair] = useState('');

  // New Res state
  const [resTitle, setResTitle] = useState('');
  const [resCat, setResCat] = useState<ResourceCategory>('STUDY_GUIDE');
  const [resCommCode, setResCommCode] = useState('UNSC');
  const [resDesc, setResDesc] = useState('');
  const [resFileUrl, setResFileUrl] = useState('');
  const [resFileSize, setResFileSize] = useState('2.5 MB');

  const handleCommSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addCommittee({
      code: commCode.toUpperCase(),
      name: commName,
      topic: commTopic,
      description: commTopic,
      totalSeats: commSeats,
      chairName: commChair,
      coChairName: commCoChair,
    });
    setShowAddComm(false);
    setCommCode('');
    setCommName('');
    setCommTopic('');
  };

  const handleResSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addResource({
      title: resTitle,
      category: resCat,
      committeeCode: resCat === 'STUDY_GUIDE' ? resCommCode : undefined,
      description: resDesc,
      fileUrl: resFileUrl || '/docs/Sample_Guide.pdf',
      fileSize: resFileSize,
    });
    setShowAddRes(false);
    setResTitle('');
    setResDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Committee & Resource Management</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Configure conference committees, executive chairs, and publish official study guides.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAddComm(true)}
            className="px-3.5 py-2 bg-[#173B7A] text-white text-xs font-bold rounded-lg hover:bg-[#0F2B5C] transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Committee
          </button>
          <button
            onClick={() => setShowAddRes(true)}
            className="px-3.5 py-2 bg-amber-500 text-white text-xs font-bold rounded-lg hover:bg-amber-600 transition flex items-center gap-1.5"
          >
            <BookOpen className="w-4 h-4" /> Publish Resource
          </button>
        </div>
      </div>

      {/* Committees List */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#173B7A]" /> Active Committees ({committees.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {committees.map((c) => (
            <div key={c.id} className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-black text-sm text-[#173B7A]">{c.code}</span>
                <span className="font-bold text-gray-600 bg-white px-2 py-0.5 rounded border border-gray-200">
                  {c.filledSeats} / {c.totalSeats} Seats
                </span>
              </div>
              <p className="font-bold text-gray-900">{c.name}</p>
              <p className="text-gray-600 text-[11px] line-clamp-2">{c.topic}</p>
              <div className="pt-2 border-t border-gray-200/60 flex items-center justify-between text-[10px] text-gray-500 font-medium">
                <span>Chair: {c.chairName}</span>
                <span>Co-Chair: {c.coChairName}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Published Resources List */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#173B7A]" /> Published Delegate Resources ({resources.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resources.map((r) => (
            <div key={r.id} className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px]">
                  {r.category}
                </span>
                <span className="font-mono text-gray-400 text-[10px]">{r.fileSize}</span>
              </div>
              <p className="font-bold text-gray-900">{r.title}</p>
              <p className="text-gray-500 text-[11px] line-clamp-2">{r.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Add Committee Modal */}
      {showAddComm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCommSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl">
            <h3 className="font-bold text-base text-gray-900">Add New Committee</h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Code *</label>
                <input
                  type="text"
                  required
                  value={commCode}
                  onChange={(e) => setCommCode(e.target.value)}
                  placeholder="e.g. NATO"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Total Seats *</label>
                <input
                  type="number"
                  required
                  value={commSeats}
                  onChange={(e) => setCommSeats(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Committee Name *</label>
              <input
                type="text"
                required
                value={commName}
                onChange={(e) => setCommName(e.target.value)}
                placeholder="e.g. North Atlantic Treaty Council"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Agenda Topic *</label>
              <textarea
                rows={2}
                required
                value={commTopic}
                onChange={(e) => setCommTopic(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Chair Name *</label>
                <input
                  type="text"
                  required
                  value={commChair}
                  onChange={(e) => setCommChair(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Co-Chair Name *</label>
                <input
                  type="text"
                  required
                  value={commCoChair}
                  onChange={(e) => setCommCoChair(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddComm(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-[#173B7A] text-white font-bold rounded-lg">
                Create Committee
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Resource Modal */}
      {showAddRes && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleResSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl">
            <h3 className="font-bold text-base text-gray-900">Publish Study Guide / Resource</h3>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Document Title *</label>
              <input
                type="text"
                required
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="e.g. UNSC Official Study Guide"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Category</label>
                <select
                  value={resCat}
                  onChange={(e) => setResCat(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                >
                  <option value="STUDY_GUIDE">Study Guide</option>
                  <option value="ROP">Rules of Procedure</option>
                  <option value="POSITION_PAPER_GUIDE">Position Paper Guide</option>
                  <option value="SCHEDULE">Schedule</option>
                  <option value="COUNTRY_MATRIX">Country Matrix</option>
                </select>
              </div>

              {resCat === 'STUDY_GUIDE' && (
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Committee</label>
                  <select
                    value={resCommCode}
                    onChange={(e) => setResCommCode(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                  >
                    {committees.map((c) => (
                      <option key={c.id} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Description / Abstract</label>
              <textarea
                rows={2}
                value={resDesc}
                onChange={(e) => setResDesc(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
              />
            </div>

            <FileUploader
              label="Upload File PDF"
              onFileUpload={(f) => {
                setResFileUrl(f.url);
                setResFileSize(f.size);
              }}
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddRes(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-[#173B7A] text-white font-bold rounded-lg">
                Publish Document
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
