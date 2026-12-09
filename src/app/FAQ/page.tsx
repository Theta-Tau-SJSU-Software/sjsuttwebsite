'use client';

import { useState } from 'react';
// Imported at build time (instead of fetched at runtime) so the FAQ is part of the
// prerendered HTML and there is no loading state. Edit public/faq.json to change it.
import faqDoc from '../../../public/faq.json';
import useRevealOnScroll from '@/hooks/useRevealOnScroll';

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = faqDoc.faqs;

export default function QuestionsPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0); // first one open

  useRevealOnScroll();

  const toggleFAQ = (index: number) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <section className="py-10 bg-[#141416] min-h-[calc(100vh-var(--navbar-height))] text-white">
      <div className="max-w-[800px] mx-auto px-4">
        <h1 className="text-3xl font-thin text-[#e4e4e4] text-center pb-8 fade-in-section">
          Frequently Asked Questions
        </h1>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className="border-b border-[#e4e4e4] pb-4 stagger-fade"
                style={{ transitionDelay: `${Math.min(index, 10) * 60}ms` }}
              >
                <h2>
                  <button
                    type="button"
                    id={`faq-button-${index}`}
                    onClick={() => toggleFAQ(index)}
                    className="w-full flex justify-between items-center gap-4 py-4 text-left cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-[#fecb33]"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                  >
                    <span className="font-semibold text-lg text-[#e4e4e4]">{faq.question}</span>
                    <span className="text-[#e4e4e4] w-6 h-6 shrink-0 flex items-center justify-center" aria-hidden="true">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                        {!isOpen && <line x1="12" y1="5" x2="12" y2="19" strokeLinecap="round" />}
                        <line x1="5" y1="12" x2="19" y2="12" strokeLinecap="round" />
                      </svg>
                    </span>
                  </button>
                </h2>
                {/* grid-rows 0fr -> 1fr animates to the answer's real height (no max-height cap) */}
                <div
                  id={`faq-panel-${index}`}
                  role="region"
                  aria-labelledby={`faq-button-${index}`}
                  aria-hidden={!isOpen}
                  className={`grid transition-all duration-500 px-2 text-[#e4e4e4] ${
                    isOpen ? 'grid-rows-[1fr] opacity-100 pt-2' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-base font-light whitespace-pre-line">{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
