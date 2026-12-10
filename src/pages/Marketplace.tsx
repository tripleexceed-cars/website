import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Grid, List as ListIcon } from 'lucide-react';

import { supabaseService } from '../lib/supabaseService';
import VehicleCard from '../components/marketplace/VehicleCard';
import PageHero from '../components/common/PageHero';
import { SOURCE_COUNTRIES, BRANDS, CONDITIONS } from '../constants';

export default function Marketplace() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedSource, setSelectedSource] = useState('All');
  const [selectedCondition, setSelectedCondition] = useState('All');
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  const brands = useMemo(() => ['All', ...BRANDS.sort()], []);

  return (
    <div className="pb-24 bg-brand-black min-h-screen">
      <PageHero
        eyebrow="Available now"
        crumb="Fleet"
        title="The fleet"
        subtitle="Every car here is inspected and ready to ship. Cannot see what you want? We can source it."
        padding="compact"
        bgImage="https://images.unsplash.com/photo-1552519507-da3b1414fced?auto=format&fit=crop&w=1600"
      />

      <div className="max-w-7xl mx-auto px-6 md:px-8 pt-10">
        <div className="flex items-center justify-end gap-4 text-brand-silver text-sm mb-8">
          <span>{filteredVehicles.length} {filteredVehicles.length === 1 ? 'vehicle' : 'vehicles'}</span>
          <div className="h-4 w-px bg-surface-dark" />
          <button className="text-brand-gold"><Grid size={18} /></button>
          <button className="hover:text-brand-gold transition-colors"><ListIcon size={18} /></button>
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
        ) : filteredVehicles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredVehicles.map(vehicle => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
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
