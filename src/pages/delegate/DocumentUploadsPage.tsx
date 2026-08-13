import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { FileUploader } from '../../components/common/FileUploader';
import { FolderUp, CheckCircle2, ShieldCheck, FileText, Image as ImageIcon } from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';

export const DocumentUploadsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { documents, uploadDocument } = useApp();

  const myDocs = documents.filter((d) => d.userId === currentUser?.id);
  const passportDoc = myDocs.find((d) => d.type === 'PASSPORT');
  const photoDoc = myDocs.find((d) => d.type === 'PHOTO');

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">Delegate Identity Verification Documents</h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Upload your official government NID/passport copy and formal passport-size photo for pass badge printing.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Box 1: Government ID / Passport */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#173B7A]" /> 1. NID / Passport Document
            </h3>
            {passportDoc && <StatusBadge status={passportDoc.status} size="sm" />}
          </div>

          <p className="text-xs text-gray-500 leading-relaxed">
            Upload clear front copy of National ID card, Birth Certificate, or Passport for security clearance at Cumilla Cantonment gate.
          </p>

          <FileUploader
            label="Government ID / Passport (PDF or Image)"
            currentUrl={passportDoc?.fileUrl}
            onFileUpload={(file) => {
              if (currentUser) {
                uploadDocument({
                  userId: currentUser.id,
                  type: 'PASSPORT',
                  fileName: file.name,
                  fileSize: file.size,
                  fileUrl: file.url,
                });
              }
            }}
          />

          {passportDoc && (
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Verified by Secretariat Gate Security team.</span>
            </div>
          )}
        </div>

        {/* Box 2: Passport Photo */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#173B7A]" /> 2. Formal Passport Photo
            </h3>
            {photoDoc && <StatusBadge status={photoDoc.status} size="sm" />}
          </div>

          <p className="text-xs text-gray-500 leading-relaxed">
            Upload formal headshot photo against light background. This photo will be printed directly onto your conference ID badge.
          </p>

          <FileUploader
            label="Passport Photo (JPG/PNG max 2MB)"
            currentUrl={photoDoc?.fileUrl}
            onFileUpload={(file) => {
              if (currentUser) {
                uploadDocument({
                  userId: currentUser.id,
                  type: 'PHOTO',
                  fileName: file.name,
                  fileSize: file.size,
                  fileUrl: file.url,
                });
              }
            }}
          />

          {photoDoc && (
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Photo approved for badge print queue.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
