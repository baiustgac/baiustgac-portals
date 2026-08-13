import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { Globe, User, Mail, Building, ArrowRight, Flag, Phone, Award, FileText, Check, Upload, ShieldCheck } from 'lucide-react';
import { Role } from '../../types';

interface SignupPageProps {
  onGoToLogin: () => void;
  onSignupSuccess: () => void;
}

const COMMON_COUNTRIES = [
  'Bangladesh',
  'United States',
  'United Kingdom',
  'India',
  'Pakistan',
  'Nepal',
  'Sri Lanka',
  'Malaysia',
  'Singapore',
  'Australia',
  'Canada',
  'Germany',
  'France',
  'Japan',
  'China',
  'Saudi Arabia',
  'United Arab Emirates',
  'Turkey',
  'Other International Country',
];

const AVAILABLE_COMMITTEES = [
  { code: 'UNSC', name: 'United Nations Security Council' },
  { code: 'DISEC', name: 'Disarmament & International Security' },
  { code: 'UNHRC', name: 'UN Human Rights Council' },
  { code: 'UNFCC', name: 'UN Framework Convention on Climate Change' },
  { code: 'IP', name: 'International Press' },
  { code: 'SCC', name: 'Special Crisis Committee' },
];

export const SignupPage: React.FC<SignupPageProps> = ({ onGoToLogin, onSignupSuccess }) => {
  const { signup } = useAuth();
  const { submitEbmApplicationPublic, addToast } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [institution, setInstitution] = useState('');
  const [country, setCountry] = useState('Bangladesh');
  const [role, setRole] = useState<Role>('DELEGATE');

  // Executive Board Applicant fields
  const [preferredCommittees, setPreferredCommittees] = useState<string[]>(['UNSC']);
  const [pastExperience, setPastExperience] = useState('');
  const [cvFileName, setCvFileName] = useState('');
  const [cvUrl, setCvUrl] = useState('');

  const isInternational = country !== 'Bangladesh';

  const toggleCommittee = (code: string) => {
    if (preferredCommittees.includes(code)) {
      if (preferredCommittees.length === 1) {
        addToast('info', 'Select at least one committee');
        return;
      }
      setPreferredCommittees(preferredCommittees.filter((c) => c !== code));
    } else {
      if (preferredCommittees.length >= 3) {
        addToast('info', 'Maximum 3 preferred committees allowed');
        return;
      }
      setPreferredCommittees([...preferredCommittees, code]);
    }
  };

  const handleCvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        addToast('error', 'File too large', 'CV file must be under 5MB.');
        return;
      }
      setCvFileName(file.name);
      setCvUrl(`/uploads/cv_${Date.now()}_${file.name}`);
      addToast('success', 'CV uploaded successfully', file.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (role === 'EXEC_BOARD_APPLICANT') {
      if (!pastExperience.trim()) {
        addToast('error', 'Experience required', 'Please detail your past MUN & debate experience.');
        return;
      }
      if (preferredCommittees.length === 0) {
        addToast('error', 'Committee required', 'Please select at least 1 preferred committee.');
        return;
      }
    }

    const newUser = signup({
      name,
      email,
      institution,
      country,
      isInternational,
      role,
      phone,
    });

    if (role === 'EXEC_BOARD_APPLICANT') {
      submitEbmApplicationPublic({
        applicantUid: newUser.id,
        applicantName: name,
        applicantEmail: email,
        phone,
        institution,
        country,
        isInternational,
        preferredCommittees,
        pastExperience,
        cvUrl: cvUrl || `/docs/CV_${name.replace(/\s+/g, '_')}.pdf`,
      });
    }

    onSignupSuccess();
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-200 max-w-lg w-full overflow-hidden my-8">
        <div className="bg-[#173B7A] p-8 text-center text-white space-y-2 relative">
          <img
            src="/dark.svg"
            alt="BAIUSTMUN 2026 Official Logo"
            className="w-20 h-20 sm:w-24 sm:h-24 mx-auto object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300"
            referrerPolicy="no-referrer"
          />
          <h1 className="text-xl font-brand font-bold tracking-wide">Register Account</h1>
          <p className="text-xs text-blue-200">Join BAIUSTMUN 2026 Secretariat & Delegation Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Full Name *</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Email Address *</label>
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
            <label className="block font-semibold text-gray-700 mb-1">Phone Number *</label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+8801700000000"
                className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Nationality / Passport Country *</label>
            <div className="relative">
              <Flag className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A] bg-white"
              >
                {COMMON_COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c} {c === 'Bangladesh' ? '(National Participant)' : '(International Participant)'}
                  </option>
                ))}
              </select>
            </div>
            {isInternational ? (
              <p className="text-[10px] text-amber-700 font-semibold mt-1 bg-amber-50 p-1.5 rounded border border-amber-200">
                🌐 International Participant Tier applied.
              </p>
            ) : (
              <p className="text-[10px] text-blue-700 font-semibold mt-1 bg-blue-50 p-1.5 rounded border border-blue-200">
                🇧🇩 National Participant Tier applied.
              </p>
            )}
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">University / Institution *</label>
            <div className="relative">
              <Building className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                required
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g. BAIUST / Dhaka University"
                className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Primary Role *</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A] bg-gray-50 font-medium"
            >
              <option value="DELEGATE">Individual Delegate</option>
              <option value="HEAD">Head of Delegation</option>
              <option value="EXEC_BOARD_APPLICANT">Executive Board Applicant</option>
            </select>
          </div>

          {/* Conditional Executive Board Applicant Form Fields */}
          {role === 'EXEC_BOARD_APPLICANT' && (
            <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-amber-900 font-bold border-b border-amber-200/80 pb-2">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>Executive Board Application Details</span>
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1.5">
                  Preferred Committees * <span className="text-gray-500 font-normal">(Select up to 3)</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {AVAILABLE_COMMITTEES.map((c) => {
                    const isSelected = preferredCommittees.includes(c.code);
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => toggleCommittee(c.code)}
                        className={`p-2 rounded-xl text-left border flex items-center justify-between transition ${
                          isSelected
                            ? 'bg-[#173B7A] text-white border-[#173B7A] shadow-sm'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div>
                          <div className="font-extrabold text-[11px]">{c.code}</div>
                          <div className={`text-[9px] truncate max-w-[120px] ${isSelected ? 'text-blue-100' : 'text-gray-400'}`}>
                            {c.name}
                          </div>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">
                  Past MUN & Debate Experience *
                </label>
                <textarea
                  required
                  rows={3}
                  value={pastExperience}
                  onChange={(e) => setPastExperience(e.target.value)}
                  placeholder="Detail your previous Executive Board positions, chairing history, delegate awards, or debate achievements..."
                  className="w-full p-2.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#173B7A] bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-800 mb-1">Upload Curriculum Vitae (CV) *</label>
                <div className="border-2 border-dashed border-amber-300 bg-white rounded-xl p-3 text-center cursor-pointer relative hover:bg-amber-50/50 transition">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleCvUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex flex-col items-center justify-center gap-1 text-gray-600">
                    <Upload className="w-5 h-5 text-amber-600" />
                    {cvFileName ? (
                      <p className="font-bold text-xs text-[#173B7A] flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" /> {cvFileName}
                      </p>
                    ) : (
                      <>
                        <p className="text-xs font-semibold text-gray-700">Click or drag PDF CV here</p>
                        <p className="text-[10px] text-gray-400">PDF, DOCX up to 5MB</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-[#173B7A] hover:bg-[#0F2B5C] text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
          >
            {role === 'EXEC_BOARD_APPLICANT' ? 'Submit EBM Application' : 'Create Account'} <ArrowRight className="w-4 h-4" />
          </button>

          <div className="text-center text-xs text-gray-500 pt-2">
            Already have an account?{' '}
            <button type="button" onClick={onGoToLogin} className="text-[#173B7A] font-bold hover:underline">
              Sign In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
