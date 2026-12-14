import { supabase } from './supabase';
import { MOCK_VEHICLES } from '../data/mockVehicles';
import { dataUrlToCompressedFile } from '../utils/imageCompression';

const MOCK_INQUIRIES = [
  {
    id: 'INQ-101',
    name: 'Osei Kwame',
    email: 'osei.kwame@gmail.com',
    phone: '+233 24 458 1923',
    inquiryType: 'VIP Fleet Consultation',
    message: 'Looking to acquire two 2025 Mercedes-Maybach GLS 600 units with armored specs for corporate transit.',
    status: 'Unread',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'INQ-102',
    name: 'Amina Alhassan',
    email: 'amina@danquahgroup.com',
    phone: '+233 50 129 4833',
    inquiryType: 'Logistics Inquiry',
    message: 'What is the estimated maritime transit window and landed customs duty for a 2024 Porsche 911 GT3 RS from Bremerhaven?',
    status: 'Read',
    createdAt: new Date(Date.now() - 3600000 * 28).toISOString()
  }
];

const MOCK_TESTIMONIALS = [
  {
    id: 'TST-1',
    name: 'Kwame A.',
    location: 'Accra',
    rating: 5,
    quote: 'They found the exact car I wanted and kept me updated the whole way. Clearing and delivery were completely stress free.',
    createdAt: new Date(Date.now() - 86400000 * 12).toISOString()
  },
  {
    id: 'TST-2',
    name: 'Ama O.',
    location: 'Kumasi',
    rating: 5,
    quote: 'Straight answers, fair pricing and no surprises at the port. This is how importing a car should feel.',
    createdAt: new Date(Date.now() - 86400000 * 26).toISOString()
  },
  {
    id: 'TST-3',
    name: 'Daniel M.',
    location: 'Tema',
    rating: 5,
    quote: 'The team handled everything from inspection to handover. I would use Triple Exceed again without hesitation.',
    createdAt: new Date(Date.now() - 86400000 * 41).toISOString()
  }
];

const MOCK_SHIPMENTS = [
  {
    id: 'SHP-101',
    trackingId: 'TE-884192',
    vehicleName: '2025 Mercedes-AMG G63 Grand Edition',
    status: 'Customs Clearance',
    location: 'Port of Tema, Ghana',
    progress: 85,
    customerEmail: 'osei.kwame@gmail.com',
    eta: '3 Days'
  },
  {
    id: 'SHP-102',
    trackingId: 'TE-491028',
    vehicleName: '2024 Rolls-Royce Spectre Fully Bespoke',
    status: 'Maritime Transit (Atlantic Hub)',
    location: 'Coordinates 24.5N, 45.1W',
    progress: 45,
    customerEmail: 'lord.danquah@luxury.com',
    eta: '14 Days'
  }
];

const mapInquiry = (i: any) => ({
  id: i.id,
  name: i.name,
  email: i.email,
  phone: i.phone,
  inquiryType: i.inquiry_type,
  message: i.message,
  status: i.status,
  createdAt: i.created_at
});

const mapBooking = (b: any) => ({
  id: b.id,
  vehicleName: b.vehicle_name,
  vehiclePriceUSD: b.vehicle_price_usd,
  customerName: b.customer_name,
  email: b.email,
  phone: b.phone,
  idNumber: b.id_number,
  status: b.status,
  created_at: b.created_at
});

const mapShipment = (s: any) => ({
  id: s.id,
  trackingId: s.tracking_id,
  vehicleName: s.vehicle_name,
  status: s.status,
  location: s.location,
  progress: s.progress,
  customerEmail: s.customer_email,
  eta: s.eta
});

const mapCustomer = (c: any) => ({
  id: c.id,
  name: c.name,
  email: c.email,
  phone: c.phone,
  tier: c.tier,
  joinedAt: c.created_at
});

const mapTestimonial = (t: any) => ({
  id: t.id,
  name: t.name,
  location: t.location,
  rating: t.rating,
  quote: t.quote,
  createdAt: t.created_at
});

const mapVehicle = (v: any) => ({
  ...v,
  priceUSD: v.price_usd,
  promoPriceUSD: v.promo_price_usd,
  sourceCountry: v.source_country,
  fuelType: v.fuel_type,
  engineCapacity: v.engine_capacity,
  colors: v.colors || [],
  selectedFeatures: v.features || [],
  customSpecs: v.custom_specs || [],
  isFeatured: v.is_featured ?? false,
  isNewArrival: v.is_new_arrival ?? false,
  isPublished: v.is_published ?? true,
  availabilityStatus: v.availability_status || 'Available'
});

const mapVehicleList = (v: any) => ({
  ...mapVehicle(v),
  images: v.thumb ? [v.thumb] : []
});

const LIST_COLUMNS = [
  'id', 'name', 'brand', 'model', 'year', 'price_usd', 'promo_price_usd', 'condition',
  'source_country', 'mileage', 'fuel_type', 'availability_status', 'created_at',
  'is_featured', 'is_new_arrival', 'is_published', 'thumb:images->>0',
];

// The featured/new-arrival/published flags may not exist in older databases yet.
// Keep them in the select but allow the read to drop only the missing ones, so
// a single absent column never hides the flags that do exist.
const OPTIONAL_LIST_COLUMNS = new Set(['is_featured', 'is_new_arrival', 'is_published']);

const readVehiclesList = async () => {
  const columns = [...LIST_COLUMNS];
  for (let attempt = 0; attempt <= OPTIONAL_LIST_COLUMNS.size; attempt++) {
    const { data, error } = await withTimeout(
      supabase
        .from('vehicles')
        .select(columns.join(','))
        .order('created_at', { ascending: false }),
    );
    if (!error && data) return data;

    const column = missingColumnFromError(error);
    if (column && OPTIONAL_LIST_COLUMNS.has(column) && columns.includes(column)) {
      console.warn(`Column ${column} is missing in the vehicles table. Reading without it.`);
      columns.splice(columns.indexOf(column), 1);
      continue;
    }
    return null;
  }
  return null;
};

// Returns the column name named in a "column ... does not exist" error.
const missingColumnFromError = (error: any) => {
  const message = String(error?.message || '');
  const pgMatch = message.match(/column\s+["']?([\w."]+?)["']?\s+does not exist/i);
  if (pgMatch) return pgMatch[1].split('.').pop()?.replace(/"/g, '') || null;
  const cacheMatch = message.match(/could not find the '([a-z_]+)' column/i);
  return cacheMatch ? cacheMatch[1] : null;
};

// Writes a row and retries without any column this project does not have yet.
const writeDroppingMissingColumns = async (
  payload: any,
  run: (data: any) => Promise<any>
) => {
  const data = { ...payload };
  let error = await run(data);
  const dropped: string[] = [];
  let attempt = 0;
  while (error && attempt < 4) {
    const column = missingColumnFromError(error);
    if (!column || !(column in data) || column === 'id') break;
    console.warn(`Column ${column} is missing in the table. Saving without it.`);
    dropped.push(column);
    delete data[column];
    error = await run(data);
    attempt += 1;
  }
  return { error, dropped };
};

const withTimeout = <T,>(p: PromiseLike<T>, ms = 12000) =>
  Promise.race<T>([
    Promise.resolve(p),
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ]);

const generateTempPassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let code = 'TE-';
  try {
    const values = new Uint32Array(8);
    crypto.getRandomValues(values);
    code += Array.from(values).map(v => chars[v % chars.length]).join('');
  } catch (_) {
    for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};

const hashPassword = async (password: string) => {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const bytes = new TextEncoder().encode(password);
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (_) {}
  return `plain:${password}`;
};

let vehiclesCache: any[] | null = null;
let lastFetchTime = 0;
let vehiclesListCache: any[] | null = null;
let lastListFetchTime = 0;
let protocolsCache: any | null = null;
let lastProtocolsFetch = 0;

const fallbackList = () => {
  const local = localStorage.getItem('te_vehicles_db');
  if (local) {
    try {
      const parsed = JSON.parse(local);
      return parsed.map((v: any) => ({ ...v, images: v.images?.length ? [v.images[0]] : [] }));
    } catch (_) {}
  }
  if (vehiclesCache) {
    return vehiclesCache.map((v: any) => ({ ...v, images: v.images?.length ? [v.images[0]] : [] }));
  }
  return [];
};

export const supabaseService = {
  // Vehicles
  async getVehicles(force = false) {
    // Return cached data immediately if it's less than 5 minutes old and we're not forcing a refresh
    if (!force && vehiclesCache && Date.now() - lastFetchTime < 300000) {
      return vehiclesCache;
    }

    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        const mappedData = data.map(mapVehicle);
        vehiclesCache = mappedData;
        lastFetchTime = Date.now();
        return mappedData;
      }
    } catch (_) {}

    const local = localStorage.getItem('te_vehicles_db');
    if (!local) {
      return [];
    }
    return JSON.parse(local);
  },

  // Lightweight listing: only the first image per car, cached for 5 minutes
  async getVehiclesList(force = false) {
    if (!force && vehiclesListCache && Date.now() - lastListFetchTime < 300000) {
      return vehiclesListCache;
    }

    try {
      const data = await readVehiclesList();
      if (data) {
        // Drafts stay off the public fleet.
        vehiclesListCache = data.map(mapVehicleList).filter((v: any) => v.isPublished !== false);
        lastListFetchTime = Date.now();
        return vehiclesListCache;
      }
    } catch (_) {}

    return fallbackList();
  },

  // Full record for the detail page only
  async getVehicleById(id: string) {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('vehicles')
          .select('*')
          .eq('id', id)
          .maybeSingle(),
      );
      if (!error && data) {
        const mapped = mapVehicle(data);
        // A draft car must not open from a shared link.
        return mapped.isPublished === false ? null : mapped;
      }
    } catch (_) {}

    const local = localStorage.getItem('te_vehicles_db');
    if (local) {
      try {
        const list = JSON.parse(local);
        const found = list.find((v: any) => v.id === id);
        if (found) return found;
      } catch (_) {}
    }
    if (vehiclesCache) {
      return vehiclesCache.find((v: any) => v.id === id) || null;
    }
    return null;
  },

  async saveVehicle(vehicle: any) {
    const list = await this.getVehicles();
    const isNew = !vehicle.id || vehicle.id.startsWith('TE-VEH-');
    const generateId = () => {
      try {
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
          return crypto.randomUUID();
        }
      } catch (e) {}
      return `TE-VEH-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    };
    const vId = isNew ? generateId() : vehicle.id;
    const payload = {
      ...vehicle,
      id: vId,
      images: Array.isArray(vehicle.images) ? vehicle.images : [vehicle.images || 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&q=80&w=1200'],
      priceUSD: Number(vehicle.priceUSD) || 0,
      promoPriceUSD: vehicle.promoPriceUSD ? Number(vehicle.promoPriceUSD) : null,
      year: Number(vehicle.year) || 2026,
      engineCapacity: vehicle.engineCapacity || 'N/A',
      colors: Array.isArray(vehicle.colors) ? vehicle.colors : (vehicle.colors ? [vehicle.colors] : []),
      selectedFeatures: Array.isArray(vehicle.selectedFeatures) ? vehicle.selectedFeatures : [],
      customSpecs: Array.isArray(vehicle.customSpecs) ? vehicle.customSpecs : [],
      isFeatured: Boolean(vehicle.isFeatured),
      isNewArrival: Boolean(vehicle.isNewArrival),
      isPublished: vehicle.isPublished !== false,
      availabilityStatus: vehicle.availabilityStatus || 'Available',
      created_at: vehicle.created_at || new Date().toISOString()
    };

    let updatedList;
    if (isNew) {
      updatedList = [payload, ...list];
    } else {
      updatedList = list.map((v: any) => v.id === vehicle.id ? { ...v, ...payload } : v);
    }

    try {
      const dbPayload: any = {
        id: payload.id,
        name: payload.name,
        brand: payload.brand,
        model: payload.model,
        year: payload.year,
        price_usd: payload.priceUSD,
        promo_price_usd: payload.promoPriceUSD,
        condition: payload.condition,
        source_country: payload.sourceCountry,
        mileage: payload.mileage,
        fuel_type: payload.fuelType,
        engine_capacity: payload.engineCapacity,
        colors: payload.colors,
        features: payload.selectedFeatures,
        custom_specs: payload.customSpecs,
        description: payload.description,
        images: payload.images,
        availability_status: payload.availabilityStatus,
        is_featured: payload.isFeatured,
        is_new_arrival: payload.isNewArrival,
        is_published: payload.isPublished,
        created_at: payload.created_at
      };
      
      const runWrite = async (data: any) => {
        if (isNew) {
          const { error } = await supabase.from('vehicles').insert([data]);
          if (error) console.error('Supabase Insert Error:', error);
          return error;
        }
        const { error } = await supabase.from('vehicles').update(data).eq('id', payload.id);
        if (error) console.error('Supabase Update Error:', error);
        return error;
      };

      // Drop only the column this project is missing. Dropping every optional
      // column would also drop the featured and new-arrival flags, so those cars
      // never reached the homepage.
      await writeDroppingMissingColumns(dbPayload, runWrite);
    } catch (e) {
      console.error('Supabase Error:', e);
    }

    vehiclesCache = updatedList;
    vehiclesListCache = null;
    lastListFetchTime = 0;
    try {
      localStorage.setItem('te_vehicles_db', JSON.stringify(updatedList));
    } catch (err) {
      console.warn('LocalStorage quota exceeded, skipping local cache update', err);
    }
    return payload;
  },

  async uploadImage(file: File): Promise<string> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError, data } = await supabase.storage
        .from('vehicles')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: publicUrlData } = supabase.storage
        .from('vehicles')
        .getPublicUrl(filePath);

      return publicUrlData.publicUrl;
    } catch (error) {
      console.error('Error uploading image: ', error);
      throw error;
    }
  },

  // One-time maintenance: move legacy base64 images into Supabase Storage
  async migrateVehicleImages(
    onProgress?: (info: { current: number; total: number; name: string }) => void
  ) {
    const list = await this.getVehicles(true);
    const total = list.length;
    let migrated = 0;
    let uploaded = 0;
    let failed = 0;

    for (let index = 0; index < list.length; index++) {
      const vehicle = list[index];
      const images = Array.isArray(vehicle.images) ? vehicle.images : [];
      const hasBase64 = images.some(
        (img: string) => typeof img === 'string' && img.startsWith('data:')
      );

      if (!hasBase64) {
        onProgress?.({ current: index + 1, total, name: vehicle.name });
        continue;
      }

      const newImages: string[] = [];
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        if (typeof img === 'string' && img.startsWith('data:')) {
          try {
            const file = await dataUrlToCompressedFile(img, `${vehicle.id}-${i}`, 1200, 0.72);
            const url = await this.uploadImage(file);
            newImages.push(url);
            uploaded++;
          } catch (error) {
            console.error('Could not migrate image', vehicle.name, i, error);
            newImages.push(img);
            failed++;
          }
        } else {
          newImages.push(img);
        }
      }

      try {
        const { error } = await supabase
          .from('vehicles')
          .update({ images: newImages })
          .eq('id', vehicle.id);
        if (error) throw error;
        migrated++;
      } catch (error) {
        console.error('Could not update vehicle images', vehicle.name, error);
        failed++;
      }

      onProgress?.({ current: index + 1, total, name: vehicle.name });
    }

    vehiclesCache = null;
    vehiclesListCache = null;
    lastFetchTime = 0;
    lastListFetchTime = 0;

    return { migrated, uploaded, failed, total };
  },

  async deleteVehicle(id: string) {
    try {
      const { data, error } = await supabase.from('vehicles').delete().eq('id', id).select();
      
      if (error) {
        console.error('Supabase Delete Error:', error);
        throw error;
      }
      
      if (!data || data.length === 0) {
        throw new Error("Database refused deletion. This usually means your Supabase Table lacks a 'Delete' Policy (RLS). Please check your Supabase Dashboard policies.");
      }

      const list = await this.getVehicles();
      const updatedList = list.filter((v: any) => v.id !== id);
      vehiclesCache = updatedList;
      vehiclesListCache = null;
      lastListFetchTime = 0;
      try {
        localStorage.setItem('te_vehicles_db', JSON.stringify(updatedList));
      } catch (err) {
        console.warn('LocalStorage quota exceeded, skipping local cache update', err);
      }
    } catch (e) {
      console.error('Supabase Error:', e);
      throw e;
    }
  },

  // Bookings
  async getBookings() {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data.map(mapBooking);
  },

  async createBooking(booking: any) {
    const { data, error } = await supabase
      .from('bookings')
      .insert([{
        id: booking.id,
        vehicle_name: booking.vehicleName,
        vehicle_price_usd: booking.vehiclePriceUSD,
        customer_name: booking.customerName,
        email: booking.email,
        phone: booking.phone,
        id_number: booking.idNumber,
        status: 'Pending'
      }])
      .select();
    if (error) throw error;
    return mapBooking(data[0]);
  },

  async updateBookingStatus(id: string, status: string) {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', id)
      .select();
    if (error) throw error;
    return mapBooking(data[0]);
  },

  // Shipments
  async getShipments() {
    try {
      const { data, error } = await supabase.from('shipments').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        const mapped = data.map(mapShipment);
        localStorage.setItem('te_shipments', JSON.stringify(mapped));
        return mapped;
      }
    } catch (_) {}

    const local = localStorage.getItem('te_shipments');
    if (local) return JSON.parse(local);

    localStorage.setItem('te_shipments', JSON.stringify(MOCK_SHIPMENTS));
    return MOCK_SHIPMENTS;
  },

  async createShipment(shipment: any) {
    const newShp = {
      id: `SHP-${Math.floor(1000 + Math.random() * 9000)}`,
      trackingId: shipment.trackingId,
      vehicleName: shipment.vehicleName,
      status: shipment.status || 'In Transit',
      location: shipment.location || 'Port of Origin',
      progress: shipment.progress || 10,
      customerEmail: shipment.customerEmail || 'client@tripleexceed.com',
      eta: shipment.eta || '24 Days'
    };

    const list = await this.getShipments();
    const updated = [newShp, ...list];
    localStorage.setItem('te_shipments', JSON.stringify(updated));

    try {
      await supabase.from('shipments').insert([{
        id: newShp.id,
        tracking_id: newShp.trackingId,
        vehicle_name: newShp.vehicleName,
        status: newShp.status,
        location: newShp.location,
        progress: newShp.progress,
        customer_email: newShp.customerEmail,
        eta: newShp.eta
      }]);
    } catch (_) {}

    return newShp;
  },

  async updateShipment(id: string, updates: { progress: number; location: string; status: string; eta: string }) {
    const list = await this.getShipments();
    const updated = list.map((s: any) => s.id === id ? { ...s, ...updates } : s);
    localStorage.setItem('te_shipments', JSON.stringify(updated));

    try {
      await supabase.from('shipments').update({
        progress: updates.progress,
        location: updates.location,
        status: updates.status,
        eta: updates.eta
      }).eq('id', id);
    } catch (_) {}
  },

  async getShipmentByTrackingId(trackingId: string) {
    const cleanId = trackingId.trim();
    try {
      const { data, error } = await supabase
        .from('shipments')
        .select('*')
        .ilike('tracking_id', cleanId)
        .single();
      
      if (!error && data) {
        return mapShipment(data);
      }
    } catch (_) {}

    const list = await this.getShipments();
    const found = list.find((s: any) => s.trackingId.toLowerCase() === cleanId.toLowerCase());
    return found || null;
  },

  // Customers
  async getCustomers() {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        const mapped = data.map(mapCustomer);
        localStorage.setItem('te_customers', JSON.stringify(mapped));
        return mapped;
      }
    } catch (_) {}

    const local = localStorage.getItem('te_customers');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (_) {}
    }
    return [];
  },

  async saveCustomer(customer: any) {
    const payload = {
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      tier: customer.tier
    };
    
    if (customer.id) {
      const { data, error } = await supabase
        .from('customers')
        .update(payload)
        .eq('id', customer.id)
        .select();
      if (error) throw error;
      return mapCustomer(data[0]);
    } else {
      const { data, error } = await supabase
        .from('customers')
        .insert([payload])
        .select();
      if (error) throw error;
      return mapCustomer(data[0]);
    }
  },

  // Site visitor accounts
  async getClientUsers() {
    try {
      const { data, error } = await supabase.from('client_users').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return data.map(u => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          passwordHash: u.password_hash,
          createdAt: u.created_at
        }));
      }
    } catch (_) {}

    const local = localStorage.getItem('te_client_users');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (_) {}
    }
    return [];
  },

  async registerClient(payload: { name: string; email: string; phone?: string; password: string }) {
    const email = payload.email.trim().toLowerCase();
    const users = await this.getClientUsers();
    if (users.some((u: any) => (u.email || '').toLowerCase() === email)) {
      throw new Error('An account with this email already exists. Try signing in instead.');
    }

    const newUser = {
      id: `client-${Date.now()}`,
      name: payload.name.trim(),
      email,
      phone: payload.phone?.trim() || '',
      passwordHash: await hashPassword(payload.password),
      createdAt: new Date().toISOString()
    };

    localStorage.setItem('te_client_users', JSON.stringify([newUser, ...users]));

    try {
      await supabase.from('client_users').insert([{
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        password_hash: newUser.passwordHash,
        created_at: newUser.createdAt
      }]);
    } catch (_) {}

    return {
      id: newUser.id,
      username: newUser.email,
      email: newUser.email,
      name: newUser.name,
      phone: newUser.phone,
      createdAt: newUser.createdAt,
      role: 'client' as const
    };
  },

  async verifyClientLogin(email: string, password: string) {
    const users = await this.getClientUsers();
    const user = users.find((u: any) => (u.email || '').toLowerCase() === email.trim().toLowerCase());
    if (!user) return null;

    const hash = await hashPassword(password);
    if (hash !== user.passwordHash) return null;

    return {
      id: user.id,
      username: user.email,
      email: user.email,
      name: user.name,
      phone: user.phone || '',
      createdAt: user.createdAt,
      role: 'client' as const
    };
  },

  async updateClientProfile(email: string, updates: { name: string; phone?: string }) {
    const target = email.trim().toLowerCase();
    const users = await this.getClientUsers();
    const user = users.find((u: any) => (u.email || '').toLowerCase() === target);
    if (!user) throw new Error('No visitor account found for this email.');

    const nextProfile = { name: updates.name.trim(), phone: (updates.phone || '').trim() };
    const updated = users.map((u: any) =>
      (u.email || '').toLowerCase() === target ? { ...u, ...nextProfile } : u
    );
    localStorage.setItem('te_client_users', JSON.stringify(updated));

    try {
      await supabase.from('client_users').update({
        name: nextProfile.name,
        phone: nextProfile.phone
      }).eq('email', target);
    } catch (_) {}

    return nextProfile;
  },

  async changeClientPassword(email: string, currentPassword: string, newPassword: string) {
    const target = email.trim().toLowerCase();
    const users = await this.getClientUsers();
    const user = users.find((u: any) => (u.email || '').toLowerCase() === target);
    if (!user) throw new Error('No visitor account found for this email.');

    const currentHash = await hashPassword(currentPassword);
    if (currentHash !== user.passwordHash) {
      throw new Error('Your current password is incorrect.');
    }

    await this.updateClientPassword(email, newPassword);
    return true;
  },

  async updateClientPassword(email: string, newPassword: string) {
    const target = email.trim().toLowerCase();
    const users = await this.getClientUsers();
    const user = users.find((u: any) => (u.email || '').toLowerCase() === target);
    if (!user) throw new Error('No visitor account found for this email.');

    const passwordHash = await hashPassword(newPassword);
    const updated = users.map((u: any) =>
      (u.email || '').toLowerCase() === target ? { ...u, passwordHash } : u
    );
    localStorage.setItem('te_client_users', JSON.stringify(updated));

    try {
      await supabase.from('client_users').update({ password_hash: passwordHash }).eq('email', target);
    } catch (_) {}

    return true;
  },

  // Password reset requests (visitor asks, staff issues a temporary password)
  async getPasswordResetRequests() {
    try {
      const { data, error } = await supabase
        .from('password_reset_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        const mapped = data.map(r => ({
          id: r.id,
          clientId: r.client_id,
          name: r.name,
          email: r.email,
          phone: r.phone,
          status: r.status,
          createdAt: r.created_at
        }));
        localStorage.setItem('te_password_reset_requests', JSON.stringify(mapped));
        return mapped;
      }
    } catch (_) {}

    const local = localStorage.getItem('te_password_reset_requests');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (_) {}
    }
    return [];
  },

  async requestClientPasswordReset(emailInput: string) {
    const email = emailInput.trim().toLowerCase();
    const users = await this.getClientUsers();
    const user = users.find((u: any) => (u.email || '').toLowerCase() === email);

    // Do not reveal whether an account exists to the visitor.
    if (!user) return { created: false, request: null };

    const requests = await this.getPasswordResetRequests();
    const pending = requests.find((r: any) => (r.email || '').toLowerCase() === email && r.status === 'Pending');
    if (pending) return { created: true, request: pending };

    const request = {
      id: `PRR-${Date.now()}`,
      clientId: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    localStorage.setItem('te_password_reset_requests', JSON.stringify([request, ...requests]));

    try {
      await supabase.from('password_reset_requests').insert([{
        id: request.id,
        client_id: request.clientId,
        name: request.name,
        email: request.email,
        phone: request.phone,
        status: request.status,
        created_at: request.createdAt
      }]);
    } catch (_) {}

    return { created: true, request };
  },

  async issueClientPasswordReset(requestId: string) {
    const requests = await this.getPasswordResetRequests();
    const request = requests.find((r: any) => r.id === requestId);
    if (!request) throw new Error('This reset request could not be found.');
    if (request.status === 'Completed') throw new Error('This request has already been completed.');

    const tempPassword = generateTempPassword();
    await this.updateClientPassword(request.email, tempPassword);

    localStorage.setItem(
      'te_password_reset_requests',
      JSON.stringify(requests.map((r: any) => r.id === requestId ? { ...r, status: 'Completed' } : r))
    );

    try {
      await supabase.from('password_reset_requests').update({ status: 'Completed' }).eq('id', requestId);
    } catch (_) {}

    return { email: request.email, name: request.name, tempPassword };
  },

  // Staff & RBAC Governance
  async getStaffUsers() {
    const DEFAULT_STAFF = [
      {
        id: 'staff-1',
        username: 'admin',
        name: 'Louis Kemenyo',
        role: 'admin',
        passwordHash: 'admin',
        isFirstLogin: false,
        status: 'Active',
        createdAt: new Date(2026, 0, 1).toISOString()
      },
      {
        id: 'staff-2',
        username: 'manager',
        name: 'Sarah Mensah',
        role: 'manager',
        passwordHash: 'manager',
        isFirstLogin: false,
        status: 'Active',
        createdAt: new Date(2026, 1, 15).toISOString()
      },
      {
        id: 'staff-3',
        username: 'sales',
        name: 'David Osei',
        role: 'sales',
        passwordHash: 'sales',
        isFirstLogin: false,
        status: 'Active',
        createdAt: new Date(2026, 2, 10).toISOString()
      },
      {
        id: 'staff-4',
        username: 'staff',
        name: 'Joshua Kemenyo',
        role: 'staff',
        tempPassword: 'TX-TEMP-2026',
        passwordHash: 'TX-TEMP-2026',
        isFirstLogin: true,
        status: 'Pending Reset',
        createdAt: new Date().toISOString()
      }
    ];

    try {
      // Try fetching from Supabase table if available
      const { data, error } = await supabase.from('staff_users').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return data.map(u => ({
          id: u.id,
          username: u.username,
          name: u.name,
          role: u.role,
          tempPassword: u.temp_password,
          passwordHash: u.password_hash,
          isFirstLogin: u.is_first_login,
          status: u.status,
          createdAt: u.created_at
        }));
      }
    } catch (_) {
      // Fallback below
    }

    // Robust LocalStorage Fallback
    const local = localStorage.getItem('te_staff_users');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        console.error("Corrupted local storage for staff users", e);
      }
    }
    
    localStorage.setItem('te_staff_users', JSON.stringify(DEFAULT_STAFF));
    return DEFAULT_STAFF;
  },

  async saveStaffUser(staff: any) {
    const list = await this.getStaffUsers();
    const isNew = !staff.id;
    const staffId = staff.id || `staff-${Date.now()}`;
    const payload = {
      id: staffId,
      username: staff.username.toLowerCase(),
      name: staff.name,
      role: staff.role,
      tempPassword: staff.tempPassword,
      passwordHash: staff.tempPassword || staff.passwordHash,
      isFirstLogin: isNew ? true : staff.isFirstLogin,
      status: isNew ? ('Pending Reset' as const) : staff.status,
      createdAt: staff.createdAt || new Date().toISOString()
    };

    let updatedList;
    if (isNew) {
      updatedList = [payload, ...list];
    } else {
      updatedList = list.map((u: any) => u.id === staff.id ? { ...u, ...payload } : u);
    }

    try {
      if (isNew) {
        await supabase.from('staff_users').insert([{
          id: payload.id,
          username: payload.username,
          name: payload.name,
          role: payload.role,
          temp_password: payload.tempPassword,
          password_hash: payload.passwordHash,
          is_first_login: payload.isFirstLogin,
          status: payload.status,
          created_at: payload.createdAt
        }]);
      } else {
        await supabase.from('staff_users').update({
          username: payload.username,
          name: payload.name,
          role: payload.role,
          temp_password: payload.tempPassword,
          password_hash: payload.passwordHash,
          is_first_login: payload.isFirstLogin,
          status: payload.status
        }).eq('id', payload.id);
      }
    } catch (_) {
      // LocalStorage sync ensures continuous operation
    }

    localStorage.setItem('te_staff_users', JSON.stringify(updatedList));
    return payload;
  },

  async updateStaffPassword(id: string, newPassword: string) {
    const list = await this.getStaffUsers();
    const user = list.find((u: any) => u.id === id);
    if (!user) throw new Error('User not found');

    const updatedUser = {
      ...user,
      tempPassword: '',
      passwordHash: newPassword,
      isFirstLogin: false,
      status: 'Active' as const
    };

    const updatedList = list.map((u: any) => u.id === id ? updatedUser : u);
    localStorage.setItem('te_staff_users', JSON.stringify(updatedList));

    try {
      await supabase.from('staff_users').update({
        temp_password: '',
        password_hash: newPassword,
        is_first_login: false,
        status: 'Active'
      }).eq('id', id);
    } catch (_) {}

    return updatedUser;
  },

  async resetStaffPassword(id: string, tempCode: string) {
    const list = await this.getStaffUsers();
    const user = list.find((u: any) => u.id === id);
    if (!user) throw new Error('User not found');

    const updatedUser = {
      ...user,
      tempPassword: tempCode,
      passwordHash: tempCode,
      isFirstLogin: true,
      status: 'Pending Reset' as const
    };

    const updatedList = list.map((u: any) => u.id === id ? updatedUser : u);
    localStorage.setItem('te_staff_users', JSON.stringify(updatedList));

    try {
      await supabase.from('staff_users').update({
        temp_password: tempCode,
        password_hash: tempCode,
        is_first_login: true,
        status: 'Pending Reset'
      }).eq('id', id);
    } catch (_) {}

    return updatedUser;
  },

  async verifyStaffLogin(username: string, passwordAttempt: string) {
    const list = await this.getStaffUsers();
    const user = list.find((u: any) => u?.username?.toLowerCase() === username.toLowerCase());
    if (!user) return null;

    if (user.passwordHash === passwordAttempt || (user.tempPassword && user.tempPassword === passwordAttempt)) {
      return user;
    }
    return null;
  },

  async deleteStaffUser(id: string) {
    const list = await this.getStaffUsers();
    const updatedList = list.filter((u: any) => u.id !== id);
    localStorage.setItem('te_staff_users', JSON.stringify(updatedList));

    try {
      await supabase.from('staff_users').delete().eq('id', id);
    } catch (_) {}
  },

  async getInquiries() {
    try {
      const { data, error } = await supabase.from('inquiries').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        const mapped = data.map(mapInquiry);
        localStorage.setItem('te_inquiries', JSON.stringify(mapped));
        return mapped;
      }
    } catch (_) {}

    const local = localStorage.getItem('te_inquiries');
    if (local) return JSON.parse(local);

    localStorage.setItem('te_inquiries', JSON.stringify(MOCK_INQUIRIES));
    return MOCK_INQUIRIES;
  },

  async createInquiry(payload: { name: string; email: string; phone: string; inquiryType: string; message: string }) {
    const newInq = {
      id: `INQ-${Math.floor(100 + Math.random() * 900)}`,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      inquiryType: payload.inquiryType,
      message: payload.message,
      status: 'Unread',
      createdAt: new Date().toISOString()
    };

    const list = await this.getInquiries();
    const updated = [newInq, ...list];
    localStorage.setItem('te_inquiries', JSON.stringify(updated));

    try {
      await supabase.from('inquiries').insert([{
        id: newInq.id,
        name: newInq.name,
        email: newInq.email,
        phone: newInq.phone,
        inquiry_type: newInq.inquiryType,
        message: newInq.message,
        status: 'Unread',
        created_at: newInq.createdAt
      }]);
    } catch (_) {}

    return newInq;
  },

  async updateInquiryStatus(id: string, status: string) {
    const list = await this.getInquiries();
    const updated = list.map((i: any) => i.id === id ? { ...i, status } : i);
    localStorage.setItem('te_inquiries', JSON.stringify(updated));

    try {
      await supabase.from('inquiries').update({ status }).eq('id', id);
    } catch (_) {}
  },

  async deleteInquiry(id: string) {
    const list = await this.getInquiries();
    const updated = list.filter((i: any) => i.id !== id);
    localStorage.setItem('te_inquiries', JSON.stringify(updated));

    try {
      await supabase.from('inquiries').delete().eq('id', id);
    } catch (_) {}
  },

  // Newsletter subscribers (footer form)
  async subscribeNewsletter(email: string, source = 'footer') {
    const clean = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) {
      throw new Error('Please enter a valid email address.');
    }

    const stored = localStorage.getItem('te_newsletter_subscribers');
    let list: any[] = [];
    try {
      list = stored ? JSON.parse(stored) : [];
    } catch (_) {
      list = [];
    }

    const alreadyThere = list.some((s: any) => s.email === clean);
    if (!alreadyThere) {
      const entry = {
        id: `SUB-${Date.now()}`,
        email: clean,
        source,
        status: 'Subscribed',
        createdAt: new Date().toISOString()
      };
      list = [entry, ...list];
      localStorage.setItem('te_newsletter_subscribers', JSON.stringify(list));
    }

    try {
      await supabase
        .from('newsletter_subscribers')
        .upsert([{ email: clean, source, status: 'Subscribed' }], { onConflict: 'email' });
    } catch (_) {
      // The email stays in local storage until the table exists.
    }

    return { email: clean, alreadyThere };
  },

  async getNewsletterSubscribers() {
    try {
      const { data, error } = await supabase
        .from('newsletter_subscribers')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        const mapped = data.map((s: any) => ({
          id: s.id,
          email: s.email,
          source: s.source || 'footer',
          status: s.status || 'Subscribed',
          createdAt: s.created_at
        }));
        localStorage.setItem('te_newsletter_subscribers', JSON.stringify(mapped));
        return mapped;
      }
    } catch (_) {}

    const local = localStorage.getItem('te_newsletter_subscribers');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (_) {}
    }
    return [];
  },

  async deleteNewsletterSubscriber(id: string) {
    const list = await this.getNewsletterSubscribers();
    const updated = list.filter((s: any) => s.id !== id);
    localStorage.setItem('te_newsletter_subscribers', JSON.stringify(updated));

    try {
      await supabase.from('newsletter_subscribers').delete().eq('id', id);
    } catch (_) {}
  },

  // Testimonials
  async getTestimonials() {
    try {
      const { data, error } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        const mapped = data.map(mapTestimonial);
        localStorage.setItem('te_testimonials', JSON.stringify(mapped));
        return mapped;
      }
    } catch (_) {}

    const local = localStorage.getItem('te_testimonials');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (_) {}
    }

    localStorage.setItem('te_testimonials', JSON.stringify(MOCK_TESTIMONIALS));
    return MOCK_TESTIMONIALS;
  },

  async createTestimonial(payload: { name: string; location?: string; rating: number; quote: string }) {
    const newTestimonial = {
      id: `TST-${Date.now()}`,
      name: payload.name,
      location: payload.location || 'Ghana',
      rating: payload.rating,
      quote: payload.quote,
      createdAt: new Date().toISOString()
    };

    const list = await this.getTestimonials();
    const updated = [newTestimonial, ...list];
    localStorage.setItem('te_testimonials', JSON.stringify(updated));

    try {
      await supabase.from('testimonials').insert([{
        id: newTestimonial.id,
        name: newTestimonial.name,
        location: newTestimonial.location,
        rating: newTestimonial.rating,
        quote: newTestimonial.quote,
        created_at: newTestimonial.createdAt
      }]);
    } catch (_) {}

    return newTestimonial;
  },

  async getProtocols(force = false) {
    const defaultCfg = {
      exchangeRate: 15.80,
      inspectionFee: 2500,
      maintenanceMode: false,
      estimateEnabled: true,
      estimateMonths: 60
    };
    if (!force && protocolsCache && Date.now() - lastProtocolsFetch < 300000) {
      return protocolsCache;
    }
    try {
      const { data, error } = await withTimeout(
        supabase.from('protocols').select('*').eq('id', 'system_cfg').single()
      );
      if (!error && data) {
        const mapped = {
          exchangeRate: Number(data.exchange_rate) || defaultCfg.exchangeRate,
          inspectionFee: Number(data.inspection_fee) || defaultCfg.inspectionFee,
          maintenanceMode: Boolean(data.maintenance_mode),
          estimateEnabled:
            data.show_estimate_payment === null || data.show_estimate_payment === undefined
              ? defaultCfg.estimateEnabled
              : Boolean(data.show_estimate_payment),
          estimateMonths:
            Number(data.estimate_months) > 0 ? Number(data.estimate_months) : defaultCfg.estimateMonths
        };
        protocolsCache = mapped;
        lastProtocolsFetch = Date.now();
        localStorage.setItem('te_protocols', JSON.stringify(mapped));
        return mapped;
      }
    } catch (_) {}

    const local = localStorage.getItem('te_protocols');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        const merged = { ...defaultCfg, ...parsed };
        protocolsCache = merged;
        lastProtocolsFetch = Date.now();
        return merged;
      } catch (_) {}
    }

    localStorage.setItem('te_protocols', JSON.stringify(defaultCfg));
    return defaultCfg;
  },

  async updateProtocols(cfg: {
    exchangeRate: number;
    inspectionFee: number;
    maintenanceMode: boolean;
    estimateEnabled: boolean;
    estimateMonths: number;
  }) {
    const payload = {
      exchange_rate: cfg.exchangeRate,
      inspection_fee: cfg.inspectionFee,
      maintenance_mode: cfg.maintenanceMode,
      show_estimate_payment: cfg.estimateEnabled,
      estimate_months: cfg.estimateMonths,
      updated_at: new Date().toISOString()
    };

    protocolsCache = null;
    lastProtocolsFetch = 0;
    localStorage.setItem('te_protocols', JSON.stringify(cfg));

    const { error, dropped } = await writeDroppingMissingColumns(payload, async (data) => {
      const { error } = await supabase.from('protocols').update(data).eq('id', 'system_cfg');
      if (error) console.error('Supabase Protocol Error:', error);
      return error;
    });

    protocolsCache = { ...cfg };
    lastProtocolsFetch = Date.now();

    if (error) throw new Error(error.message || 'Could not save the settings.');

    // The admin screen reports any dropped column so the setting is not lost silently.
    return { dropped };
  }
};
