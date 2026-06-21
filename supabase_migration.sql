-- ============================================================
-- E-Commerce Supabase Migration Script
-- Run this in your Supabase SQL Editor (supabase.com > SQL Editor)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────
-- 1. PROFILES (extends auth.users)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT,
  avatar_url  TEXT,
  role        TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─────────────────────────────────────────
-- 2. CATEGORIES
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL UNIQUE,
  slug        TEXT NOT NULL UNIQUE,
  icon        TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- 3. PRODUCTS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.products (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  description   TEXT,
  price         NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  original_price NUMERIC(10,2),
  stock         INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url     TEXT,
  category_id   UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  is_featured   BOOLEAN DEFAULT FALSE,
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- 4. CART ITEMS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.cart_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity    INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- ─────────────────────────────────────────
-- 5. ORDERS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.orders (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status           TEXT NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending','processing','shipped','delivered','cancelled')),
  total_amount     NUMERIC(10,2) NOT NULL,
  shipping_name    TEXT,
  shipping_email   TEXT,
  shipping_phone   TEXT,
  shipping_address TEXT,
  shipping_city    TEXT,
  shipping_state   TEXT,
  shipping_zip     TEXT,
  notes            TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- 6. ORDER ITEMS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.order_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id    UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id  UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  quantity    INTEGER NOT NULL CHECK (quantity > 0),
  unit_price  NUMERIC(10,2) NOT NULL,
  image_url   TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- ROW LEVEL SECURITY (RLS)
-- ─────────────────────────────────────────

ALTER TABLE public.profiles   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Helper: is_admin()
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Profiles
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT USING (public.is_admin());
CREATE POLICY "Admins can update all profiles" ON public.profiles FOR UPDATE USING (public.is_admin());

-- Categories (read-all, write-admin)
CREATE POLICY "Anyone can read categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Admins manage categories" ON public.categories FOR ALL USING (public.is_admin());

-- Products (read-all, write-admin)
CREATE POLICY "Anyone can read active products" ON public.products FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admins manage products" ON public.products FOR ALL USING (public.is_admin());

-- Cart (own only)
CREATE POLICY "Users manage own cart" ON public.cart_items FOR ALL USING (auth.uid() = user_id);

-- Orders (own or admin)
CREATE POLICY "Users view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users create own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins update orders" ON public.orders FOR UPDATE USING (public.is_admin());

-- Order Items (own or admin)
CREATE POLICY "Users view own order items" ON public.order_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND (user_id = auth.uid() OR public.is_admin())));
CREATE POLICY "Users create order items" ON public.order_items FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid()));

-- ─────────────────────────────────────────
-- SEED DATA
-- ─────────────────────────────────────────
INSERT INTO public.categories (name, slug, icon) VALUES
  ('Electronics',  'electronics',  '💻'),
  ('Clothing',     'clothing',     '👕'),
  ('Books',        'books',        '📚'),
  ('Home & Garden','home-garden',  '🏡'),
  ('Sports',       'sports',       '⚽'),
  ('Beauty',       'beauty',       '💄')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (name, description, price, original_price, stock, image_url, category_id, is_featured) VALUES
  ('Pro Wireless Headphones', 'Premium noise-cancelling headphones with 40hr battery life and spatial audio.', 199.99, 299.99, 45,
   'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', (SELECT id FROM categories WHERE slug='electronics'), true),
  ('Mechanical Keyboard', 'RGB backlit mechanical keyboard with Cherry MX switches. Tenkeyless layout.', 129.99, 159.99, 30,
   'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600', (SELECT id FROM categories WHERE slug='electronics'), true),
  ('4K Ultra Wide Monitor', '34-inch curved ultra-wide monitor, 144Hz refresh rate, HDR support.', 549.99, 699.99, 12,
   'https://images.unsplash.com/photo-1527443224154-c4a573d81b3c?w=600', (SELECT id FROM categories WHERE slug='electronics'), true),
  ('Wireless Charging Pad', '15W fast wireless charger compatible with all Qi devices.', 39.99, 59.99, 100,
   'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=600', (SELECT id FROM categories WHERE slug='electronics'), false),
  ('Smart Watch Series X', 'Advanced smartwatch with health monitoring, GPS, and 7-day battery.', 349.99, 399.99, 25,
   'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600', (SELECT id FROM categories WHERE slug='electronics'), true),
  ('Premium Cotton T-Shirt', 'Soft organic cotton tee, available in 8 colors. Sustainable fashion.', 29.99, NULL, 200,
   'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600', (SELECT id FROM categories WHERE slug='clothing'), false),
  ('Running Shoes Pro', 'Lightweight marathon running shoes with carbon-fiber plate technology.', 159.99, 189.99, 60,
   'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', (SELECT id FROM categories WHERE slug='sports'), true),
  ('JavaScript: The Good Parts', 'Essential guide to mastering JavaScript for modern web development.', 34.99, NULL, 75,
   'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600', (SELECT id FROM categories WHERE slug='books'), false),
  ('Yoga Mat Premium', 'Extra thick non-slip yoga mat with alignment markings. Eco-friendly.', 49.99, 69.99, 85,
   'https://images.unsplash.com/photo-1601925228613-8c56c5e9a6b3?w=600', (SELECT id FROM categories WHERE slug='sports'), false),
  ('Scented Candle Set', 'Set of 6 luxury soy wax candles with essential oil fragrances.', 59.99, NULL, 150,
   'https://images.unsplash.com/photo-1602607285793-4b88e5e89eb4?w=600', (SELECT id FROM categories WHERE slug='home-garden'), false)
ON CONFLICT DO NOTHING;
