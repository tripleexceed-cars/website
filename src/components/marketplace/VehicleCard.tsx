import React, { useState } from 'react';
import { ShieldCheck, ArrowUpRight, MapPin, Heart, ArrowLeftRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../../contexts/FavoritesContext';
import { useSiteConfig } from '../../contexts/SiteConfigContext';
import { useCompare } from '../../contexts/CompareContext';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80';

export default function VehicleCard({ vehicle }: { vehicle: any; key?: React.Key }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isComparing, toggleCompare, items, max } = useCompare();
  const favored = isFavorite(vehicle.id);
  const comparing = isComparing(vehicle.id);
  const compareFull = items.length >= max && !comparing;
  const [hovered, setHovered] = useState(false);

  const images: string[] = vehicle.images && vehicle.images.length ? vehicle.images : [FALLBACK_IMAGE];
  const secondary = images[1];
  const price = Number(vehicle.priceUSD) || 0;
  const promo = Number(vehicle.promoPriceUSD) || 0;
  const mileage = Number(vehicle.mileage) || 0;
  const effectivePrice = promo > 0 ? promo : price;
  const { config } = useSiteConfig();
  const estimateMonths = config.estimateMonths > 0 ? config.estimateMonths : 60;
  // Same rule as the car page: 20% deposit, then the rest over the set months.
  const deposit = Math.round(effectivePrice * 0.2);
  const monthly = estimateMonths > 0 ? Math.round((effectivePrice - deposit) / estimateMonths) : 0;
  const showEstimate = config.estimateEnabled && monthly > 0;

  const status = vehicle.availabilityStatus;
  const sold = status === 'Sold';
  const reserved = status === 'Reserved';

  return (
    <Link to={`/vehicle/${vehicle.id}`} className="block group">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-brand-surface transition-all duration-500 hover:-translate-y-1.5 hover:border-brand-primary">
        {/* Image */}
        <div
          className="relative aspect-[16/11] overflow-hidden bg-surface-dark"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
            {vehicle.isNewArrival && !sold && (
              <span className="rounded-md bg-brand-dark px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                New arrival
              </span>
            )}
            {promo > 0 && !sold && !reserved && (
              <span className="rounded-md bg-brand-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                Special offer
              </span>
            )}
            {reserved && (
              <span className="rounded-md bg-amber-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                Reserved
              </span>
            )}
            {sold && (
              <span className="rounded-md bg-brand-danger px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                Sold
              </span>
            )}
          </div>

          <img
            src={hovered && secondary ? secondary : images[0]}
            alt={vehicle.name}
            width={800}
            height={550}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {secondary && (
            <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
              +{images.length} photos
            </div>
          )}

          {/* Top-right actions */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              onClick={(e) => { e.preventDefault(); toggleFavorite(vehicle.id); }}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-white/90 border border-line hover:bg-white transition-colors"
              aria-label={favored ? 'Remove from saved cars' : 'Save vehicle'}
            >
              <Heart size={15} className={favored ? 'fill-brand-primary text-brand-primary' : 'text-brand-ink'} />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                if (compareFull) return;
                toggleCompare({ id: vehicle.id, name: vehicle.name, image: images[0] });
              }}
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${
                comparing ? 'bg-brand-primary border-brand-primary text-white' : 'bg-white/90 border-line text-brand-ink hover:bg-white'
              } ${compareFull ? 'cursor-not-allowed opacity-50' : ''}`}
              aria-label={comparing ? 'Remove from compare' : 'Add to compare'}
              aria-pressed={comparing}
              title={compareFull ? 'You can compare 3 cars at a time' : 'Add to compare'}
            >
              <ArrowLeftRight size={15} />
            </button>
            <span className="rounded-full bg-white/90 border border-line px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand-subtle flex items-center gap-1">
              <MapPin size={10} /> {vehicle.sourceCountry}
            </span>
          </div>

          {/* Condition chip bottom-left */}
          <span className="absolute bottom-4 left-4 rounded-md bg-brand-primary text-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
            {vehicle.condition}
          </span>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-display text-lg font-semibold leading-snug text-brand-ink">
              {vehicle.name}
            </h3>
            <div className="text-right shrink-0">
              {promo > 0 ? (
                <>
                  <p className="text-xs text-brand-subtle line-through">${price.toLocaleString()}</p>
                  <p className="font-display text-lg font-semibold text-brand-primary">${promo.toLocaleString()}</p>
                </>
              ) : (
                <p className="font-display text-lg font-semibold text-brand-primary">${price.toLocaleString()}</p>
              )}
              {showEstimate && (
                <p className="text-[10px] text-brand-subtle">≈ ${monthly.toLocaleString()}/mo</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-[12px] text-brand-subtle">
            <span>{vehicle.year}</span>
            <span className="w-1 h-1 rounded-full bg-line-strong" />
            <span>{vehicle.fuelType}</span>
            <span className="w-1 h-1 rounded-full bg-line-strong" />
            <span>{mileage.toLocaleString()} km</span>
            {vehicle.engineCapacity && vehicle.engineCapacity !== 'N/A' && (
              <>
                <span className="w-1 h-1 rounded-full bg-line-strong" />
                <span>{vehicle.engineCapacity}</span>
              </>
            )}
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-line">
            <div className="flex items-center gap-1.5 text-brand-primary">
              <ShieldCheck size={14} />
              <span className="text-[11px] font-medium">Inspected</span>
            </div>
            <div className="flex items-center gap-1.5 text-brand-subtle group-hover:text-brand-primary transition-colors text-[12px] font-medium">
              {sold ? 'View details' : reserved ? 'Reserved' : 'View details'}
              <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
