import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowLeftRight, Check, X } from 'lucide-react';

import { supabaseService } from '../lib/supabaseService';
import { useCompare } from '../contexts/CompareContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import PageHero from '../components/common/PageHero';

const priceOf = (v: any) => Number(v.promoPriceUSD) || Number(v.priceUSD) || 0;

type Row = {
  label: string;
  value: (vehicle: any) => string;
  highlight?: boolean;
};

export default function Compare() {
  const [searchParams] = useSearchParams();
  const { items, remove, clear } = useCompare();
  const { config } = useSiteConfig();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const idsFromUrl = useMemo(() => {
    const raw = searchParams.get('ids');
    return raw ? raw.split(',').map(id => id.trim()).filter(Boolean) : [];
  }, [searchParams]);

  const wantedIds = idsFromUrl.length > 0 ? idsFromUrl : items.map(item => item.id);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      setLoading(true);
      try {
        const results = await Promise.all(
          wantedIds.slice(0, 3).map(async (id) => {
            try {
              return await supabaseService.getVehicleById(id);
            } catch (_) {
              return null;
            }
          })
        );
        if (alive) setVehicles(results.filter(Boolean));
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantedIds.join(',')]);

  const months = config.estimateMonths > 0 ? config.estimateMonths : 60;

  const rows: Row[] = [
    { label: 'Price', value: (v) => (v.promoPriceUSD ? `$${priceOf(v).toLocaleString()}` : `$${priceOf(v).toLocaleString()}`), highlight: true },
    {
      label: 'Monthly estimate',
      value: (v) =>
        config.estimateEnabled
          ? `≈ $${Math.round((priceOf(v) - Math.round(priceOf(v) * 0.2)) / months).toLocaleString()}/mo`
          : '—',
    },
    { label: 'Model year', value: (v) => String(v.year || '—') },
    { label: 'Mileage', value: (v) => `${Number(v.mileage || 0).toLocaleString()} km` },
    { label: 'Fuel', value: (v) => v.fuelType || '—' },
    { label: 'Engine', value: (v) => v.engineCapacity || '—' },
    { label: 'Condition', value: (v) => v.condition || '—' },
    { label: 'Origin', value: (v) => v.sourceCountry || '—' },
    { label: 'Colour', value: (v) => v.colors?.[0] || '—' },
    { label: 'Status', value: (v) => v.availabilityStatus || 'Available' },
    { label: 'Features', value: (v) => `${(v.selectedFeatures || []).length} listed` },
  ];

  return (
    <div className="min-h-screen bg-brand-bg pb-24">
      <PageHero
        eyebrow="Side by side"
        crumb="Compare"
        title="Compare your shortlist"
        subtitle="Look at the numbers next to each other before you decide."
        padding="compact"
      />

      <div className="mx-auto max-w-7xl px-6 pt-10 md:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link to="/marketplace" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-subtle transition-colors hover:text-brand-ink">
            <ArrowLeft size={15} />
            Back to the fleet
          </Link>
          {vehicles.length > 0 && (
            <button onClick={clear} className="text-sm font-medium text-brand-subtle transition-colors hover:text-brand-danger">
              Clear the comparison
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map(i => (
              <div key={i} className="h-64 animate-pulse rounded-xl border border-line bg-brand-surface" />
            ))}
          </div>
        ) : vehicles.length < 2 ? (
          <div className="rounded-2xl border border-line bg-brand-surface px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-tint text-brand-primary">
              <ArrowLeftRight size={26} />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-brand-ink">Pick at least two cars</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-subtle">
              Use the compare button on any car in the fleet. You can compare up to three cars at the same time.
            </p>
            <Link to="/marketplace" className="btn-premium-filled mt-6">
              Go to the fleet
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-separate border-spacing-0">
              <thead>
                <tr>
                  <th className="w-40 border-b border-line px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-brand-subtle">
                    Car
                  </th>
                  {vehicles.map(vehicle => (
                    <th key={vehicle.id} className="border-b border-line px-4 py-3 text-left align-top">
                      <div className="relative">
                        <button
                          onClick={() => remove(vehicle.id)}
                          className="absolute right-0 top-0 rounded p-1 text-brand-subtle transition-colors hover:text-brand-danger"
                          aria-label={`Remove ${vehicle.name}`}
                        >
                          <X size={14} />
                        </button>
                        <div className="overflow-hidden rounded-lg border border-line bg-surface-dark">
                          <img
                            src={vehicle.images?.[0] || ''}
                            alt={vehicle.name}
                            className="h-32 w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <p className="mt-3 pr-6 text-sm font-semibold leading-snug text-brand-ink">{vehicle.name}</p>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr key={row.label} className={row.highlight ? 'bg-primary-tint/40' : ''}>
                    <th className="border-b border-line px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-brand-subtle">
                      {row.label}
                    </th>
                    {vehicles.map(vehicle => (
                      <td
                        key={vehicle.id}
                        className={`border-b border-line px-4 py-3 text-sm ${row.highlight ? 'font-semibold text-brand-primary' : 'text-brand-ink'}`}
                      >
                        {row.value(vehicle)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th className="px-4 py-4" />
                  {vehicles.map(vehicle => (
                    <td key={vehicle.id} className="px-4 py-4">
                      <Link to={`/vehicle/${vehicle.id}`} className="btn-premium !px-4 !py-2 !text-xs">
                        View car
                        <Check size={13} />
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
