import React from 'react';
import {
  Zap,
  UserX,
  Radio,
  Copy,
  Shield,
  Smartphone,
} from 'lucide-react';

export const Features: React.FC = () => {
  const featureList = [
    {
      title: 'Instant Email',
      description: 'Generate a temporary address in seconds with active Mail.tm domains.',
      icon: Zap,
    },
    {
      title: 'No Registration',
      description: 'Start without traditional registration, passwords, or personal identity checks.',
      icon: UserX,
    },
    {
      title: 'Live Inbox',
      description: 'Receive new emails automatically via real-time Mercure events and background sync.',
      icon: Radio,
    },
    {
      title: 'One-Click Copy',
      description: 'Copy your temporary address instantly to your system clipboard or scan via QR.',
      icon: Copy,
    },
    {
      title: 'Privacy Focused',
      description: 'Avoid unnecessarily exposing your personal email address to data brokers and spam bots.',
      icon: Shield,
    },
    {
      title: 'Mobile Friendly',
      description: 'Optimized touch-friendly UI that works seamlessly across phones, tablets, and desktops.',
      icon: Smartphone,
    },
  ];

  return (
    <section
      id="features"
      className="py-16 bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800/80"
      aria-label="Features"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
            Engineered For Speed & Privacy
          </h2>
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            TempMal Features
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featureList.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="bg-slate-50/70 dark:bg-slate-900/60 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-800 transition-all group"
              >
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                  {f.title}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {f.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
