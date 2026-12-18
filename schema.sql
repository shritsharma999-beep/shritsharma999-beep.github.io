-- =============================================================================
-- Clay Vibes by Tavishi — Complete Supabase PostgreSQL Schema & Storage Setup
-- Run this idempotent script in your Supabase SQL Editor after reviewing it.
-- =============================================================================

-- 1. Product Categories
create table if not exists public.categories (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  piece_count_label text not null default 'Curated Pieces',
  image text not null default '',
  crop_class text not null default 'object-center',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Products & Inventory
create table if not exists public.products (
  id text primary key,
  title text not null,
  category_id text references public.categories(id) on update cascade on delete set null,
  description text not null default '',
  original_price numeric(10, 2),
  discount_percent integer not null default 0,
  price numeric(10, 2) not null,
  stock integer not null default 25,
  in_stock boolean not null default true,
  rating numeric(3, 2) not null default 4.8,
  review_count integer not null default 12,
  dimensions text not null default 'Standard Atelier Size',
  capacity text not null default '500 ml',
  material text not null default 'Natural Clay & Stoneware',
  highlight text,
  care_note text not null default 'Hand wash with mild soap and warm water.',
  food_safe boolean not null default true,
  microwave_safe boolean not null default false,
  dishwasher_safe boolean not null default false,
  primary_image text not null default '',
  secondary_image text not null default '',
  primary_crop_class text not null default 'object-center',
  secondary_crop_class text not null default 'object-center',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Color Inventory / Variants per Product
create table if not exists public.product_color_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  color_name text not null,
  hex_code text not null default '#B85D3B',
  stock integer not null default 0,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_color_variants_product_id
  on public.product_color_variants(product_id);

-- 4. Promotional Offers & Discount Banners
create table if not exists public.offers (
  id text primary key,
  title text not null,
  badge_text text not null default 'SPECIAL OFFER',
  description text not null default '',
  discount_percent integer not null default 0,
  promo_code text,
  target_type text not null default 'all' check (target_type in ('all', 'category', 'product')),
  target_id text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Homepage Editor Settings (Hero Slides, Headings, Featured Selection)
create table if not exists public.homepage_settings (
  id text primary key default 'default',
  hero_slides jsonb not null default '[]'::jsonb,
  explore_heading_lead text not null default 'Explore',
  explore_heading_accent text not null default 'Clay Craft',
  promo_banner_title text not null default 'Build Your Own 3-Vessel Honeycomb Gift Box',
  promo_banner_subtitle text not null default 'Bundle & Save',
  promo_banner_image text not null default '',
  featured_product_ids jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 6. Client Orders & Requests
create table if not exists public.orders (
  id text primary key,
  tracking_code text not null,
  customer_name text not null,
  phone text not null,
  email text not null default '',
  address text not null,
  city text not null,
  postal_code text not null,
  payment_method text not null check (payment_method in ('upi', 'card', 'cod')),
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10, 2) not null default 0,
  shipping_fee numeric(10, 2) not null default 0,
  total numeric(10, 2) not null default 0,
  status text not null default 'pending',
  estimated_delivery text not null default '',
  created_at timestamptz not null default now(),
  status_updated_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_orders_phone on public.orders(phone);
create unique index if not exists idx_orders_tracking_code on public.orders(tracking_code);

create or replace function public.create_guest_order(
  p_customer_name text,
  p_phone text,
  p_email text,
  p_address text,
  p_city text,
  p_postal_code text,
  p_payment_method text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_item jsonb;
  v_product public.products%rowtype;
  v_variant public.product_color_variants%rowtype;
  v_order public.orders%rowtype;
  v_product_id text;
  v_selected_color text;
  v_quantity integer;
  v_variant_count integer;
  v_subtotal numeric(10, 2) := 0;
  v_shipping_fee numeric(10, 2);
  v_items jsonb := '[]'::jsonb;
  v_phone text;
begin
  if coalesce(jsonb_typeof(p_items), '') <> 'array' then
    raise exception 'Invalid order items.';
  end if;
  if jsonb_array_length(p_items) not between 1 and 20 then
    raise exception 'Invalid order items.';
  end if;

  v_phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  if length(btrim(coalesce(p_customer_name, ''))) < 2
    or length(v_phone) not between 10 and 13
    or length(btrim(coalesce(p_address, ''))) < 8
    or length(btrim(coalesce(p_city, ''))) < 2
    or btrim(coalesce(p_postal_code, '')) !~ '^[0-9]{6}$'
    or coalesce(p_payment_method, '') not in ('upi', 'card', 'cod') then
    raise exception 'Invalid order details.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items) as entry(value)
  loop
    v_product_id := nullif(btrim(v_item->>'productId'), '');
    if v_product_id is null or coalesce(v_item->>'quantity', '') !~ '^[0-9]{1,2}$' then
      raise exception 'Invalid cart item.';
    end if;
    v_quantity := (v_item->>'quantity')::integer;
    v_selected_color := nullif(btrim(v_item->>'selectedColor'), '');
    if v_quantity < 1 or v_quantity > 10 then
      raise exception 'Invalid cart quantity.';
    end if;
    if length(v_product_id) > 120 or length(coalesce(v_selected_color, '')) > 80 then
      raise exception 'Invalid cart item.';
    end if;
  end loop;

  for v_item in
    select jsonb_build_object(
      'productId', value->>'productId',
      'quantity', sum((value->>'quantity')::integer),
      'selectedColor', value->>'selectedColor'
    ) as value
    from jsonb_array_elements(p_items) as entry(value)
    group by value->>'productId', value->>'selectedColor'
    order by value->>'productId', value->>'selectedColor'
  loop
    v_product_id := nullif(btrim(v_item->>'productId'), '');
    v_quantity := (v_item->>'quantity')::integer;
    v_selected_color := nullif(btrim(v_item->>'selectedColor'), '');
    if v_quantity < 1 or v_quantity > 200 then
      raise exception 'Invalid cart quantity.';
    end if;

    select * into v_product
    from public.products
    where id = v_product_id
    for update;
    if not found or not coalesce(v_product.in_stock, false)
      or coalesce(v_product.stock, 0) < v_quantity then
      raise exception 'Product is unavailable or has insufficient stock.';
    end if;

    select count(*) into v_variant_count
    from public.product_color_variants
    where product_id = v_product_id;

    if v_variant_count > 0 then
      if v_selected_color is null then
        raise exception 'Choose a product color.';
      end if;
      select * into v_variant
      from public.product_color_variants
      where product_id = v_product_id and color_name = v_selected_color
      for update;
      if not found or v_variant.stock < v_quantity then
        raise exception 'Selected color is unavailable or has insufficient stock.';
      end if;
    end if;

    v_subtotal := v_subtotal + (v_product.price * v_quantity);
    v_items := v_items || jsonb_build_array(jsonb_build_object(
      'product', jsonb_strip_nulls(jsonb_build_object(
        'id', v_product.id,
        'title', v_product.title,
        'price', v_product.price,
        'originalPrice', v_product.original_price,
        'stock', v_product.stock,
        'inStock', v_product.in_stock,
        'rating', v_product.rating,
        'reviewCount', v_product.review_count,
        'category', coalesce(v_product.category_id, ''),
        'dimensions', v_product.dimensions,
        'capacity', v_product.capacity,
        'material', v_product.material,
        'highlight', v_product.highlight,
        'description', v_product.description,
        'careNote', v_product.care_note,
        'foodSafe', v_product.food_safe,
        'microwaveSafe', v_product.microwave_safe,
        'dishwasherSafe', v_product.dishwasher_safe,
        'primaryImage', v_product.primary_image,
        'primaryCropClass', v_product.primary_crop_class,
        'secondaryImage', v_product.secondary_image,
        'secondaryCropClass', v_product.secondary_crop_class
      )),
      'quantity', v_quantity,
      'selectedColor', coalesce(v_selected_color, v_product.material)
    ));
  end loop;

  v_shipping_fee := 0;
  insert into public.orders (
    id, tracking_code, customer_name, phone, email, address, city, postal_code,
    payment_method, items, subtotal, shipping_fee, total, status, estimated_delivery
  )
  values (
    'MA-' || upper(replace(gen_random_uuid()::text, '-', '')),
    'TRK-' || upper(replace(gen_random_uuid()::text, '-', '')),
    btrim(p_customer_name), v_phone, btrim(coalesce(p_email, '')),
    btrim(p_address), btrim(p_city), btrim(p_postal_code),
    p_payment_method, v_items, v_subtotal, v_shipping_fee,
    v_subtotal + v_shipping_fee, 'pending', to_char(current_date + 4, 'DD Mon')
  )
  returning * into v_order;

  return to_jsonb(v_order);
end;
$$;
revoke all on function public.create_guest_order(
  text, text, text, text, text, text, text, jsonb
) from public, anon, authenticated;
grant execute on function public.create_guest_order(
  text, text, text, text, text, text, text, jsonb
) to service_role;

-- 7. Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_color_variants enable row level security;
alter table public.offers enable row level security;
alter table public.homepage_settings enable row level security;
alter table public.orders enable row level security;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

create or replace function public.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;
revoke all on function public.is_store_admin() from public, anon;
grant execute on function public.is_store_admin() to authenticated, service_role;

create table if not exists public.edge_rate_limits (
  endpoint text not null,
  request_key text not null,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  primary key (endpoint, request_key)
);
alter table public.edge_rate_limits enable row level security;
revoke all on public.edge_rate_limits from anon, authenticated;

create or replace function public.consume_edge_rate_limit(
  p_endpoint text,
  p_request_key text,
  p_max_requests integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_request_count integer;
begin
  if coalesce(p_endpoint, '') = '' or length(p_endpoint) > 64
    or coalesce(p_request_key, '') = '' or length(p_request_key) > 128
    or coalesce(p_max_requests, 0) < 1
    or coalesce(p_window_seconds, 0) < 1 then
    raise exception 'Invalid rate limit parameters.';
  end if;

  if random() < 0.01 then
    delete from public.edge_rate_limits
    where window_started_at < v_now - interval '1 day';
  end if;

  insert into public.edge_rate_limits as current_limit (
    endpoint, request_key, window_started_at, request_count
  )
  values (p_endpoint, p_request_key, v_now, 1)
  on conflict (endpoint, request_key) do update
  set window_started_at = case
        when current_limit.window_started_at
          <= v_now - make_interval(secs => p_window_seconds)
        then v_now
        else current_limit.window_started_at
      end,
      request_count = case
        when current_limit.window_started_at
          <= v_now - make_interval(secs => p_window_seconds)
        then 1
        else current_limit.request_count + 1
      end
  returning request_count into v_request_count;

  return v_request_count <= p_max_requests;
end;
$$;

revoke all on function public.consume_edge_rate_limit(text, text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_edge_rate_limit(text, text, integer, integer)
  to service_role;

drop policy if exists "Client write categories" on public.categories;
drop policy if exists "Client write products" on public.products;
drop policy if exists "Client write color variants" on public.product_color_variants;
drop policy if exists "Client write offers" on public.offers;
drop policy if exists "Client write homepage_settings" on public.homepage_settings;
drop policy if exists "Public read categories" on public.categories;
drop policy if exists "Public read products" on public.products;
drop policy if exists "Public read color variants" on public.product_color_variants;
drop policy if exists "Public read offers" on public.offers;
drop policy if exists "Public read homepage_settings" on public.homepage_settings;
drop policy if exists "Public read orders" on public.orders;
drop policy if exists "Client write orders" on public.orders;
drop policy if exists "Admin read own membership" on public.admin_users;
drop policy if exists "Admin manage categories" on public.categories;
drop policy if exists "Admin manage products" on public.products;
drop policy if exists "Admin manage color variants" on public.product_color_variants;
drop policy if exists "Admin manage offers" on public.offers;
drop policy if exists "Admin manage homepage settings" on public.homepage_settings;
drop policy if exists "Admin manage orders" on public.orders;

create policy "Admin read own membership" on public.admin_users
  for select to authenticated using (user_id = auth.uid());
create policy "Public read categories" on public.categories
  for select to anon, authenticated using (true);
create policy "Public read products" on public.products
  for select to anon, authenticated using (true);
create policy "Public read color variants" on public.product_color_variants
  for select to anon, authenticated using (true);
create policy "Public read offers" on public.offers
  for select to anon, authenticated using (true);
create policy "Public read homepage_settings" on public.homepage_settings
  for select to anon, authenticated using (true);

create policy "Admin manage categories" on public.categories
  for all to authenticated
  using (public.is_store_admin()) with check (public.is_store_admin());
create policy "Admin manage products" on public.products
  for all to authenticated
  using (public.is_store_admin()) with check (public.is_store_admin());
create policy "Admin manage color variants" on public.product_color_variants
  for all to authenticated
  using (public.is_store_admin()) with check (public.is_store_admin());
create policy "Admin manage offers" on public.offers
  for all to authenticated
  using (public.is_store_admin()) with check (public.is_store_admin());
create policy "Admin manage homepage settings" on public.homepage_settings
  for all to authenticated
  using (public.is_store_admin()) with check (public.is_store_admin());
create policy "Admin manage orders" on public.orders
  for all to authenticated
  using (public.is_store_admin()) with check (public.is_store_admin());

revoke insert, update, delete on public.categories, public.products,
  public.product_color_variants, public.offers, public.homepage_settings
  from anon;
grant select on public.categories, public.products, public.product_color_variants,
  public.offers, public.homepage_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products,
  public.product_color_variants, public.offers, public.homepage_settings
  to authenticated;
revoke all on public.orders from anon;
grant select, insert, update, delete on public.orders to authenticated;

-- 8. Storage Bucket for Product & Homepage Images ("store-assets")
insert into storage.buckets (id, name, public)
values ('store-assets', 'store-assets', true)
on conflict (id) do update set public = true;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Public read store-assets'
  ) then
    create policy "Public read store-assets"
      on storage.objects for select
      using (bucket_id = 'store-assets');
  end if;
end $$;

drop policy if exists "Client upload store-assets" on storage.objects;
drop policy if exists "Client update store-assets" on storage.objects;
drop policy if exists "Admin upload store-assets" on storage.objects;
drop policy if exists "Admin update store-assets" on storage.objects;
drop policy if exists "Admin delete store-assets" on storage.objects;

create policy "Admin upload store-assets" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'store-assets' and public.is_store_admin());
create policy "Admin update store-assets" on storage.objects
  for update to authenticated
  using (bucket_id = 'store-assets' and public.is_store_admin())
  with check (bucket_id = 'store-assets' and public.is_store_admin());
create policy "Admin delete store-assets" on storage.objects
  for delete to authenticated
  using (bucket_id = 'store-assets' and public.is_store_admin());

-- 9. Enable Supabase Realtime for live storefront & admin order updates
do $$
begin
  begin
    alter publication supabase_realtime add table public.orders;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.products;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.categories;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.offers;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.homepage_settings;
  exception when duplicate_object then null;
  end;
end $$;
