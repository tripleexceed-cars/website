import { useState, useEffect, FormEvent } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, ShieldCheck, Globe2, CheckCircle2,
  Calendar, Gauge, Fuel, MapPin, Heart, MessageCircle, X, ArrowRight, Palette, Activity, Settings2,
  Share2, Calculator, BadgeCheck, Wrench,
} from 'lucide-react';

import { supabaseService } from '../lib/supabaseService';
import { useFavorites } from '../contexts/FavoritesContext';
import VehicleCard from '../components/marketplace/VehicleCard';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80';

export default function VehicleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [similar, setSimilar] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    idNumber: '',
  });

  useEffect(() => {
    let alive = true;
    const fetchVehicle = async () => {
      setLoading(true);
      const v = await supabaseService.getVehicleById(id || '');
      if (!alive) return;
      if (v) {
        setVehicle(v);
        document.title = `${v.name} | Triple Exceed`;
        try {
          const list = await supabaseService.getVehiclesList();
          if (!alive) return;
          const related = list
            .filter((item: any) => item.id !== v.id && item.availabilityStatus !== 'Sold')
            .sort((a: any, b: any) => {
              const sameBrand = (x: any) => (x.brand === v.brand ? 0 : 1);
              return sameBrand(a) - sameBrand(b);
            })
            .slice(0, 3);
          setSimilar(related);
        } catch (_) {}
      } else {
        navigate('/marketplace');
      }
      setLoading(false);
    };
    fetchVehicle();
    return () => {
      alive = false;
    };
  }, [id, navigate]);

  useEffect(() => {
    if (!vehicle) return;
    const existing = document.getElementById('vehicle-jsonld');
    if (existing) existing.remove();

    const numericPrice = Number(vehicle.promoPriceUSD) || Number(vehicle.priceUSD) || 0;
    const data = {
      '@context': 'https://schema.org',
      '@type': 'Car',
      name: vehicle.name,
      brand: { '@type': 'Brand', name: vehicle.brand },
      model: vehicle.model,
      vehicleModelDate: String(vehicle.year),
      mileageFromOdometer: {
        '@type': 'QuantitativeValue',
        value: Number(vehicle.mileage) || 0,
        unitCode: 'KMT',
      },
      fuelType: vehicle.fuelType,
      color: vehicle.colors?.[0],
      description: vehicle.description,
      image: Array.isArray(vehicle.images) ? vehicle.images : [],
      offers: {
        '@type': 'Offer',
        price: numericPrice,
        priceCurrency: 'USD',
        availability:
          vehicle.availabilityStatus === 'Sold'
            ? 'https://schema.org/SoldOut'
            : 'https://schema.org/InStock',
        url: typeof window !== 'undefined' ? window.location.href : undefined,
      },
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'vehicle-jsonld';
    script.text = JSON.stringify(data);
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [vehicle]);

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({ title: vehicle?.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (_) {}
  };

  const handleBooking = async (e: FormEvent) => {
    e.preventDefault();
    setBookingLoading(true);
    try {
      await supabaseService.createBooking({
        id: `BK-${Math.floor(Math.random() * 100000)}`,
        vehicleName: vehicle.name,
        vehiclePriceUSD: vehicle.promoPriceUSD || vehicle.priceUSD,
        customerName: formData.name,
        email: formData.email,
        phone: formData.phone,
        idNumber: formData.idNumber,
      });
      setBookingSuccess(true);
      setTimeout(() => {
        setIsBookingModalOpen(false);
        setBookingSuccess(false);
        setFormData({ name: '', email: '', phone: '', idNumber: '' });
      }, 3000);
    } catch (err) {
      alert('Error creating booking');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-brand-black min-h-screen pb-20">
        <section className="bg-gold-tint border-b border-line pt-28 pb-8">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <div className="h-4 w-56 rounded bg-white/70 animate-pulse" />
          </div>
        </section>
        <div className="max-w-7xl mx-auto px-6 md:px-8 pt-10 grid lg:grid-cols-3 gap-8 lg:gap-10">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-line bg-brand-matte aspect-[16/10] animate-pulse" />
            <div className="rounded-xl border border-line bg-brand-matte h-44 animate-pulse" />
          </div>
          <div className="rounded-xl border border-line bg-brand-matte h-96 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!vehicle) return null;

  const images = vehicle.images && vehicle.images.length > 0 ? vehicle.images : [FALLBACK_IMAGE];
  const features = vehicle.selectedFeatures || [];
  const sold = vehicle.availabilityStatus === 'Sold';
  const reserved = vehicle.availabilityStatus === 'Reserved';
  const hasPromo = vehicle.promoPriceUSD && vehicle.promoPriceUSD > 0;
  const price = hasPromo ? vehicle.promoPriceUSD : vehicle.priceUSD;
  const monthlyEstimate = Math.round((Number(price) || 0) / 60);

  const customSpecs: { label: string; value: string }[] = Array.isArray(vehicle.customSpecs)
    ? vehicle.customSpecs.filter((s: any) => s && s.label && s.value)
    : [];

  const specs = [
    { icon: Calendar, label: 'Year', value: vehicle.year },
    { icon: Gauge, label: 'Mileage', value: `${vehicle.mileage?.toLocaleString() ?? 0} km` },
    { icon: Fuel, label: 'Fuel', value: vehicle.fuelType || 'N/A' },
    { icon: Activity, label: 'Engine', value: vehicle.engineCapacity || 'N/A' },
    { icon: Palette, label: 'Colour', value: vehicle.colors?.[0] || 'N/A' },
    { icon: MapPin, label: 'Origin', value: vehicle.sourceCountry || 'N/A' },
    ...customSpecs.map((spec) => ({ icon: Settings2, label: spec.label, value: spec.value })),
  ];

  return (
    <div className="bg-brand-black min-h-screen pb-20">
      {/* Breadcrumb band */}
      <section className="bg-gold-tint border-b border-line pt-28 pb-8">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-brand-silver">
            <Link to="/" className="hover:text-brand-gold transition-colors">Home</Link>
            <ChevronRight size={14} />
            <Link to="/marketplace" className="hover:text-brand-gold transition-colors">Fleet</Link>
            <ChevronRight size={14} />
            <span className="text-brand-white font-medium truncate max-w-[60vw]">{vehicle.name}</span>
          </nav>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-8 pt-10">
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-10 items-start">
          {/* Gallery + details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl overflow-hidden border border-line bg-brand-matte shadow-sm">
              <div className="relative aspect-[16/10] bg-surface-dark group">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeImage}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    src={images[activeImage]}
                    alt={vehicle.name}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>

                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-brand-gold px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                    {vehicle.condition}
                  </span>
                  {vehicle.isNewArrival && !sold && (
                    <span className="rounded-md bg-slate-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                      New arrival
                    </span>
                  )}
                  {hasPromo && !sold && !reserved && (
                    <span className="rounded-md bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-gold">
                      Special offer
                    </span>
                  )}
                  {reserved && (
                    <span className="rounded-md bg-amber-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                      Reserved
                    </span>
                  )}
                  {sold && (
                    <span className="rounded-md bg-brand-red px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                      Sold
                    </span>
                  )}
                </div>

                <div className="absolute top-4 right-4 flex items-center gap-2">
                  <button
                    onClick={handleShare}
                    aria-label="Share vehicle"
                    className="w-10 h-10 rounded-full bg-white border border-line shadow-sm flex items-center justify-center text-brand-white hover:bg-surface-dark transition-colors"
                  >
                    <Share2 size={17} />
                  </button>
                  <button
                    onClick={() => toggleFavorite(vehicle.id)}
                    aria-label="Save vehicle"
                    className="w-10 h-10 rounded-full bg-white border border-line shadow-sm flex items-center justify-center hover:bg-surface-dark transition-colors"
                  >
                    <Heart size={18} className={isFavorite(vehicle.id) ? 'fill-brand-red text-brand-red' : 'text-brand-white'} />
                  </button>
                </div>

                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveImage((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
                      aria-label="Previous image"
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-line shadow-sm flex items-center justify-center text-brand-white hover:text-brand-gold transition-colors"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      onClick={() => setActiveImage((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
                      aria-label="Next image"
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-line shadow-sm flex items-center justify-center text-brand-white hover:text-brand-gold transition-colors"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="grid grid-cols-5 gap-2 p-2">
                  {images.map((img: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`aspect-[16/10] overflow-hidden rounded-md border-2 transition-all ${
                        activeImage === idx ? 'border-brand-gold' : 'border-transparent hover:border-line-strong'
                      }`}
                    >
                      <img src={img} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-line bg-brand-matte p-6 md:p-8">
              <h2 className="text-xl font-bold text-brand-white">Key specifications</h2>
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-4">
                {specs.map((spec) => (
                  <div key={spec.label} className="rounded-lg bg-surface-dark p-4">
                    <div className="flex items-center gap-2 text-brand-gold">
                      <spec.icon size={16} />
                      <span className="text-xs font-medium text-brand-silver">{spec.label}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-brand-white">{spec.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-line bg-brand-matte p-6 md:p-8">
              <h2 className="text-xl font-bold text-brand-white">Overview</h2>
              <p className="mt-3 text-brand-silver leading-relaxed">
                {vehicle.description || 'A well looked after vehicle, inspected and ready to ship.'}
              </p>
            </div>

            {features.length > 0 && (
              <div className="rounded-xl border border-line bg-brand-matte p-6 md:p-8">
                <h2 className="text-xl font-bold text-brand-white">Features</h2>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {features.map((feature: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2.5 text-sm text-brand-silver">
                      <CheckCircle2 size={16} className="text-brand-gold flex-shrink-0" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Summary */}
          <aside className="lg:col-span-1">
            <div className="lg:sticky lg:top-24 space-y-5">
              <div className="rounded-xl border border-line bg-brand-matte p-6 shadow-md">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-gold-tint px-2.5 py-1 text-[11px] font-semibold text-brand-gold">
                      {vehicle.condition}
                    </span>
                    {vehicle.isNewArrival && (
                      <span className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white">
                        New arrival
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-brand-silver">Ref {String(vehicle.id).slice(0, 8)}</span>
                </div>

                <h1 className="mt-3 text-2xl font-bold leading-snug text-brand-white">{vehicle.name}</h1>

                <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
                  <span className="text-3xl font-bold text-brand-gold">${Number(price || 0).toLocaleString()}</span>
                  {hasPromo && (
                    <span className="text-sm text-brand-silver line-through">
                      ${Number(vehicle.priceUSD || 0).toLocaleString()}
                    </span>
                  )}
                </div>
                {monthlyEstimate > 0 && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-brand-silver">
                    <Calculator size={13} className="text-brand-gold" />
                    Est. ${monthlyEstimate.toLocaleString()}/mo over 60 months
                  </p>
                )}

                <div className="mt-5 grid grid-cols-3 gap-2 border-y border-line py-4 text-center">
                  <div>
                    <p className="text-sm font-semibold text-brand-white">{vehicle.year}</p>
                    <p className="text-[11px] text-brand-silver">Year</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-brand-white">{vehicle.mileage?.toLocaleString() ?? 0}</p>
                    <p className="text-[11px] text-brand-silver">km</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-brand-white">{vehicle.sourceCountry}</p>
                    <p className="text-[11px] text-brand-silver">Origin</p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {sold || reserved ? (
                    <button disabled className="w-full rounded-lg bg-surface-dark py-3 text-sm font-semibold text-brand-silver cursor-not-allowed">
                      {sold ? 'This car has sold' : 'This car is reserved'}
                    </button>
                  ) : (
                    <button
                      onClick={() => setIsBookingModalOpen(true)}
                      className="btn-premium-filled w-full py-3"
                    >
                      Reserve this car
                      <ArrowRight size={16} />
                    </button>
                  )}
                  <a
                    href={`https://wa.me/233243145384?text=${encodeURIComponent(`I am interested in the ${vehicle.name} (${vehicle.id})`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-premium w-full py-3"
                  >
                    <MessageCircle size={16} />
                    WhatsApp us
                  </a>
                  <button
                    onClick={() => toggleFavorite(vehicle.id)}
                    className="btn-premium w-full py-3"
                  >
                    <Heart size={16} className={isFavorite(vehicle.id) ? 'fill-brand-gold text-brand-gold' : ''} />
                    {isFavorite(vehicle.id) ? 'Saved' : 'Save this car'}
                  </button>
                </div>

                <div className="mt-5 flex items-center justify-center gap-5 border-t border-line pt-4 text-[11px] font-medium text-brand-silver">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-brand-gold" /> Inspected
                  </span>
                  <span className="flex items-center gap-1.5">
                    <BadgeCheck size={14} className="text-brand-gold" /> Warranty
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Globe2 size={14} className="text-brand-gold" /> Global import
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-line bg-brand-matte p-5">
                <p className="text-sm font-semibold text-brand-white">Need help deciding?</p>
                <p className="mt-1 text-xs leading-relaxed text-brand-silver">
                  Talk to a specialist about this car or ask us to source an alternative.
                </p>
                <Link
                  to="/contact"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-gold hover:text-brand-gold-light transition-colors"
                >
                  Contact us
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 md:px-8 pt-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-line" />
                Keep looking
              </span>
              <h2 className="mt-2 text-2xl font-bold text-brand-white">Similar cars</h2>
            </div>
            <Link to="/marketplace" className="btn-premium">
              View the fleet
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {similar.map((item) => (
              <VehicleCard key={item.id} vehicle={item} />
            ))}
          </div>
        </section>
      )}

      {/* Booking Modal */}
      <AnimatePresence>
        {isBookingModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBookingModalOpen(false)}
              className="absolute inset-0 bg-slate-900"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="relative w-full max-w-lg bg-brand-matte border border-line rounded-2xl p-8 md:p-10"
            >
              <button
                onClick={() => setIsBookingModalOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-lg text-brand-silver hover:text-brand-white hover:bg-surface-dark transition-colors"
                aria-label="Close"
              >
                <X size={20} />
              </button>

              {bookingSuccess ? (
                <div className="py-20 text-center space-y-6">
                  <div className="w-20 h-20 bg-green-tint rounded-full flex items-center justify-center mx-auto text-green-700">
                    <CheckCircle2 size={40} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-3xl font-bold text-brand-white">Reservation received</h3>
                    <p className="text-brand-silver text-sm">
                      Thank you. We have saved your reservation and our team will be in touch shortly.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-2 mb-8">
                    <span className="eyebrow">Reservation</span>
                    <h3 className="text-2xl font-bold text-brand-white">Reserve this car</h3>
                  </div>
                  <form className="space-y-5" onSubmit={handleBooking}>
                    <div className="space-y-1.5">
                      <label className="text-[11px] uppercase tracking-wider text-brand-silver font-semibold">Full name</label>
                      <input
                        required
                        type="text"
                        className="input-soft"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[11px] uppercase tracking-wider text-brand-silver font-semibold">Email</label>
                        <input
                          required
                          type="email"
                          className="input-soft"
                          placeholder="you@example.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[11px] uppercase tracking-wider text-brand-silver font-semibold">Phone</label>
                        <input
                          required
                          type="tel"
                          className="input-soft"
                          placeholder="+233..."
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] uppercase tracking-wider text-brand-silver font-semibold">ID or passport number</label>
                      <input
                        required
                        type="text"
                        className="input-soft"
                        placeholder="GHA-..."
                        value={formData.idNumber}
                        onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={bookingLoading}
                      className="w-full btn-premium-filled py-3"
                    >
                      {bookingLoading ? 'Reserving...' : 'Confirm reservation'}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-lg"
          >
            Link copied to clipboard
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
