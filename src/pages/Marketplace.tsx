import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Grid, List as ListIcon, ArrowUpRight, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';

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
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || 'All');
  const [selectedSource, setSelectedSource] = useState(searchParams.get('source') || 'All');
  const [selectedCondition, setSelectedCondition] = useState(searchParams.get('condition') || 'All');
  const [selectedFuel, setSelectedFuel] = useState(searchParams.get('fuel') || 'All');
  const [minPrice, setMinPrice] = useState(searchParams.get('min') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max') || '');
  const [yearFrom, setYearFrom] = useState(searchParams.get('yearFrom') || '');
  const [yearTo, setYearTo] = useState(searchParams.get('yearTo') || '');
  const [maxMileage, setMaxMileage] = useState(searchParams.get('maxKm') || '');
  const [sort, setSort] = useState<SortKey>((searchParams.get('sort') as SortKey) || 'newest');
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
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

  // The selected filters live in the address bar, so a shared link keeps them.
  useEffect(() => {
    const next = new URLSearchParams();
    if (search) next.set('q', search);
    if (selectedBrand !== 'All') next.set('brand', selectedBrand);
    if (selectedSource !== 'All') next.set('source', selectedSource);
    if (selectedCondition !== 'All') next.set('condition', selectedCondition);
    if (selectedFuel !== 'All') next.set('fuel', selectedFuel);
    if (minPrice) next.set('min', minPrice);
    if (maxPrice) next.set('max', maxPrice);
    if (yearFrom) next.set('yearFrom', yearFrom);
    if (yearTo) next.set('yearTo', yearTo);
    if (maxMileage) next.set('maxKm', maxMileage);
    if (sort !== 'newest') next.set('sort', sort);
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    search, selectedBrand, selectedSource, selectedCondition, selectedFuel,
    minPrice, maxPrice, yearFrom, yearTo, maxMileage, sort,
  ]);

  const filteredVehicles = useMemo(() => {
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Number.POSITIVE_INFINITY;
    const from = yearFrom ? Number(yearFrom) : 0;
    const to = yearTo ? Number(yearTo) : Number.POSITIVE_INFINITY;
    const km = maxMileage ? Number(maxMileage) : Number.POSITIVE_INFINITY;
    const term = search.trim().toLowerCase();

    return vehicles.filter(v => {
      const matchesSearch =
        !term ||
        String(v.name || '').toLowerCase().includes(term) ||
        String(v.brand || '').toLowerCase().includes(term) ||
        String(v.model || '').toLowerCase().includes(term);
      const matchesBrand = selectedBrand === 'All' || v.brand === selectedBrand;
      const matchesSource = selectedSource === 'All' || v.sourceCountry === selectedSource;
      const matchesCondition = selectedCondition === 'All' || v.condition === selectedCondition;
      const matchesFuel = selectedFuel === 'All' || v.fuelType === selectedFuel;
      const price = priceOf(v);
      const matchesPrice = price >= min && price <= max;
      const year = Number(v.year) || 0;
      const matchesYear = year >= from && year <= to;
      const matchesMileage = (Number(v.mileage) || 0) <= km;

      return (
        matchesSearch && matchesBrand && matchesSource && matchesCondition &&
        matchesFuel && matchesPrice && matchesYear && matchesMileage
      );
    });
  }, [
    search, selectedBrand, selectedSource, selectedCondition, selectedFuel,
    minPrice, maxPrice, yearFrom, yearTo, maxMileage, vehicles,
  ]);

  const brands = useMemo(() => {
    const fromVehicles = vehicles.map(v => v.brand).filter(Boolean);
    return ['All', ...Array.from(new Set([...BRANDS, ...fromVehicles])).sort()];
  }, [vehicles]);

  const fuels = useMemo(() => {
    const fromVehicles = vehicles.map(v => v.fuelType).filter(Boolean);
    return ['All', ...Array.from(new Set(fromVehicles)).sort()];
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
  }, [search, selectedBrand, selectedSource, selectedCondition, selectedFuel, minPrice, maxPrice, yearFrom, yearTo, maxMileage, sort]);

  const clearAll = () => {
    setSearch('');
    setSelectedBrand('All');
    setSelectedSource('All');
    setSelectedCondition('All');
    setSelectedFuel('All');
    setMinPrice('');
    setMaxPrice('');
    setYearFrom('');
    setYearTo('');
    setMaxMileage('');
  };

  const activeChips: { key: string; label: string; clear: () => void }[] = [];
  if (search) activeChips.push({ key: 'q', label: `“${search}”`, clear: () => setSearch('') });
  if (selectedBrand !== 'All') activeChips.push({ key: 'brand', label: selectedBrand, clear: () => setSelectedBrand('All') });
  if (selectedSource !== 'All') activeChips.push({ key: 'source', label: selectedSource, clear: () => setSelectedSource('All') });
  if (selectedCondition !== 'All') activeChips.push({ key: 'condition', label: selectedCondition, clear: () => setSelectedCondition('All') });
  if (selectedFuel !== 'All') activeChips.push({ key: 'fuel', label: selectedFuel, clear: () => setSelectedFuel('All') });
  if (minPrice) activeChips.push({ key: 'min', label: `From $${Number(minPrice).toLocaleString()}`, clear: () => setMinPrice('') });
  if (maxPrice) activeChips.push({ key: 'max', label: `To $${Number(maxPrice).toLocaleString()}`, clear: () => setMaxPrice('') });
  if (yearFrom) activeChips.push({ key: 'yearFrom', label: `Year ${yearFrom}+`, clear: () => setYearFrom('') });
  if (yearTo) activeChips.push({ key: 'yearTo', label: `Year to ${yearTo}`, clear: () => setYearTo('') });
  if (maxMileage) activeChips.push({ key: 'km', label: `Under ${Number(maxMileage).toLocaleString()} km`, clear: () => setMaxMileage('') });

  const extraFilterCount = [
    selectedFuel !== 'All', minPrice, maxPrice, yearFrom, yearTo, maxMileage,
  ].filter(Boolean).length;

  return (
    <div className="pb-24 bg-brand-bg min-h-screen">
      <PageHero
        eyebrow="Available now"
        crumb="Fleet"
        title="The fleet"
        subtitle="Every car here is inspected and ready to ship. Cannot see what you want? We can source it."
        padding="compact"
      />

      <div className="max-w-7xl mx-auto px-6 md:px-8 pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 text-brand-subtle text-sm mb-6">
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
                  <option key={option.value} value={option.value} className="bg-brand-surface">{option.label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-line bg-brand-surface p-1">
            <button
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`rounded-md p-2 transition-colors ${viewMode === 'grid' ? 'bg-brand-primary text-white' : 'text-brand-subtle hover:text-brand-ink'}`}
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`rounded-md p-2 transition-colors ${viewMode === 'list' ? 'bg-brand-primary text-white' : 'text-brand-subtle hover:text-brand-ink'}`}
            >
              <ListIcon size={16} />
            </button>
          </div>
        </div>

        {/* Filter panel */}
        <div className="rounded-2xl border border-line bg-brand-surface p-5 md:p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-subtle" size={17} />
              <input
                type="text"
                placeholder="Search model or brand…"
                className="input-soft !pl-11"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select className="input-soft" value={selectedBrand} onChange={(e) => setSelectedBrand(e.target.value)}>
              {brands.map(brand => <option key={brand} value={brand} className="bg-brand-surface">{brand === 'All' ? 'All brands' : brand}</option>)}
            </select>

            <select className="input-soft" value={selectedSource} onChange={(e) => setSelectedSource(e.target.value)}>
              <option value="All" className="bg-brand-surface">All sources</option>
              {SOURCE_COUNTRIES.map(country => <option key={country} value={country} className="bg-brand-surface">{country}</option>)}
            </select>

            <select className="input-soft" value={selectedCondition} onChange={(e) => setSelectedCondition(e.target.value)}>
              <option value="All" className="bg-brand-surface">All conditions</option>
              {CONDITIONS.map(condition => <option key={condition} value={condition} className="bg-brand-surface">{condition}</option>)}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setShowMoreFilters(v => !v)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary transition-colors hover:text-brand-primary-strong"
              aria-expanded={showMoreFilters}
            >
              <SlidersHorizontal size={15} />
              {showMoreFilters ? 'Hide price and detail filters' : 'Price, year and details'}
              {extraFilterCount > 0 && (
                <span className="rounded-full bg-primary-tint px-2 py-0.5 text-[11px] font-semibold text-brand-primary-strong">
                  {extraFilterCount}
                </span>
              )}
            </button>
            {activeChips.length > 0 && (
              <button onClick={clearAll} className="text-sm font-medium text-brand-subtle transition-colors hover:text-brand-danger">
                Clear all
              </button>
            )}
          </div>

          {showMoreFilters && (
            <div className="mt-4 grid grid-cols-1 gap-4 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-5">
              <label className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-subtle">Min price (USD)</span>
                <input
                  type="number"
                  min={0}
                  placeholder="0"
                  className="input-soft"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </label>
              <label className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-subtle">Max price (USD)</span>
                <input
                  type="number"
                  min={0}
                  placeholder="Any"
                  className="input-soft"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </label>
              <label className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-subtle">Year from</span>
                <input
                  type="number"
                  placeholder="2015"
                  className="input-soft"
                  value={yearFrom}
                  onChange={(e) => setYearFrom(e.target.value)}
                />
              </label>
              <label className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-subtle">Year to</span>
                <input
                  type="number"
                  placeholder="2026"
                  className="input-soft"
                  value={yearTo}
                  onChange={(e) => setYearTo(e.target.value)}
                />
              </label>
              <label className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-subtle">Max mileage (km)</span>
                <input
                  type="number"
                  min={0}
                  placeholder="Any"
                  className="input-soft"
                  value={maxMileage}
                  onChange={(e) => setMaxMileage(e.target.value)}
                />
              </label>
              <label className="space-y-1.5 sm:col-span-2 lg:col-span-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-subtle">Fuel type</span>
                <select className="input-soft" value={selectedFuel} onChange={(e) => setSelectedFuel(e.target.value)}>
                  {fuels.map(fuel => (
                    <option key={fuel} value={fuel} className="bg-brand-surface">
                      {fuel === 'All' ? 'All fuel types' : fuel}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          {activeChips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {activeChips.map(chip => (
                <button
                  key={chip.key}
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-dark px-3 py-1 text-xs font-medium text-brand-ink transition-colors hover:border-line-strong"
                >
                  {chip.label}
                  <X size={12} className="text-brand-subtle" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Vehicle Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-line bg-brand-surface overflow-hidden animate-pulse">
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
                    className="group flex flex-col sm:flex-row gap-4 overflow-hidden rounded-xl border border-line bg-brand-surface transition-colors hover:border-brand-primary"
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
                        <span className="absolute left-3 top-3 rounded bg-brand-dark px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                          New arrival
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-brand-ink">{v.name}</h3>
                          <p className="mt-1 text-xs text-brand-subtle">
                            {v.year} · {v.fuelType} · {Number(v.mileage || 0).toLocaleString()} km
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-semibold text-brand-primary">${priceOf(v).toLocaleString()}</p>
                          {v.availabilityStatus && v.availabilityStatus !== 'Available' && (
                            <p className="text-[10px] uppercase tracking-wider text-brand-subtle">{v.availabilityStatus}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between border-t border-line pt-3">
                        <span className="flex items-center gap-1.5 text-xs text-brand-primary">
                          <ShieldCheck size={13} /> Inspected
                        </span>
                        <span className="flex items-center gap-1 text-xs font-medium text-brand-subtle group-hover:text-brand-primary transition-colors">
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
              <Search size={28} className="text-brand-subtle" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-semibold text-brand-ink">Nothing matches just yet</h3>
              <p className="text-sm text-brand-subtle">Try a different filter, or tell us what you’re after.</p>
            </div>
            <button onClick={clearAll} className="btn-premium">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
