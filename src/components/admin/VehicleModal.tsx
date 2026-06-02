import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabaseService } from '../../lib/supabaseService';
import { X, Package, DollarSign, Image as ImageIcon, FileText, Check } from 'lucide-react';

interface VehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (vehicle: any) => Promise<void>;
  vehicle?: any | null;
}

const PREDEFINED_FEATURES = [
  'Autopilot / Advanced ADAS',
  'Panoramic Roof',
  'Massage Seats',
  'Night Vision',
  'Burmester Audio',
  'Float Mode',
  'Tank Turn',
  'Active Suspension',
  'Bespoke Interior',
  'Armored Specs',
  'Carbon Fiber Trim',
  'Rear Entertainment System'
];

export default function VehicleModal({ isOpen, onClose, onSave, vehicle }: VehicleModalProps) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(2026);
  const [priceUSD, setPriceUSD] = useState<number | ''>('');
  const [promoPriceUSD, setPromoPriceUSD] = useState<number | ''>('');
  const [condition, setCondition] = useState('Brand New');
  const [sourceCountry, setSourceCountry] = useState('USA');
  const [mileage, setMileage] = useState<number | ''>(0);
  const [fuelType, setFuelType] = useState('Pure Electric (EV)');
  const [engineCapacity, setEngineCapacity] = useState('');
  const [color, setColor] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState('Available');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showFeaturesDropdown, setShowFeaturesDropdown] = useState(false);

  useEffect(() => {
    if (vehicle) {
      setName(vehicle.name || '');
      setBrand(vehicle.brand || '');
      setModel(vehicle.model || '');
      setYear(vehicle.year || 2026);
      setPriceUSD(vehicle.priceUSD || '');
      setPromoPriceUSD(vehicle.promoPriceUSD || '');
      setCondition(vehicle.condition || 'Brand New');
      setSourceCountry(vehicle.sourceCountry || 'USA');
      setMileage(vehicle.mileage || 0);
      setFuelType(vehicle.fuelType || 'Pure Electric (EV)');
      setEngineCapacity(vehicle.engineCapacity || '');
      setColor(vehicle.colors ? vehicle.colors[0] : '');
      setAvailabilityStatus(vehicle.availabilityStatus || 'Available');
      setSelectedFeatures(vehicle.selectedFeatures || []);
      setDescription(vehicle.description || '');
      setImageUrls(vehicle.images || []);
    } else {
      setName('');
      setBrand('');
      setModel('');
      setYear(2026);
      setPriceUSD('');
      setPromoPriceUSD('');
      setCondition('Brand New');
      setSourceCountry('USA');
      setMileage(0);
      setFuelType('Pure Electric (EV)');
      setEngineCapacity('');
      setColor('');
      setAvailabilityStatus('Available');
      setSelectedFeatures([]);
      setDescription('');
      setImageUrls([]);
    }
  }, [vehicle, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files: File[] = Array.from(e.target.files);
    if (!files.length) return;

    if (imageUrls.length + files.length > 6) {
      alert('You can only upload up to 6 images.');
      return;
    }

    setIsUploading(true);

    try {
      const uploadedUrls = await Promise.all(
        files.map(async (file) => {
          if (file.size > 5 * 1024 * 1024) {
            alert(`File ${file.name} exceeds 5MB limit.`);
            return null;
          }
          return await supabaseService.uploadImage(file);
        })
      );

      const validUrls = uploadedUrls.filter(url => url !== null) as string[];
      
      setImageUrls(prev => {
        const newUrls = [...prev, ...validUrls];
        return newUrls.slice(0, 6);
      });
    } catch (err) {
      console.error(err);
      alert('Failed to upload image. Please check your internet connection or file size.');
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (indexToRemove: number) => {
    setImageUrls(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const toggleFeature = (feature: string) => {
    if (selectedFeatures.includes(feature)) {
      setSelectedFeatures(selectedFeatures.filter(f => f !== feature));
    } else {
      setSelectedFeatures([...selectedFeatures, feature]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploading) {
      alert('Please wait for images to finish uploading.');
      return;
    }
    setLoading(true);
    try {
      await onSave({
        id: vehicle?.id,
        name: name || `${brand} ${model}`,
        brand: brand || name.split(' ')[0],
        model: model || name.split(' ').slice(1).join(' '),
        year: Number(year),
        priceUSD: Number(priceUSD),
        promoPriceUSD: promoPriceUSD ? Number(promoPriceUSD) : null,
        condition,
        sourceCountry,
        mileage: Number(mileage),
        fuelType,
        engineCapacity: engineCapacity || 'N/A',
        colors: color ? [color] : [],
        availabilityStatus,
        selectedFeatures,
        description,
        images: imageUrls.length > 0 ? imageUrls : ['https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&q=80&w=1200']
      });
      onClose();
    } catch (err: any) {
      console.error(err);
      alert(`Failed to save asset protocol: ${err?.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="luxury-glass p-8 max-w-2xl w-full relative border border-brand-gold/30 my-8 space-y-6"
        >
          <div className="flex justify-between items-center pb-4 border-b border-brand-white/10">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="w-4 h-[1px] bg-brand-gold" />
                <span className="text-brand-gold uppercase tracking-[0.3em] text-[9px] font-bold">Asset Registry</span>
              </div>
              <h3 className="text-2xl font-display font-medium text-brand-white">
                {vehicle ? 'Modify Fleet Asset' : 'Onboard New Asset'}
              </h3>
            </div>
            <button 
              onClick={onClose}
              className="p-2 text-brand-white/40 hover:text-brand-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Display Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Rolls-Royce Spectre" 
                  value={name} 
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-brand-white/5 border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none uppercase tracking-wider"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Brand</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Rolls-Royce" 
                  value={brand} 
                  onChange={e => setBrand(e.target.value)}
                  className="w-full bg-brand-white/5 border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Model</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Spectre" 
                  value={model} 
                  onChange={e => setModel(e.target.value)}
                  className="w-full bg-brand-white/5 border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Model Year</label>
                <input 
                  type="number" 
                  required
                  value={year} 
                  onChange={e => setYear(Number(e.target.value))}
                  className="w-full bg-brand-white/5 border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Valuation (USD)</label>
                <input 
                  type="number" 
                  required
                  placeholder="95000" 
                  value={priceUSD} 
                  onChange={e => setPriceUSD(Number(e.target.value))}
                  className="w-full bg-brand-white/5 border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Promo Price (USD) [Optional]</label>
                <input 
                  type="number" 
                  placeholder="88000" 
                  value={promoPriceUSD} 
                  onChange={e => setPromoPriceUSD(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-brand-white/5 border border-brand-gold/30 p-3.5 text-xs text-brand-white focus:border-brand-gold outline-none font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Condition</label>
                <select 
                  value={condition} 
                  onChange={e => setCondition(e.target.value)}
                  className="w-full bg-[#151515] border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none uppercase tracking-wider"
                >
                  <option value="Brand New">Brand New</option>
                  <option value="Pristine Used">Pristine Used</option>
                  <option value="Certified Pre-Owned">Certified Pre-Owned</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Availability Status</label>
                <select 
                  value={availabilityStatus} 
                  onChange={e => setAvailabilityStatus(e.target.value)}
                  className="w-full bg-[#151515] border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none uppercase tracking-wider"
                >
                  <option value="Available">Available</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Global Hub Source</label>
                <select 
                  value={sourceCountry} 
                  onChange={e => setSourceCountry(e.target.value)}
                  className="w-full bg-[#151515] border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none uppercase tracking-wider"
                >
                  <option value="USA">USA / Houston Hub</option>
                  <option value="China">China / Shenzhen Hub</option>
                  <option value="Europe">Europe / Frankfurt Hub</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Propulsion Type</label>
                <select 
                  value={fuelType} 
                  onChange={e => setFuelType(e.target.value)}
                  className="w-full bg-[#151515] border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none uppercase tracking-wider"
                >
                  <option value="Pure Electric (EV)">Pure Electric (EV)</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="High-Output V8 / V12">High-Output V8 / V12</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Engine Capacity / Liters</label>
                <input 
                  type="text" 
                  placeholder="e.g. 2.0L Turbo" 
                  value={engineCapacity} 
                  onChange={e => setEngineCapacity(e.target.value)}
                  className="w-full bg-brand-white/5 border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Mileage (KM)</label>
                <input 
                  type="number" 
                  value={mileage} 
                  onChange={e => setMileage(Number(e.target.value))}
                  className="w-full bg-brand-white/5 border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Color</label>
                <input 
                  type="text" 
                  placeholder="e.g. Obsidian Black" 
                  value={color} 
                  onChange={e => setColor(e.target.value)}
                  className="w-full bg-brand-white/5 border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none font-mono"
                />
              </div>

              <div className="space-y-2 md:col-span-2 relative">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Key Functionalities</label>
                <div 
                  className="w-full bg-brand-white/5 border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none cursor-pointer flex justify-between items-center"
                  onClick={() => setShowFeaturesDropdown(!showFeaturesDropdown)}
                >
                  <span className={selectedFeatures.length === 0 ? 'text-brand-white/40' : ''}>
                    {selectedFeatures.length > 0 ? `${selectedFeatures.length} capabilities selected` : 'Select key functionalities...'}
                  </span>
                </div>
                {showFeaturesDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-[#1a1a1a] border border-brand-gold/30 shadow-2xl max-h-48 overflow-y-auto">
                    {PREDEFINED_FEATURES.map((feature) => (
                      <div 
                        key={feature} 
                        className="flex items-center px-4 py-3 hover:bg-brand-white/5 cursor-pointer"
                        onClick={() => toggleFeature(feature)}
                      >
                        <div className={`w-4 h-4 mr-3 border flex items-center justify-center transition-colors ${selectedFeatures.includes(feature) ? 'bg-brand-gold border-brand-gold text-brand-black' : 'border-brand-white/20'}`}>
                          {selectedFeatures.includes(feature) && <Check size={12} />}
                        </div>
                        <span className="text-xs text-brand-white/80">{feature}</span>
                      </div>
                    ))}
                  </div>
                )}
                {selectedFeatures.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {selectedFeatures.map(f => (
                      <div key={f} className="px-3 py-1 bg-brand-white/10 text-[9px] uppercase tracking-widest text-brand-gold font-bold rounded-full flex items-center gap-2">
                        {f}
                        <button type="button" onClick={() => toggleFeature(f)} className="hover:text-brand-white">
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Asset Images (Max 6)</label>
                
                {imageUrls.length === 0 ? (
                  <label className="cursor-pointer border-2 border-dashed border-brand-white/10 hover:border-brand-gold/50 p-6 text-center rounded-xl bg-brand-white/5 transition-colors group block relative">
                    {isUploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent animate-spin rounded-full" />
                        <span className="text-xs text-brand-gold font-bold uppercase tracking-widest">Uploading...</span>
                      </div>
                    ) : (
                      <>
                        <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" disabled={isUploading} />
                        <div className="flex flex-col items-center gap-2">
                          <ImageIcon size={28} className="text-brand-gold group-hover:scale-110 transition-transform" />
                          <span className="text-xs text-brand-white font-bold uppercase tracking-widest">Browse Local Device</span>
                          <span className="text-[10px] text-brand-silver">Supports PNG, JPG, WEBP (up to 5MB). You can select multiple files.</span>
                        </div>
                      </>
                    )}
                  </label>
                ) : (
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                    {imageUrls.map((url, idx) => (
                      <div key={idx} className="aspect-square rounded-xl overflow-hidden border border-brand-gold/30 flex-shrink-0 relative group">
                        <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            type="button" 
                            onClick={() => removeImage(idx)} 
                            className="text-red-500 hover:text-red-400 p-2"
                          >
                            <X size={20} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {imageUrls.length < 6 && (
                      <label className="aspect-square rounded-xl border-2 border-dashed border-brand-white/10 hover:border-brand-gold/50 flex flex-col items-center justify-center cursor-pointer transition-colors bg-brand-white/5 group relative">
                        {isUploading ? (
                          <div className="w-6 h-6 border-2 border-brand-gold border-t-transparent animate-spin rounded-full" />
                        ) : (
                          <>
                            <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" disabled={isUploading} />
                            <div className="w-10 h-10 rounded-full border border-brand-gold/30 flex items-center justify-center group-hover:bg-brand-gold/10 transition-colors">
                              <span className="text-brand-gold text-2xl font-light mb-1">+</span>
                            </div>
                            <span className="text-[9px] uppercase tracking-widest text-brand-white/50 mt-2 font-bold">Add Photo</span>
                          </>
                        )}
                      </label>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Executive Summary / Description</label>
                <textarea 
                  rows={3} 
                  placeholder="Engineering specifications and bespoke features..."
                  value={description} 
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-brand-white/5 border border-brand-white/5 p-3.5 text-xs text-brand-white focus:border-brand-gold/50 outline-none"
                />
              </div>
            </div>

            <div className="flex gap-4 pt-6 border-t border-brand-white/10">
              <button 
                type="button" 
                onClick={onClose}
                className="flex-1 py-4 border border-brand-white/10 text-brand-white/60 text-xs uppercase tracking-widest font-bold hover:border-brand-white/30 transition-colors"
              >
                Abort
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="flex-1 btn-premium-filled py-4 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2"
              >
                {loading ? 'Executing...' : (vehicle ? 'Update Fleet Asset' : 'Commit New Asset')}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
