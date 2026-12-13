import React, { useEffect, useState } from 'react';
import { X, Trash2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useFavorites } from '../../contexts/FavoritesContext';
import { supabaseService } from '../../lib/supabaseService';

interface FavoritesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FavoritesDrawer({ isOpen, onClose }: FavoritesDrawerProps) {
  const { favorites, toggleFavorite } = useFavorites();
  const [savedVehicles, setSavedVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSavedVehicles = async () => {
      if (favorites.length === 0) {
        setSavedVehicles([]);
        return;
      }
      setLoading(true);
      try {
        const allVehicles = await supabaseService.getVehiclesList();
        const filtered = allVehicles.filter((v) => favorites.includes(v.id));
        setSavedVehicles(filtered);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      fetchSavedVehicles();
    }
  }, [isOpen, favorites]);

  const go = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-brand-dark z-[100]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-brand-surface border-l border-line z-[101] flex flex-col"
          >
            <div className="p-5 md:p-6 border-b border-line flex justify-between items-center">
              <div>
                <h2 className="font-display text-xl font-semibold text-brand-ink">Saved cars</h2>
                <p className="text-xs text-brand-subtle mt-0.5">
                  {favorites.length} {favorites.length === 1 ? 'car' : 'cars'} saved
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full text-brand-subtle hover:text-brand-ink hover:bg-surface-dark transition-colors"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-5 md:p-6">
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="w-8 h-8 border-2 border-brand-primary border-t-transparent animate-spin rounded-full" />
                </div>
              ) : savedVehicles.length === 0 ? (
                <div className="text-center py-16 space-y-5">
                  <div className="w-14 h-14 rounded-2xl bg-surface-dark flex items-center justify-center mx-auto">
                    <Trash2 size={22} className="text-brand-subtle" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-brand-ink font-medium">Nothing saved yet</p>
                    <p className="text-sm text-brand-subtle max-w-[15rem] mx-auto">
                      Tap the heart on any car and it will wait for you here.
                    </p>
                  </div>
                  <button onClick={() => go('/marketplace')} className="btn-premium">
                    Browse the fleet
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedVehicles.map((vehicle) => (
                    <div
                      key={vehicle.id}
                      className="flex gap-3.5 rounded-2xl border border-line bg-surface-dark p-3 hover:border-brand-primary transition-colors"
                    >
                      <button
                        onClick={() => go(`/vehicle/${vehicle.id}`)}
                        className="w-20 h-20 shrink-0 overflow-hidden rounded-xl"
                      >
                        <img src={vehicle.images?.[0]} alt={vehicle.name} className="w-full h-full object-cover" />
                      </button>
                      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                        <div>
                          <button
                            onClick={() => go(`/vehicle/${vehicle.id}`)}
                            className="text-brand-ink font-medium text-sm text-left hover:text-brand-primary transition-colors line-clamp-2"
                          >
                            {vehicle.name}
                          </button>
                          <p className="text-brand-primary font-semibold text-sm mt-1">
                            ${(vehicle.promoPriceUSD || vehicle.priceUSD)?.toLocaleString()}
                          </p>
                        </div>
                        <div className="flex justify-between items-center">
                          <button
                            onClick={() => toggleFavorite(vehicle.id)}
                            className="text-brand-subtle hover:text-brand-danger transition-colors text-xs flex items-center gap-1"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                          <button
                            onClick={() => go(`/vehicle/${vehicle.id}`)}
                            className="text-brand-primary hover:text-brand-ink transition-colors p-1"
                            aria-label="View car"
                          >
                            <ArrowRight size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {savedVehicles.length > 0 && (
              <div className="p-5 md:p-6 border-t border-line">
                <button onClick={() => go('/contact')} className="w-full btn-premium-filled">
                  Ask about these cars
                  <ArrowRight size={17} />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
