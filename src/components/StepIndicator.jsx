import React from 'react';
import { User, Ticket, CreditCard, Award, Check } from 'lucide-react';

const STEPS = [
  { id: 1, title: "Student Info", desc: "PRD Details", icon: User },
  { id: 2, title: "Pass & Track", desc: "Event Tier", icon: Ticket },
  { id: 3, title: "Payment Proof", desc: "UTR & Screenshot", icon: CreditCard },
  { id: 4, title: "Pass Issued", desc: "Confirmed", icon: Award },
];

export default function StepIndicator({ currentStep = 1 }) {
  return (
    <div className="w-full max-w-4xl mx-auto mb-10 px-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        {STEPS.map((step) => {
          const isDone = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const Icon = step.icon;

          return (
            <div
              key={step.id}
              className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${
                isCurrent
                  ? 'bg-zinc-900 border-zinc-600 text-white shadow-sm'
                  : isDone
                  ? 'bg-zinc-900/60 border-zinc-800 text-zinc-300'
                  : 'bg-zinc-950/40 border-zinc-900 text-zinc-600'
              }`}
            >
              {/* Step Icon / Number Indicator */}
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-semibold ${
                  isDone
                    ? 'bg-zinc-800 text-zinc-200 border border-zinc-700'
                    : isCurrent
                    ? 'bg-white text-zinc-950'
                    : 'bg-zinc-900 text-zinc-600 border border-zinc-800'
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : <Icon className="w-3.5 h-3.5" />}
              </div>

              {/* Text Info */}
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-[10px] uppercase font-mono font-medium tracking-wider text-zinc-500">
                    Step {step.id}
                  </span>
                  {isDone && (
                    <span className="text-[10px] font-medium text-zinc-400">• Done</span>
                  )}
                </div>
                <h4
                  className={`text-xs font-semibold truncate ${
                    isCurrent ? 'text-white' : isDone ? 'text-zinc-300' : 'text-zinc-500'
                  }`}
                >
                  {step.title}
                </h4>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
