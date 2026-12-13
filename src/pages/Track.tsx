import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, AlertTriangle, Clock, Anchor, MapPin } from 'lucide-react';
import { supabaseService } from '../lib/supabaseService';
import PageHero from '../components/common/PageHero';

export default function Track() {
  const [trackingId, setTrackingId] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [shipment, setShipment] = useState<any>(null);
  const [error, setError] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingId) return;

    setIsSearching(true);
    setError(false);
    setShipment(null);

    try {
      const data = await supabaseService.getShipmentByTrackingId(trackingId);
      if (data) {
        setShipment(data);
      } else {
        setError(true);
      }
    } catch (err) {
      setError(true);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="pb-24 bg-brand-bg min-h-screen relative overflow-hidden">
      <PageHero
        eyebrow="Where is my car?"
        crumb="Track"
        title="Track your delivery"
        subtitle="Enter the tracking ID we sent you to see live updates."
      />

      <div className="max-w-3xl mx-auto px-6 relative z-10 pt-12 space-y-12">

        <form onSubmit={handleSearch} className="rounded-2xl border border-brand-primary bg-brand-surface p-7 md:p-9 space-y-6 max-w-xl mx-auto">
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wider text-brand-subtle font-semibold block text-left">
              Tracking ID or VIN
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. TE-492817"
                className="input-soft !py-4 !pl-4 !pr-12 !text-lg"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
              />
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-subtle" size={20} />
            </div>
          </div>

          <button type="submit" disabled={isSearching} className="btn-premium-filled w-full !py-4 group">
            {isSearching ? (
              <div className="w-5 h-5 border-2 border-brand-bg border-t-transparent animate-spin rounded-full" />
            ) : (
              <>
                Track my car
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <AnimatePresence mode="wait">
          {shipment && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="rounded-2xl border border-brand-primary bg-brand-surface p-7 md:p-9"
            >
              <div className="flex items-center justify-between mb-7">
                <div className="space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-brand-primary font-semibold">Current status</p>
                  <h3 className="font-display text-2xl font-semibold text-brand-ink flex items-center gap-2.5">
                    {shipment.status}
                    {shipment.progress < 100 && (
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    )}
                  </h3>
                </div>
                <span className="chip"><MapPin size={11} /> {shipment.location}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-y border-line">
                <div className="space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-brand-subtle font-semibold flex items-center gap-1.5">
                    <Anchor size={12} /> Location
                  </p>
                  <p className="text-brand-ink">{shipment.location}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-brand-subtle font-semibold">Vehicle</p>
                  <p className="text-brand-ink">{shipment.vehicleName}</p>
                </div>
              </div>

              <div className="space-y-3 pt-6">
                <div className="flex justify-between text-[11px] uppercase tracking-wider font-semibold">
                  <span className="text-brand-primary">Shipping progress</span>
                  <span className="text-brand-ink">{shipment.progress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-dark overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${shipment.progress}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="h-full rounded-full bg-brand-primary"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 text-sm">
                <Clock size={15} className="text-brand-primary" />
                <span className="text-brand-subtle">Estimated arrival:</span>
                <span className="text-brand-ink font-medium">{shipment.eta}</span>
              </div>
            </motion.div>
          )}

          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-brand-danger bg-brand-surface p-8 flex flex-col items-center gap-4 text-center max-w-lg mx-auto"
            >
              <AlertTriangle size={30} className="text-brand-danger" />
              <div>
                <h3 className="font-display text-xl font-semibold text-brand-ink">We couldn’t find that ID</h3>
                <p className="text-sm text-brand-subtle mt-2 leading-relaxed">
                  No delivery matches <span className="text-brand-primary">{trackingId}</span>. Please double-check the ID and try again, or contact us and we’ll help.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
