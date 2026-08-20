import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FaqItem[] = [
    {
      question: 'What is TempMal.com?',
      answer:
        'TempMal.com provides temporary disposable email addresses for receiving emails without exposing your primary address to marketers, trackers, and spammers.',
    },
    {
      question: 'Do I need to register?',
      answer:
        'No traditional registration is required. You are automatically assigned a working temporary inbox the moment you open the page.',
    },
    {
      question: 'How does TempMal.com create emails?',
      answer:
        'TempMal.com uses the Mail.tm API to dynamically create and manage temporary mailboxes across active domain pools.',
    },
    {
      question: 'Can I receive verification emails?',
      answer:
        'Yes, provided the sender accepts the temporary email domain and the Mail.tm service is available. Activation links, verification codes, and one-time passwords appear in your live inbox in real time.',
    },
    {
      question: 'Can I send emails?',
      answer:
        'No. To prevent abuse, phishing, and spam generation, TempMal.com is exclusively a receive-only temporary mailbox.',
    },
    {
      question: 'Can I create a new temporary email?',
      answer:
        'Yes. Click the "New Email" button at any time to discard the current address and initialize a brand-new disposable address.',
    },
    {
      question: 'How long does a mailbox last?',
      answer:
        'Your mailbox session is saved in your local browser storage so you can refresh or return later. Accounts persist on the Mail.tm network until manually deleted or pruned according to upstream server policies.',
    },
    {
      question: 'Is TempMal.com completely anonymous?',
      answer:
        'TempMal.com helps shield your personal inbox from trackers and data breaches, but we never promise complete anonymity. Standard IP headers and network protocols apply, and illegal activities are strictly forbidden.',
    },
  ];

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      id="faq"
      className="py-16 bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800/80"
      aria-label="Frequently Asked Questions"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  id={`faq-accordion-header-${index}`}
                  onClick={() => toggleAccordion(index)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  aria-expanded={isOpen}
                  aria-controls={`faq-accordion-body-${index}`}
                >
                  <span className="text-sm sm:text-base">{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-indigo-500' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    id={`faq-accordion-body-${index}`}
                    className="px-4 sm:px-5 pb-4 sm:pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed animate-in fade-in duration-150"
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
