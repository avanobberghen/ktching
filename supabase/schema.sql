-- ============================================================
-- Vano K'tching! — schéma Supabase
-- À coller dans Supabase > SQL Editor > Run (une seule fois).
-- Toutes les tables sont préfixées "vk_" pour cohabiter avec
-- les autres applications de ton projet.
-- ============================================================

-- ---------- Tables ----------
create table if not exists public.vk_parents (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  name       text not null,
  avatar     text not null default '🙂',
  created_at timestamptz not null default now()
);

create table if not exists public.vk_invites (
  email      text primary key,
  invited_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists public.vk_children (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  avatar       text not null default '🧒',
  color        text not null default '#4f46e5',
  pocket_money numeric(7,2) not null default 0,   -- argent de poche mensuel
  position     int not null default 0,
  created_at   timestamptz not null default now()
);

create table if not exists public.vk_reasons (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null check (kind in ('abuse','reward')),
  label_fr   text,                                 -- nom en français
  label_en   text,                                 -- nom en anglais (au moins une des deux langues est obligatoire)
  emoji      text not null default '',
  amount     numeric(7,2) not null default 1 check (amount >= 0),
  created_at timestamptz not null default now(),
  constraint vk_reasons_has_label check (coalesce(trim(label_fr), '') <> '' or coalesce(trim(label_en), '') <> '')
);

-- Migration : si une version précédente avait une seule colonne "label", on la reprend en français.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'vk_reasons' and column_name = 'label') then
    alter table public.vk_reasons add column if not exists label_fr text;
    alter table public.vk_reasons add column if not exists label_en text;
    update public.vk_reasons set label_fr = label where label_fr is null;
    alter table public.vk_reasons drop column label;
    alter table public.vk_reasons add constraint vk_reasons_has_label
      check (coalesce(trim(label_fr), '') <> '' or coalesce(trim(label_en), '') <> '');
  end if;
end $$;

-- Pas de doublon dans une même langue (une raison = un seul enregistrement, avec ses traductions).
create unique index if not exists vk_reasons_fr_uq on public.vk_reasons (lower(trim(label_fr))) where trim(coalesce(label_fr, '')) <> '';
create unique index if not exists vk_reasons_en_uq on public.vk_reasons (lower(trim(label_en))) where trim(coalesce(label_en, '')) <> '';

create table if not exists public.vk_entries (
  id           uuid primary key default gen_random_uuid(),
  child_id     uuid not null references public.vk_children(id) on delete cascade,
  reason_id    uuid references public.vk_reasons(id) on delete set null,
  reason_label text not null,                      -- copie (français, sinon anglais) : survit à la suppression d'une raison
  amount       numeric(7,2) not null,              -- négatif = pénalité, positif = bonus
  created_by   uuid references auth.users(id) on delete set null default auth.uid(),
  created_at   timestamptz not null default now()
);
create index if not exists vk_entries_child_date on public.vk_entries(child_id, created_at desc);

-- ---------- Sécurité (RLS) ----------
create or replace function public.vk_is_parent()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.vk_parents where user_id = auth.uid());
$$;

alter table public.vk_parents  enable row level security;
alter table public.vk_invites  enable row level security;
alter table public.vk_children enable row level security;
alter table public.vk_reasons  enable row level security;
alter table public.vk_entries  enable row level security;

-- Parents : lecture par les parents, modif de son propre profil, retrait d'un autre parent.
drop policy if exists vk_parents_select on public.vk_parents;
drop policy if exists vk_parents_update on public.vk_parents;
drop policy if exists vk_parents_delete on public.vk_parents;
create policy vk_parents_select on public.vk_parents for select using (public.vk_is_parent());
create policy vk_parents_update on public.vk_parents for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy vk_parents_delete on public.vk_parents for delete
  using (public.vk_is_parent() and user_id <> auth.uid());

-- Invitations, enfants, raisons, événements : accès complet aux parents uniquement.
do $$
declare t text;
begin
  foreach t in array array['vk_invites','vk_children','vk_reasons','vk_entries'] loop
    execute format('drop policy if exists %I on public.%I', t || '_all', t);
    execute format(
      'create policy %I on public.%I for all using (public.vk_is_parent()) with check (public.vk_is_parent())',
      t || '_all', t);
  end loop;
end $$;

-- ---------- Rejoindre la famille ----------
-- Le premier compte qui se connecte devient parent ; les suivants doivent avoir été invités.
create or replace function public.vk_join(p_name text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_name  text;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if exists (select 1 from public.vk_parents where user_id = auth.uid()) then return; end if;

  v_name := coalesce(nullif(trim(p_name), ''), split_part(v_email, '@', 1));

  if not exists (select 1 from public.vk_parents)
     or exists (select 1 from public.vk_invites where email = v_email) then
    insert into public.vk_parents(user_id, email, name) values (auth.uid(), v_email, v_name);
    delete from public.vk_invites where email = v_email;
  else
    raise exception 'not_invited';
  end if;
end $$;

revoke all on function public.vk_join(text) from public, anon;
grant execute on function public.vk_join(text) to authenticated;

-- ---------- Synchronisation en temps réel entre les 2 parents ----------
do $$
declare t text;
begin
  foreach t in array array['vk_entries','vk_children','vk_reasons','vk_parents'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object or undefined_object then null;
    end;
  end loop;
end $$;

-- ---------- Raisons de départ (modifiables ensuite dans Réglages) ----------
insert into public.vk_reasons (kind, label_fr, label_en, emoji, amount)
select v.kind, v.label_fr, v.label_en, v.emoji, v.amount
from (values
  ('abuse',  'Gros mot',         'Bad word',          '🤬', 0.50),
  ('abuse',  'Insulte',          'Insult',            '😡', 1.00),
  ('abuse',  'Violence',         'Violence',          '👊', 2.00),
  ('abuse',  'Impolitesse',      'Rudeness',          '🙄', 0.50),
  ('abuse',  'Désobéissance',    'Disobedience',      '🙉', 1.00),
  ('reward', 'Aide à la maison', 'Helping at home',   '🧹', 1.00),
  ('reward', 'Bon comportement', 'Good behaviour',    '🌟', 1.00)
) as v(kind, label_fr, label_en, emoji, amount)
where not exists (select 1 from public.vk_reasons);
