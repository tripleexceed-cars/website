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
        const allVehicles = await supabaseService.getVehicles();
        const filtered = allVehicles.filter(v => favorites.includes(v.id));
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

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-brand-black/80 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-brand-black border-l border-brand-white/10 z-[101] flex flex-col"
          >
            <div className="p-6 border-b border-brand-white/10 flex justify-between items-center bg-brand-black/50 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <span className="w-8 h-[1px] bg-brand-gold" />
                <h2 className="text-brand-gold uppercase tracking-[0.4em] text-xs font-bold">Your Favorites</h2>
              </div>
              <button onClick={onClose} className="p-2 text-brand-white/60 hover:text-brand-gold transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent animate-spin rounded-full" />
                </div>
              ) : savedVehicles.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-brand-white/40 text-sm tracking-widest uppercase mb-6">No favorites saved yet</p>
                  <button 
                    onClick={() => { onClose(); navigate('/marketplace'); }}
                    className="btn-premium px-8 py-3 text-xs"
                  >
                    Explore Fleet
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {savedVehicles.map(vehicle => (
                    <div key={vehicle.id} className="flex gap-4 bg-brand-white/5 p-3 group border border-brand-white/5 hover:border-brand-gold/30 transition-colors">
                      <div className="w-24 h-24 shrink-0 overflow-hidden cursor-pointer" onClick={() => { onClose(); navigate(`/vehicle/${vehicle.id}`); }}>
                        <img src={vehicle.images?.[0]} alt={vehicle.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h3 
                            onClick={() => { onClose(); navigate(`/vehicle/${vehicle.id}`); }}
                            className="text-brand-white font-display text-sm font-medium cursor-pointer hover:text-brand-gold transition-colors line-clamp-2"
                          >
                            {vehicle.name}
                          </h3>
                          <p className="text-brand-gold font-bold text-sm mt-1">
                            ${(vehicle.promoPriceUSD || vehicle.priceUSD)?.toLocaleString()}
                          </p>
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <button 
                            onClick={() => toggleFavorite(vehicle.id)}
                            className="text-brand-white/40 hover:text-red-500 transition-colors text-xs flex items-center gap-1 uppercase tracking-wider"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                          <button 
                            onClick={() => { onClose(); navigate(`/vehicle/${vehicle.id}`); }}
                            className="text-brand-gold hover:text-brand-white transition-colors p-1"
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
              <div className="p-6 border-t border-brand-white/10 bg-brand-black/50 backdrop-blur-md">
                <button 
                  onClick={() => { onClose(); navigate('/contact'); }}
                  className="w-full btn-premium-filled py-4 flex items-center justify-center gap-3"
                >
                  Inquire About All
                  <ArrowRight size={18} />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
