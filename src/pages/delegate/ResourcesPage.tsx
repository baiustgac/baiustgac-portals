import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ResourceCategory, Resource } from '../../types';
import { BookOpen, Download, Search, FileText, Calendar, Grid, Eye, X } from 'lucide-react';

export const ResourcesPage: React.FC = () => {
  const { resources } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [previewResource, setPreviewResource] = useState<Resource | null>(null);

  const categories: { key: string; label: string }[] = [
    { key: 'ALL', label: 'All Documents' },
    { key: 'STUDY_GUIDE', label: 'Study Guides' },
    { key: 'ROP', label: 'Rules of Procedure' },
    { key: 'POSITION_PAPER_GUIDE', label: 'Position Paper Guide' },
    { key: 'SCHEDULE', label: 'Conference Schedule' },
    { key: 'COUNTRY_MATRIX', label: 'Country Matrix' },
  ];

  const filtered = resources.filter((r) => {
    if (activeCategory !== 'ALL' && r.category !== activeCategory) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q) || (r.committeeCode || '').toLowerCase().includes(q);
    }
    return true;
  });

  const handleDownload = (r: Resource) => {
    // Simulate file download
    const element = document.createElement('a');
    const file = new Blob([`BAIUSTMUN 2026 - ${r.title}\n\n${r.description}`], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${r.title.replace(/\s+/g, '_')}.pdf`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Study Guides & Conference Resources</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Official BAIUSTMUN 2026 committee dossiers, Rules of Procedure handbooks, and schedule downloads.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search study guides..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#173B7A]"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gray-200">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`px-3 py-2 text-xs rounded-xl font-semibold whitespace-nowrap transition ${
              activeCategory === cat.key
                ? 'bg-[#173B7A] text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Resource Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-2 p-8 bg-white rounded-2xl border border-gray-200 text-center text-gray-400">
            No study guides or documents match your search.
          </div>
        ) : (
          filtered.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:border-[#173B7A] transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#173B7A] text-[10px] font-extrabold uppercase tracking-wider">
                    {r.committeeCode ? `${r.committeeCode} Study Guide` : r.category.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">{r.fileSize}</span>
                </div>

                <h3 className="font-bold text-sm text-gray-900 leading-snug">{r.title}</h3>
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{r.description}</p>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[10px] text-gray-400">Updated: {r.updatedAt}</span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewResource(r)}
                    className="px-3 py-1.5 border border-gray-200 text-gray-700 hover:bg-gray-100 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  <button
                    onClick={() => handleDownload(r)}
                    className="px-3 py-1.5 bg-[#173B7A] hover:bg-[#0F2B5C] text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Preview Modal */}
      {previewResource && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-blue-50 text-[#173B7A] text-[10px] font-bold uppercase">
                  {previewResource.category}
                </span>
                <h3 className="font-bold text-base text-gray-900 mt-1">{previewResource.title}</h3>
              </div>
              <button onClick={() => setPreviewResource(null)} className="p-1 hover:bg-gray-100 rounded-md">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 font-mono text-xs text-gray-700 space-y-3 max-h-80 overflow-y-auto">
              <p className="font-bold text-gray-900">ABSTRACT & EXECUTIVE SUMMARY:</p>
              <p className="leading-relaxed">{previewResource.description}</p>
              <div className="p-3 bg-white border border-gray-200 rounded-lg space-y-1">
                <p>• Conference: BAIUSTMUN 2026 (BAIUST, Cumilla 3501)</p>
                <p>• Committee: {previewResource.committeeCode || 'GA General Assembly'}</p>
                <p>• Document Status: Official Secretariat Seal Approved</p>
                <p>• Version: 2026.1 Final Edition</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setPreviewResource(null)}
                className="px-4 py-2 border border-gray-300 text-xs font-semibold rounded-lg hover:bg-gray-100"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleDownload(previewResource);
                  setPreviewResource(null);
                }}
                className="px-4 py-2 bg-[#173B7A] text-white text-xs font-bold rounded-lg hover:bg-[#0F2B5C] flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Download PDF ({previewResource.fileSize})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
