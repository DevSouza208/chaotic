-- Upgrade existing rooms without deleting active legacy sessions.
alter table battle_private.rooms drop constraint rooms_code_check;
alter table battle_private.rooms add constraint rooms_code_check check(code ~ '^([0-9]{6}|[A-F0-9]{12})$');

CREATE OR REPLACE FUNCTION battle_private.spectator_unit(u jsonb)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case when jsonb_typeof(u)='object' then jsonb_build_object(
 'name',u->'name','icon',u->'icon','hp',u->'hp','max',u->'max') else null end
$function$;
revoke all on function battle_private.spectator_unit(jsonb) from public,anon,authenticated;

CREATE OR REPLACE FUNCTION battle_private.spectator_snapshot(s jsonb)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select case when jsonb_typeof(s)='object' then jsonb_build_object(
 'stage',s->'stage','priority',s->'priority','phase',s->'phase','remaining',s->'remaining',
 'winner',s->'winner',
 'cells',case when s->>'stage' in ('board','battle','result') then
  coalesce((select jsonb_agg(jsonb_build_object('x',c->'x','y',c->'y','side',c->'side',
  'unit',battle_private.spectator_unit(c->'unit')) order by ord)
  from jsonb_array_elements(case when jsonb_typeof(s->'cells')='array' then s->'cells' else '[]'::jsonb end) with ordinality as t(c,ord)), '[]'::jsonb)
  else '[]'::jsonb end,
 'battle',case when s->>'stage' in ('board','battle','result') then jsonb_build_object(
  'player',battle_private.spectator_unit(s#>'{state,player}'),
  'enemy',battle_private.spectator_unit(s#>'{state,enemy}'),
  'field',s#>'{state,field}','turn',s#>'{state,turn}',
  'combatSide',s#>'{state,combatSide}','log',s#>'{state,log}') else null end
 ) else null end
$function$;
revoke all on function battle_private.spectator_snapshot(jsonb) from public,anon,authenticated;

CREATE OR REPLACE FUNCTION battle_private.room_action(op text, room_code text, token uuid, payload jsonb, expected integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r battle_private.rooms%rowtype; host boolean; guest boolean;
begin
 if token is null or room_code is null or room_code !~ '^([0-9]{6}|[A-F0-9]{12})$' or payload is null or pg_column_size(payload)>200000 then raise exception 'Pedido inválido'; end if;
 if op='watch' then
   select * into r from battle_private.rooms where code=room_code and updated_at>now()-interval '24 hours';
   if not found or coalesce(r.config->>'spectators','false') <> 'true' then raise exception 'Sala indisponível para espectadores'; end if;
   return jsonb_build_object('code',r.code,'revision',r.revision,'connected',r.guest_token is not null,
     'state',battle_private.spectator_snapshot(r.snapshot));
 end if;
 if op='create' then
   if not ((payload->>'size') in ('1','3','6') and (payload->>'hand') in ('3','4','5')) then raise exception 'Configuração inválida'; end if;
   delete from battle_private.rooms where updated_at < now()-interval '24 hours';
   if room_code ~ '^[0-9]{6}$' then
     -- Allocate on the server and retry on collision, without overwriting a room.
     for i in 1..32 loop
       insert into battle_private.rooms(code,host_token,config)
       values(lpad(floor(random()*1000000)::integer::text,6,'0'),token,payload)
       on conflict (code) do nothing returning * into r;
       exit when found;
     end loop;
     if r.code is null then raise exception 'Não foi possível gerar um código; tente novamente'; end if;
   else
     insert into battle_private.rooms(code,host_token,config) values(room_code,token,payload) returning * into r;
   end if;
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
end $function$;
