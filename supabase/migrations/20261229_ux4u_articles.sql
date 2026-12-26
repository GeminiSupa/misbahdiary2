-- Articles written in the UX4U dashboard (2026-12-29)
--
-- Safe to run more than once. Changes no existing data.
-- Articles that are part of the code stay in lib/blog-posts.ts.

create table if not exists public.ux4u_articles (
  id uuid primary key,
  slug text not null unique,
  title text not null,
  seo_title text not null default '',
  description text not null default '',
  seo_description text not null default '',
  -- Safe HTML, made from the UX4U blocks by lib/blog-blocks.ts.
  content text not null default '',
  image_url text not null default '',
  lang text not null default 'en' check (lang in ('en', 'ur')),
  topic text not null default 'practice',
  status text not null default 'draft' check (status in ('draft', 'published')),
  -- A date in the future means scheduled.
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- No policies: only the server, with its service role key, can read or change these.
alter table public.ux4u_articles enable row level security;
revoke all on public.ux4u_articles from anon, authenticated;
grant select, insert, update, delete on public.ux4u_articles to service_role;

notify pgrst, 'reload schema';
