-- =====================================================================
-- KUFI'S PROTEIN HUB - Supabase setup (run once: SQL Editor -> New query -> Run)
-- Safe to run again: it won't duplicate anything.
-- =====================================================================

create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  name         text not null,
  category     text not null default 'Chicken',
  price        bigint not null check (price >= 0),
  unit         text not null default '1kg',
  badge        text,
  description  text,
  origin       text,
  nutrition    jsonb not null default '[]'::jsonb,
  images       text[] not null default '{}',
  status       text not null default 'available'
               check (status in ('available','sold_out','hidden')),
  is_featured  boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists products_created_idx on public.products (created_at desc);
create index if not exists products_status_idx  on public.products (status);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
for each row execute function public.touch_updated_at();

-- Admins: only accounts listed here can change products
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- Kept in a "private" schema so it can't be called through the public API; the security rules still use it.
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin() returns boolean
language sql security definer set search_path = '' stable as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;
drop function if exists public.is_admin();

-- Row Level Security
alter table public.products enable row level security;
alter table public.admins   enable row level security;

drop policy if exists "Public can view shop products" on public.products;
drop policy if exists "Admins can view all products"  on public.products;
drop policy if exists "Admins can insert products"    on public.products;
drop policy if exists "Admins can update products"    on public.products;
drop policy if exists "Admins can delete products"    on public.products;
drop policy if exists "Admins can read own row"       on public.admins;

create policy "Public can view shop products" on public.products for select using (status in ('available','sold_out'));
create policy "Admins can view all products"  on public.products for select using (private.is_admin());
create policy "Admins can insert products"    on public.products for insert with check (private.is_admin());
create policy "Admins can update products"    on public.products for update using (private.is_admin()) with check (private.is_admin());
create policy "Admins can delete products"    on public.products for delete using (private.is_admin());
create policy "Admins can read own row"       on public.admins   for select using (user_id = (select auth.uid()));

-- Photo storage. The bucket is public, so photo links work for everyone without a "select" policy;
-- leaving that policy out stops visitors from listing every file. Only admins can upload or delete.
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images"   on storage.objects;
drop policy if exists "Admins can view product images"   on storage.objects;
drop policy if exists "Admins can upload product images" on storage.objects;
drop policy if exists "Admins can update product images" on storage.objects;
drop policy if exists "Admins can delete product images" on storage.objects;

-- Admins need to see files to delete them (Supabase checks both).
create policy "Admins can view product images"   on storage.objects for select using (bucket_id = 'product-images' and private.is_admin());
create policy "Admins can upload product images" on storage.objects for insert with check (bucket_id = 'product-images' and private.is_admin());
create policy "Admins can update product images" on storage.objects for update using (bucket_id = 'product-images' and private.is_admin());
create policy "Admins can delete product images" on storage.objects for delete using (bucket_id = 'product-images' and private.is_admin());

-- ---------------------------------------------------------------------
-- Testimonials (added and managed from the admin panel)
-- ---------------------------------------------------------------------
create table if not exists public.testimonials (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  area          text,
  quote         text not null check (char_length(quote) <= 400),
  rating        int  not null default 5 check (rating between 1 and 5),
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists testimonials_created_idx on public.testimonials (created_at desc);

drop trigger if exists testimonials_touch on public.testimonials;
create trigger testimonials_touch before update on public.testimonials
for each row execute function public.touch_updated_at();

alter table public.testimonials enable row level security;

drop policy if exists "Public can view published testimonials" on public.testimonials;
drop policy if exists "Admins can view all testimonials"       on public.testimonials;
drop policy if exists "Admins can insert testimonials"         on public.testimonials;
drop policy if exists "Admins can update testimonials"         on public.testimonials;
drop policy if exists "Admins can delete testimonials"         on public.testimonials;

create policy "Public can view published testimonials" on public.testimonials for select using (is_published);
create policy "Admins can view all testimonials"       on public.testimonials for select using (private.is_admin());
create policy "Admins can insert testimonials"         on public.testimonials for insert with check (private.is_admin());
create policy "Admins can update testimonials"         on public.testimonials for update using (private.is_admin()) with check (private.is_admin());
create policy "Admins can delete testimonials"         on public.testimonials for delete using (private.is_admin());

-- ---------------------------------------------------------------------
-- Pricing, approximate weight and "ready in" time for products
-- sold_by: 'kg' (price is per kg) or 'unit' (price per item/pack, e.g. "bird", "pack of 7")
-- weight_min / weight_max: approximate kg per item, shown to shoppers (with a per-kg guide)
-- lead_time: how soon after ordering it can be supplied ('today','24h','48h','72h','1w')
-- ---------------------------------------------------------------------
alter table public.products
  add column if not exists sold_by    text not null default 'unit',
  add column if not exists weight_min numeric(6,2),
  add column if not exists weight_max numeric(6,2),
  add column if not exists lead_time  text not null default 'today';
alter table public.products drop constraint if exists products_sold_by_check;
alter table public.products add constraint products_sold_by_check check (sold_by in ('kg','unit'));
alter table public.products drop constraint if exists products_lead_time_check;
alter table public.products add constraint products_lead_time_check check (lead_time in ('today','24h','48h','72h','1w'));
alter table public.products drop constraint if exists products_weight_check;
alter table public.products add constraint products_weight_check check (
  (weight_min is null or weight_min > 0) and (weight_max is null or weight_max > 0)
  and (weight_min is null or weight_max is null or weight_max >= weight_min));

-- ---------------------------------------------------------------------
-- WhatsApp button clicks (counted on the admin dashboard)
-- Visitors can only add a click; only admins can read or clear them.
-- ---------------------------------------------------------------------
create table if not exists public.whatsapp_clicks (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  source       text not null default 'other' check (char_length(source) <= 40),
  path         text check (char_length(path) <= 200),
  product_slug text check (char_length(product_slug) <= 120)
);
create index if not exists whatsapp_clicks_created_idx on public.whatsapp_clicks (created_at desc);
alter table public.whatsapp_clicks enable row level security;
drop policy if exists "Anyone can record a WhatsApp click" on public.whatsapp_clicks;
drop policy if exists "Admins can view WhatsApp clicks"    on public.whatsapp_clicks;
drop policy if exists "Admins can delete WhatsApp clicks"  on public.whatsapp_clicks;
create policy "Anyone can record a WhatsApp click" on public.whatsapp_clicks for insert to anon, authenticated
  with check (created_at > now() - interval '1 minute' and created_at < now() + interval '1 minute');
create policy "Admins can view WhatsApp clicks"    on public.whatsapp_clicks for select using (private.is_admin());
create policy "Admins can delete WhatsApp clicks"  on public.whatsapp_clicks for delete using (private.is_admin());

-- ---------------------------------------------------------------------
-- Starter products (the ones the site already had). Edit or delete them
-- from the admin panel. Running this file again re-adds any you deleted,
-- so delete this block first if you run it a second time.
-- ---------------------------------------------------------------------
insert into public.products (slug, name, category, price, unit, badge, is_featured, images, description, origin, nutrition) values
('fresh-jumbo-prawns', 'Fresh Jumbo Prawns', 'Seafood', 12000, 'kg', 'Fresh catch', true,
  array['https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?q=80&w=1200&auto=format&fit=crop'],
  'Freshly harvested jumbo prawns, picked for a firm bite and sweet, clean flavour. Lovely grilled with garlic butter, steamed, or stirred into a pot of seafood okra.',
  'From Atlantic coastal waters, brought to Kano on an unbroken cold chain.',
  '[{"label":"Calories","value":"99 kcal"},{"label":"Protein","value":"24g"},{"label":"Fat","value":"0.3g"},{"label":"Carbohydrates","value":"0.2g"}]'),
('premium-whole-chicken', 'Premium Whole Chicken', 'Chicken', 5500, 'bird', null, true,
  array['https://images.unsplash.com/photo-1587593810167-a84920ea0781?q=80&w=1200&auto=format&fit=crop'],
  'A whole chicken, cleaned, chilled and ready for your pot. Roast it for Sunday lunch, grill it, or cut it up for pepper soup.',
  'Raised and processed locally, kept chilled until it reaches your door.',
  '[{"label":"Calories","value":"239 kcal"},{"label":"Protein","value":"27g"},{"label":"Fat","value":"14g"},{"label":"Carbohydrates","value":"0g"}]'),
('premium-beef-cuts', 'Premium Beef Cuts', 'Beef', 4500, 'kg', 'Prime cut', true,
  array['https://images.unsplash.com/photo-1603048297172-c92544798d5a?q=80&w=1200&auto=format&fit=crop'],
  'Hand-picked beef, trimmed and portioned for stews, suya-style grilling or a slow roast. Rich flavour, consistent quality.',
  'From butchers we trust, kept cold from the block to your kitchen.',
  '[{"label":"Calories","value":"250 kcal"},{"label":"Protein","value":"26g"},{"label":"Fat","value":"17g"},{"label":"Carbohydrates","value":"0g"}]'),
('turkey-wings', 'Turkey Wings', 'Turkey', 15500, 'pack of 7', null, false,
  array['https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?q=80&w=1200&auto=format&fit=crop'],
  'Meaty turkey wings, cleaned and frozen fresh. A favourite for the grill and for stew.',
  'Delivered frozen within Kano State.',
  '[{"label":"Calories","value":"203 kcal"},{"label":"Protein","value":"29g"},{"label":"Fat","value":"9g"},{"label":"Carbohydrates","value":"0g"}]'),
('croaker-fish', 'Croaker Fish', 'Fish', 9500, 'piece', null, false,
  array['https://images.unsplash.com/photo-1510130387422-82bed34b37e9?q=80&w=1200&auto=format&fit=crop'],
  'Whole croaker, cleaned and ready to grill, fry or drop into pepper soup.',
  'Fresh catch, delivered the same day within Kano State.',
  '[{"label":"Calories","value":"105 kcal"},{"label":"Protein","value":"18g"},{"label":"Fat","value":"3g"},{"label":"Carbohydrates","value":"0g"}]'),
('chicken-gizzard', 'Chicken Gizzard', 'Offals', 9500, 'pack of 32', null, false,
  array['https://images.unsplash.com/photo-1604503468506-a8da13d82791?q=80&w=1200&auto=format&fit=crop'],
  'Cleaned chicken gizzards, packed fresh. Made for peppered gizzard and gizdodo.',
  'Processed locally, delivered chilled within Kano State.',
  '[{"label":"Calories","value":"94 kcal"},{"label":"Protein","value":"17g"},{"label":"Fat","value":"2.1g"},{"label":"Carbohydrates","value":"0g"}]')
on conflict (slug) do nothing;
update public.products set sold_by = 'kg' where unit = 'kg';
