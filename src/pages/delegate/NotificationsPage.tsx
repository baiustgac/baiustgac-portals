import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { EmailLog } from '../../types';
import { EmailPreviewModal } from '../../components/common/EmailPreviewModal';
import { Bell, CheckCheck, Mail, ArrowRight, ShieldCheck, Tag, Eye, Sparkles } from 'lucide-react';

interface NotificationsPageProps {
  onSelectTab: (tab: string) => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ onSelectTab }) => {
  const { currentUser } = useAuth();
  const { notifications, emailLogs, markNotificationRead, markAllNotificationsRead } = useApp();
  
  const [activeTab, setActiveTab] = useState<'NOTIFICATIONS' | 'EMAIL_ALERTS'>('NOTIFICATIONS');
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');
  const [selectedEmail, setSelectedEmail] = useState<EmailLog | null>(null);

  const myNotifs = notifications.filter((n) => n.userId === currentUser?.id);
  const filteredNotifs = filter === 'UNREAD' ? myNotifs.filter((n) => !n.read) : myNotifs;

  const myEmails = emailLogs.filter(
    (e) =>
      e.userId === currentUser?.id ||
      (currentUser?.email && e.recipientEmail.toLowerCase() === currentUser.email.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-700 mb-1">
            <Sparkles className="w-4 h-4 text-amber-500" /> Automated Dispatch Engine Active
          </div>
          <h2 className="text-xl font-bold text-gray-900">Notifications & Automated Email Alerts</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Real-time in-app alerts & official email receipts sent to <span className="font-bold text-gray-800">{currentUser?.email}</span>
          </p>
        </div>

        {activeTab === 'NOTIFICATIONS' && myNotifs.some((n) => !n.read) && currentUser && (
          <button
            onClick={() => markAllNotificationsRead(currentUser.id)}
            className="px-3.5 py-1.5 bg-blue-50 text-[#173B7A] hover:bg-blue-100 font-bold text-xs rounded-lg flex items-center gap-1.5 transition shrink-0"
          >
            <CheckCheck className="w-4 h-4" /> Mark All as Read
          </button>
        )}
      </div>

      {/* Main Tab Switcher */}
      <div className="flex border-b border-gray-200 gap-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('NOTIFICATIONS')}
          className={`pb-3 transition flex items-center gap-2 border-b-2 ${
            activeTab === 'NOTIFICATIONS'
              ? 'border-[#173B7A] text-[#173B7A]'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <Bell className="w-4 h-4" /> In-App Notifications
          <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 font-mono">
            {myNotifs.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('EMAIL_ALERTS')}
          className={`pb-3 transition flex items-center gap-2 border-b-2 ${
            activeTab === 'EMAIL_ALERTS'
              ? 'border-[#173B7A] text-[#173B7A]'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <Mail className="w-4 h-4 text-emerald-600" /> Official Email Alerts Inbox
          <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-800 font-mono">
            {myEmails.length}
          </span>
        </button>
      </div>

      {/* IN-APP NOTIFICATIONS TAB */}
      {activeTab === 'NOTIFICATIONS' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                filter === 'ALL' ? 'bg-[#173B7A] text-white' : 'bg-white border border-gray-200 text-gray-600'
              }`}
            >
              All ({myNotifs.length})
            </button>
            <button
              onClick={() => setFilter('UNREAD')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                filter === 'UNREAD' ? 'bg-[#173B7A] text-white' : 'bg-white border border-gray-200 text-gray-600'
              }`}
            >
              Unread ({myNotifs.filter((n) => !n.read).length})
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 shadow-sm overflow-hidden">
            {filteredNotifs.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-xs">No notifications found.</div>
            ) : (
              filteredNotifs.map((n, idx) => (
                <div
                  key={`${n.id}-${idx}`}
                  onClick={() => {
                    markNotificationRead(n.id);
                    if (n.linkUrl) onSelectTab(n.linkUrl.replace('/', ''));
                  }}
                  className={`p-4 transition cursor-pointer flex items-start justify-between gap-4 ${
                    !n.read ? 'bg-blue-50/40' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {!n.read && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                      <h4 className="font-bold text-xs text-gray-900">{n.title}</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">{n.message}</p>
                    <span className="text-[10px] text-gray-400 block pt-1">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {n.linkUrl && (
                    <div className="shrink-0 pt-1">
                      <ArrowRight className="w-4 h-4 text-gray-400" />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* AUTOMATED EMAIL ALERTS INBOX TAB */}
      {activeTab === 'EMAIL_ALERTS' && (
        <div className="space-y-4">
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-950 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold">Automated Email Dispatch Synchronization</p>
                <p className="text-[11px] text-emerald-800">
                  Every status change (payment, committee allocation, application status) dispatches an official DKIM-signed email notice.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 shadow-sm overflow-hidden">
            {myEmails.length === 0 ? (
              <div className="p-12 text-center text-gray-400 text-xs">
                No automated emails dispatched to {currentUser?.email} yet.
              </div>
            ) : (
              myEmails.map((email) => (
                <div
                  key={email.id}
                  onClick={() => setSelectedEmail(email)}
                  className="p-4 hover:bg-gray-50 transition cursor-pointer flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl shrink-0 mt-0.5">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs text-gray-900 truncate">{email.subject}</span>
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-700 uppercase">
                          {email.category.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 truncate">{email.bodyText}</p>
                      <span className="text-[10px] text-gray-400 block pt-0.5">
                        Sent to {email.recipientEmail} • {new Date(email.sentAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button className="px-3 py-1.5 bg-[#173B7A] text-white hover:bg-[#0F2B5C] font-bold text-xs rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition">
                    <Eye className="w-3.5 h-3.5" /> View Email
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Email Preview Modal */}
      {selectedEmail && (
        <EmailPreviewModal email={selectedEmail} onClose={() => setSelectedEmail(null)} />
      )}
    </div>
  );
};

