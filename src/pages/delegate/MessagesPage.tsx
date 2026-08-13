import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MessageSquare, Send, User, Shield, Search } from 'lucide-react';

export const MessagesPage: React.FC = () => {
  const { addToast } = useApp();
  const [messages, setMessages] = useState([
    { id: '1', sender: 'Secretariat Desk', text: 'Welcome to BAIUSTMUN 2026! Please review your committee allocation in the Allocations tab.', time: '10:30 AM', isStaff: true },
    { id: '2', sender: 'You', text: 'Thank you! Is the Study Guide available for DISEC?', time: '10:35 AM', isStaff: false },
    { id: '3', sender: 'Secretariat Desk', text: 'Yes, you can download the standard ROP and Study Guide from the Resources tab.', time: '10:40 AM', isStaff: true },
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        sender: 'You',
        text: input.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isStaff: false,
      },
    ]);

    setInput('');
    addToast('success', 'Message Sent', 'Secretariat support desk has received your message.');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="bg-[#173B7A] rounded-2xl p-6 text-white shadow-xl flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Secretariat Messaging Desk</h1>
          <p className="text-xs text-blue-200">Direct communication line with Executive Board & Secretariat</p>
        </div>
        <div className="p-2.5 bg-white/10 text-amber-300 rounded-xl border border-white/20">
          <MessageSquare className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs flex flex-col h-[500px] overflow-hidden">
        {/* Messages Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-gray-50/50">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col max-w-md ${m.isStaff ? 'items-start' : 'items-end ml-auto'}`}
            >
              <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium mb-1">
                <span>{m.sender}</span>
                <span>•</span>
                <span>{m.time}</span>
              </div>
              <div
                className={`p-3.5 rounded-2xl text-xs font-medium leading-relaxed ${
                  m.isStaff
                    ? 'bg-white text-gray-900 border border-gray-200 shadow-2xs'
                    : 'bg-[#173B7A] text-white shadow-2xs'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-200 flex items-center gap-3">
          <input
            type="text"
            placeholder="Type your message to Secretariat..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]/20 outline-none"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#173B7A] hover:bg-[#0f2652] text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-xs shrink-0"
          >
            <Send className="w-4 h-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
};
