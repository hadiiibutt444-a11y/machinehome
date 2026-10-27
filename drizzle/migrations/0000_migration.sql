
create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

-- First account ever created becomes admin; later accounts get nothing.
create or replace function public.handle_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_first_admin after insert on auth.users
for each row execute function public.handle_first_admin();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- SITE SETTINGS (single row)
create table public.site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Public read settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admins write settings" on public.site_settings for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger t_site_settings before update on public.site_settings for each row execute function public.touch_updated_at();

-- HOMEPAGE SECTIONS
create table public.homepage_sections (
  key text primary key,
  label text not null,
  enabled boolean not null default true,
  sort_order int not null default 0,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.homepage_sections to anon, authenticated;
grant insert, update, delete on public.homepage_sections to authenticated;
grant all on public.homepage_sections to service_role;
alter table public.homepage_sections enable row level security;
create policy "Public read sections" on public.homepage_sections for select to anon, authenticated using (true);
create policy "Admins write sections" on public.homepage_sections for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger t_sections before update on public.homepage_sections for each row execute function public.touch_updated_at();

-- HERO SLIDES
create table public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  image_url text,
  headline text not null default '',
  subtitle text not null default '',
  primary_label text, primary_link text,
  secondary_label text, secondary_link text,
  overlay numeric not null default 0.55,
  image_position text not null default 'center',
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.hero_slides to anon, authenticated;
grant insert, update, delete on public.hero_slides to authenticated;
grant all on public.hero_slides to service_role;
alter table public.hero_slides enable row level security;
create policy "Public read active slides" on public.hero_slides for select to anon, authenticated using (active or public.has_role(auth.uid(),'admin'));
create policy "Admins write slides" on public.hero_slides for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger t_slides before update on public.hero_slides for each row execute function public.touch_updated_at();

-- CATEGORIES
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  image_url text,
  seo_title text, seo_description text,
  sort_order int not null default 0,
  active boolean not null default true,
  featured boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "Public read active categories" on public.categories for select to anon, authenticated using (active or public.has_role(auth.uid(),'admin'));
create policy "Admins write categories" on public.categories for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger t_categories before update on public.categories for each row execute function public.touch_updated_at();

-- PRODUCTS
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  model text, sku text,
  category_id uuid references public.categories(id) on delete restrict,
  brand text,
  short_description text not null default '',
  description text not null default '',
  price numeric check (price is null or price >= 0),
  sale_price numeric check (sale_price is null or sale_price >= 0),
  currency text not null default 'PKR',
  quote_only boolean not null default true,
  specs jsonb not null default '[]'::jsonb,
  features text[] not null default '{}',
  applications text[] not null default '{}',
  accessories text[] not null default '{}',
  video_url text,
  related_ids uuid[] not null default '{}',
  seo_title text, seo_description text,
  published boolean not null default false,
  featured boolean not null default false,
  is_new boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products(category_id);
create index products_published_idx on public.products(published, featured);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Public read published products" on public.products for select to anon, authenticated using (published or public.has_role(auth.uid(),'admin'));
create policy "Admins write products" on public.products for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger t_products before update on public.products for each row execute function public.touch_updated_at();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  path text,
  alt text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index product_images_product_idx on public.product_images(product_id, sort_order);
grant select on public.product_images to anon, authenticated;
grant insert, update, delete on public.product_images to authenticated;
grant all on public.product_images to service_role;
alter table public.product_images enable row level security;
create policy "Public read images of published" on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and (p.published or public.has_role(auth.uid(),'admin'))));
create policy "Admins write images" on public.product_images for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- TESTIMONIALS
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  text text not null,
  photo_url text,
  rating int check (rating is null or rating between 1 and 5),
  published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;
grant all on public.testimonials to service_role;
alter table public.testimonials enable row level security;
create policy "Public read published testimonials" on public.testimonials for select to anon, authenticated using (published or public.has_role(auth.uid(),'admin'));
create policy "Admins write testimonials" on public.testimonials for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- INQUIRIES
create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'contact' check (kind in ('contact','quote')),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (char_length(phone) between 7 and 30),
  email text check (email is null or char_length(email) <= 200),
  subject text check (subject is null or char_length(subject) <= 200),
  message text not null default '' check (char_length(message) <= 4000),
  items jsonb not null default '[]'::jsonb,
  status text not null default 'new' check (status in ('new','contacted','in_progress','resolved')),
  notes text,
  created_at timestamptz not null default now()
);
create index inquiries_created_idx on public.inquiries(created_at desc);
grant insert on public.inquiries to anon, authenticated;
grant select, update, delete on public.inquiries to authenticated;
grant all on public.inquiries to service_role;
alter table public.inquiries enable row level security;
create policy "Anyone can submit inquiry" on public.inquiries for insert to anon, authenticated with check (status = 'new' and notes is null);
create policy "Admins read inquiries" on public.inquiries for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admins update inquiries" on public.inquiries for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "Admins delete inquiries" on public.inquiries for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create or replace function public.inquiry_rate_limit()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.inquiries where phone = new.phone and created_at > now() - interval '10 minutes') >= 3 then
    raise exception 'Too many inquiries. Please try again later.';
  end if;
  if (select count(*) from public.inquiries where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Too many inquiries. Please try again later.';
  end if;
  return new;
end $$;
create trigger t_inquiry_rate before insert on public.inquiries for each row execute function public.inquiry_rate_limit();

-- STORAGE POLICIES (bucket "media" created separately)
create policy "Public read media" on storage.objects for select to anon, authenticated using (bucket_id = 'media');
create policy "Admins upload media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.has_role(auth.uid(),'admin'));
create policy "Admins update media" on storage.objects for update to authenticated using (bucket_id = 'media' and public.has_role(auth.uid(),'admin'));
create policy "Admins delete media" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.has_role(auth.uid(),'admin'));

-- SEED (editable)
insert into public.site_settings (id, data) values (1, jsonb_build_object(
  'companyName','MACHINE HOME',
  'tagline','Premium Workshop & Industrial Equipment',
  'logoUrl', null,
  'whatsapp','+923084278833',
  'whatsappMessage','Hello MACHINE HOME, I would like to know more about your equipment.',
  'phone','',
  'email','',
  'address','91-Nishtar Road, Australia Chowk, Opposite PSO Pump, Lahore, Pakistan.',
  'hours','',
  'facebook','https://www.facebook.com/machinehome1',
  'instagram','https://www.instagram.com/machinehome6/',
  'mapUrl','https://www.google.com/maps/search/?api=1&query=91+Nishtar+Road+Australia+Chowk+Lahore',
  'footerText','Supplier of air compressors, workshop equipment and industrial solutions across Pakistan.',
  'copyright','MACHINE HOME. All rights reserved.',
  'nav', jsonb_build_object('about',true,'products',true,'spareParts',true,'why',true,'contact',true)
));

insert into public.homepage_sections (key,label,sort_order,content) values
('trust','Trust indicators',1, '{"items":["Premium Equipment","Nationwide Supply","Customer Support","Spare Parts Available"]}'),
('about','About MACHINE HOME',2, '{"eyebrow":"About us","heading":"Built for Performance. Trusted for Quality.","body":"MACHINE HOME supplies workshop and industrial equipment to automotive workshops and businesses across Pakistan. From air compressors and tyre changers to lifts, alignment machines and spare parts, we help our customers access dependable machinery backed by knowledgeable support.\n\nWe focus on quality equipment, honest advice and reliable after-sales assistance, so your workshop keeps running.","image_url":null,"cta_label":"Explore Products","cta_link":"/products","stats":[]}'),
('categories','Product categories',3, '{"eyebrow":"Catalog","heading":"Equipment for every bay","subheading":"Browse our range by category."}'),
('featured','Featured products',4, '{"eyebrow":"Featured","heading":"Selected equipment","subheading":"Hand-picked machines from our catalog."}'),
('why','Why choose us',5, '{"eyebrow":"Why MACHINE HOME","heading":"A partner for professional workshops","items":[{"icon":"ShieldCheck","title":"Quality-Focused Equipment","text":"We select machines built for daily workshop use."},{"icon":"Wrench","title":"Workshop Equipment Expertise","text":"Guidance on choosing the right equipment for your work."},{"icon":"Truck","title":"Nationwide Supply","text":"Equipment supplied to customers across Pakistan."},{"icon":"Headphones","title":"Customer Support","text":"Reachable on WhatsApp for questions before and after purchase."},{"icon":"Cog","title":"Spare Parts Availability","text":"Compressor spare parts to keep your equipment running."},{"icon":"Factory","title":"Solutions for Workshops","text":"From single machines to complete workshop setups."}]}'),
('spare_parts','Spare parts & support',6, '{"eyebrow":"After-sales","heading":"Spare parts and after-sales support","body":"Keep your compressors and workshop machines running with genuine-fit spare parts and responsive support. Tell us your model and we will help you find the right part.","cta_label":"Browse Spare Parts","cta_link":"/spare-parts"}'),
('testimonials','Testimonials',7, '{"eyebrow":"Customers","heading":"What our customers say"}'),
('promo','Promotional banner',8, '{"heading":"Planning a new workshop or upgrade?","body":"Send us your requirements and get a tailored quotation.","cta_label":"Request a Quote","cta_link":"/contact"}'),
('contact','Contact section',9, '{"eyebrow":"Contact","heading":"Talk to our team","body":"Send an inquiry or message us directly on WhatsApp."}');

insert into public.hero_slides (headline, subtitle, primary_label, primary_link, secondary_label, secondary_link, sort_order) values
('Powering Workshops. Delivering Performance.','Premium Air Compressors, Workshop Equipment and Industrial Solutions — Supplied Nationwide Across Pakistan.','Explore Products','/products','Contact on WhatsApp','whatsapp',1);

insert into public.categories (name, slug, description, sort_order) values
('Air Compressors','air-compressors','Piston air compressors for workshops and light industry.',1),
('Screw Compressors','screw-compressors','Continuous-duty rotary screw compressors.',2),
('Tyre Changers','tyre-changers','Tyre changing machines for cars and light vehicles.',3),
('Wheel Balancers','wheel-balancers','Precision wheel balancing machines.',4),
('Wheel Alignment Machines','wheel-alignment-machines','Wheel alignment systems for service centres.',5),
('Two Post Lifts','two-post-lifts','Two post vehicle lifts for workshops.',6),
('Service Station Lifts','service-station-lifts','Lifts for washing and service stations.',7),
('Air Dryers','air-dryers','Compressed air dryers for clean, dry air.',8),
('Generators','generators','Power generators for backup and site use.',9),
('Compressor Spare Parts','compressor-spare-parts','Spare parts for air and screw compressors.',10),
('Industrial Motors','industrial-motors','Electric motors for industrial applications.',11),
('Nitrogen Generators','nitrogen-generators','Nitrogen generation for tyre inflation and industry.',12),
('Other Equipment','other-equipment','Additional workshop and industrial equipment.',13);
