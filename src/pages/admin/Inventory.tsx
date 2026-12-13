import { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, Search, Filter, 
  ChevronRight, LayoutGrid, List as ListIcon,
  Shield, Package, Copy
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabaseService } from '../../lib/supabaseService';
import VehicleModal from '../../components/admin/VehicleModal';

export default function AdminInventory() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal State
  const [selectedVehicle, setSelectedVehicle] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [migrationProgress, setMigrationProgress] = useState<{ current: number; total: number; name: string } | null>(null);
  const [migrationResult, setMigrationResult] = useState<string | null>(null);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const data = await supabaseService.getVehicles();
        setVehicles(data);
      } catch (err) {
        setVehicles([]);
      } finally {
        setLoading(false);
      }
    };
    fetchVehicles();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      try {
        await supabaseService.deleteVehicle(id);
        setVehicles(prev => prev.filter(v => v.id !== id));
      } catch (err: any) {
        console.error(err);
        alert(`Delete failed: ${err?.message || err}`);
      }
    }
  };

  const handleSaveVehicle = async (vehicleData: any) => {
    const saved = await supabaseService.saveVehicle(vehicleData);
    setVehicles(prev => {
      const exists = prev.some(v => v.id === saved.id);
      if (exists) {
        return prev.map(v => v.id === saved.id ? saved : v);
      } else {
        return [saved, ...prev];
      }
    });
  };

  const handleDuplicate = async (vehicle: any) => {
    try {
      const saved = await supabaseService.saveVehicle({
        ...vehicle,
        id: undefined,
        name: `${vehicle.name} (copy)`,
        isFeatured: false,
        isNewArrival: false,
        isPublished: false
      });
      setVehicles(prev => [saved, ...prev]);
    } catch (err: any) {
      alert(`Could not duplicate this car: ${err?.message || err}`);
    }
  };

  const handleMigrateImages = async () => {
    if (!window.confirm('Move all legacy images to Supabase Storage? This runs once and may take a minute.')) {
      return;
    }

    setMigrating(true);
    setMigrationResult(null);

    try {
      const result = await supabaseService.migrateVehicleImages(setMigrationProgress);
      const fresh = await supabaseService.getVehicles(true);
      setVehicles(fresh);
      setMigrationResult(
        `Migrated ${result.migrated} of ${result.total} vehicles and uploaded ${result.uploaded} images.` +
        (result.failed ? ` ${result.failed} items failed, see the console for details.` : '')
      );
    } catch (err: any) {
      setMigrationResult(`Migration failed: ${err?.message || err}`);
    } finally {
      setMigrating(false);
      setMigrationProgress(null);
    }
  };

  const hasLegacyImages = vehicles.some(v =>
    (v.images || []).some((img: string) => typeof img === 'string' && img.startsWith('data:'))
  );

  return (
    <div className="min-h-screen bg-brand-bg pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <span className="w-8 h-[1px] bg-brand-primary" />
              <span className="text-brand-primary uppercase tracking-[0.12em] text-[10px] font-bold">Asset Management</span>
            </div>
            <h1 className="text-4xl font-display font-medium">Fleet Inventory</h1>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => { setSelectedVehicle(null); setIsModalOpen(true); }}
              className="btn-premium-filled py-3 px-8 flex items-center gap-3"
            >
              <Plus size={18} />
              Add Asset
            </button>
          </div>
        </div>

        {hasLegacyImages && (
          <div className="rounded-xl border border-line bg-brand-surface p-5 md:p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-tint text-brand-primary flex items-center justify-center flex-shrink-0">
                <Package size={20} />
              </div>
              <div>
                <p className="font-semibold text-brand-ink">Speed up the fleet page</p>
                <p className="text-sm text-brand-subtle mt-1 max-w-2xl">
                  Some cars still store their photos inside the database. Move them to Supabase Storage once and
                  the fleet listing will load from small image URLs instead of megabytes of base64 text.
                </p>
              </div>
            </div>
            <button
              onClick={handleMigrateImages}
              disabled={migrating}
              className="btn-premium-filled shrink-0 disabled:opacity-60"
            >
              {migrating ? 'Migrating...' : 'Migrate images'}
            </button>
          </div>
        )}

        {(migrating || migrationResult) && (
          <div className="mb-8 rounded-xl border border-line bg-brand-surface px-5 py-4 text-sm text-brand-subtle">
            {migrating && migrationProgress
              ? `Moving ${migrationProgress.current} of ${migrationProgress.total}: ${migrationProgress.name}`
              : migrationResult}
          </div>
        )}

        {/* Controls */}
        <div className="px-6 mb-8 border border-line bg-brand-surface">
          <div className="flex items-center justify-between gap-4">
            <div>
              <Search className="text-brand-subtle text-sm" size={16} />
              <input 
                type="text" 
                placeholder="Search by model or VIN..."
                className="w-full bg-brand-surface border border-line py-3 px-4 text-xs tracking-wider uppercase focus:outline-none focus:border-brand-primary transition-colors text-brand-ink"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 text-[10px] uppercase tracking-wider font-bold text-brand-subtle hover:text-brand-primary transition-all flex items-center gap-2">
                <Filter size={14} /> Filter
              </button>
              <div className="flex bg-brand-surface p-1 border border-line">
                <button className="p-2 bg-brand-primary text-brand-bg"><LayoutGrid size={16} /></button>
                <button className="p-2 text-brand-subtle"><ListIcon size={16} /></button>
              </div>
            </div>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="py-32 flex justify-center">
            <div className="w-12 h-12 border-2 border-brand-primary border-t-transparent animate-spin rounded-full" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.filter(v => v.name.toLowerCase().includes(search.toLowerCase())).map((vehicle) => (
              <div key={vehicle.id} className="rounded-xl border border-line bg-brand-surface overflow-hidden group">
                <div className="aspect-[16/10] overflow-hidden relative">
                  <img src={vehicle.images?.[0]} alt={vehicle.name} className="w-full h-full object-cover" />
                  <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
                    {vehicle.isFeatured && (
                      <span className="rounded-md bg-brand-primary px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">Featured</span>
                    )}
                    {vehicle.isNewArrival && (
                      <span className="rounded-md bg-brand-dark px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">New arrival</span>
                    )}
                    {vehicle.availabilityStatus && vehicle.availabilityStatus !== 'Available' && (
                      <span className="rounded-md bg-brand-danger px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">{vehicle.availabilityStatus}</span>
                    )}
                    {vehicle.isPublished === false && (
                      <span className="rounded-md bg-slate-800 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">Draft</span>
                    )}
                  </div>
                  <div className="absolute top-4 right-4 flex gap-2 z-10">
                    <button 
                      onClick={() => { setSelectedVehicle(vehicle); setIsModalOpen(true); }}
                      className="p-2 bg-brand-bg text-brand-primary hover:bg-brand-primary hover:text-white transition-all"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDuplicate(vehicle)}
                      className="p-2 bg-brand-bg text-brand-ink hover:bg-brand-primary hover:text-white transition-all"
                      aria-label={`Duplicate ${vehicle.name}`}
                    >
                      <Copy size={14} />
                    </button>
                    <button 
                      onClick={() => handleDelete(vehicle.id)}
                      className="p-2 bg-brand-bg text-red-600 hover:bg-red-500 hover:text-white transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-display font-medium text-brand-ink">{vehicle.name}</h3>
                      <p className="text-[10px] text-brand-subtle uppercase tracking-wider">{vehicle.id}</p>
                    </div>
                    <div className="text-right">
                      {vehicle.promoPriceUSD ? (
                        <>
                          <span className="text-brand-subtle line-through text-xs mr-2">${vehicle.priceUSD?.toLocaleString()}</span>
                          <span className="text-brand-primary font-bold">${vehicle.promoPriceUSD?.toLocaleString()}</span>
                        </>
                      ) : (
                        <span className="text-brand-primary font-bold">${vehicle.priceUSD?.toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="pt-3 border-t border-line flex justify-between items-center">
                    <div className="flex items-center gap-2 text-brand-primary">
                      <Shield size={12} />
                      <span className="text-[9px] uppercase tracking-wider font-bold">Verified Status</span>
                    </div>
                    <span className="text-[9px] text-brand-subtle uppercase tracking-wider">Added {new Date().toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}