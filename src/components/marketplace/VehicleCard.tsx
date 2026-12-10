import React from 'react';
import { ShieldCheck, ArrowUpRight, MapPin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../../contexts/FavoritesContext';

export default function VehicleCard({ vehicle }: { vehicle: any; key?: React.Key }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favored = isFavorite(vehicle.id);

  return (
    <Link to={`/vehicle/${vehicle.id}`} className="block group">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-brand-matte transition-all duration-500 hover:-translate-y-1.5 hover:border-brand-gold ">
        {/* Image */}
        <div className="relative aspect-[16/11] overflow-hidden bg-surface-dark">
          {vehicle.promoPriceUSD && vehicle.promoPriceUSD > 0 && vehicle.availabilityStatus !== 'Sold' && (
            <div className="absolute top-4 left-4 z-10 rounded-md bg-brand-gold text-white px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
              Special offer
            </div>
          )}
          {vehicle.availabilityStatus === 'Sold' && (
            <div className="absolute top-4 left-4 z-10 rounded-full bg-brand-red text-white px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
              Sold
            </div>
          )}

          <img
            src={vehicle.images[0]}
            alt={vehicle.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />

          {/* Top-right actions */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              onClick={(e) => { e.preventDefault(); toggleFavorite(vehicle.id); }}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-brand-black border border-line hover:bg-brand-black transition-colors"
              aria-label="Save vehicle"
            >
              <Heart size={15} className={favored ? 'fill-brand-gold text-brand-gold' : 'text-brand-white'} />
            </button>
            <span className="rounded-full bg-brand-black border border-line px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand-silver flex items-center gap-1">
              <MapPin size={10} /> {vehicle.sourceCountry}
            </span>
          </div>

          {/* Condition chip bottom-left */}
          <span className="absolute bottom-4 left-4 rounded-md bg-brand-gold text-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
            {vehicle.condition}
          </span>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-display text-lg font-semibold leading-snug text-brand-white">
              {vehicle.name}
            </h3>
            <div className="text-right shrink-0">
              {vehicle.promoPriceUSD && vehicle.promoPriceUSD > 0 ? (
                <>
                  <p className="text-xs text-brand-silver line-through">${vehicle.priceUSD.toLocaleString()}</p>
                  <p className="font-display text-lg font-semibold text-brand-gold">${vehicle.promoPriceUSD.toLocaleString()}</p>
                </>
              ) : (
                <p className="font-display text-lg font-semibold text-brand-gold">${vehicle.priceUSD.toLocaleString()}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-[12px] text-brand-silver">
            <span>{vehicle.year}</span>
            <span className="w-1 h-1 rounded-full bg-surface-dark" />
            <span>{vehicle.fuelType}</span>
            <span className="w-1 h-1 rounded-full bg-surface-dark" />
            <span>{vehicle.mileage.toLocaleString()} km</span>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-line">
            <div className="flex items-center gap-1.5 text-brand-gold">
              <ShieldCheck size={14} />
              <span className="text-[11px] font-medium">Verified</span>
            </div>
            <div className="flex items-center gap-1.5 text-brand-silver group-hover:text-brand-gold transition-colors text-[12px] font-medium">
              View details
              <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
