import React, { useState } from 'react';
import { EmailLog } from '../../types';
import { X, Mail, CheckCircle2, Copy, Check, Send, ExternalLink, ShieldCheck, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface EmailPreviewModalProps {
  email: EmailLog;
  onClose: () => void;
}

export const EmailPreviewModal: React.FC<EmailPreviewModalProps> = ({ email, onClose }) => {
  const { sendEmailAlert, addToast } = useApp();
  const [copied, setCopied] = useState(false);
  const [resent, setResent] = useState(false);

  const handleCopyBody = () => {
    navigator.clipboard.writeText(`${email.subject}\n\n${email.bodyText}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResendEmail = () => {
    sendEmailAlert({
      recipientEmail: email.recipientEmail,
      recipientName: email.recipientName,
      userId: email.userId,
      subject: `[RESENT] ${email.subject}`,
      bodyHtml: email.bodyHtml,
      bodyText: email.bodyText,
      category: email.category,
      metadata: email.metadata,
    });
    setResent(true);
    addToast('success', 'Email Alert Resent', `Dispatched copy to ${email.recipientEmail}`);
    setTimeout(() => setResent(false), 3000);
  };

  const getCategoryBadgeClass = (category: EmailLog['category']) => {
    switch (category) {
      case 'PAYMENT_STATUS':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'COMMITTEE_ALLOCATION':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'APPLICATION_STATUS':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-gray-100 my-auto animate-in fade-in zoom-in-95">
        {/* Email Client Top Bar Header */}
        <div className="bg-[#173B7A] px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-400 text-[#173B7A] rounded-xl font-bold">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                Automated Email Dispatch
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-mono border border-emerald-400/30">
                  {email.status}
                </span>
              </h3>
              <p className="text-[11px] text-blue-200">BAIUST MUN 2026 Secretariat Mailer Service</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-full text-white/80 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Email Metadata Details Header */}
        <div className="p-6 bg-gray-50/80 border-b border-gray-200 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-200">
            <span
              className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold border uppercase tracking-wider flex items-center gap-1 ${getCategoryBadgeClass(
                email.category
              )}`}
            >
              <Tag className="w-3 h-3" />
              {email.category.replace('_', ' ')}
            </span>

            <span className="text-[11px] text-gray-500 font-mono">
              Sent: {new Date(email.sentAt).toLocaleString()}
            </span>
          </div>

          <div className="space-y-1 pt-1 text-gray-700">
            <p>
              <strong className="text-gray-900 w-16 inline-block">From:</strong>{' '}
              <span className="font-medium text-gray-800">BAIUST MUN Secretariat &lt;no-reply@baiustmun.org&gt;</span>
            </p>
            <p>
              <strong className="text-gray-900 w-16 inline-block">To:</strong>{' '}
              <span className="font-bold text-[#173B7A]">{email.recipientName}</span>{' '}
              <span className="text-gray-500">&lt;{email.recipientEmail}&gt;</span>
            </p>
            <p>
              <strong className="text-gray-900 w-16 inline-block">Subject:</strong>{' '}
              <span className="font-bold text-gray-900">{email.subject}</span>
            </p>
          </div>
        </div>

        {/* Formatted Rendered Email Body */}
        <div className="p-6 bg-white overflow-y-auto max-h-[380px]">
          <div
            className="prose prose-sm max-w-none text-gray-800"
            dangerouslySetInnerHTML={{ __html: email.bodyHtml }}
          />
        </div>

        {/* Footer Toolbar */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] text-gray-500 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>DKIM Signed & Encrypted Mail Dispatch</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyBody}
              className="flex-1 sm:flex-initial py-2 px-3 bg-white hover:bg-gray-100 border border-gray-300 text-gray-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-gray-600" />}
              {copied ? 'Copied' : 'Copy Email Text'}
            </button>

            <button
              onClick={handleResendEmail}
              disabled={resent}
              className="flex-1 sm:flex-initial py-2 px-4 bg-[#173B7A] hover:bg-[#0F2B5C] disabled:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"
            >
              {resent ? <CheckCircle2 className="w-4 h-4 text-amber-300" /> : <Send className="w-4 h-4 text-amber-300" />}
              {resent ? 'Alert Resent!' : 'Resend Email Alert'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
