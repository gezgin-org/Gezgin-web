-- ============================================================================
-- GEZGIN — Essence of Elegance
-- Production Supabase PostgreSQL Schema, RLS Policies, Indexes & Seed Data
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ADMIN USERS TABLE (Strict Admin Access Control)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default 'Gezgin Admin',
  role text not null default 'admin' check (role in ('admin', 'super_admin')),
  created_at timestamptz not null default now()
);

-- Helper function to check if current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where id = (select auth.uid())
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. CATEGORIES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_slug on public.categories(slug);
create index if not exists idx_categories_active_sort on public.categories(is_active, sort_order);

-- ----------------------------------------------------------------------------
-- 3. PRODUCTS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  tagline text not null default '',
  description text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  price numeric(10, 2) not null check (price >= 0),
  compare_at_price numeric(10, 2) check (compare_at_price is null or compare_at_price >= 0),
  volume text not null default '50 ML',
  variants jsonb not null default '[]'::jsonb,
  concentration text not null default 'Extrait de Parfum',
  image_url text not null default '/images/razmir.jpg',
  gallery_urls text[] not null default '{}',
  top_notes text[] not null default '{}',
  heart_notes text[] not null default '{}',
  base_notes text[] not null default '{}',
  stock integer not null default 25 check (stock >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_slug on public.products(slug);
create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_featured_active on public.products(is_featured, is_active, sort_order);

-- ----------------------------------------------------------------------------
-- 4. SITE CONTENT / CMS TABLE (Editable from Admin CMS)
-- ----------------------------------------------------------------------------
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. ORDERS TABLE (Logged from "Order Now" WhatsApp Checkout)
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_address text,
  customer_notes text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10, 2) not null default 0,
  currency text not null default '₹',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_orders_status on public.orders(status);

-- ----------------------------------------------------------------------------
-- 6. CONTACT MESSAGES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text not null default 'General Inquiry',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created_at on public.contact_messages(created_at desc);

-- ----------------------------------------------------------------------------
-- UPDATED_AT TRIGGERS
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_site_content_updated_at on public.site_content;
create trigger trg_site_content_updated_at
  before update on public.site_content
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- TABLE GRANTS (Required for Supabase anon & authenticated roles alongside RLS)
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

grant select on public.admin_users to authenticated;

grant select on public.categories, public.products, public.site_content to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.site_content to authenticated;

grant insert on public.orders, public.contact_messages to anon, authenticated;
grant select, update, delete on public.orders, public.contact_messages to authenticated;

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.site_content enable row level security;
alter table public.orders enable row level security;
alter table public.contact_messages enable row level security;

-- admin_users: admins can read their own row
drop policy if exists "Admins can view admin_users" on public.admin_users;
create policy "Admins can view admin_users"
  on public.admin_users for select
  using ((select auth.uid()) = id or public.is_admin());

-- categories: public read active, admin full access
drop policy if exists "Public can read active categories" on public.categories;
create policy "Public can read active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories for insert
  with check (public.is_admin());

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories for update
  using (public.is_admin());

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories for delete
  using (public.is_admin());

-- products: public read active, admin full access
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products for insert
  with check (public.is_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products for update
  using (public.is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products for delete
  using (public.is_admin());

-- site_content: public read, admin full write
drop policy if exists "Public can read site_content" on public.site_content;
create policy "Public can read site_content"
  on public.site_content for select
  using (true);

drop policy if exists "Admins can upsert site_content" on public.site_content;
create policy "Admins can upsert site_content"
  on public.site_content for insert
  with check (public.is_admin());

drop policy if exists "Admins can update site_content" on public.site_content;
create policy "Admins can update site_content"
  on public.site_content for update
  using (public.is_admin());

drop policy if exists "Admins can delete site_content" on public.site_content;
create policy "Admins can delete site_content"
  on public.site_content for delete
  using (public.is_admin());

-- orders: public can create order inquiry, only admins can read/update/delete
drop policy if exists "Public can create orders" on public.orders;
create policy "Public can create orders"
  on public.orders for insert
  with check (true);

drop policy if exists "Admins can read orders" on public.orders;
create policy "Admins can read orders"
  on public.orders for select
  using (public.is_admin());

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update
  using (public.is_admin());

drop policy if exists "Admins can delete orders" on public.orders;
create policy "Admins can delete orders"
  on public.orders for delete
  using (public.is_admin());

-- contact_messages: public can submit inquiry, only admins can read/update/delete
drop policy if exists "Public can submit contact_messages" on public.contact_messages;
create policy "Public can submit contact_messages"
  on public.contact_messages for insert
  with check (true);

drop policy if exists "Admins can read contact_messages" on public.contact_messages;
create policy "Admins can read contact_messages"
  on public.contact_messages for select
  using (public.is_admin());

drop policy if exists "Admins can update contact_messages" on public.contact_messages;
create policy "Admins can update contact_messages"
  on public.contact_messages for update
  using (public.is_admin());

drop policy if exists "Admins can delete contact_messages" on public.contact_messages;
create policy "Admins can delete contact_messages"
  on public.contact_messages for delete
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- SEED INITIAL CATEGORIES & SIGNATURE GEZGIN FRAGRANCES
-- ----------------------------------------------------------------------------
insert into public.categories (name, slug, description, sort_order, is_active)
values
  ('Signature Trio', 'signature-trio', 'Our iconic debut house creations crafted in small batches.', 1, true),
  ('Oud & Woody', 'oud-woody', 'Deep resinous woods, smoked oud, and velvety cedar.', 2, true),
  ('Amber & Oriental', 'amber-oriental', 'Warm golden amber, saffron spice, and nocturnal vanilla.', 3, true),
  ('Floral & Musk', 'floral-musk', 'Luminous white florals balanced by skin-warm musk.', 4, true)
on conflict (slug) do nothing;

insert into public.products (
  name, slug, tagline, description, category_id, price, compare_at_price,
  volume, concentration, image_url, gallery_urls,
  top_notes, heart_notes, base_notes, stock, is_featured, is_active, sort_order
)
values
  (
    'RAZMIR',
    'razmir',
    'The bold expression.',
    'An arresting nocturne of black pepper, smoked Cambodian oud, and dark leather. Razmir commands the room with quiet authority and leaves an unmistakable velvet trail long into the night.',
    (select id from public.categories where slug = 'signature-trio' limit 1),
    145.00,
    170.00,
    '50 ML',
    'Extrait de Parfum',
    '/images/razmir.jpg',
    array['/images/razmir.jpg', '/images/razmir-dark.jpg', '/images/hero-trio.jpg'],
    array['Black Pepper', 'Calabrian Bergamot', 'Cardamom'],
    array['Smoked Oud', 'Turkish Rose', 'Labdanum'],
    array['Dark Leather', 'Vetiver', 'Black Amber'],
    42,
    true,
    true,
    1
  ),
  (
    'HALMIA',
    'halmia',
    'The golden elegance.',
    'Radiant saffron threads meet liquid golden amber and honeyed jasmine petals. Halmia captures the warmth of gilded twilight—luminous, opulent, and effortlessly refined.',
    (select id from public.categories where slug = 'signature-trio' limit 1),
    155.00,
    185.00,
    '50 ML',
    'Extrait de Parfum',
    '/images/halmia.jpg',
    array['/images/halmia.jpg', '/images/hero-trio.jpg', '/images/atelier.jpg'],
    array['Red Saffron', 'Blood Orange', 'Pink Pepper'],
    array['Jasmine Sambac', 'Golden Amber', 'Praline'],
    array['Madagascar Vanilla', 'Sandalwood', 'White Musk'],
    36,
    true,
    true,
    2
  ),
  (
    'GEZEL',
    'gezel',
    'The timeless presence.',
    'Spiced bronze resin, roasted tonka bean, and warm cedarwood intertwine in a composition built for permanence. Gezel is an intimate signature of warmth and distinction.',
    (select id from public.categories where slug = 'signature-trio' limit 1),
    150.00,
    null,
    '50 ML',
    'Extrait de Parfum',
    '/images/gezel.jpg',
    array['/images/gezel.jpg', '/images/hero-trio.jpg', '/images/atelier.jpg'],
    array['Cinnamon Bark', 'Nutmeg', 'Mandarin Zest'],
    array['Roasted Tonka', 'Myrrh Resin', 'Iris Butter'],
    array['Atlas Cedar', 'Benzoin', 'Cashmere Musk'],
    28,
    true,
    true,
    3
  )
on conflict (slug) do nothing;

-- ============================================================================
-- HOW TO GRANT ADMIN ACCESS AFTER CREATING YOUR SUPABASE AUTH USER:
-- 1. Create a user in Supabase Dashboard -> Authentication -> Users
-- 2. Run the SQL below replacing the email with your admin email:
--
-- insert into public.admin_users (id, email, full_name, role)
-- select id, email, 'Gezgin Founder', 'super_admin'
-- from auth.users
-- where email = 'admin@gezginperfumes.com'
-- on conflict (id) do nothing;
-- ============================================================================
