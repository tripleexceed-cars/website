import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import PageHero from '../components/common/PageHero';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How long does it usually take?',
      a: 'Most imports take around 14 to 21 days from confirmed order to delivery. That covers buying the car, the inspection, shipping and clearing at the Ghanaian port. We keep you updated throughout.',
    },
    {
      q: 'Do I really need the inspection?',
      a: 'Yes. It’s how we protect you. Every car goes through our multi-point check before we ship it, so there are no nasty surprises when it arrives.',
    },
    {
      q: 'Will you handle customs and clearing?',
      a: 'We do. Our team takes care of the paperwork and duties at Tema or Takoradi port, so your car is cleared and ready to register without you lifting a finger.',
    },
    {
      q: 'Can I follow my car while it ships?',
      a: 'Absolutely. Once your order is confirmed you’ll get a tracking ID. Enter it on our Track page to see live location and progress updates.',
    },
    {
      q: 'What kinds of cars do you import?',
      a: 'We specialise in luxury sedans, performance SUVs and electric vehicles from top manufacturers in the USA, China and Europe. If you’re not sure, just ask and we’ll tell you honestly what’s possible.',
    },
  ];

  return (
    <div className="pb-24 bg-brand-bg min-h-screen relative overflow-hidden">
      <PageHero
        eyebrow="Good questions"
        crumb="FAQ"
        title="Things people ask"
        subtitle="Everything you need to know before you start. Cannot find your answer? Just ask."
      />

      <div className="max-w-3xl mx-auto px-6 relative z-10 pt-12 space-y-12">
        <div className="space-y-3">
          {faqs.map((item, i) => {
            const open = openIndex === i;
            return (
              <div
                key={i}
                className={`rounded-2xl border transition-colors ${
                  open ? 'border-brand-primary bg-brand-surface' : 'border-line bg-brand-surface hover:border-line'
                }`}
              >
                <button
                  onClick={() => setOpenIndex(open ? null : i)}
                  className="w-full p-5 md:p-6 flex justify-between items-center gap-4 text-left"
                >
                  <span className="text-base md:text-lg font-medium text-brand-ink">{item.q}</span>
                  <ChevronDown
                    size={20}
                    className={`text-brand-primary flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 md:px-6 pb-6 text-sm md:text-[15px] leading-relaxed text-brand-subtle">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-brand-primary bg-brand-surface p-10 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-primary-tint flex items-center justify-center mx-auto text-brand-primary">
            <HelpCircle size={28} />
          </div>
          <div className="space-y-2">
            <h3 className="font-display text-2xl font-semibold text-brand-ink">Still wondering?</h3>
            <p className="text-sm text-brand-subtle max-w-sm mx-auto">Our team is happy to talk it through. No obligation.</p>
          </div>
          <a href="/contact" className="btn-premium">Talk to us</a>
        </div>
      </div>
    </div>
  );
}
