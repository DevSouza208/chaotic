create schema if not exists battle_private;
revoke all on schema battle_private from public;
create table battle_private.rooms (
 code text primary key check(code ~ '^[A-F0-9]{12}$'),
 host_token uuid not null, guest_token uuid,
 config jsonb not null, guest_team jsonb, snapshot jsonb, guest_view jsonb, pending jsonb,
 revision integer not null default 0, updated_at timestamptz not null default now()
);
alter table battle_private.rooms enable row level security;
revoke all on battle_private.rooms from public, anon, authenticated;
create function battle_private.room_action(op text, room_code text, token uuid, payload jsonb, expected integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r battle_private.rooms%rowtype; host boolean; guest boolean;
begin
 if token is null or room_code is null or room_code !~ '^[A-F0-9]{12}$' or payload is null or pg_column_size(payload)>200000 then raise exception 'Pedido inválido'; end if;
 if op='create' then
   if not ((payload->>'size') in ('1','3','6') and (payload->>'hand') in ('3','4','5')) then raise exception 'Configuração inválida'; end if;
   delete from battle_private.rooms where updated_at < now()-interval '24 hours';
   insert into battle_private.rooms(code,host_token,config) values(room_code,token,payload) returning * into r;
 else
   select * into r from battle_private.rooms where code=room_code and updated_at>now()-interval '24 hours' for update;
   if not found then raise exception 'Sala não encontrada ou expirada'; end if;
   if op='join' and r.guest_token is null and token<>r.host_token then
     update battle_private.rooms set guest_token=token,updated_at=now() where code=room_code returning * into r;
   end if;
 end if;
 host:=r.host_token=token; guest:=coalesce(r.guest_token=token,false);
 if not (host or guest) then raise exception 'Sala cheia ou acesso inválido'; end if;
 if op='ready' and guest and r.snapshot is null then
   update battle_private.rooms set guest_team=payload,updated_at=now() where code=room_code returning * into r;
 elsif op='publish' and host then
   if expected<>r.revision then raise exception 'Versão desatualizada'; end if;
   update battle_private.rooms set snapshot=payload->'full',guest_view=payload->'view',revision=revision+1,
   pending=case when payload->>'ack'=pending->>'id' then null else pending end,updated_at=now() where code=room_code returning * into r;
 elsif op='command' and guest then
   if expected<>r.revision or r.pending is not null or r.snapshot is null then raise exception 'Aguarde sincronização'; end if;
   if not ((payload->>'type') in ('rps','cede','start','move','pass','attack') and jsonb_typeof(payload->'id')='string') then raise exception 'Jogada inválida'; end if;
   update battle_private.rooms set pending=payload,updated_at=now() where code=room_code returning * into r;
 elsif op='close' and host then
   delete from battle_private.rooms where code=room_code; return jsonb_build_object('closed',true);
 elsif op='leave' and guest then
   update battle_private.rooms set guest_token=null,guest_team=null,pending=null,updated_at=now() where code=room_code and snapshot is null returning * into r;
   if not found then return jsonb_build_object('closed',true); end if;
 elsif op not in ('create','join','read') then raise exception 'Operação inválida';
 end if;
 return jsonb_build_object('code',r.code,'host',host,'connected',r.guest_token is not null,'config',r.config,
 'ready',r.guest_team is not null,'team',case when host then r.guest_team end,
 'state',case when host then r.snapshot else r.guest_view end,'revision',r.revision,
 'pending',case when host then r.pending else null end,'waiting',r.pending is not null);
end $$;
revoke all on function battle_private.room_action(text,text,uuid,jsonb,integer) from public;
grant usage on schema battle_private to anon, authenticated;
grant execute on function battle_private.room_action(text,text,uuid,jsonb,integer) to anon, authenticated;
create function public.battle_room(op text, room_code text, token uuid, payload jsonb default '{}'::jsonb, expected integer default 0)
returns jsonb language sql security invoker set search_path='' as $$ select battle_private.room_action(op,room_code,token,payload,expected) $$;
revoke all on function public.battle_room(text,text,uuid,jsonb,integer) from public;
grant execute on function public.battle_room(text,text,uuid,jsonb,integer) to anon, authenticated;
