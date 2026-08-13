import React from 'react';
import { Check, Clock, AlertCircle } from 'lucide-react';

interface Step {
  id: number;
  title: string;
  subtitle: string;
  status: 'completed' | 'current' | 'upcoming' | 'action_needed';
}

interface StatusStepperProps {
  currentStepIndex: number; // 0 to 4
  actionNeeded?: boolean;
}

export const StatusStepper: React.FC<StatusStepperProps> = ({ currentStepIndex, actionNeeded = false }) => {
  const steps: Step[] = [
    {
      id: 1,
      title: 'Application',
      subtitle: 'Personal & Committee info',
      status: currentStepIndex > 0 ? 'completed' : currentStepIndex === 0 ? (actionNeeded ? 'action_needed' : 'current') : 'upcoming',
    },
    {
      id: 2,
      title: 'Secretariat Review',
      subtitle: 'Appraisal & verification',
      status: currentStepIndex > 1 ? 'completed' : currentStepIndex === 1 ? 'current' : 'upcoming',
    },
    {
      id: 3,
      title: 'Fee Payment',
      subtitle: 'Card / bKash / Nagad',
      status: currentStepIndex > 2 ? 'completed' : currentStepIndex === 2 ? 'current' : 'upcoming',
    },
    {
      id: 4,
      title: 'Allocation',
      subtitle: 'Committee & Country seat',
      status: currentStepIndex > 3 ? 'completed' : currentStepIndex === 3 ? 'current' : 'upcoming',
    },
    {
      id: 5,
      title: 'On-Site Pass',
      subtitle: 'QR Badge & Check-in',
      status: currentStepIndex >= 4 ? 'completed' : 'upcoming',
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Delegate Registration Progress</h3>
          <p className="text-xs text-gray-500">Track your BAIUST MUN 2026 onboarding journey</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#173B7A]/10 text-[#173B7A]">
          Step {Math.min(currentStepIndex + 1, 5)} of 5
        </span>
      </div>

      <div className="relative flex flex-col md:flex-row justify-between gap-4 md:gap-0">
        {/* Horizontal connector line for desktop */}
        <div className="hidden md:block absolute top-5 left-[5%] right-[5%] h-0.5 bg-gray-200 -z-0" />

        {steps.map((step, idx) => {
          let circleBg = 'bg-gray-100 text-gray-400 border-gray-300';
          let textColor = 'text-gray-500';

          if (step.status === 'completed') {
            circleBg = 'bg-emerald-600 text-white border-emerald-600';
            textColor = 'text-emerald-800';
          } else if (step.status === 'current') {
            circleBg = 'bg-[#173B7A] text-white border-[#173B7A] ring-4 ring-[#173B7A]/20';
            textColor = 'text-[#173B7A] font-bold';
          } else if (step.status === 'action_needed') {
            circleBg = 'bg-amber-500 text-white border-amber-500 ring-4 ring-amber-500/20';
            textColor = 'text-amber-800 font-bold';
          }

          return (
            <div key={step.id} className="relative z-10 flex md:flex-col items-center gap-3 md:gap-2 flex-1 text-left md:text-center">
              <div
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold text-sm shrink-0 transition-all ${circleBg}`}
              >
                {step.status === 'completed' ? (
                  <Check className="w-5 h-5 stroke-[2.5]" />
                ) : step.status === 'action_needed' ? (
                  <AlertCircle className="w-5 h-5" />
                ) : (
                  step.id
                )}
              </div>

              <div>
                <p className={`text-xs md:text-sm font-semibold ${textColor}`}>{step.title}</p>
                <p className="text-[11px] text-gray-400 hidden md:block">{step.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
