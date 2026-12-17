-- =====================================================================
--  SURSIS // 48 — back-end Supabase (PostgreSQL + Auth + Edge Function)
--  À coller en entier dans Supabase > SQL Editor > New query > Run.
--  Peut être relancé sans danger (tout est en « if not exists » / « or replace »).
-- =====================================================================

create extension if not exists pg_net with schema extensions;

-- ---------------------------------------------------------------------
-- 1. L'équipe organisatrice
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  email text primary key
);
comment on table public.admins is 'Emails des comptes qui ont accès à l''espace organisateur.';

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. Comptes visiteurs (liés à Supabase Auth)
-- ---------------------------------------------------------------------
create table if not exists public.profils (
  id             uuid primary key references auth.users (id) on delete cascade,
  nom            text not null default '' check (char_length(nom) <= 60),
  email          text,
  alerte_adresse boolean not null default false,
  cree_le        timestamptz not null default now()
);
comment on table public.profils is 'Un profil par compte visiteur, créé automatiquement à l''inscription.';

create schema if not exists prive;
create or replace function prive.nouveau_profil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profils (id, nom, email, alerte_adresse)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nom', ''), new.email,
          coalesce((new.raw_user_meta_data ->> 'alerte')::boolean, false))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists a_l_inscription on auth.users;
create trigger a_l_inscription after insert on auth.users
  for each row execute function prive.nouveau_profil();

-- Un visiteur peut supprimer son propre compte (RGPD, droit à l'effacement).
create or replace function public.supprimer_mon_compte() returns void
language sql security definer set search_path = public, auth as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;

-- ---------------------------------------------------------------------
-- 3. Festival : billets, ateliers, battle, mur, newsletter, messages
-- ---------------------------------------------------------------------
create table if not exists public.billets (
  id         text primary key check (char_length(id) <= 40),
  nom        text check (char_length(nom) <= 60),
  email      text check (char_length(email) <= 200),
  items      jsonb not null default '[]',
  total      numeric not null default 0 check (total >= 0 and total < 5000),
  slot       numeric,
  places     integer not null default 0 check (places between 0 and 50),
  at         timestamptz not null default now(),
  demo       boolean not null default false,
  user_id    uuid default auth.uid() references auth.users (id) on delete set null,
  notifie_le timestamptz
);
comment on table public.billets is 'Laissez-Passer achetés sur la billetterie.';

-- Compteur public des places par créneau (aucune donnée perso), tenu à jour par un déclencheur (partie 6).
create table if not exists public.creneaux (
  id     text primary key,
  slot   numeric not null,
  places integer not null default 0,
  at     timestamptz not null default now()
);
comment on table public.creneaux is 'Places vendues par créneau d''arrivée (public, aucune donnée personnelle).';

create table if not exists public.reservations (
  id      text primary key check (char_length(id) <= 40),
  act     text not null check (char_length(act) <= 30),
  h       numeric not null,
  at      timestamptz not null default now(),
  demo    boolean not null default false,
  user_id uuid default auth.uid() references auth.users (id) on delete set null
);
comment on table public.reservations is 'Réservations des ateliers et visites UV.';

create table if not exists public.votes (
  id   text primary key check (char_length(id) <= 40),
  crew text not null check (char_length(crew) <= 30),
  at   timestamptz not null default now(),
  demo boolean not null default false
);
comment on table public.votes is 'Un vote par visiteur pour la battle de graff (modifiable).';

create table if not exists public.tags (
  id    text primary key check (char_length(id) <= 40),
  name  text not null check (char_length(name) between 1 and 24),
  color text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  at    timestamptz not null default now(),
  demo  boolean not null default false
);
comment on table public.tags is 'Le mur #sursis48 : tags publiés par les visiteurs.';

create table if not exists public.newsletter (
  id         text primary key check (char_length(id) <= 40),
  email      text not null check (char_length(email) <= 200),
  consent    boolean not null default true,
  source     text check (char_length(source) <= 30),
  at         timestamptz not null default now(),
  demo       boolean not null default false,
  notifie_le timestamptz
);
comment on table public.newsletter is 'Inscrits à l''alerte adresse et aux actus.';

create table if not exists public.messages (
  id         text primary key check (char_length(id) <= 40),
  nom        text not null check (char_length(nom) <= 60),
  email      text not null check (char_length(email) <= 200),
  sujet      text check (char_length(sujet) <= 60),
  message    text not null check (char_length(message) <= 1500),
  at         timestamptz not null default now(),
  traite     boolean not null default false,
  demo       boolean not null default false,
  notifie_le timestamptz
);
comment on table public.messages is 'Formulaire de contact de la page Infos.';

-- ---------------------------------------------------------------------
-- 4. Boutique
-- ---------------------------------------------------------------------
create table if not exists public.commandes_boutique (
  id             text primary key check (char_length(id) <= 40),
  client         jsonb not null,
  livraison      jsonb not null,
  items          jsonb not null,
  "sousTotal"    numeric not null default 0,
  remise         numeric not null default 0,
  promo          text default '',
  port           numeric not null default 0,
  total          numeric not null default 0 check (total >= 0 and total < 10000),
  statut         text not null default 'payée' check (statut in ('payée', 'préparée', 'expédiée', 'retirée', 'annulée')),
  paiement       text default 'démonstration',
  at             timestamptz not null default now(),
  maj            timestamptz,
  demo           boolean not null default false,
  user_id        uuid default auth.uid() references auth.users (id) on delete set null,
  notifie_le     timestamptz,
  statut_notifie text
);
comment on table public.commandes_boutique is 'Commandes de la boutique (données client : lecture réservée à l''équipe et au client connecté).';

create table if not exists public.ventes_boutique (
  id    text primary key check (char_length(id) <= 40),
  items jsonb not null,
  total numeric,
  at    timestamptz not null default now(),
  demo  boolean not null default false
);
comment on table public.ventes_boutique is 'Articles vendus, sans donnée client : sert à calculer le stock en direct.';

create table if not exists public.suivi_commandes (
  id     text primary key check (char_length(id) <= 40),
  statut text not null check (statut in ('payée', 'préparée', 'expédiée', 'retirée', 'annulée')),
  at     timestamptz not null default now(),
  demo   boolean not null default false
);
comment on table public.suivi_commandes is 'Statut public d''une commande (le client le suit avec son numéro).';

create table if not exists public.stock_boutique (
  id text primary key check (char_length(id) <= 30),
  st jsonb not null,
  at timestamptz not null default now()
);
comment on table public.stock_boutique is 'Stock de départ fixé par l''équipe, par produit et par taille.';

-- ---------------------------------------------------------------------
-- 5. Droits d'accès (Row Level Security)
-- ---------------------------------------------------------------------
do $$ declare t text; begin
  foreach t in array array['admins','profils','billets','reservations','votes','tags','newsletter','messages',
                           'commandes_boutique','ventes_boutique','suivi_commandes','stock_boutique'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists equipe on public.%I', t);
    execute format('create policy equipe on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
    execute format('grant select, insert, update, delete on public.%I to anon, authenticated', t);
  end loop;
end $$;
alter table public.creneaux enable row level security;
drop policy if exists lecture on public.creneaux;
create policy lecture on public.creneaux for select using (true);
grant select on public.creneaux to anon, authenticated;

-- profils : chacun lit et modifie le sien
drop policy if exists moi on public.profils;
create policy moi on public.profils for select using (id = auth.uid());
drop policy if exists moi_maj on public.profils;
create policy moi_maj on public.profils for update using (id = auth.uid()) with check (id = auth.uid());

-- billets : tout le monde peut acheter ; on ne relit que les siens
drop policy if exists achat on public.billets;
create policy achat on public.billets for insert with check (user_id is null or user_id = auth.uid());
drop policy if exists les_miens on public.billets;
create policy les_miens on public.billets for select using (user_id = auth.uid());

-- ateliers : réservation et annulation libres, lecture publique (aucune donnée perso)
drop policy if exists lecture on public.reservations;
create policy lecture on public.reservations for select using (true);
drop policy if exists reserver on public.reservations;
create policy reserver on public.reservations for insert with check (user_id is null or user_id = auth.uid());
drop policy if exists annuler on public.reservations;
create policy annuler on public.reservations for delete using (user_id is null or user_id = auth.uid());

-- battle : lecture publique, vote et changement de vote
drop policy if exists lecture on public.votes;
create policy lecture on public.votes for select using (true);
drop policy if exists voter on public.votes;
create policy voter on public.votes for insert with check (true);
drop policy if exists revoter on public.votes;
create policy revoter on public.votes for update using (true) with check (true);

-- mur : lecture et publication publiques
drop policy if exists lecture on public.tags;
create policy lecture on public.tags for select using (true);
drop policy if exists publier on public.tags;
create policy publier on public.tags for insert with check (true);

-- newsletter et messages : on peut écrire, seule l'équipe lit
drop policy if exists inscrire on public.newsletter;
create policy inscrire on public.newsletter for insert with check (notifie_le is null);
drop policy if exists ecrire on public.messages;
create policy ecrire on public.messages for insert with check (traite = false and notifie_le is null);

-- boutique
drop policy if exists commander on public.commandes_boutique;
create policy commander on public.commandes_boutique for insert
  with check (statut = 'payée' and notifie_le is null and (user_id is null or user_id = auth.uid()));
drop policy if exists mes_commandes on public.commandes_boutique;
create policy mes_commandes on public.commandes_boutique for select using (user_id = auth.uid());
drop policy if exists lecture on public.ventes_boutique;
create policy lecture on public.ventes_boutique for select using (true);
drop policy if exists vendre on public.ventes_boutique;
create policy vendre on public.ventes_boutique for insert with check (true);
drop policy if exists lecture on public.suivi_commandes;
create policy lecture on public.suivi_commandes for select using (true);
drop policy if exists suivre on public.suivi_commandes;
create policy suivre on public.suivi_commandes for insert with check (statut = 'payée');
drop policy if exists lecture on public.stock_boutique;
create policy lecture on public.stock_boutique for select using (true);

-- ---------------------------------------------------------------------
-- 6. Emails automatiques : à chaque nouvelle ligne, la base appelle
--    l'Edge Function « notifier », qui envoie l'email avec Brevo.
-- ---------------------------------------------------------------------
revoke all on schema prive from anon, authenticated;

create or replace function prive.maj_creneaux() returns trigger
language plpgsql security definer set search_path = public, prive as $$
begin
  if tg_op in ('UPDATE', 'DELETE') and old.slot is not null then
    update public.creneaux set places = greatest(0, places - old.places), at = now() where id = old.slot::text;
  end if;
  if tg_op in ('INSERT', 'UPDATE') and new.slot is not null then
    insert into public.creneaux (id, slot, places) values (new.slot::text, new.slot, new.places)
    on conflict (id) do update set places = public.creneaux.places + excluded.places, at = now();
  end if;
  return coalesce(new, old);
end $$;
drop trigger if exists compte_creneaux on public.billets;
create trigger compte_creneaux after insert or update of slot, places or delete on public.billets
  for each row execute function prive.maj_creneaux();
create table if not exists prive.reglages (cle text primary key, valeur text not null);
-- Remplace XXXX par l'identifiant de ton projet (visible dans l'URL du projet Supabase) :
insert into prive.reglages (cle, valeur)
  values ('url_notifier', 'https://XXXX.supabase.co/functions/v1/notifier')
  on conflict (cle) do nothing;

create or replace function prive.appeler_notifier() returns trigger
language plpgsql security definer set search_path = public, prive, extensions as $$
declare u text;
begin
  if coalesce((to_jsonb(new) ->> 'demo')::boolean, false) then return new; end if;
  if tg_op = 'UPDATE' and to_jsonb(new) ->> 'statut' is not distinct from to_jsonb(old) ->> 'statut' then return new; end if;
  select valeur into u from prive.reglages where cle = 'url_notifier';
  if u is null or u like '%XXXX%' then return new; end if;
  perform net.http_post(
    url     := u,
    body    := jsonb_build_object('table', tg_table_name, 'id', new.id),
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  return new;
end $$;

do $$ declare t text; begin
  foreach t in array array['billets','newsletter','messages','commandes_boutique'] loop
    execute format('drop trigger if exists email_auto on public.%I', t);
    execute format('create trigger email_auto after insert on public.%I for each row execute function prive.appeler_notifier()', t);
  end loop;
end $$;
drop trigger if exists email_auto on public.suivi_commandes;
create trigger email_auto after update on public.suivi_commandes
  for each row execute function prive.appeler_notifier();

-- ---------------------------------------------------------------------
-- 7. À FAIRE UNE FOIS : ajoute ton email (celui du compte créé dans
--    Authentication > Users) à l'équipe, puis relance cette ligne seule.
-- ---------------------------------------------------------------------
-- insert into public.admins (email) values ('ton.email@exemple.fr'), ('email.de.matheo@exemple.fr');

-- ---------------------------------------------------------------------
-- 8. Liens des emails (migration 2, déjà appliquée en ligne) :
--    voir supabase/migrations/02_liens_emails.sql
--    jetons secrets + fonctions billet_public, commande_publique,
--    annuler_commande, desinscription.
-- ---------------------------------------------------------------------
