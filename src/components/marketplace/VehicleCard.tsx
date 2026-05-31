import React from 'react';
import { motion } from 'framer-motion';
import { Shield, ArrowRight, MapPin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../../contexts/FavoritesContext';

export default function VehicleCard({ vehicle }: { vehicle: any; key?: React.Key }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favored = isFavorite(vehicle.id);
  
  return (
    <Link to={`/vehicle/${vehicle.id}`} className="block group">
      <div className="luxury-glass overflow-hidden relative">
        {/* Image */}
        <div className="relative aspect-[16/10] overflow-hidden bg-brand-white/5">
        {vehicle.promoPriceUSD && vehicle.promoPriceUSD > 0 && vehicle.availabilityStatus !== 'Sold' && (
          <div className="absolute top-4 left-4 z-10 bg-brand-gold text-brand-black px-3 py-1 text-[10px] font-bold tracking-widest uppercase shadow-lg">
            Special Offer
          </div>
        )}
        {vehicle.availabilityStatus === 'Sold' && (
          <div className="absolute top-4 left-4 z-10 bg-red-600 text-white px-3 py-1 text-[10px] font-bold tracking-widest uppercase shadow-lg shadow-red-600/50">
            Sold
          </div>
        )}
        <img 
            src={vehicle.images[0]} 
            alt={vehicle.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 grayscale-[0.3] group-hover:grayscale-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-black/80 via-transparent to-transparent" />
          
          {/* Badge */}
          <div className="absolute top-4 right-4 flex space-x-2">
            <button 
              onClick={(e) => { e.preventDefault(); toggleFavorite(vehicle.id); }}
              className="px-2 py-1 bg-black/80 backdrop-blur-md border border-brand-gold/20 flex items-center justify-center shadow-md hover:bg-brand-gold/20 transition-colors"
            >
              <Heart size={14} className={favored ? "fill-brand-gold text-brand-gold" : "text-brand-gold"} />
            </button>
            <span className="px-3 py-1 bg-brand-gold text-white text-[9px] font-bold uppercase tracking-widest shadow-md shadow-red-600/20">
              {vehicle.condition}
            </span>
            <span className="px-3 py-1 bg-black/80 backdrop-blur-md text-brand-gold text-[9px] font-bold uppercase tracking-widest border border-brand-gold/20 flex items-center gap-1 shadow-md">
              <MapPin size={8} /> {vehicle.sourceCountry}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between items-start">
              <h3 className="text-xl font-display font-medium text-brand-white group-hover:text-brand-gold transition-colors">
                {vehicle.name}
              </h3>
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-brand-white/40 uppercase tracking-widest font-bold mb-1">Valuation</span>
                {vehicle.promoPriceUSD && vehicle.promoPriceUSD > 0 ? (
                  <div className="flex flex-col items-end">
                    <span className="text-brand-white/40 line-through text-xs font-display">${vehicle.priceUSD.toLocaleString()}</span>
                    <span className="text-brand-gold font-display font-bold text-lg">${vehicle.promoPriceUSD.toLocaleString()}</span>
                  </div>
                ) : (
                  <span className="text-brand-gold font-display font-bold text-lg">${vehicle.priceUSD.toLocaleString()}</span>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-4 text-brand-silver/40 text-[10px] uppercase tracking-widest font-bold">
              <span>{vehicle.year}</span>
              <div className="w-1 h-1 bg-brand-gold/30 rounded-full" />
              <span>{vehicle.fuelType}</span>
              <div className="w-1 h-1 bg-brand-gold/30 rounded-full" />
              <span>{vehicle.mileage.toLocaleString()} KM</span>
            </div>
          </div>

          <div className="flex justify-between items-center pt-6 border-t border-brand-white/5">
            <div className="flex items-center space-x-2 text-brand-gold/60">
              <Shield size={14} />
              <span className="text-[9px] uppercase tracking-widest font-bold">Verified Asset</span>
            </div>
            <div className="flex items-center space-x-2 text-brand-white/40 group-hover:text-brand-white transition-colors text-[9px] uppercase tracking-[0.2em] font-bold">
              <span>Details</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
