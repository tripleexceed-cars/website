import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabaseService } from '../../lib/supabaseService';
import { compressImage } from '../../utils/imageCompression';
import { parseVehicleText } from '../../utils/vehicleParser';
import { X, Package, DollarSign, Image as ImageIcon, FileText, Check, Wand2 } from 'lucide-react';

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
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [customFeature, setCustomFeature] = useState('');
  const [customSpecs, setCustomSpecs] = useState<{ label: string; value: string }[]>([]);
  const [newSpecLabel, setNewSpecLabel] = useState('');
  const [newSpecValue, setNewSpecValue] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showFeaturesDropdown, setShowFeaturesDropdown] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [autofillMessage, setAutofillMessage] = useState<string | null>(null);

  useEffect(() => {
    setPasteText('');
    setAutofillMessage(null);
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
      setIsFeatured(Boolean(vehicle.isFeatured));
      setIsNewArrival(Boolean(vehicle.isNewArrival));
      setSelectedFeatures(vehicle.selectedFeatures || []);
      setCustomSpecs(vehicle.customSpecs || []);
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
      setIsFeatured(false);
      setIsNewArrival(false);
      setSelectedFeatures([]);
      setCustomSpecs([]);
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
          const compressedFile = await compressImage(file);
          return await supabaseService.uploadImage(compressedFile);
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

  const addCustomFeature = () => {
    const value = customFeature.trim();
    if (!value) return;
    if (!selectedFeatures.includes(value)) {
      setSelectedFeatures([...selectedFeatures, value]);
    }
    setCustomFeature('');
  };

  const addCustomSpec = () => {
    const label = newSpecLabel.trim();
    const value = newSpecValue.trim();
    if (!label || !value) return;
    setCustomSpecs(prev => [...prev, { label, value }]);
    setNewSpecLabel('');
    setNewSpecValue('');
  };

  const removeCustomSpec = (index: number) => {
    setCustomSpecs(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleAutofill = () => {
    const source = pasteText.trim();
    if (!source) {
      setAutofillMessage('Paste some details about the car first.');
      return;
    }

    const parsed = parseVehicleText(source);
    let filled = 0;
    const setIf = (condition: boolean) => { if (condition) filled += 1; };

    if (parsed.name) { setName(parsed.name); setIf(true); }
    if (parsed.brand) { setBrand(parsed.brand); setIf(true); }
    if (parsed.model) { setModel(parsed.model); setIf(true); }
    if (parsed.year) { setYear(parsed.year); setIf(true); }
    if (parsed.priceUSD !== undefined) { setPriceUSD(parsed.priceUSD); setIf(true); }
    if (parsed.promoPriceUSD !== undefined) { setPromoPriceUSD(parsed.promoPriceUSD); setIf(true); }
    if (parsed.condition) { setCondition(parsed.condition); setIf(true); }
    if (parsed.sourceCountry) { setSourceCountry(parsed.sourceCountry); setIf(true); }
    if (parsed.mileage !== undefined) { setMileage(parsed.mileage); setIf(true); }
    if (parsed.fuelType) { setFuelType(parsed.fuelType); setIf(true); }
    if (parsed.engineCapacity) { setEngineCapacity(parsed.engineCapacity); setIf(true); }
    if (parsed.color) { setColor(parsed.color); setIf(true); }
    if (parsed.availabilityStatus) { setAvailabilityStatus(parsed.availabilityStatus); setIf(true); }
    if (parsed.description) { setDescription(parsed.description); setIf(true); }

    if (parsed.features.length) {
      setSelectedFeatures(prev => {
        const merged = [...prev];
        parsed.features.forEach(f => {
          if (!merged.some(existing => existing.toLowerCase() === f.toLowerCase())) merged.push(f);
        });
        return merged;
      });
      filled += 1;
    }

    if (parsed.customSpecs.length) {
      setCustomSpecs(prev => {
        const merged = [...prev];
        parsed.customSpecs.forEach(spec => {
          if (!merged.some(existing => existing.label.toLowerCase() === spec.label.toLowerCase() && existing.value.toLowerCase() === spec.value.toLowerCase())) {
            merged.push(spec);
          }
        });
        return merged;
      });
      filled += 1;
    }

    if (filled === 0) {
      setAutofillMessage('Could not detect any details. Try adding labels like "Price:", "Year:" or "Mileage:".');
    } else {
      setAutofillMessage(`Filled ${filled} section${filled === 1 ? '' : 's'} from the pasted text. Review the fields before saving.`);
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
        isFeatured,
        isNewArrival,
        selectedFeatures,
        customSpecs,
        description,
        images: imageUrls.length > 0 ? imageUrls : ['https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&q=80&w=1200']
      });
      onClose();
    } catch (err: any) {
      console.error(err);
      alert(`Could not save the vehicle: ${err?.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm sm:items-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.97, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 16 }}
          className="my-8 w-full max-w-2xl rounded-2xl border border-line bg-white shadow-xl"
        >
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
            <div>
              <h3 className="text-lg font-semibold text-brand-white">
                {vehicle ? 'Edit vehicle' : 'Add vehicle'}
              </h3>
              <p className="mt-0.5 text-sm text-brand-silver">
                {vehicle ? 'Update the listing details shown on the marketplace.' : 'Create a listing for the marketplace.'}
              </p>
            </div>
            <button 
              onClick={onClose}
              className="rounded-lg p-2 text-brand-silver transition-colors hover:bg-slate-100 hover:text-brand-white"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="custom-scrollbar max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">
            <div className="rounded-xl border border-line bg-slate-50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <Wand2 size={16} className="text-brand-gold" />
                <h4 className="text-sm font-semibold text-brand-white">Auto-fill from listing</h4>
              </div>
              <p className="mb-3 text-xs text-brand-silver">
                Paste the car's description, advert or spec sheet. We'll pick out the name, price, year, mileage, specs and features for you.
              </p>
              <textarea
                rows={4}
                placeholder={'e.g. 2024 Toyota Land Cruiser, Price: $75,000, Mileage: 12,000 km, Fuel: Petrol, Colour: White, Engine: 3.5L V6. Features: Sunroof, Leather seats...'}
                value={pasteText}
                onChange={e => { setPasteText(e.target.value); if (autofillMessage) setAutofillMessage(null); }}
                className="input-soft"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleAutofill}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-gold px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <Wand2 size={15} />
                  Auto-fill fields
                </button>
                <button
                  type="button"
                  onClick={() => { setPasteText(''); setAutofillMessage(null); }}
                  className="text-xs font-medium text-brand-silver transition-colors hover:text-brand-white"
                >
                  Clear
                </button>
              </div>
              {autofillMessage && (
                <p className="mt-2 text-xs font-medium text-brand-gold">{autofillMessage}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Display Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Rolls-Royce Spectre" 
                  value={name} 
                  onChange={e => setName(e.target.value)}
                  className="input-soft"
                />
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Brand</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Rolls-Royce" 
                  value={brand} 
                  onChange={e => setBrand(e.target.value)}
                  className="input-soft"
                />
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Model</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Spectre" 
                  value={model} 
                  onChange={e => setModel(e.target.value)}
                  className="input-soft"
                />
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Model Year</label>
                <input 
                  type="number" 
                  required
                  value={year} 
                  onChange={e => setYear(Number(e.target.value))}
                  className="input-soft font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Valuation (USD)</label>
                <input 
                  type="number" 
                  required
                  placeholder="95000" 
                  value={priceUSD} 
                  onChange={e => setPriceUSD(Number(e.target.value))}
                  className="input-soft font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Promo Price (USD) [Optional]</label>
                <input 
                  type="number" 
                  placeholder="88000" 
                  value={promoPriceUSD} 
                  onChange={e => setPromoPriceUSD(e.target.value ? Number(e.target.value) : '')}
                  className="input-soft font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Condition</label>
                <select 
                  value={condition} 
                  onChange={e => setCondition(e.target.value)}
                  className="input-soft"
                >
                  <option value="Brand New">Brand New</option>
                  <option value="Pristine Used">Pristine Used</option>
                  <option value="Certified Pre-Owned">Certified Pre-Owned</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Availability Status</label>
                <select 
                  value={availabilityStatus} 
                  onChange={e => setAvailabilityStatus(e.target.value)}
                  className="input-soft"
                >
                  <option value="Available">Available</option>
                  <option value="Reserved">Reserved</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 md:col-span-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setIsFeatured(v => !v)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${isFeatured ? 'border-brand-gold bg-gold-tint' : 'border-line bg-white hover:border-line-strong'}`}
                >
                  <span className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border ${isFeatured ? 'border-brand-gold bg-brand-gold text-white' : 'border-line-strong'}`}>
                    {isFeatured && <Check size={13} />}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-brand-white">Show as Featured</span>
                    <span className="mt-0.5 block text-xs text-brand-silver">Appears in the homepage “Featured cars” section.</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsNewArrival(v => !v)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${isNewArrival ? 'border-brand-gold bg-gold-tint' : 'border-line bg-white hover:border-line-strong'}`}
                >
                  <span className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border ${isNewArrival ? 'border-brand-gold bg-brand-gold text-white' : 'border-line-strong'}`}>
                    {isNewArrival && <Check size={13} />}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-brand-white">Mark as New Arrival</span>
                    <span className="mt-0.5 block text-xs text-brand-silver">Adds a “New arrival” badge and lists it in New arrivals.</span>
                  </span>
                </button>
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Global Hub Source</label>
                <select 
                  value={sourceCountry} 
                  onChange={e => setSourceCountry(e.target.value)}
                  className="input-soft"
                >
                  <option value="USA">USA / Houston Hub</option>
                  <option value="China">China / Shenzhen Hub</option>
                  <option value="Europe">Europe / Frankfurt Hub</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Propulsion Type</label>
                <select 
                  value={fuelType} 
                  onChange={e => setFuelType(e.target.value)}
                  className="input-soft"
                >
                  <option value="Pure Electric (EV)">Pure Electric (EV)</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="High-Output V8 / V12">High-Output V8 / V12</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Engine Capacity / Liters</label>
                <input 
                  type="text" 
                  placeholder="e.g. 2.0L Turbo" 
                  value={engineCapacity} 
                  onChange={e => setEngineCapacity(e.target.value)}
                  className="input-soft font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Mileage (KM)</label>
                <input 
                  type="number" 
                  value={mileage} 
                  onChange={e => setMileage(Number(e.target.value))}
                  className="input-soft font-mono"
                />
              </div>

              <div className="space-y-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Color</label>
                <input 
                  type="text" 
                  placeholder="e.g. Obsidian Black" 
                  value={color} 
                  onChange={e => setColor(e.target.value)}
                  className="input-soft font-mono"
                />
              </div>

              <div className="space-y-2 md:col-span-2 relative">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Key Functionalities</label>
                <div 
                  className="input-soft cursor-pointer flex justify-between items-center"
                  onClick={() => setShowFeaturesDropdown(!showFeaturesDropdown)}
                >
                  <span className={selectedFeatures.length === 0 ? 'text-brand-silver' : ''}>
                    {selectedFeatures.length > 0 ? `${selectedFeatures.length} capabilities selected` : 'Select key functionalities...'}
                  </span>
                </div>
                {showFeaturesDropdown && (
                  <div className="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-line bg-white shadow-lg">
                    {PREDEFINED_FEATURES.map((feature) => (
                      <div 
                        key={feature} 
                        className="flex cursor-pointer items-center px-4 py-2.5 hover:bg-slate-50"
                        onClick={() => toggleFeature(feature)}
                      >
                        <div className={`mr-3 flex h-4 w-4 items-center justify-center rounded border transition-colors ${selectedFeatures.includes(feature) ? 'border-brand-gold bg-brand-gold text-white' : 'border-line-strong'}`}>
                          {selectedFeatures.includes(feature) && <Check size={12} />}
                        </div>
                        <span className="text-sm text-brand-white">{feature}</span>
                      </div>
                    ))}
                  </div>
                )}
                {selectedFeatures.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {selectedFeatures.map(f => (
                      <div key={f} className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-brand-gold">
                        {f}
                        <button type="button" onClick={() => toggleFeature(f)} className="hover:text-brand-white">
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add a custom functionality…"
                    value={customFeature}
                    onChange={e => setCustomFeature(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomFeature(); } }}
                    className="input-soft flex-1"
                  />
                  <button
                    type="button"
                    onClick={addCustomFeature}
                    className="rounded-lg border border-line px-4 text-sm font-semibold text-brand-gold transition-colors hover:border-brand-gold"
                  >
                    Add
                  </button>
                </div>
                <p className="text-xs text-brand-silver">Pick from the list above or type your own functionality and press Add.</p>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Custom Specifications</label>
                <p className="text-xs text-brand-silver">Add any extra spec (e.g. Horsepower, Torque, Drive Type, Seats) shown on the vehicle page.</p>

                {customSpecs.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {customSpecs.map((spec, idx) => (
                      <div key={`${spec.label}-${idx}`} className="flex items-center gap-3 rounded-lg border border-line bg-slate-50 px-3 py-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-brand-silver min-w-[110px]">{spec.label}</span>
                        <span className="flex-1 text-sm text-brand-white">{spec.value}</span>
                        <button type="button" onClick={() => removeCustomSpec(idx)} className="text-brand-silver transition-colors hover:text-rose-600">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-[1fr_1.4fr_auto]">
                  <input
                    type="text"
                    placeholder="Spec name (e.g. Horsepower)"
                    value={newSpecLabel}
                    onChange={e => setNewSpecLabel(e.target.value)}
                    className="input-soft"
                  />
                  <input
                    type="text"
                    placeholder="Value (e.g. 577 hp)"
                    value={newSpecValue}
                    onChange={e => setNewSpecValue(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomSpec(); } }}
                    className="input-soft"
                  />
                  <button
                    type="button"
                    onClick={addCustomSpec}
                    className="rounded-lg border border-line px-4 text-sm font-semibold text-brand-gold transition-colors hover:border-brand-gold"
                  >
                    Add spec
                  </button>
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Asset Images (Max 6)</label>
                
                {imageUrls.length === 0 ? (
                  <label className="group relative block cursor-pointer rounded-xl border-2 border-dashed border-line bg-slate-50 p-6 text-center transition-colors hover:border-brand-gold">
                    {isUploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent animate-spin rounded-full" />
                        <span className="text-sm font-medium text-brand-gold">Uploading…</span>
                      </div>
                    ) : (
                      <>
                        <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" disabled={isUploading} />
                        <div className="flex flex-col items-center gap-2">
                          <ImageIcon size={28} className="text-brand-gold group-hover:scale-110 transition-transform" />
                          <span className="text-sm font-medium text-brand-white">Upload images</span>
                          <span className="text-xs text-brand-silver">PNG, JPG or WEBP up to 5MB. You can select multiple files.</span>
                        </div>
                      </>
                    )}
                  </label>
                ) : (
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                    {imageUrls.map((url, idx) => (
                      <div key={idx} className="aspect-square rounded-xl overflow-hidden border border-brand-gold flex-shrink-0 relative group">
                        <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 opacity-0 transition-opacity group-hover:opacity-100">
                          <button 
                            type="button" 
                            onClick={() => removeImage(idx)} 
                            className="rounded-lg bg-white p-2 text-rose-600 shadow-sm transition-colors hover:bg-white"
                          >
                            <X size={20} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {imageUrls.length < 6 && (
                      <label className="group relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-slate-50 transition-colors hover:border-brand-gold">
                        {isUploading ? (
                          <div className="w-6 h-6 border-2 border-brand-gold border-t-transparent animate-spin rounded-full" />
                        ) : (
                          <>
                            <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" disabled={isUploading} />
                            <div className="w-10 h-10 rounded-full border border-brand-gold flex items-center justify-center group-hover:bg-gold-tint transition-colors">
                              <span className="text-brand-gold text-2xl font-light mb-1">+</span>
                            </div>
                            <span className="mt-2 text-[11px] font-medium text-brand-silver">Add photo</span>
                          </>
                        )}
                      </label>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-brand-white">Executive Summary / Description</label>
                <textarea 
                  rows={3} 
                  placeholder="Engineering specifications and bespoke features..."
                  value={description} 
                  onChange={e => setDescription(e.target.value)}
                  className="input-soft"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
              <button 
                type="button" 
                onClick={onClose}
                className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-line-strong hover:text-brand-white"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="btn-premium-filled"
              >
                {loading ? 'Saving…' : (vehicle ? 'Save changes' : 'Add vehicle')}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
