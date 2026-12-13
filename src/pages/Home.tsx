import { useEffect, useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import Hero from '../components/home/Hero';
import BrandStrip from '../components/home/BrandStrip';
import Testimonials from '../components/home/Testimonials';
import VehicleCard from '../components/marketplace/VehicleCard';
import FloatingWhatsApp from '../components/common/FloatingWhatsApp';
import { supabaseService } from '../lib/supabaseService';
import {
  Search, ArrowRight, ShieldCheck, Anchor, Key, ChevronDown,
} from 'lucide-react';
import { BRANDS, CONDITIONS, SOURCE_COUNTRIES } from '../constants';

const STATS = [
  { value: '20+', label: 'Cars delivered' },
  { value: '100%', label: 'Client satisfaction' },
  { value: '3+', label: 'Years experience' },
  { value: '2', label: 'Global hubs' },
];

const SERVICES = [
  { icon: Search, title: 'Vehicle sourcing', desc: 'We track down the exact car you want in trusted markets and share honest options.' },
  { icon: ShieldCheck, title: 'Independent inspection', desc: 'A detailed multi-point check so what you see is exactly what arrives.' },
  { icon: Anchor, title: 'Secure shipping', desc: 'Insured transit from the USA or China with tracking you can follow.' },
  { icon: Key, title: 'Clearing and handover', desc: 'We handle customs, paperwork and delivery to your door.' },
];

const FAQS = [
  {
    q: 'How long does delivery take?',
    a: 'Most vehicles arrive within 6 to 10 weeks depending on the source market, shipping schedule and clearing at the port. We keep you updated at every stage.',
  },
  {
    q: 'Can I track my car?',
    a: 'Yes. Every shipment gets a tracking ID so you can follow progress from the source port all the way to handover in Ghana.',
  },
  {
    q: 'Do you handle customs and paperwork?',
    a: 'We take care of clearing, duty paperwork and every detail at the port, so you only need to collect your keys.',
  },
  {
    q: 'What if I cannot find the car I want?',
    a: 'Tell us the make, model and budget. We source specific vehicles from the USA and China, including rare and hard to find cars.',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [featuredVehicles, setFeaturedVehicles] = useState<any[]>([]);
  const [newArrivals, setNewArrivals] = useState<any[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [filters, setFilters] = useState({ q: '', source: 'All', brand: 'All', condition: 'All' });

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const data = await supabaseService.getVehiclesList();
        const available = data.filter((v: any) => v.availabilityStatus !== 'Sold');
        setFeaturedVehicles(available.filter((v: any) => v.isFeatured).slice(0, 6));
        setNewArrivals(available.filter((v: any) => v.isNewArrival).slice(0, 3));
      } finally {
        setLoadingFeatured(false);
      }
    };
    fetchVehicles();
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (filters.q.trim()) params.set('q', filters.q.trim());
    if (filters.source !== 'All') params.set('source', filters.source);
    if (filters.brand !== 'All') params.set('brand', filters.brand);
    if (filters.condition !== 'All') params.set('condition', filters.condition);
    navigate(`/marketplace?${params.toString()}`);
  };

  return (
    <div className="bg-brand-bg min-h-screen">
      <Hero />

      {/* Search filters */}
      <section id="search-filters" className="scroll-mt-20 bg-surface-dark border-b border-line py-6 md:py-8">
        <div className="max-w-7xl mx-auto px-6">
          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4 items-end">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-subtle">Search</label>
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-subtle" />
                <input
                  type="text"
                  placeholder="Make or model"
                  value={filters.q}
                  onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                  className="input-soft !pl-10 h-[46px]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-subtle">Source</label>
              <select
                value={filters.source}
                onChange={(e) => setFilters({ ...filters, source: e.target.value })}
                className="input-soft h-[46px]"
              >
                <option value="All">All sources</option>
                {SOURCE_COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-subtle">Brand</label>
              <select
                value={filters.brand}
                onChange={(e) => setFilters({ ...filters, brand: e.target.value })}
                className="input-soft h-[46px]"
              >
                <option value="All">All brands</option>
                {BRANDS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-subtle">Condition</label>
              <select
                value={filters.condition}
                onChange={(e) => setFilters({ ...filters, condition: e.target.value })}
                className="input-soft h-[46px]"
              >
                <option value="All">All conditions</option>
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn-premium-filled h-[46px]">
              <Search size={16} />
              Search cars
            </button>
          </form>
        </div>
      </section>

      {/* Stats band */}
      <section className="bg-brand-primary text-white py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl md:text-4xl font-bold">{stat.value}</p>
              <p className="mt-1 text-sm text-blue-100">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular brands */}
      <BrandStrip />

      {/* Featured fleet */}
      <section className="py-16 md:py-20 px-6 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 space-y-3">
            <h2 className="text-4xl md:text-5xl font-bold text-brand-ink">Featured cars</h2>
            <p className="text-brand-subtle text-lg max-w-2xl mx-auto">
              A small, considered selection from our current inventory, each one inspected and ready to ship.
            </p>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-line bg-brand-surface overflow-hidden animate-pulse">
                  <div className="aspect-[16/11] bg-surface-dark" />
                  <div className="p-6 space-y-3">
                    <div className="h-4 w-3/4 rounded bg-surface-dark" />
                    <div className="h-3 w-1/2 rounded bg-surface-dark" />
                    <div className="h-3 w-2/3 rounded bg-surface-dark" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredVehicles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {featuredVehicles.map((vehicle, idx) => (
                <motion.div
                  key={vehicle.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  viewport={{ once: true }}
                >
                  <VehicleCard vehicle={vehicle} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="card-soft p-12 text-center text-brand-subtle">
              No featured cars right now. Browse the full fleet to see what is available.
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/marketplace" className="btn-premium">
              See all cars
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      {newArrivals.length > 0 && (
        <section className="py-16 md:py-20 bg-surface-dark border-y border-line px-6 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col items-start justify-between gap-4 mb-10 md:flex-row md:items-end">
              <div className="space-y-3">
                <span className="eyebrow">
                  <span className="eyebrow-line" />
                  Just landed
                </span>
                <h2 className="text-4xl md:text-5xl font-bold text-brand-ink">New arrivals</h2>
                <p className="text-brand-subtle text-lg max-w-2xl">
                  Freshly sourced and recently added to the fleet, ready for inspection.
                </p>
              </div>
              <Link to="/marketplace" className="btn-premium shrink-0">
                View all
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {newArrivals.map((vehicle, idx) => (
                <motion.div
                  key={vehicle.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  viewport={{ once: true }}
                >
                  <VehicleCard vehicle={vehicle} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* What we do */}
      <section className="py-16 md:py-20 bg-brand-surface border-y border-line">
        <div className="max-w-7xl mx-auto px-6 md:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="order-2 lg:order-1 rounded-xl overflow-hidden border border-line aspect-[4/3]">
            <img
              src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1600&q=80"
              alt="Vehicle sourcing"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="order-1 lg:order-2">
            <span className="eyebrow">What we do</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold text-brand-ink leading-tight">
              Everything it takes to get the right car home
            </h2>
            <p className="mt-3 text-brand-subtle leading-relaxed max-w-lg">
              One team, one point of contact, from the first search to the day the keys are in your hand.
            </p>

            <div className="mt-8 space-y-5">
              {SERVICES.map((service) => (
                <div key={service.title} className="flex gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary-tint flex items-center justify-center text-brand-primary flex-shrink-0">
                    <service.icon size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-brand-ink">{service.title}</h3>
                    <p className="text-sm text-brand-subtle mt-1 leading-relaxed">{service.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link to="/services" className="btn-premium mt-8">
              Explore services
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* FAQ */}
      <section className="py-16 md:py-20 bg-surface-dark border-y border-line px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10 space-y-3">
            <h2 className="text-4xl md:text-5xl font-bold text-brand-ink">Frequently asked questions</h2>
            <p className="text-brand-subtle text-lg">Everything you need to know before you start.</p>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-xl border border-line bg-brand-surface"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold text-brand-ink [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <ChevronDown size={18} className="text-brand-primary flex-shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-5 text-sm leading-relaxed text-brand-subtle">{faq.a}</p>
              </details>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link to="/faq" className="text-sm font-semibold text-brand-primary hover:text-brand-primary-strong transition-colors">
              See all questions
            </Link>
          </div>
        </div>
      </section>

      <FloatingWhatsApp />
    </div>
  );
}
