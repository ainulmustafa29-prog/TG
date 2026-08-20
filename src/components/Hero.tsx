import React from 'react';
import { ShieldCheck, Sparkles, HelpCircle, Lock, Zap, EyeOff } from 'lucide-react';

interface HeroProps {
  onOpenNewEmailModal: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenNewEmailModal }) => {
  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToMailbox = () => {
    const el = document.getElementById('temporary-email-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="relative pt-8 pb-6 sm:pt-12 sm:pb-8 overflow-hidden">
      {/* Background Subtle Gradient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-indigo-500/10 via-purple-500/10 to-transparent blur-3xl -z-10 rounded-full pointer-events-none" />

      <div className="max-w-4xl mx-auto text-center px-4 sm:px-6">
        {/* Security Tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/80 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-6 shadow-xs">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Real-Time Disposable Mailbox Protection</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15] mb-5">
          Temporary Email That{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 bg-clip-text text-transparent">
            Shields Your Real Mailbox
          </span>
        </h1>

        {/* Supporting Text */}
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed mb-8">
          Create a free disposable email address instantly. Receive emails online
          without exposing your personal inbox. No registration required.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            id="hero-generate-email-btn"
            onClick={onOpenNewEmailModal}
            className="px-6 py-3.5 rounded-2xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-md shadow-indigo-600/25 transition-all transform hover:-translate-y-0.5 inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate New Email</span>
          </button>
          <button
            type="button"
            id="hero-how-it-works-btn"
            onClick={scrollToHowItWorks}
            className="px-6 py-3.5 rounded-2xl text-sm font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 shadow-xs transition-all inline-flex items-center gap-2"
          >
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>How It Works</span>
          </button>
        </div>

        {/* Feature Highlights Banner */}
        <div className="mt-10 pt-6 border-t border-slate-200/60 dark:border-slate-800/60 grid grid-cols-3 gap-2 sm:gap-4 max-w-lg mx-auto text-left">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Zap className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>Instant & Auto-Sync</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <EyeOff className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>Zero Spam In Real Box</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Lock className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>Safe HTML Sanitized</span>
          </div>
        </div>
      </div>
    </section>
  );
};
