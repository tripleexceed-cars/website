import { motion } from 'framer-motion';
import { Search, ShieldCheck, Ship, Anchor, CheckCircle, ArrowRight } from 'lucide-react';
import PageHero from '../components/common/PageHero';

export default function HowItWorks() {
  const steps = [
    {
      id: '01',
      title: 'We start with a conversation',
      desc: 'Tell us what you are after: the car, your budget and where you would like it sourced from. We listen, then come back with honest options.',
      icon: <Search size={26} />,
      details: ['Define what you want', 'Agree a realistic budget', 'Choose your origin'],
    },
    {
      id: '02',
      title: 'We find and check the car',
      desc: 'Using our network in the USA and China, we locate the right vehicle and run a thorough multi-point inspection before anything is agreed.',
      icon: <ShieldCheck size={26} />,
      details: ['200-point inspection', 'History verified', 'Secure purchase'],
    },
    {
      id: '03',
      title: 'It ships, safely',
      desc: 'Your car travels in a protected container with insurance and tracking, so you can follow its journey from start to finish.',
      icon: <Ship size={26} />,
      details: ['Container shipping', 'Live tracking', 'Fully insured'],
    },
    {
      id: '04',
      title: 'We clear the port',
      desc: 'Our team handles the paperwork and duties at the Ghanaian port, keeping everything moving and keeping you informed.',
      icon: <Anchor size={26} />,
      details: ['Duty handled', 'Fast clearance', 'Paperwork managed'],
    },
    {
      id: '05',
      title: 'Keys in your hand',
      desc: 'After a final clean and check, we deliver your car to your preferred address, ready to drive.',
      icon: <CheckCircle size={26} />,
      details: ['Professional detailing', 'Final check', 'Doorstep delivery'],
    },
  ];

  return (
    <div className="pb-24 bg-brand-black min-h-screen relative overflow-hidden">
      <PageHero
        eyebrow="How it works"
        crumb="How it works"
        title="Simple, transparent, start to finish."
        subtitle="Importing a car should not feel complicated. Here is exactly what happens, step by step."
        bgImage="https://images.unsplash.com/photo-1552519507-da3b1414fced?auto=format&fit=crop&w=1600"
      />

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10 pt-14 space-y-16 md:space-y-20">

        <div className="relative space-y-8 md:space-y-10">
          {steps.map((step, idx) => (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-line bg-brand-matte p-6 md:p-8 hover:border-brand-gold transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
                <div className="flex items-center gap-5 md:w-64 flex-shrink-0">
                  <span className="font-display text-4xl font-semibold text-brand-gold">{step.id}</span>
                  <div className="w-14 h-14 rounded-2xl bg-gold-tint border border-brand-gold flex items-center justify-center text-brand-gold flex-shrink-0">
                    {step.icon}
                  </div>
                </div>

                <div className="flex-1 space-y-3">
                  <h2 className="text-xl md:text-2xl font-semibold text-brand-white">{step.title}</h2>
                  <p className="text-sm leading-relaxed text-brand-silver max-w-2xl">{step.desc}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {step.details.map((detail) => (
                      <span key={detail} className="chip">{detail}</span>
                    ))}
                  </div>
                </div>
                {idx < steps.length - 1 && (
                  <ArrowRight size={20} className="hidden md:block text-brand-gold flex-shrink-0" />
                )}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="rounded-2xl border border-line bg-brand-matte p-10 md:p-14 text-center space-y-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gold-tint" />
          <div className="relative z-10 space-y-6">
            <h3 className="font-display text-3xl md:text-4xl font-semibold text-brand-white">Ready when you are</h3>
            <p className="text-brand-silver max-w-lg mx-auto">
              Browse what’s available today, or tell us what you’re dreaming of and we’ll go find it.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <a href="/marketplace" className="btn-premium-filled px-8">Browse the fleet</a>
              <a href="/contact" className="btn-premium px-8">Talk to someone</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
