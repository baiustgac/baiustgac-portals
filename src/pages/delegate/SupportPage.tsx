import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { HelpCircle, ChevronDown, ChevronUp, MessageSquare, Send, Plus, ShieldCheck } from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';

export const SupportPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { tickets, createSupportTicket, addTicketMessage } = useApp();

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  // Form
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<'REGISTRATION' | 'PAYMENT' | 'ALLOCATION' | 'ACCOMMODATION' | 'OTHER'>('REGISTRATION');
  const [initialMsg, setInitialMsg] = useState('');
  const [replyText, setReplyText] = useState('');

  const myTickets = tickets.filter((t) => t.userId === currentUser?.id);
  const activeTicket = myTickets.find((t) => t.id === selectedTicketId) || myTickets[0];

  const faqs = [
    {
      q: 'When will committee country allocations be released?',
      a: 'Country allocations are published on a rolling basis within 48 hours of payment verification by the Secretariat.',
    },
    {
      q: 'How do I pay via bKash / Nagad / Bank Deposit?',
      a: 'Go to the Payment Centre tab, select bKash/Nagad, transfer the amount to our Merchant Send Money number (+8801700112233), and paste your TrxID into the verification field.',
    },
    {
      q: 'Is accommodation provided in Cumilla Cantonment?',
      a: 'Yes, 2-night cantonment hotel/hostel stay with campus shuttle transport can be added for BDT 2,000 in the Payment Centre.',
    },
    {
      q: 'How are Position Papers collected?',
      a: 'Position papers are not collected through the online portal. They are submitted directly to your Executive Board dais during committee sessions.',
    },
  ];

  const handleCreateTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    createSupportTicket(
      {
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        subject,
        category,
        priority: 'MEDIUM',
      },
      initialMsg
    );

    setShowCreateModal(false);
    setSubject('');
    setInitialMsg('');
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeTicket || !currentUser) return;

    addTicketMessage(activeTicket.id, currentUser.name, 'USER', replyText);
    setReplyText('');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Helpdesk & Secretariat Support</h2>
          <p className="text-xs text-gray-500 mt-0.5">Find instant answers or chat directly with the Secretariat Desk.</p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-[#173B7A] hover:bg-[#0F2B5C] text-white text-xs font-bold rounded-lg flex items-center gap-2 shadow-xs transition"
        >
          <Plus className="w-4 h-4" /> Open Support Ticket
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* FAQs */}
        <div className="space-y-4">
          <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#173B7A]" /> Frequently Asked Questions
          </h3>

          <div className="space-y-2">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-3.5 text-left text-xs font-bold text-gray-800 flex items-center justify-between hover:bg-gray-50 transition"
                >
                  <span>{faq.q}</span>
                  {openFaq === idx ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                </button>
                {openFaq === idx && (
                  <div className="p-3.5 pt-0 text-xs text-gray-600 bg-gray-50/50 border-t border-gray-100 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Support Ticket Chat Area */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#173B7A]" /> Secretariat Live Tickets
          </h3>

          {myTickets.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-400 text-xs">
              You have no open support tickets. Click "Open Support Ticket" above to reach Secretariat.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[380px]">
              {/* Ticket List Sub-pane */}
              <div className="w-full md:w-56 border-r border-gray-100 divide-y divide-gray-100 bg-gray-50/50 text-xs">
                {myTickets.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicketId(t.id)}
                    className={`p-3 cursor-pointer transition ${
                      activeTicket?.id === t.id ? 'bg-white font-bold border-l-4 border-[#173B7A]' : 'hover:bg-gray-100'
                    }`}
                  >
                    <p className="text-gray-900 truncate">{t.subject}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] text-gray-400">{t.category}</span>
                      <StatusBadge status={t.status} size="sm" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Thread */}
              {activeTicket && (
                <div className="flex-1 flex flex-col justify-between p-4">
                  <div className="border-b border-gray-100 pb-3 mb-3">
                    <h4 className="font-bold text-sm text-gray-900">{activeTicket.subject}</h4>
                    <p className="text-[10px] text-gray-400">Ref: #{activeTicket.id}</p>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 space-y-3 overflow-y-auto max-h-60 pr-2">
                    {activeTicket.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-3 rounded-xl text-xs max-w-[80%] ${
                          m.senderRole === 'SECRETARIAT'
                            ? 'bg-amber-50 border border-amber-200 text-amber-950 ml-0'
                            : 'bg-[#173B7A] text-white ml-auto'
                        }`}
                      >
                        <p className="font-bold text-[10px] opacity-80 mb-0.5">{m.senderName} ({m.senderRole})</p>
                        <p className="leading-relaxed">{m.text}</p>
                        <span className="text-[9px] opacity-60 block mt-1 text-right">
                          {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Reply Box */}
                  <form onSubmit={handleReplySubmit} className="pt-3 border-t border-gray-100 flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Type message to Secretariat..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#173B7A] hover:bg-[#0F2B5C] text-white text-xs font-bold rounded-lg flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreateTicketSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-xs">
            <h3 className="font-bold text-base text-gray-900">Create Support Ticket</h3>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Subject *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Accommodation query"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A]"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A]"
              >
                <option value="REGISTRATION">Registration</option>
                <option value="PAYMENT">Payment Verification</option>
                <option value="ALLOCATION">Committee Allocation</option>
                <option value="ACCOMMODATION">Accommodation</option>
                <option value="OTHER">Other Query</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Message Details *</label>
              <textarea
                rows={3}
                required
                value={initialMsg}
                onChange={(e) => setInitialMsg(e.target.value)}
                placeholder="Explain your query clearly..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-[#173B7A]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 border border-gray-300 text-xs font-semibold rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#173B7A] text-white text-xs font-bold rounded-lg hover:bg-[#0F2B5C]"
              >
                Submit Ticket
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
