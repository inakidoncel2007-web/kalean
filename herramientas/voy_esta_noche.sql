-- «Voy esta noche» · PENDIENTE DE APROBAR. No se ha ejecutado.
-- Crea una tabla nueva y 3 funciones. No toca ni borra nada de lo que ya existe.
create table if not exists public.going(
  night date not null,
  vid text not null check (char_length(vid) between 1 and 120),
  dev text not null check (char_length(dev) between 8 and 64),
  iph text,
  created_at timestamptz not null default now(),
  primary key (night, vid, dev)
);
alter table public.going enable row level security;      -- sin políticas: nadie lee ni escribe directamente
revoke all on public.going from anon, authenticated;

create or replace function public.kalean_night() returns date
language sql stable set search_path = public as
$$ select ((now() at time zone 'Europe/Madrid') - interval '6 hours')::date $$;

create or replace function public.kalean_going(dev_id text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'top', coalesce((select json_agg(json_build_object('v', vid, 'n', n) order by n desc)
             from (select vid, count(*) n from going where night = kalean_night() group by vid order by n desc limit 60) t), '[]'::json),
    'mine', coalesce((select json_agg(vid) from going where night = kalean_night() and dev = coalesce(dev_id,'')), '[]'::json))
$$;

create or replace function public.kalean_going_set(dev_id text, v text, voy boolean) returns json
language plpgsql security definer set search_path = public as $$
declare k text := public.kalean_iph(); n int;
begin
  if char_length(coalesce(dev_id,'')) < 8 or char_length(dev_id) > 64 or char_length(coalesce(v,'')) < 1 or char_length(v) > 120 then
    return json_build_object('ok', false, 'err', 'datos'); end if;
  if voy then
    select count(*) into n from going where night = kalean_night() and dev = dev_id;
    if n >= 3 then return json_build_object('ok', false, 'err', 'espera'); end if;          -- máx. 3 sitios por móvil y noche
    if k is not null then
      select count(*) into n from going where night = kalean_night() and iph = k;
      if n >= 15 then return json_build_object('ok', false, 'err', 'espera'); end if;      -- máx. 15 por conexión y noche
    end if;
    insert into going(night, vid, dev, iph) values (kalean_night(), v, dev_id, k) on conflict do nothing;
  else
    delete from going where night = kalean_night() and vid = v and dev = dev_id;          -- solo quita el «voy» de ese móvil
  end if;
  return public.kalean_going(dev_id);
end $$;

revoke all on function public.kalean_going(text), public.kalean_going_set(text, text, boolean) from public;
grant execute on function public.kalean_going(text), public.kalean_going_set(text, text, boolean) to anon, authenticated;
-- Para deshacerlo: drop function kalean_going_set(text,text,boolean); drop function kalean_going(text); drop function kalean_night(); drop table going;
