import { motion } from 'framer-motion';
import { Search, Globe, ShieldCheck, Anchor, Briefcase, Key, ArrowRight, MessageCircle, MapPin, Check } from 'lucide-react';
import PageHero from '../components/common/PageHero';

export default function Services() {
  const services = [
    {
      title: 'Custom vehicle sourcing',
      desc: 'Tell us exactly what you want and we’ll find it in the world’s best markets, including rare and hard-to-find cars.',
      icon: <Search size={22} />,
    },
    {
      title: 'Shipping you can follow',
      desc: 'Safe, insured door-to-port shipping with real-time updates, so you always know where your car is.',
      icon: <Globe size={22} />,
    },
    {
      title: 'Thorough inspection',
      desc: 'Every car passes a detailed multi-point check at the source: engine, body, history and paperwork.',
      icon: <ShieldCheck size={22} />,
    },
    {
      title: 'Customs, handled',
      desc: 'We take care of all the clearing and duty paperwork at Ghana’s ports so you don’t have to.',
      icon: <Anchor size={22} />,
    },
    {
      title: 'Fleet & business care',
      desc: 'Registration, licensing and insurance for private collections and company fleets, all in one place.',
      icon: <Briefcase size={22} />,
    },
    {
      title: 'Delivered, detailed',
      desc: 'A final clean, a last check, then careful delivery to your home or office in Accra, Kumasi or beyond.',
      icon: <Key size={22} />,
    },
  ];

  const handleWhatsAppConsultation = () => {
    window.open('https://wa.me/233243145384?text=Hi%20Triple%20Exceed%2C%20I%27d%20like%20to%20talk%20about%20your%20services.', '_blank');
  };

  return (
    <div className="pb-24 bg-brand-black min-h-screen relative overflow-hidden">
      <PageHero
        eyebrow="What we do"
        crumb="Services"
        title="Everything it takes to get the right car home."
        subtitle="One team, one point of contact, from the first search to the day the keys are in your hand."
        bgImage="https://images.unsplash.com/photo-1552519507-da3b1414fced?auto=format&fit=crop&w=1600"
      />

      <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10 pt-16 space-y-20 md:space-y-24">
        {/* Services grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, idx) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.5 }}
              viewport={{ once: true }}
              className="group rounded-2xl border border-line bg-brand-matte p-7 transition-all duration-400 hover:border-brand-gold hover:bg-brand-matte hover:-translate-y-1"
            >
              <div className="w-12 h-12 rounded-2xl bg-gold-tint border border-brand-gold flex items-center justify-center text-brand-gold group-hover:bg-brand-gold group-hover:text-brand-black transition-all duration-300">
                {service.icon}
              </div>
              <h3 className="mt-6 text-lg font-semibold text-brand-white">{service.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-silver">{service.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Bespoke showcase */}
        <section className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="relative order-2 lg:order-1">
            <div className="rounded-2xl overflow-hidden border border-line aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=1600"
                alt="Special sourcing"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="absolute -bottom-5 left-5 right-5 rounded-lg border border-line bg-brand-matte px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-brand-gold">Featured sourcing</p>
                <p className="text-sm font-medium text-brand-white">Range Rover SV 2026</p>
              </div>
              <span className="chip !text-[9px]"><MapPin size={10} /> Houston hub</span>
            </div>
          </div>

          <div className="order-1 lg:order-2 space-y-7">
            <div className="space-y-4">
              <span className="eyebrow"><span className="eyebrow-line" />Bespoke division</span>
              <h2 className="font-display text-4xl md:text-5xl font-semibold leading-tight text-brand-white">
                Something a little out of the ordinary
              </h2>
              <p className="text-brand-silver leading-relaxed max-w-lg">
                Beyond everyday imports, we take on special requests, from rare hypercars to
                private auction wins and bespoke builds.
              </p>
            </div>

            <div className="space-y-3">
              {[
                'Armored and security-ready vehicle sourcing',
                'Private auction representation (Manheim, Barrett-Jackson)',
                'Rare and hypercar sourcing with secure escrow',
              ].map((spec) => (
                <div key={spec} className="flex items-center gap-3 rounded-xl border border-line bg-surface-dark px-4 py-3">
                  <span className="w-5 h-5 rounded-full bg-gold-tint flex items-center justify-center flex-shrink-0">
                    <Check size={12} className="text-brand-gold" />
                  </span>
                  <span className="text-sm text-brand-silver">{spec}</span>
                </div>
              ))}
            </div>

            <button onClick={handleWhatsAppConsultation} className="btn-premium-filled group">
              <MessageCircle size={17} />
              Talk to our team
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </section>

        {/* Hubs */}
        <div className="grid sm:grid-cols-2 gap-6 max-w-3xl">
          {[
            { label: 'USA hub', loc: 'Houston, Texas, direct port terminal' },
            { label: 'China hub', loc: 'Shenzhen, Guangdong, global export' },
          ].map((hub) => (
            <div key={hub.label} className="rounded-2xl border border-line bg-brand-matte p-6 flex items-start gap-4">
              <span className="relative flex mt-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
              </span>
              <div>
                <p className="text-sm font-semibold text-brand-white">{hub.label}</p>
                <p className="text-xs text-brand-silver mt-1">{hub.loc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
