import React, { useState } from 'react';
import { Shield, Mail, ExternalLink, X } from 'lucide-react';

export const Footer: React.FC = () => {
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <footer
        id="main-footer"
        className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 py-12 text-sm transition-colors"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-slate-100 dark:border-slate-800">
            {/* Brand column */}
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
                  <Shield className="w-4 h-4" />
                </div>
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  TempMal<span className="text-indigo-600 dark:text-indigo-400">.com</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm">
                Temporary Email That Shields Your Real Mailbox
              </p>
            </div>

            {/* Navigation links */}
            <div className="flex flex-wrap items-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('privacy')}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faq')}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                FAQ
              </button>
              <button
                type="button"
                onClick={() => setTermsModalOpen(true)}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                Terms
              </button>
            </div>
          </div>

          {/* Bottom Attribution & Copyright */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            {/* Required Mail.tm attribution link */}
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span>Temporary email powered by</span>
              <a
                href="https://mail.tm/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Mail.tm</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Copyright notice */}
            <div className="text-slate-400 dark:text-slate-500">
              © 2026 TempMal.com. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      {/* Terms & Conditions Modal */}
      {termsModalOpen && (
        <div
          id="terms-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in"
          onClick={() => setTermsModalOpen(false)}
        >
          <div
            id="terms-modal"
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-lg font-bold">Terms of Service & Acceptable Use</h3>
              <button
                onClick={() => setTermsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-3 leading-relaxed">
              <p>
                <strong>1. Acceptance of Terms:</strong> By using TempMal.com, you agree to these Terms and the acceptable use policies of the underlying temporary email provider (Mail.tm).
              </p>
              <p>
                <strong>2. Prohibited Uses:</strong> Illegal activity, spam transmission, fraud, harassment, unauthorized access, and automated abuse are strictly prohibited.
              </p>
              <p>
                <strong>3. No Guarantee of Persistence:</strong> Temporary email addresses are designed for short-term testing and verification. Mailboxes and messages may expire or be deleted at any time without warning.
              </p>
              <p>
                <strong>4. Limitation of Liability:</strong> TempMal.com is provided &quot;as is&quot; without warranties of any kind. We are not liable for any lost data, missed messages, or damages resulting from service unavailability.
              </p>
            </div>
            <div className="mt-5 text-right">
              <button
                onClick={() => setTermsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700"
              >
                I Understand
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
