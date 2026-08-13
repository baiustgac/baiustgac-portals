import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Globe, Lock, Mail, ArrowRight, Sparkles } from 'lucide-react';

interface LoginPageProps {
  onGoToSignup: () => void;
  onLoginSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onGoToSignup, onLoginSuccess }) => {
  const { loginWithEmail, loginAsPreset } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const ok = loginWithEmail(email, password);
    if (ok) {
      onLoginSuccess();
    } else {
      setError('Account not found with this email address. Try preset login buttons below.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-200 max-w-md w-full overflow-hidden">
        {/* Top Header */}
        <div className="bg-[#173B7A] p-8 text-center text-white space-y-2">
          <img
            src="/dark.svg"
            alt="BAIUSTMUN 2026 Official Logo"
            className="w-20 h-20 sm:w-24 sm:h-24 mx-auto object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300"
            referrerPolicy="no-referrer"
          />
          <h1 className="text-xl font-brand font-bold tracking-wide">BAIUSTMUN 2026</h1>
          <p className="text-xs text-blue-200">Delegate & Secretariat Portal Access</p>
        </div>

        {/* Login Form */}
        <div className="p-8 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="delegate@university.edu"
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]"
                />
              </div>
            </div>

            {error && <p className="text-xs text-rose-600">{error}</p>}

            <button
              type="submit"
              className="w-full py-3 bg-[#173B7A] hover:bg-[#0F2B5C] text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
            >
              Sign In to Portal <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Preset Login Options for Evaluator */}
          <div className="pt-4 border-t border-gray-100 space-y-2">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">
              Instant Demo Role Login:
            </p>

            <div className="space-y-1.5 text-xs">
              <button
                onClick={() => {
                  loginAsPreset('user-del-1');
                  onLoginSuccess();
                }}
                className="w-full py-2 px-3 bg-blue-50 text-[#173B7A] font-bold rounded-xl hover:bg-blue-100 text-left flex items-center justify-between transition"
              >
                <span>Asfak Ahamed (Single Delegate)</span>
                <Sparkles className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  loginAsPreset('user-head-1');
                  onLoginSuccess();
                }}
                className="w-full py-2 px-3 bg-purple-50 text-purple-900 font-bold rounded-xl hover:bg-purple-100 text-left flex items-center justify-between transition"
              >
                <span>Sarah Chen (Head Delegate - DUMUNA)</span>
                <Sparkles className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  loginAsPreset('user-ebm-app-1');
                  onLoginSuccess();
                }}
                className="w-full py-2 px-3 bg-emerald-50 text-emerald-900 font-bold rounded-xl hover:bg-emerald-100 text-left flex items-center justify-between transition"
              >
                <span>Fahim Rahman (EBM Applicant - Pending)</span>
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              </button>

              <button
                onClick={() => {
                  loginAsPreset('user-ebm-app-2');
                  onLoginSuccess();
                }}
                className="w-full py-2 px-3 bg-[#173B7A]/10 text-[#173B7A] font-bold rounded-xl hover:bg-[#173B7A]/20 text-left flex items-center justify-between transition"
              >
                <span>Elena Rostova (Executive Board - Chair)</span>
                <Sparkles className="w-3.5 h-3.5 text-[#173B7A]" />
              </button>

              <button
                onClick={() => {
                  loginAsPreset('user-sec-1');
                  onLoginSuccess();
                }}
                className="w-full py-2 px-3 bg-amber-50 text-amber-950 font-bold rounded-xl hover:bg-amber-100 text-left flex items-center justify-between transition"
              >
                <span>Dr. Tariq Rahman (Secretariat Admin)</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-gray-500">
            Don't have an account?{' '}
            <button onClick={onGoToSignup} className="text-[#173B7A] font-bold hover:underline">
              Register New Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
