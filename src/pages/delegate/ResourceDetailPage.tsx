import React from 'react';
import { useApp } from '../../context/AppContext';
import { BookOpen, Download, ArrowLeft, FileText, Globe, CheckCircle2 } from 'lucide-react';

export const ResourceDetailPage: React.FC = () => {
  const { resources = [], activeTab, setActiveTab, addToast } = useApp();

  const selectedResource = resources[0] || {
    id: 'res-1',
    title: 'UNSC Study Guide: Maritime Security in South China Sea',
    category: 'STUDY_GUIDE',
    committeeCode: 'UNSC',
    description: 'Comprehensive study guide covering historical context, international treaties, maritime jurisdiction, and key agenda questions for UNSC delegates.',
    fileUrl: '/docs/UNSC_Study_Guide_2026.pdf',
    fileSize: '4.8 MB',
    updatedAt: '2026-07-01T10:00:00Z',
    downloadCount: 142,
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <button
        onClick={() => setActiveTab('resources')}
        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Resources
      </button>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-gray-100">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-[#173B7A] border border-blue-100 uppercase tracking-widest">
              {selectedResource.category} • {selectedResource.committeeCode}
            </span>
            <h1 className="text-xl font-bold text-gray-900 pt-1">{selectedResource.title}</h1>
            <p className="text-xs text-gray-500">
              Updated {new Date(selectedResource.updatedAt).toLocaleDateString()} • {selectedResource.downloadCount} downloads
            </p>
          </div>

          <a
            href={selectedResource.fileUrl}
            download
            onClick={() => addToast('success', 'Download Started', `Downloading ${selectedResource.title}`)}
            className="px-5 py-2.5 bg-[#173B7A] hover:bg-[#0f2652] text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-xs shrink-0"
          >
            <Download className="w-4 h-4" /> Download ({selectedResource.fileSize})
          </a>
        </div>

        <div className="space-y-3 text-xs text-gray-700 leading-relaxed">
          <h3 className="font-bold text-gray-900 text-sm">Resource Summary & Study Outline</h3>
          <p>{selectedResource.description}</p>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
            <h4 className="font-bold text-gray-800">Included Modules:</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>UNCLOS Provisions & Exclusive Economic Zone (EEZ) disputes</li>
              <li>Historical Security Council Resolutions & Sanctions Mechanisms</li>
              <li>Committee Agenda Overview & Mandatory Research Standards</li>
              <li>Glossary of Diplomatic Terms & Rules of Procedure</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
