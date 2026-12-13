-- ==============================================================================
-- TRIPLE EXCEED AUTOMOBILE | MASTER SUPABASE SQL SCHEMA v3.0
-- ==============================================================================
-- Run this entire script in the Supabase SQL Editor.
-- It is safe to re-run: tables use IF NOT EXISTS, policies are dropped and
-- recreated, seeds use ON CONFLICT DO NOTHING, and the upgrade block only
-- alters columns that already exist with an older type.
--
-- Tables created:
--   staff_users, client_users, vehicles, bookings, shipments, customers,
--   inquiries, testimonials, protocols, password_reset_requests
-- Plus the public "vehicles" storage bucket for vehicle photos.
-- ==============================================================================

-- Needed for gen_random_uuid() on older Postgres versions.
CREATE EXTENSION IF NOT EXISTS pgcrypto;


-- ==============================================================================
-- 1. STAFF USERS (admin / manager / sales / logistics console access)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.staff_users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'sales', 'staff')),
    password_hash TEXT NOT NULL,
    temp_password TEXT,
    is_first_login BOOLEAN DEFAULT false,
    status TEXT DEFAULT 'Active',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Default staff accounts. Change these passwords after your first login.
INSERT INTO public.staff_users (id, username, name, role, password_hash, is_first_login, status)
VALUES
    ('staff-1', 'admin',    'Louis Kemenyo',  'admin',   'admin',        false, 'Active'),
    ('staff-2', 'manager',  'Sarah Mensah',   'manager', 'manager',      false, 'Active'),
    ('staff-3', 'sales',    'David Osei',     'sales',   'sales',        false, 'Active'),
    ('staff-4', 'staff',    'Joshua Kemenyo', 'staff',   'TX-TEMP-2026', true,  'Pending Reset'),
    ('staff-5', 'sysadmin', 'System Admin',   'admin',   'admin',        false, 'Active')
ON CONFLICT (username) DO NOTHING;


-- ==============================================================================
-- 2. CLIENT USERS (visitor accounts created from the public signup page)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.client_users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ==============================================================================
-- 3. VEHICLES (marketplace inventory)
-- "images" is JSONB because the lightweight fleet listing reads images->>0.
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.vehicles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER NOT NULL,
    price_usd NUMERIC NOT NULL,
    promo_price_usd NUMERIC,
    condition TEXT NOT NULL,
    source_country TEXT NOT NULL,
    mileage NUMERIC NOT NULL,
    fuel_type TEXT NOT NULL,
    engine_capacity TEXT,
    colors TEXT[] DEFAULT '{}',
    features TEXT[] DEFAULT '{}',
    custom_specs JSONB NOT NULL DEFAULT '[]'::jsonb,
    description TEXT,
    images JSONB NOT NULL DEFAULT '[]'::jsonb,
    availability_status TEXT DEFAULT 'Available',
    is_featured BOOLEAN NOT NULL DEFAULT false,
    is_new_arrival BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ==============================================================================
-- 4. BOOKINGS (vehicle reservations)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.bookings (
    id TEXT PRIMARY KEY,
    vehicle_name TEXT NOT NULL,
    vehicle_price_usd NUMERIC NOT NULL,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    id_number TEXT,
    status TEXT DEFAULT 'Pending' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ==============================================================================
-- 5. SHIPMENTS (delivery tracking)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.shipments (
    id TEXT PRIMARY KEY,
    tracking_id TEXT UNIQUE NOT NULL,
    vehicle_name TEXT NOT NULL,
    status TEXT NOT NULL,
    location TEXT NOT NULL,
    progress INTEGER NOT NULL DEFAULT 10,
    customer_email TEXT,
    eta TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ==============================================================================
-- 6. CUSTOMERS (client directory in the admin console)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.customers (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    tier TEXT DEFAULT 'New',
    id_number TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ==============================================================================
-- 7. INQUIRIES (website contact form messages)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.inquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    inquiry_type TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'Unread' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ==============================================================================
-- 8. TESTIMONIALS (visitor feedback shown in the homepage marquee)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.testimonials (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    location TEXT,
    rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
    quote TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ==============================================================================
-- 9. PROTOCOLS (platform settings: exchange rate, fees, maintenance)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.protocols (
    id TEXT PRIMARY KEY,
    exchange_rate NUMERIC NOT NULL DEFAULT 15.80,
    inspection_fee NUMERIC NOT NULL DEFAULT 2500,
    maintenance_mode BOOLEAN NOT NULL DEFAULT false,
    show_estimate_payment BOOLEAN NOT NULL DEFAULT true,
    estimate_months INTEGER NOT NULL DEFAULT 60,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

INSERT INTO public.protocols (id, exchange_rate, inspection_fee, maintenance_mode, show_estimate_payment, estimate_months)
VALUES ('system_cfg', 15.80, 2500, false, true, 60)
ON CONFLICT (id) DO NOTHING;


-- ==============================================================================
-- 10. PASSWORD RESET REQUESTS (visitor requests; staff issues temp password)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.password_reset_requests (
    id TEXT PRIMARY KEY,
    client_id TEXT,
    name TEXT,
    email TEXT NOT NULL,
    phone TEXT,
    status TEXT DEFAULT 'Pending' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ==============================================================================
-- 11. NEWSLETTER SUBSCRIBERS (emails from the footer form)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    email TEXT NOT NULL UNIQUE,
    source TEXT DEFAULT 'footer' NOT NULL,
    status TEXT DEFAULT 'Subscribed' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ==============================================================================
-- UPGRADES FOR DATABASES THAT ALREADY RAN AN OLDER VERSION OF THIS SCRIPT
-- ==============================================================================
-- customers.tier is read by the client directory and written by saveCustomer.
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS tier TEXT DEFAULT 'New';

-- protocols.show_estimate_payment turns the "Est. $…/mo" estimate on or off.
ALTER TABLE public.protocols ADD COLUMN IF NOT EXISTS show_estimate_payment BOOLEAN NOT NULL DEFAULT true;

-- protocols.estimate_months is the number of months used by that estimate.
ALTER TABLE public.protocols ADD COLUMN IF NOT EXISTS estimate_months INTEGER NOT NULL DEFAULT 60;

-- vehicles.custom_specs stores admin-defined specification rows (label/value pairs).
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS custom_specs JSONB NOT NULL DEFAULT '[]'::jsonb;

-- vehicles.is_featured drives the homepage "Featured" section.
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;

-- vehicles.is_new_arrival drives the "New arrivals" showcase.
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS is_new_arrival BOOLEAN NOT NULL DEFAULT false;

-- vehicles.is_published keeps a half-finished listing off the public site.
ALTER TABLE public.vehicles ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT true;

-- Older schemas declared customers.id as TEXT PRIMARY KEY without a default,
-- so inserts from the app failed. Add a text-compatible default.
ALTER TABLE public.customers ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;

-- Older schemas stored vehicle images as TEXT[], which the fleet listing
-- cannot query with images->>0. Convert to JSONB once.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'vehicles'
      AND column_name = 'images'
      AND data_type = 'ARRAY'
  ) THEN
    ALTER TABLE public.vehicles ALTER COLUMN images DROP DEFAULT;
    ALTER TABLE public.vehicles ALTER COLUMN images TYPE JSONB USING to_jsonb(images);
    ALTER TABLE public.vehicles ALTER COLUMN images SET DEFAULT '[]'::jsonb;
  END IF;
END $$;


-- ==============================================================================
-- INDEXES
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_vehicles_created_at ON public.vehicles (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.bookings (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_email ON public.bookings (lower(email));
CREATE INDEX IF NOT EXISTS idx_shipments_created_at ON public.shipments (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shipments_customer_email ON public.shipments (lower(customer_email));
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON public.inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_email ON public.inquiries (lower(email));
CREATE INDEX IF NOT EXISTS idx_testimonials_created_at ON public.testimonials (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_password_reset_requests_status ON public.password_reset_requests (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_created_at ON public.newsletter_subscribers (created_at DESC);


-- ==============================================================================
-- ROW LEVEL SECURITY
-- ==============================================================================
-- The site uses its own localStorage-based auth rather than Supabase Auth, so
-- the anon key needs table access. These are permissive policies intended for
-- this client-only setup. Move authentication to Supabase Auth (or a backend)
-- before handling sensitive data in production.

ALTER TABLE public.staff_users  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.protocols    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- staff_users
DROP POLICY IF EXISTS "Allow public read access on staff_users" ON public.staff_users;
DROP POLICY IF EXISTS "Allow public insert on staff_users" ON public.staff_users;
DROP POLICY IF EXISTS "Allow public update on staff_users" ON public.staff_users;
DROP POLICY IF EXISTS "Allow public delete on staff_users" ON public.staff_users;
CREATE POLICY "Allow public read access on staff_users" ON public.staff_users FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on staff_users" ON public.staff_users FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update on staff_users" ON public.staff_users FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public delete on staff_users" ON public.staff_users FOR DELETE TO anon, authenticated USING (true);

-- client_users
DROP POLICY IF EXISTS "Allow public read access on client_users" ON public.client_users;
DROP POLICY IF EXISTS "Allow public insert on client_users" ON public.client_users;
CREATE POLICY "Allow public read access on client_users" ON public.client_users FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on client_users" ON public.client_users FOR INSERT TO anon, authenticated WITH CHECK (true);

-- vehicles
DROP POLICY IF EXISTS "Allow public read access on vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Allow public insert on vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Allow public update on vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Allow public delete on vehicles" ON public.vehicles;
CREATE POLICY "Allow public read access on vehicles" ON public.vehicles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on vehicles" ON public.vehicles FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update on vehicles" ON public.vehicles FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public delete on vehicles" ON public.vehicles FOR DELETE TO anon, authenticated USING (true);

-- bookings
DROP POLICY IF EXISTS "Allow public read access on bookings" ON public.bookings;
DROP POLICY IF EXISTS "Allow public insert on bookings" ON public.bookings;
DROP POLICY IF EXISTS "Allow public update on bookings" ON public.bookings;
CREATE POLICY "Allow public read access on bookings" ON public.bookings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on bookings" ON public.bookings FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update on bookings" ON public.bookings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- shipments
DROP POLICY IF EXISTS "Allow public read access on shipments" ON public.shipments;
DROP POLICY IF EXISTS "Allow public insert on shipments" ON public.shipments;
DROP POLICY IF EXISTS "Allow public update on shipments" ON public.shipments;
CREATE POLICY "Allow public read access on shipments" ON public.shipments FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on shipments" ON public.shipments FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update on shipments" ON public.shipments FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- customers
DROP POLICY IF EXISTS "Allow public read access on customers" ON public.customers;
DROP POLICY IF EXISTS "Allow public insert on customers" ON public.customers;
DROP POLICY IF EXISTS "Allow public update on customers" ON public.customers;
CREATE POLICY "Allow public read access on customers" ON public.customers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on customers" ON public.customers FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update on customers" ON public.customers FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- inquiries
DROP POLICY IF EXISTS "Allow public read access on inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Allow public insert on inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Allow public update on inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Allow public delete on inquiries" ON public.inquiries;
CREATE POLICY "Allow public read access on inquiries" ON public.inquiries FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on inquiries" ON public.inquiries FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update on inquiries" ON public.inquiries FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public delete on inquiries" ON public.inquiries FOR DELETE TO anon, authenticated USING (true);

-- testimonials
DROP POLICY IF EXISTS "Allow public read access on testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Allow public insert on testimonials" ON public.testimonials;
CREATE POLICY "Allow public read access on testimonials" ON public.testimonials FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on testimonials" ON public.testimonials FOR INSERT TO anon, authenticated WITH CHECK (true);

-- password_reset_requests
DROP POLICY IF EXISTS "Allow public read access on password_reset_requests" ON public.password_reset_requests;
DROP POLICY IF EXISTS "Allow public insert on password_reset_requests" ON public.password_reset_requests;
DROP POLICY IF EXISTS "Allow public update on password_reset_requests" ON public.password_reset_requests;
CREATE POLICY "Allow public read access on password_reset_requests" ON public.password_reset_requests FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on password_reset_requests" ON public.password_reset_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update on password_reset_requests" ON public.password_reset_requests FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- newsletter_subscribers
DROP POLICY IF EXISTS "Allow public read access on newsletter_subscribers" ON public.newsletter_subscribers;
DROP POLICY IF EXISTS "Allow public insert on newsletter_subscribers" ON public.newsletter_subscribers;
DROP POLICY IF EXISTS "Allow public update on newsletter_subscribers" ON public.newsletter_subscribers;
DROP POLICY IF EXISTS "Allow public delete on newsletter_subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Allow public read access on newsletter_subscribers" ON public.newsletter_subscribers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on newsletter_subscribers" ON public.newsletter_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update on newsletter_subscribers" ON public.newsletter_subscribers FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow public delete on newsletter_subscribers" ON public.newsletter_subscribers FOR DELETE TO anon, authenticated USING (true);

-- protocols
DROP POLICY IF EXISTS "Allow public read access on protocols" ON public.protocols;
DROP POLICY IF EXISTS "Allow public update on protocols" ON public.protocols;
CREATE POLICY "Allow public read access on protocols" ON public.protocols FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public update on protocols" ON public.protocols FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);


-- ==============================================================================
-- STORAGE: VEHICLE IMAGES
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('vehicles', 'vehicles', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read vehicle images" ON storage.objects;
CREATE POLICY "Public read vehicle images" ON storage.objects
  FOR SELECT USING (bucket_id = 'vehicles');

DROP POLICY IF EXISTS "Public upload vehicle images" ON storage.objects;
CREATE POLICY "Public upload vehicle images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'vehicles');

DROP POLICY IF EXISTS "Public update vehicle images" ON storage.objects;
CREATE POLICY "Public update vehicle images" ON storage.objects
  FOR UPDATE USING (bucket_id = 'vehicles');

DROP POLICY IF EXISTS "Public delete vehicle images" ON storage.objects;
CREATE POLICY "Public delete vehicle images" ON storage.objects
  FOR DELETE USING (bucket_id = 'vehicles');
