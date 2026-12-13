import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Grid, List as ListIcon, ArrowUpRight, ShieldCheck } from 'lucide-react';

import { supabaseService } from '../lib/supabaseService';
import VehicleCard from '../components/marketplace/VehicleCard';
import PageHero from '../components/common/PageHero';
import { SOURCE_COUNTRIES, BRANDS, CONDITIONS } from '../constants';

type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'year-desc' | 'mileage-asc';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'year-desc', label: 'Model year: newest' },
  { value: 'mileage-asc', label: 'Mileage: lowest' },
];

const priceOf = (v: any) => Number(v.promoPriceUSD) || Number(v.priceUSD) || 0;

export default function Marketplace() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedSource, setSelectedSource] = useState('All');
  const [selectedCondition, setSelectedCondition] = useState('All');
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sort, setSort] = useState<SortKey>('newest');
  const [visibleCount, setVisibleCount] = useState(9);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const data = await supabaseService.getVehiclesList();
        setVehicles(data);
      } finally {
        setLoading(false);
      }
    };
    fetchVehicles();
  }, []);

  useEffect(() => {
    const brandParam = searchParams.get('brand');
    const sourceParam = searchParams.get('source');
    const queryParam = searchParams.get('q');
    const conditionParam = searchParams.get('condition');

    if (brandParam) setSelectedBrand(brandParam);
    if (sourceParam) setSelectedSource(sourceParam);
    if (queryParam) setSearch(queryParam);
    if (conditionParam) setSelectedCondition(conditionParam);
  }, [searchParams]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => {
      const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase()) ||
                           v.brand.toLowerCase().includes(search.toLowerCase());
      const matchesBrand = selectedBrand === 'All' || v.brand === selectedBrand;
      const matchesSource = selectedSource === 'All' || v.sourceCountry === selectedSource;
      const matchesCondition = selectedCondition === 'All' || v.condition === selectedCondition;
      return matchesSearch && matchesBrand && matchesSource && matchesCondition;
    });
  }, [search, selectedBrand, selectedSource, selectedCondition, vehicles]);

  const brands = useMemo(() => {
    const fromVehicles = vehicles.map(v => v.brand).filter(Boolean);
    return ['All', ...Array.from(new Set([...BRANDS, ...fromVehicles])).sort()];
  }, [vehicles]);

  const sortedVehicles = useMemo(() => {
    const list = [...filteredVehicles];
    switch (sort) {
      case 'price-asc': return list.sort((a, b) => priceOf(a) - priceOf(b));
      case 'price-desc': return list.sort((a, b) => priceOf(b) - priceOf(a));
      case 'year-desc': return list.sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0));
      case 'mileage-asc': return list.sort((a, b) => (Number(a.mileage) || 0) - (Number(b.mileage) || 0));
      default:
        return list.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    }
  }, [filteredVehicles, sort]);

  const visibleVehicles = sortedVehicles.slice(0, visibleCount);

  useEffect(() => {
    setVisibleCount(9);
  }, [search, selectedBrand, selectedSource, selectedCondition, sort]);

  return (
    <div className="pb-24 bg-brand-black min-h-screen">
      <PageHero
        eyebrow="Available now"
        crumb="Fleet"
        title="The fleet"
        subtitle="Every car here is inspected and ready to ship. Cannot see what you want? We can source it."
        padding="compact"
      />

      <div className="max-w-7xl mx-auto px-6 md:px-8 pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 text-brand-silver text-sm mb-6">
          <div className="flex items-center gap-4">
            <span>{sortedVehicles.length} {sortedVehicles.length === 1 ? 'vehicle' : 'vehicles'}</span>
            <div className="h-4 w-px bg-surface-dark" />
            <label className="flex items-center gap-2">
              <span className="hidden sm:inline">Sort</span>
              <select
                className="input-soft !w-auto !py-2 !px-3"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
              >
                {SORT_OPTIONS.map(option => (
                  <option key={option.value} value={option.value} className="bg-brand-matte">{option.label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-line bg-brand-matte p-1">
            <button
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`rounded-md p-2 transition-colors ${viewMode === 'grid' ? 'bg-brand-gold text-white' : 'text-brand-silver hover:text-brand-white'}`}
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`rounded-md p-2 transition-colors ${viewMode === 'list' ? 'bg-brand-gold text-white' : 'text-brand-silver hover:text-brand-white'}`}
            >
              <ListIcon size={16} />
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="rounded-2xl border border-line bg-brand-matte p-5 md:p-6 mb-10 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-silver" size={17} />
            <input
              type="text"
              placeholder="Search model or brand…"
              className="input-soft !pl-11"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="input-soft"
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
          >
            {brands.map(brand => <option key={brand} value={brand} className="bg-brand-matte">{brand}</option>)}
          </select>

          <select
            className="input-soft"
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
          >
            <option value="All" className="bg-brand-matte">All sources</option>
            {SOURCE_COUNTRIES.map(country => <option key={country} value={country} className="bg-brand-matte">{country}</option>)}
          </select>

          <select
            className="input-soft"
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
          >
            <option value="All" className="bg-brand-matte">All conditions</option>
            {CONDITIONS.map(condition => <option key={condition} value={condition} className="bg-brand-matte">{condition}</option>)}
          </select>
        </div>

        {/* Vehicle Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-line bg-brand-matte overflow-hidden animate-pulse">
                <div className="aspect-[16/11] bg-surface-dark" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-3/4 rounded bg-surface-dark" />
                  <div className="h-3 w-1/2 rounded bg-surface-dark" />
                  <div className="h-3 w-2/3 rounded bg-surface-dark" />
                </div>
              </div>
            ))}
          </div>
        ) : sortedVehicles.length > 0 ? (
          <>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {visibleVehicles.map(vehicle => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {visibleVehicles.map((v: any) => (
                  <Link
                    key={v.id}
                    to={`/vehicle/${v.id}`}
                    className="group flex flex-col sm:flex-row gap-4 overflow-hidden rounded-xl border border-line bg-brand-matte transition-colors hover:border-brand-gold"
                  >
                    <div className="relative w-full shrink-0 overflow-hidden bg-surface-dark sm:w-64 aspect-[16/10] sm:aspect-auto">
                      <img
                        src={v.images?.[0] || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=800&q=80'}
                        alt={v.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {v.isNewArrival && (
                        <span className="absolute left-3 top-3 rounded bg-slate-900 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                          New arrival
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-brand-white">{v.name}</h3>
                          <p className="mt-1 text-xs text-brand-silver">
                            {v.year} · {v.fuelType} · {Number(v.mileage || 0).toLocaleString()} km
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-semibold text-brand-gold">${priceOf(v).toLocaleString()}</p>
                          {v.availabilityStatus && v.availabilityStatus !== 'Available' && (
                            <p className="text-[10px] uppercase tracking-wider text-brand-silver">{v.availabilityStatus}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between border-t border-line pt-3">
                        <span className="flex items-center gap-1.5 text-xs text-brand-gold">
                          <ShieldCheck size={13} /> Inspected
                        </span>
                        <span className="flex items-center gap-1 text-xs font-medium text-brand-silver group-hover:text-brand-gold transition-colors">
                          View details <ArrowUpRight size={13} />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {sortedVehicles.length > visibleCount && (
              <div className="mt-10 text-center">
                <button onClick={() => setVisibleCount(c => c + 9)} className="btn-premium">
                  Load more cars
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="py-24 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-surface-dark flex items-center justify-center mx-auto">
              <Search size={28} className="text-brand-silver" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-semibold text-brand-white">Nothing matches just yet</h3>
              <p className="text-sm text-brand-silver">Try a different filter, or tell us what you’re after.</p>
            </div>
            <button
              onClick={() => { setSearch(''); setSelectedBrand('All'); setSelectedSource('All'); setSelectedCondition('All'); }}
              className="btn-premium"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
