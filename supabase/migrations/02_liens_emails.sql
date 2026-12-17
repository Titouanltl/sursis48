-- =====================================================================
-- SURSIS // 48 — migration 2 : liens des emails qui marchent partout
-- Chaque billet, commande et inscription reçoit un jeton secret (UUID).
-- Le lien de l'email contient l'identifiant + ce jeton : il ouvre le
-- billet ou le suivi de commande sur n'importe quel appareil, sans
-- compte, sans exposer les autres données de la base.
-- =====================================================================

alter table public.billets            add column if not exists jeton uuid not null default gen_random_uuid();
alter table public.commandes_boutique add column if not exists jeton uuid not null default gen_random_uuid();
alter table public.newsletter         add column if not exists jeton uuid not null default gen_random_uuid();

-- Lecture d'un billet par son lien (id + jeton) : seulement ce qu'il faut pour l'afficher.
create or replace function public.billet_public(p_id text, p_jeton uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', id, 'nom', nom, 'items', items, 'total', total, 'slot', slot, 'at', at)
  from public.billets where id = p_id and jeton = p_jeton and not demo;
$$;

-- Suivi d'une commande par son lien : contenu, livraison et statut à jour.
create or replace function public.commande_publique(p_id text, p_jeton uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', c.id, 'client', jsonb_build_object('nom', c.client ->> 'nom'), 'livraison', c.livraison,
    'items', c.items, 'sousTotal', c."sousTotal", 'remise', c.remise, 'promo', c.promo, 'port', c.port,
    'total', c.total, 'paiement', c.paiement, 'at', c.at,
    'statut', coalesce(s.statut, c.statut), 'maj', coalesce(s.at, c.maj, c.at))
  from public.commandes_boutique c left join public.suivi_commandes s on s.id = c.id
  where c.id = p_id and c.jeton = p_jeton and not c.demo;
$$;

-- Le client annule lui-même tant que la commande n'est pas préparée.
-- Le stock est libéré et l'email « commande annulée » part tout seul (déclencheur du suivi).
create or replace function public.annuler_commande(p_id text, p_jeton uuid) returns text
language plpgsql security definer set search_path = public as $$
declare st text;
begin
  select coalesce(s.statut, c.statut) into st
  from public.commandes_boutique c left join public.suivi_commandes s on s.id = c.id
  where c.id = p_id and c.jeton = p_jeton and not c.demo;
  if st is null then return 'introuvable'; end if;
  if st <> 'payée' then return 'trop_tard'; end if;
  update public.commandes_boutique set statut = 'annulée', maj = now() where id = p_id;
  update public.suivi_commandes set statut = 'annulée', at = now() where id = p_id;
  delete from public.ventes_boutique where id = p_id;
  return 'annulée';
end $$;

-- Désinscription en un clic depuis l'email : retire l'adresse de la liste et coupe l'alerte du compte.
create or replace function public.desinscription(p_id text, p_jeton uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare m text;
begin
  select lower(email) into m from public.newsletter where id = p_id and jeton = p_jeton;
  if m is null then return false; end if;
  delete from public.newsletter where lower(email) = m;
  update public.profils set alerte_adresse = false where id in (select id from auth.users where lower(email) = m);
  return true;
end $$;

revoke all on function public.billet_public(text, uuid), public.commande_publique(text, uuid),
  public.annuler_commande(text, uuid), public.desinscription(text, uuid) from public;
grant execute on function public.billet_public(text, uuid), public.commande_publique(text, uuid),
  public.annuler_commande(text, uuid), public.desinscription(text, uuid) to anon, authenticated;

comment on function public.billet_public(text, uuid) is 'Affiche un billet depuis le lien de l''email (id + jeton secret).';
comment on function public.commande_publique(text, uuid) is 'Suivi d''une commande depuis le lien de l''email (id + jeton secret).';
comment on function public.annuler_commande(text, uuid) is 'Annulation par le client tant que la commande est au statut payée.';
comment on function public.desinscription(text, uuid) is 'Désinscription newsletter en un clic depuis l''email.';
