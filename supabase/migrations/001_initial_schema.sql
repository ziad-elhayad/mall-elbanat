-- Mol El-banat — Initial Schema & Seed Data
-- Run this in Supabase SQL Editor or via Supabase CLI

-- ============ TABLES ============

CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  name_ar TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  gradient_class TEXT NOT NULL,
  icon_key TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subcategories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_key TEXT NOT NULL REFERENCES categories(key) ON DELETE CASCADE,
  name_ar TEXT NOT NULL,
  product_count INT DEFAULT 0,
  sort_order INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  initials TEXT NOT NULL,
  rating DECIMAL(2,1) NOT NULL,
  sales_count TEXT NOT NULL,
  response_time TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  category_key TEXT NOT NULL REFERENCES categories(key),
  name_ar TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  old_price DECIMAL(10,2),
  badge_type TEXT CHECK (badge_type IN ('new', 'sale')),
  badge_text TEXT,
  gradient_class TEXT NOT NULL,
  rating DECIMAL(2,1) NOT NULL,
  review_count INT NOT NULL DEFAULT 0,
  description_ar TEXT,
  is_best_seller BOOLEAN DEFAULT FALSE,
  is_trending BOOLEAN DEFAULT FALSE,
  shop_type TEXT NOT NULL DEFAULT 'fashion' CHECK (shop_type IN ('fashion', 'cosmetics')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  text_ar TEXT NOT NULL,
  sort_order INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS hero_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  value TEXT NOT NULL,
  label_ar TEXT NOT NULL,
  sort_order INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS promo_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ar TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  cta_link TEXT,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  avatar_initial TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address_line TEXT NOT NULL,
  city TEXT NOT NULL,
  governorate TEXT NOT NULL,
  is_default BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  order_number TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('delivered', 'shipping', 'processing')),
  total DECIMAL(10,2) NOT NULL,
  item_count INT NOT NULL,
  ordered_at DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  quantity INT NOT NULL DEFAULT 1,
  price DECIMAL(10,2) NOT NULL,
  color TEXT,
  size TEXT
);

CREATE TABLE IF NOT EXISTS wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

CREATE TABLE IF NOT EXISTS cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1,
  color TEXT,
  size TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id, color, size)
);

-- ============ ROW LEVEL SECURITY ============

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE hero_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE promo_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- Public read for catalog
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public read subcategories" ON subcategories FOR SELECT USING (true);
CREATE POLICY "Public read stores" ON stores FOR SELECT USING (true);
CREATE POLICY "Public read products" ON products FOR SELECT USING (true);
CREATE POLICY "Public read testimonials" ON testimonials FOR SELECT USING (true);
CREATE POLICY "Public read hero_stats" ON hero_stats FOR SELECT USING (true);
CREATE POLICY "Public read promo_banners" ON promo_banners FOR SELECT USING (true);

-- Newsletter: anyone can subscribe
CREATE POLICY "Anyone can subscribe" ON newsletter_subscriptions FOR INSERT WITH CHECK (true);

-- User-owned data
CREATE POLICY "Users read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users read own addresses" ON addresses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users manage own addresses" ON addresses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users read own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users read own order items" ON order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "Users manage own wishlist" ON wishlist_items FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own cart" ON cart_items FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ SEED DATA ============

INSERT INTO categories (key, name_ar, description_ar, gradient_class, icon_key, sort_order) VALUES
  ('fashion', 'الأزياء', 'فساتين، بلايز، بناطيل', 'grad-1', 'fashion', 1),
  ('cosmetics', 'مكياج وعناية', 'سكين كير ومكياج', 'grad-3', 'cosmetics', 2),
  ('accessories', 'إكسسوارات', 'مجوهرات وإضافات أنيقة', 'grad-4', 'accessories', 3),
  ('perfume', 'عطور', 'عطور فرنسية وشرقية', 'grad-6', 'perfume', 4),
  ('shoes', 'أحذية', 'كعوب وفلات شيك', 'grad-5', 'shoes', 5),
  ('bags', 'حقائب', 'حقائب يد ومناسبات', 'grad-2', 'bags', 6)
ON CONFLICT (key) DO NOTHING;

INSERT INTO subcategories (category_key, name_ar, product_count, sort_order) VALUES
  ('fashion', 'بناطيل', 14, 0), ('fashion', 'قمصان', 21, 1), ('fashion', 'فساتين', 28, 2),
  ('fashion', 'تنانير', 35, 3), ('fashion', 'بليزر', 42, 4), ('fashion', 'جاكيتات', 49, 5),
  ('fashion', 'تيشيرتات', 56, 6), ('fashion', 'هوديز', 63, 7),
  ('cosmetics', 'العناية بالبشرة', 14, 0), ('cosmetics', 'مكياج', 21, 1),
  ('cosmetics', 'العناية بالشعر', 28, 2), ('cosmetics', 'العناية بالجسم', 35, 3);

-- Stores and products are managed via the Admin Dashboard.
-- See migration 003_admin_products.sql for the updated schema.
-- To seed stores, use the Admin Dashboard or run manual INSERTs.

INSERT INTO testimonials (customer_name, text_ar, sort_order) VALUES
  ('ندى محمود', 'تجربة تسوّق راقية فعلاً، جودة المنتجات فاقت توقعاتي والتغليف كان أنيق جدًا.', 1),
  ('مريم خالد', 'أخيرًا منصة تجمع أفضل المتاجر المصرية في مكان واحد وبثقة. التوصيل كان سريع جدًا.', 2),
  ('ياسمين علي', 'واجهة سهلة الاستخدام وتصميم جميل يخليكِ تحسي إنك بتتسوقي من مكان فاخر.', 3);

INSERT INTO hero_stats (value, label_ar, sort_order) VALUES
  ('+180', 'متجر موثوق', 1),
  ('+40k', 'عميلة راضية', 2),
  ('4.9', 'تقييم عام', 3);

INSERT INTO promo_banners (title_ar, description_ar, cta_link, is_active) VALUES
  ('خصم 30% على كل مستلزمات العروس', 'تشكيلة محدودة من أفضل متاجرنا — فساتين، مكياج ثابت، وإكسسوارات لؤلؤية. العرض حتى نهاية الشهر.', '/shop', true);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, avatar_initial)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.email,
    LEFT(COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email), 1)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
