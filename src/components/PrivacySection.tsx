import React from 'react';
import { Shield, Check, AlertCircle } from 'lucide-react';

export const PrivacySection: React.FC = () => {
  return (
    <section
      id="privacy"
      className="py-16 bg-slate-100/40 dark:bg-slate-900/40 border-t border-slate-200/80 dark:border-slate-800/80"
      aria-label="Privacy and Security"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200/90 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Data Protection & Transparency
              </h2>
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Keep Your Real Email Private
              </h3>
            </div>
          </div>

          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
            Disposable temporary email protects your primary inbox from spam, marketing bots, data breaches, and unsolicited newsletters when accessing new websites, testing online services, or downloading gated resources.
          </p>

          {/* Honest Transparent Expectations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
                <Check className="w-4 h-4" />
                <span>What TempMal Is Great For</span>
              </div>
              <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-1.5 list-disc list-inside">
                <li>One-time software trials and service testing</li>
                <li>Free WiFi or app download verifications</li>
                <li>Shielding personal inboxes from mailing lists</li>
                <li>Developers testing email sending pipelines</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 space-y-2">
              <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>Important Boundaries & Limitations</span>
              </div>
              <ul className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Do not use for banking, legal, or essential accounts</li>
                <li>Mailboxes are temporary and not permanently retained</li>
                <li>We do not claim 100% untraceable anonymity</li>
                <li>Illegal activity and spamming are strictly prohibited</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
