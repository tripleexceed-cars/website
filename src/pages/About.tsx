import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldCheck, Globe2, HeartHandshake } from 'lucide-react';
import PageHero from '../components/common/PageHero';

export default function About() {
  return (
    <div className="pb-24 bg-brand-black min-h-screen">
      <PageHero
        eyebrow="Our story"
        crumb="About"
        title="More than a car. A better way to get it."
        subtitle="Triple Exceed started with a simple idea: importing a car should feel personal, honest and stress-free."
      />

      <div className="max-w-6xl mx-auto px-6 md:px-8 pt-16 space-y-24 md:space-y-32">
        {/* Story */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-brand-white">Built on trust, not pressure</h2>
              <p className="text-brand-silver leading-relaxed">
                We bring good vehicles to Ghana from the USA and China and take care of every detail along
                the way, from sourcing and inspection to shipping, clearing and handover.
              </p>
              <p className="text-brand-silver leading-relaxed">
                No pressure, no hidden extras. Just honest advice, clear updates and a team that treats
                your next car like it is our own.
              </p>
            </div>

            <div className="flex gap-8 border-t border-line pt-8">
              {[
                { val: '2023', label: 'Founded' },
                { val: '20+', label: 'Cars delivered' },
                { val: '100%', label: 'Client satisfaction' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl md:text-3xl font-bold text-brand-white">{stat.val}</p>
                  <p className="text-[11px] uppercase tracking-wider text-brand-gold font-medium mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-line aspect-square bg-surface-dark">
            <img
              src="https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1600"
              alt="A Triple Exceed vehicle"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: <ShieldCheck size={24} />, title: 'Absolute quality', desc: 'We never cut corners. Every car is inspected properly and checked against its history before we ship it.' },
            { icon: <Globe2 size={24} />, title: 'Genuinely global', desc: 'Our hubs in the USA and China give you real access to the best markets, plus honest advice on what to choose.' },
            { icon: <HeartHandshake size={24} />, title: 'Real people', desc: 'One dedicated team, one point of contact. We answer questions, give updates and keep things simple.' },
          ].map((value, i) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl border border-line bg-brand-matte p-7 hover:border-brand-gold transition-colors"
            >
              <div className="w-12 h-12 rounded-2xl bg-gold-tint border border-brand-gold flex items-center justify-center text-brand-gold">
                {value.icon}
              </div>
              <h3 className="mt-6 text-lg font-semibold text-brand-white">{value.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-silver">{value.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Brands */}
        <div className="py-12 border-y border-line space-y-8">
          <p className="text-center text-[11px] uppercase tracking-[0.12em] text-brand-silver font-semibold">
            Brands we work with
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-14 gap-y-6">
            {['TESLA', 'BYD', 'TOYOTA', 'HONDA', 'BMW', 'AUDI', 'HYUNDAI', 'NISSAN', 'KIA', 'FORD', 'VOLKSWAGEN', 'PORSCHE', 'VOLVO', 'MAERSK'].map((brand) => (
              <a
                key={brand}
                href={`/marketplace?q=${brand}`}
                className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-line bg-brand-matte px-3 py-5 hover:border-brand-gold transition-colors"
              >
                <img
                  src={`https://cdn.simpleicons.org/${brand.toLowerCase()}`}
                  alt={brand}
                  loading="lazy"
                  className="h-8 w-8 object-contain grayscale group-hover:grayscale-0 transition-[filter] duration-300"
                />
                <span className="text-[11px] font-medium text-brand-silver group-hover:text-brand-white transition-colors">
                  {brand}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="rounded-2xl border border-line bg-brand-matte p-12 md:p-16 text-center space-y-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gold-tint" />
          <div className="relative z-10 space-y-6">
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-brand-white text-balance">
              Ready to find something special?
            </h2>
            <p className="text-brand-silver max-w-lg mx-auto">
              Take a look at what’s available, or tell us what you have in mind.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link to="/marketplace" className="btn-premium-filled px-8">View the collection</Link>
              <Link to="/contact" className="btn-premium px-8">Talk to a specialist</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}