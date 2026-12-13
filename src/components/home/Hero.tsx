import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=2200&q=80';

export default function Hero() {
  const navigate = useNavigate();

  const scrollToFilters = () => {
    document.getElementById('search-filters')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      className="relative min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url(${HERO_IMAGE})`, backgroundPosition: 'center 45%' }}
    >
      <div className="absolute inset-0 bg-black/55" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-28 pb-24">
        <div className="max-w-3xl">
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-primary"
          >
            Sourced from the USA &amp; China
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="mt-6 text-5xl sm:text-6xl md:text-7xl font-bold text-white leading-[1.05] tracking-tight"
          >
            Quality vehicles,
            <span className="block">delivered to Ghana.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-6 text-white/90 text-lg md:text-xl max-w-xl leading-relaxed"
          >
            We find, verify and ship good cars from trusted markets, then handle every detail of
            clearing and delivery so you can just enjoy the drive.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <button
              onClick={() => navigate('/marketplace')}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-6 py-3 text-sm font-semibold text-white hover:bg-brand-primary-strong transition-colors"
            >
              Browse cars
              <ArrowRight size={16} />
            </button>
            <button
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/60 px-6 py-3 text-sm font-semibold text-white hover:bg-white hover:text-brand-ink transition-colors"
            >
              Talk to us
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-white/85 text-sm"
          >
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-primary" /> 200-point inspection
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-primary" /> Door-to-door delivery
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-primary" /> Customs handled
            </span>
          </motion.div>
        </div>
      </div>

      <button
        onClick={scrollToFilters}
        aria-label="Scroll to search filters"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 text-white/80 hover:text-white transition-colors"
      >
        <span className="block animate-bounce">
          <ChevronDown size={30} />
        </span>
      </button>
    </section>
  );
}
