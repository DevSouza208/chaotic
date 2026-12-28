import {cardId,indexCards} from './card-id.js?v=110';
import {roomRequest,roomCode} from './online.js?v=20';
import {createTeamBattle} from './teams.js?v=111';
import {gearCatalog,mugicCatalog,arenaCatalog,mugicFor,catalogReady,importedCatalog} from './equipment.js?v=111';
import {buildDeck} from './deck-builder.js?v=37';
import {startCardImages} from './card-images.js?v=111';
import {localizedTerm,localizedText,setupLocalization,initProvidedTranslations} from './localization-pt.js?v=90';
import {ruleLabel,ruleSummary} from './rule-spec.js?v=111';
initProvidedTranslations();
const creatures=importedCatalog?.creatures??[],attacks=importedCatalog?.attacks??{};
const creatureById=indexCards(creatures);
const $=id=>document.getElementById(id);
function randomMugic(){const ids=Object.keys(mugicCatalog).filter(id=>mugicCatalog[id].ruleState==='structured');return ids.length?ids[Math.floor(Math.random()*ids.length)]:null}
function requireCatalog(){if(catalogReady)return true;const status=document.querySelector('.card-image-import-status');if(status)status.textContent='Importe o catálogo completo de cartas para jogar.';$('cardImageImport')?.click();return false}

import {fields,fighter,createBattle,blockers,mugicBlockers,magicCost,effectiveStat,effectiveElements,enterArena,damageFor,initDecks,playHuman,chooseBotAction} from './engine.js?v=111';
let net=null,onlineConfig=false;
let state,chosenFields=[],pool=[],rolling=false,fieldBag=[],lastField=null,botTimer=null;
function allowed(a,f,id){return !blockers(a,f,state.enemy,state,id).length}
function turn(id){if(net){onlineAct('attack',{attack:id});return}if(rolling||!state||state.combatSide!==0)return;if(playHuman(state,0,id,attacks)){render();if(state.over)resolveDuel();else scheduleBot()}}
function scheduleBot(){clearTimeout(botTimer);const epoch=boardEpoch;botTimer=setTimeout(()=>{if(net||epoch!==boardEpoch||$('battleScreen').hidden||state.over||state.combatSide!==1)return;if(playHuman(state,1,chooseBotAction(state,attacks),attacks)){render();if(state.over)resolveDuel()}},550)}

function esc(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function categoryGlyph(icon){
 if(icon==='♫')return '<span class="mugic-heptagon" aria-hidden="true"></span>';
 if(icon==='▤')return '<span class="category-glyph category-glyph--field" aria-hidden="true"></span>';
 if(icon==='⚔')return '<span class="category-glyph category-glyph--gear" aria-hidden="true"></span>';
 return '<span>'+esc(icon||'◆')+'</span>';
}
function artMark(id,icon){return '<span class="card-image-icon" data-card-image="'+esc(id||'')+'">'+(['♫','▤','⚔'].includes(icon)?categoryGlyph(icon):esc(icon||'◆'))+'</span>'}
function artNode(el,id){if(id)el.dataset.cardImage=String(id)}
function statusText(f){return [f.fear?'Medo ('+f.fear+')':'',f.magicLock>0?'Magias bloqueadas ('+f.magicLock+')':'',f.barrier>0?'Barreira '+f.barrier:'',f.corrosionTurns>0?'Corrosão '+f.corrosion+' × '+f.corrosionTurns:'',f.ruptureTurns>0?'Ruptura +'+f.rupture+' × '+f.ruptureTurns:'',f.fatigueTurns>0?'Fadiga -'+f.fatigue+' × '+f.fatigueTurns:'',f.recoveryTurns>0?'Recuperação +'+f.recovery+' × '+f.recoveryTurns:'',f.sealTurns>0?'Selo de cura ('+f.sealTurns+')':'',...(f.elementMods||[]).map(m=>(m.granted?'+':'−')+localizedTerm(m.element)+' × '+m.remaining),...(f.statMods||[]).map(m=>({speed:'Velocidade',power:'Poder',wisdom:'Sabedoria',courage:'Coragem'}[m.stat]||m.stat)+' '+(m.value>0?'+':'')+m.value+' × '+m.remaining)].filter(Boolean).join(' • ')||'Sem efeitos ativos'}
function mugicCounterMark(f){
 const available=Math.max(0,Math.floor(Number(f.charges)||0)),peak=Math.max(available,Math.floor(Number(f.mugicPeak??2)||0));
 const label='Mugic: '+available+' de '+peak+' cargas disponíveis';
 const icons=Array.from({length:Math.min(peak,12)},(_,n)=>'<span class="mugic-heptagon'+(n<available?'':' spent')+'" aria-hidden="true"></span>').join('');
 return '<span class="mugic-counters" role="img" aria-label="'+label+'" title="'+label+'"><span class="mugic-counter-label">Mugic</span><span class="mugic-counter-icons">'+icons+'</span>'+(peak>12||peak===0?'<span class="mugic-counter-overflow">'+available+'/'+peak+'</span>':'')+'</span>';
}
function animateFighterEnergy(el,f,previous){
 const strong=el.querySelector('.fighter-energy strong'),bar=el.querySelector('.bar i');
 el.dataset.fighterId=String(f.id);el.dataset.hp=String(f.hp);el.dataset.max=String(f.max);
 if(!previous||previous.id!==String(f.id)||previous.max!==f.max||previous.hp===f.hp||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const from=previous.hp,to=f.hp,duration=420;
 if(to<from)el.querySelector('.portrait')?.classList.add('damage-flash');
 const old=String(from),next=String(to),length=Math.max(old.length,next.length);
 strong.replaceChildren();strong.setAttribute('aria-label',to+'/'+f.max);
 for(let i=0;i<length;i++){
  const a=old.padStart(length,' ')[i],b=next.padStart(length,' ')[i];
  const digit=document.createElement('span');digit.className='energy-digit';digit.setAttribute('aria-hidden','true');
  if(a===b){digit.textContent=b}else{
   const track=document.createElement('span');track.className='energy-digit-track';
   const values=[a];if(a!==' '&&b!==' '){let n=Number(a);const step=to<from?-1:1;while(n!==Number(b)){n=(n+step+10)%10;values.push(String(n))}}else values.push(b);
   if(to>from)values.reverse();
   for(const v of values){const cell=document.createElement('span');cell.textContent=v===' '?'\u00a0':v;track.append(cell)}
   digit.append(track);const offset=-(values.length-1)*100/values.length;
   track.animate([{transform:'translateY('+(to<from?0:offset)+'%)'},{transform:'translateY('+(to<from?offset:0)+'%)'}],{duration,easing:'cubic-bezier(.2,.65,.3,1)',fill:'forwards'});
  }strong.append(digit)
 }
 strong.append('/'+f.max);
 setTimeout(()=>{if(strong.isConnected)strong.textContent=to+'/'+f.max},duration+20);
 bar.animate([{width:(100*from/f.max)+'%'},{width:(100*to/f.max)+'%'}],{duration:500,easing:'ease-out'});
}
let battleHandView='attack';
function battleTeam(s){
 const active=s.player,team=s.allies?.length?[...s.allies]:[active];
 let index=team.indexOf(active);
 if(index<0&&Number.isInteger(active.teamSlot))index=team.findIndex(f=>f.teamSlot===active.teamSlot);
 if(index<0)index=team.findIndex(f=>JSON.stringify(f)===JSON.stringify(active));
 if(index<0){team.unshift(active);index=0}
 return team.map((f,j)=>({f:j===index?active:f,engaged:j===index}));
}
function teamMugicCards(s){
 return battleTeam(s).flatMap(({f,engaged})=>['mugic','mugic:extra'].flatMap(action=>{
  const id=action==='mugic'?f.mugic:f.extraMugic,m=mugicFor(id);
  if(!m)return [];
  const reasons=mugicBlockers(f,s.enemy,s,action);
  if(f.hp<=0)reasons.unshift('Criatura derrotada');
  else if(!engaged)reasons.unshift('Criatura fora de combate');
  return [{f,engaged,action,id,m,reasons,cost:f.charges+' / '+magicCost(m,f,s.enemy,s)}];
 }));
}
function teamGearCards(s){
 return battleTeam(s).flatMap(({f,engaged})=>{
  const id=f.gear,m=gearCatalog[id];
  if(!id||id==='none'||!m)return [];
  const status=f.hp<=0?'Derrotada':m.ruleState&&m.ruleState!=='structured'?'Regra pendente':f.gearShieldUsed&&m.firstHitReduction?'Proteção usada':'Automático';
  return [{f,engaged,id,m,status}];
 });
}
function setBattleHandView(view){
 battleHandView=['attack','mugic','gear'].includes(view)?view:'attack';
 const groups={attack:$('actions'),mugic:$('mugicBar'),gear:$('gearBar')};
 for(const [key,el] of Object.entries(groups))el.hidden=key!==battleHandView;
 const labels={attack:'Ataques',mugic:'Mugics',gear:'Equip.'},icons={attack:'✦',mugic:'♫',gear:'⚔'};
 const counts={attack:groups.attack.childElementCount,mugic:groups.mugic.querySelectorAll('.mugic-card').length,gear:groups.gear.querySelectorAll('.gear-card').length};
 const destinations=battleHandView==='attack'?['mugic','gear']:battleHandView==='mugic'?['attack','gear']:['mugic','attack'];
 for(const [j,id] of ['handToggle','gearToggle'].entries()){
  const target=destinations[j],b=$(id),n=counts[target];
  b.dataset.view=target;b.innerHTML=categoryGlyph(icons[target])+'<strong>'+labels[target]+'</strong><small>'+n+' carta'+(n===1?'':'s')+'</small>';
  b.setAttribute('aria-label','Mostrar '+(target==='gear'?'equipamentos':labels[target]));
  b.setAttribute('aria-controls',groups[target].id);
 }
}
for(const id of ['handToggle','gearToggle'])$(id).onclick=()=>{if(activeCardDrag)clearCardDrag();setBattleHandView($(id).dataset.view)};
function render(){const previousEnergy=[...$('fighters').children].map(el=>({id:el.dataset.fighterId,hp:Number(el.dataset.hp),max:Number(el.dataset.max)}));initDecks(state,attacks);$('teamStatus').textContent=state.teamMode?'Equipe: '+state.allies.filter(f=>f.hp>0).length+'/'+state.allies.length+' • Adversário: '+state.enemies.filter(f=>f.hp>0).length+'/'+state.enemies.length:'';$('result').hidden=!state.over;$('resultTitle').textContent=state.over?(state.player.hp?'Vitória!':'Derrota!'):'';$('location').textContent=fields[state.field]+' • Turno '+state.turn;$('fighters').innerHTML=[state.player,state.enemy].map((f,i)=>{
 const stats=[['Coragem','courage'],['Poder','power'],['Sabedoria','wisdom'],['Velocidade','speed']];
 const gear=(!i||f.gearRevealed)?esc(gearCatalog[f.gear]?.name||'Sem equipamento')+(f.gearShieldUsed?' (usado)':''):'Equipamento oculto';
 return '<article class="'+(i?'enemy':'')+'"><div class="portrait">'+artMark(f.id,f.icon)+'</div><div class="fighter-info"><span class="fighter-side">'+(i?'Adversário':'Sua criatura')+'</span><h2>'+esc(f.name)+'</h2><div class="fighter-energy"><span>Energia <strong>'+f.hp+'/'+f.max+'</strong></span>'+mugicCounterMark(f)+'</div><div class="bar"><i style="width:'+100*f.hp/f.max+'%"></i></div><div class="fighter-stats">'+stats.map(([label,key])=>'<span><small>'+label+'</small><b>'+effectiveStat(f,key,state)+'</b></span>').join('')+'</div><div class="fighter-meta"><small>'+esc(localizedTerm(f.tribe))+(f.role?' • '+esc(localizedTerm(f.role)):'')+'</small><small>'+gear+'</small><small>'+esc(effectiveElements(f).map(localizedTerm).join(', ')||'Sem elementos')+'</small><small>'+esc(statusText(f))+'</small>'+(f.ability?'<small class="ability-battle" title="'+esc(localizedText(f.ability.description))+'">'+esc(f.ability.name)+'</small>':'')+'</div></div></article>';
 }).join('');[...$('fighters').children].forEach((el,index)=>{const f=index?state.enemy:state.player;animateFighterEnergy(el,f,previousEnergy[index]);const art=el.querySelector('.portrait');art.tabIndex=0;art.setAttribute('role','button');art.setAttribute('aria-label','Detalhes de '+f.name);bindCard(art,null,()=>creatureDetail(f),false);art.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();creatureDetail(f)}}});document.querySelector('#battleScreen .arena').dataset.field=state.field;
$('actions').replaceChildren();$('mugicBar').replaceChildren();$('gearBar').replaceChildren();
function button(parent,id,title,enabled,cls){const b=document.createElement('button');b.disabled=!enabled||state.over||state.combatSide!==mySide();b.textContent=title;b.className=cls||'';b.onclick=()=>turn(id);parent.append(b);return b}
$('fieldEffect').textContent=localizedText(arenaCatalog[state.field]?.description);$('location').title=$('fieldEffect').textContent;
$('handHeading').textContent=state.over?'Combate encerrado':state.combatSide===mySide()?'Sua vez • arraste uma carta para usar':'Vez do adversário';
$('battleEvent').textContent=state.log[0]||'';
const deck=state.decks.player;
$('drawCount').textContent='▤ Baralho: '+deck.draw.length;
$('discardCount').textContent='▧ Descarte: '+deck.discard.length;$('discardCount').title='Arraste uma carta de ataque aqui para descartá-la';
const symbols={ar:'💨',agua:'💧',terra:'⛰️',fogo:'🔥'};
for(const [index,id] of deck.hand.entries()){const a=attacks[id],ok=allowed(a,state.player,id),slot=document.createElement('div');slot.className='attack-slot';$('actions').append(slot);const b=button(slot,id,'',ok,'attack-card');const title=document.createElement('strong');title.textContent=a.name;const symbol=document.createElement('span');symbol.className='attack-symbol card-image-icon';artNode(symbol,id);symbol.textContent=Object.keys(a.elementalDamage||{}).map(k=>symbols[k]||'').join('')||symbols[a.element]||'✦';const damage=document.createElement('span');damage.className='attack-damage';damage.textContent=damageFor(a,state.player,state.enemy,state,state.defending===1-mySide());const desc=document.createElement('small');desc.textContent=localizedText(a.description)+(ok?'':' • '+blockers(a,state.player,state.enemy,state,id).join(', '));b.append(title,symbol,damage,desc);const playable=!b.disabled,canDiscard=!state.over&&state.combatSide===mySide();b.dataset.playable=String(playable);bindCard(b,{type:'battle-attack',id,index,playable},()=>openCardDetail('attack',id),canDiscard);b.setAttribute('aria-label',a.name+', '+damage.textContent+' de dano. '+desc.textContent);b.title=a.name+' • '+damage.textContent+' de dano'+(desc.textContent?' • '+desc.textContent:'');button(slot,'discard:'+index,'Descartar',true,'discard-card')}
const teamMugics=teamMugicCards(state),teamGear=teamGearCards(state);
$('actions').style.setProperty('--hand-count',Math.max(1,deck.hand.length));
$('mugicBar').style.setProperty('--hand-count',Math.max(1,teamMugics.length));
$('gearBar').style.setProperty('--hand-count',Math.max(1,teamGear.length));
function supportCard(parent,type,id,m,f,engaged,details){
 const b=document.createElement('button');b.type='button';b.className=type+'-card support-card';
 const art=document.createElement('span');art.className='support-art mugic-art card-image-icon';art.innerHTML=categoryGlyph(type==='gear'?'⚔':'♫');artNode(art,id);
 const title=document.createElement('strong');title.className='mugic-title';title.textContent=details.label;
 const tag=document.createElement('span');tag.className='mugic-cost';tag.innerHTML=details.badge;
 const owner=document.createElement('small');owner.className='support-owner';owner.textContent=f.name+' • '+(f.hp<=0?'Derrotada':engaged?'Em combate':'Reserva');
 b.append(art,title,tag,owner);b.title=[details.label+' • '+f.name,localizedText(m.description),...details.reasons].filter(Boolean).join(' • ');b.setAttribute('aria-label',b.title);
 b.dataset.playable=String(details.playable);parent.append(b);return b;
}
for(const {f,engaged,action,id,m,reasons,cost} of teamMugics){
 const playable=engaged&&!reasons.length&&!state.over&&state.combatSide===mySide();
 const b=supportCard($('mugicBar'),'mugic',id,m,f,engaged,{label:m.name+(action==='mugic:extra'?' (extra)':''),badge:categoryGlyph('♫')+'<span>'+esc(cost)+'</span>',reasons,playable});
 bindCard(b,{type:'battle-mugic',action,playable},()=>openCardDetail('mugic',id),playable);
}
for(const {f,engaged,id,m,status} of teamGear){
 const b=supportCard($('gearBar'),'gear',id,m,f,engaged,{label:m.name,badge:esc(status),reasons:[ruleLabel(m),status==='Automático'?'Os efeitos cadastrados são aplicados pelo motor automaticamente.':''],playable:engaged&&f.hp>0&&status!=='Regra pendente'});
 bindCard(b,null,()=>openCardDetail('gear',id),false);
}
for(const [id,cards,label] of [['mugicBar',teamMugics,'Nenhum Mugic equipado na equipe.'],['gearBar',teamGear,'Nenhum equipamento na equipe.']])if(!cards.length){const empty=document.createElement('p');empty.className='support-empty';empty.textContent=label;$(id).append(empty)}
setBattleHandView(battleHandView);
$('log').textContent=state.log.join('\n');$('log').style.whiteSpace='pre-line'}
let roster=[],selected=null,category='creature',chosenAttacks=[];
const deckLimit=()=>Math.min(18,Object.keys(attacks).length);
const shuffleList=items=>{const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};
function suggestedDeck(){return buildDeck(attacks,roster.filter(x=>x.creature).map(x=>fighter(x.creature,x.gear,x.mugic??null)),chosenFields.filter(Boolean),deckLimit())}
function renderDeck(){
 $('deckStatus').textContent=chosenAttacks.length+' / '+deckLimit()+' ataques';$('deckCards').replaceChildren();
 for(const id of chosenAttacks){const a=attacks[id];if(!a)continue;const b=document.createElement('button');b.dataset.deckId=id;b.title=a.name+' • Arraste para a biblioteca para remover';artNode(b,id);b.innerHTML='<strong>'+esc(a.name)+'</strong><small>'+esc(a.baseDamage??a.damage??0)+' dano base</small>';bindCard(b,{type:'deck-attack',id},()=>openCardDetail('attack',id));$('deckCards').append(b)}
}

const handSize=document.createElement('select');for(const n of [3,4,5])handSize.add(new Option(n+' cartas na mão',n));handSize.value='4';const handLabel=document.createElement('label');handLabel.textContent='Tamanho da mão ';handLabel.append(handSize);$('handConfig').append(handLabel);
$('field').replaceChildren(...Object.entries(arenaCatalog).map(([key,v])=>new Option(v.name,key)));
const tabs=[['creature','Criaturas','♟'],['mugic','Mugics','♫'],['gear','Equip.','⚔'],['field','Locais','▤'],['attack','Ataques','✦']];

function cardDetailData(type,id){
 if(type==='creature'){const c=creatureById.get(cardId(id));return c?{artId:c.id,icon:c.icon,name:c.name,rows:[['Tribo',localizedTerm(c.tribe)],['Energia',c.energy],['Contadores de Mugic',c.mugicCounters??0],['Coragem',c.courage],['Poder',c.power],['Sabedoria',c.wisdom],['Velocidade',c.speed],['Elementos',(c.elements||[]).map(localizedTerm).join(', ')||'Nenhum'],['Habilidade',c.ability?localizedText(c.ability.description):''],['Execução',ruleLabel(c)]]}:null}
 const catalog=type==='gear'?gearCatalog:type==='field'?arenaCatalog:type==='attack'?attacks:mugicCatalog;
 const c=catalog[id];if(!c)return null;
 const rows=type==='attack'?[['Pontos de montagem (BP)',c.buildPoints??0],['Dano base',c.baseDamage??c.damage??0],['Dano elemental',Object.entries(c.elementalDamage||{}).map(([k,v])=>localizedTerm(k)+' +'+v).join(', ')||'Nenhum'],['Efeito',localizedText(c.description)]]:type==='mugic'?[['Custo',c.cost??0],['Efeito',localizedText(c.description)]]:[['Detalhes',localizedText(c.description)]];
 rows.push(['Execução',ruleLabel(c)]);if(c.ruleError)rows.push(['Aviso',c.ruleError]);
 return {artId:id,icon:c.icon||(type==='gear'?'⚔':type==='field'?'▤':type==='attack'?'✦':'♫'),name:c.name,rows};
}
function showCardDetails(entries,active=0,restoreFocus=false){
 const entry=entries[active];if(!entry?.data)return;
 const {type,data}=entry,body=$('cardDetailBody');
 const tabs=entries.length>1?'<nav class="card-detail-tabs" aria-label="Cartas associadas">'+entries.map((item,index)=>'<button type="button" data-detail-tab="'+index+'" aria-pressed="'+(index===active)+'">'+esc(item.label)+'</button>').join('')+'</nav>':'';
 const detailRows=data.rows.filter(([,v])=>v!==''&&v!=null).map(([k,v])=>'<p class="'+(['Habilidade','Efeito','Detalhes'].includes(k)?'detail-long':'')+'"><strong>'+esc(k)+'</strong><span>'+esc(v)+'</span></p>').join('');
 body.innerHTML='<div class="card-detail-stage"><div class="card-detail-art'+(type==='field'?' landscape':'')+'">'+artMark(data.artId,data.icon)+'</div></div><div class="card-detail-info">'+tabs+'<h2 id="detailCardTitle">'+esc(data.name)+'</h2><div class="card-detail-rows">'+detailRows+'</div></div>';
 body.querySelectorAll('[data-detail-tab]').forEach(btn=>btn.onclick=()=>showCardDetails(entries,Number(btn.dataset.detailTab),true));
 if(!$('cardDetail').open)$('cardDetail').showModal();
 if(restoreFocus)body.querySelector('[data-detail-tab="'+active+'"]')?.focus();
}
function openCardDetail(type,id){
 const data=cardDetailData(type,id);if(data)showCardDetails([{type,data}]);
}
$('closeCardDetail').onclick=()=>$('cardDetail').close();

// Shared card gestures: inspection is never a play action.
let suppressClickUntil=0,activeCardDrag=null;
document.addEventListener('click',e=>{if(Date.now()<suppressClickUntil){e.preventDefault();e.stopPropagation()}},true);
function creatureDetail(f){const id=cardId(f?.id);if(creatureById.has(id))openCardDetail('creature',id)}
function clearCardDrag(){
 if(activeCardDrag)activeCardDrag.el.classList.remove('card-dragging');
 activeCardDrag=null;document.body.classList.remove('holding-card');
 document.querySelectorAll('.card-drop-ready,.card-drop-hover').forEach(el=>el.classList.remove('card-drop-ready','card-drop-hover'));
}
function updatePrep(){selected=null;formation();library()}
function resolveCardDrop(item,node){
 if(!node?.closest)return null;
 const screenName=document.body.dataset.screen;
 const hit=(selector)=>node.closest(selector);
 const action=(el,apply)=>el?{el,apply}:null;
 if(screenName==='select'){
  const library=hit('.prep-library');
  if(library){
   if(item.type==='prep-creature'&&roster[item.index]?.creature)return action(library,()=>{roster[item.index]={creature:null,gear:'none',mugic:null};updatePrep()});
   if(item.type==='prep-gear'&&roster[item.index]?.gear&&roster[item.index].gear!=='none')return action(library,()=>{roster[item.index].gear='none';updatePrep()});
   if(item.type==='prep-mugic'&&roster[item.index]?.mugic)return action(library,()=>{roster[item.index].mugic=null;updatePrep()});
   if(item.type==='prep-field'&&chosenFields[item.index])return action(library,()=>{chosenFields[item.index]=null;updatePrep()});
   if(item.type==='deck-attack'&&chosenAttacks.includes(item.id))return action(library,()=>{chosenAttacks=chosenAttacks.filter(id=>id!==item.id);updatePrep()});
  }
  const stack=hit('.formation-stack[data-slot]');
  if(stack){
   const n=Number(stack.dataset.slot),slot=roster[n];if(!slot)return null;
   if(item.type==='creature'&&creatureById.get(cardId(item.id)))return action(stack,()=>{slot.creature=creatureById.get(cardId(item.id));updatePrep()});
   if(item.type==='gear'&&slot.creature&&gearCatalog[item.id])return action(stack,()=>{slot.gear=item.id;updatePrep()});
   if(item.type==='prep-creature'&&roster[item.index]?.creature&&item.index!==n)return action(stack,()=>{[roster[n],roster[item.index]]=[roster[item.index],roster[n]];updatePrep()});
   if(item.type==='prep-gear'&&slot.creature&&roster[item.index]?.creature&&item.index!==n)return action(stack,()=>{[slot.gear,roster[item.index].gear]=[roster[item.index].gear,slot.gear];updatePrep()});
  }
  const mugic=hit('#mugicSlots [data-slot]');
  if(mugic){
   const n=Number(mugic.dataset.slot),slot=roster[n];if(!slot)return null;
   if(item.type==='mugic'&&mugicCatalog[item.id])return action(mugic,()=>{slot.mugic=item.id;updatePrep()});
   if(item.type==='prep-mugic'&&roster[item.index]?.mugic&&item.index!==n)return action(mugic,()=>{[slot.mugic,roster[item.index].mugic]=[roster[item.index].mugic,slot.mugic];updatePrep()});
  }
  const field=hit('#fieldSlots [data-slot]');
  if(field){
   const n=Number(field.dataset.slot);if(n<0||n>=chosenFields.length)return null;
   if(item.type==='field'&&arenaCatalog[item.id]&&!chosenFields.some((id,j)=>id===item.id&&j!==n))return action(field,()=>{chosenFields[n]=item.id;updatePrep()});
   if(item.type==='prep-field'&&chosenFields[item.index]&&item.index!==n)return action(field,()=>{[chosenFields[n],chosenFields[item.index]]=[chosenFields[item.index],chosenFields[n]];updatePrep()});
  }
  const deck=hit('#deckCards');
  if(deck&&item.type==='attack'&&attacks[item.id])return action(deck,()=>{if(chosenAttacks.includes(item.id)){notice('Essa carta já está no baralho.');return}if(chosenAttacks.length>=deckLimit()){notice('Baralho cheio. Remova uma carta primeiro.');return}chosenAttacks.push(item.id);updatePrep()});
  const deckCard=hit('#deckCards [data-deck-id]');
  if(deckCard&&item.type==='deck-attack'&&deckCard.dataset.deckId!==item.id){
   const n=chosenAttacks.indexOf(deckCard.dataset.deckId),from=chosenAttacks.indexOf(item.id);
   if(n>=0&&from>=0)return action(deckCard,()=>{chosenAttacks.splice(from,1);chosenAttacks.splice(n,0,item.id);updatePrep()});
  }
 }
 if(screenName==='board'&&item.type==='board-creature'&&priority===mySide()){
  const slot=hit('.strategy-cell[data-cell]');if(!slot)return null;
  const n=Number(slot.dataset.cell),a=cells[item.index],b=cells[n];
  if(canBoardMove(item.index,n,mySide()))return action(slot,()=>{if(net)onlineAct('move',{from:item.index,to:n});else moveUnit(item.index,n)});
 }
 if(screenName==='battle'&&state&&!state.over&&!rolling&&state.combatSide===mySide()){
  if(item.type==='battle-attack'){
   const discard=hit('#discardCount');
   if(discard)return action(discard,()=>turn('discard:'+item.index));
   const enemy=hit('#fighters article.enemy');
   if(enemy&&item.playable)return action(enemy,()=>turn(item.id));
  }
  if(item.type==='battle-mugic'&&item.playable){
   const fighter=hit('#fighters article');
   if(fighter)return action(fighter,()=>turn(item.action));
  }
 }
 return null;
}
function startCardDrag(el,item){
 clearCardDrag();activeCardDrag={el,item};el.classList.add('card-dragging');document.body.classList.add('holding-card');
 document.querySelectorAll('.prep-library,.formation-stack[data-slot],#mugicSlots [data-slot],#fieldSlots [data-slot],#deckCards,#deckCards [data-deck-id],.strategy-cell[data-cell],#fighters article,#discardCount').forEach(node=>{
  if(!node.closest('[hidden]'))resolveCardDrop(item,node)?.el.classList.add('card-drop-ready');
 });
}
function dragTarget(node){
 if(!activeCardDrag||!activeCardDrag.el.isConnected)return null;
 document.querySelectorAll('.card-drop-hover').forEach(el=>el.classList.remove('card-drop-hover'));
 const drop=resolveCardDrop(activeCardDrag.item,node);drop?.el.classList.add('card-drop-hover');return drop;
}
function finishCardDrop(node){
 const drop=dragTarget(node);clearCardDrag();suppressClickUntil=Date.now()+280;
 if(drop)drop.apply();
}
document.addEventListener('dragover',e=>{
 if(!activeCardDrag)return;
 const drop=dragTarget(e.target);if(!drop)return;
 e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect=activeCardDrag.item.type.startsWith('prep-')||activeCardDrag.item.type==='deck-attack'||activeCardDrag.item.type.startsWith('battle-')||activeCardDrag.item.type==='board-creature'?'move':'copy';
});
document.addEventListener('drop',e=>{
 if(!activeCardDrag)return;
 e.preventDefault();e.stopPropagation();finishCardDrop(e.target);
});
function bindCard(el,item,inspect,draggable=true){
 // Native disabled prevents inspection; aria-disabled keeps the card readable.
 el.disabled=false;
 el.onclick=e=>{e.preventDefault();inspect?.()};
 el.oncontextmenu=e=>{e.preventDefault();inspect?.()};
 el.draggable=Boolean(draggable&&item);
 if(!el.draggable)return;
 el.dataset.cardDraggable='true';
 el.ondragstart=e=>{if(!e.dataTransfer){e.preventDefault();return}startCardDrag(el,item);e.dataTransfer.setData('text/plain',JSON.stringify(item));e.dataTransfer.effectAllowed='copyMove';const ghost=el.cloneNode(true);ghost.removeAttribute('id');ghost.classList.remove('card-dragging');ghost.classList.add('drag-ghost','native-card-ghost');const img=el.querySelector('img');if(img){const art=img.cloneNode(true);ghost.replaceChildren(art);ghost.classList.add('drag-art-only')}const w=Math.min(150,Math.max(85,el.offsetWidth));ghost.style.width=w+'px';ghost.style.height=(w*88/63)+'px';document.body.append(ghost);e.dataTransfer.setDragImage(ghost,Math.round(w*.5),Math.round(w*.22));requestAnimationFrame(()=>ghost.remove())};
 el.ondragend=()=>{if(activeCardDrag)clearCardDrag();suppressClickUntil=Date.now()+280};
 touchDrag(el,item);
}
function touchDrag(el,item){
 el.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'||e.button!==0||!e.isPrimary)return;
  const startX=e.clientX,startY=e.clientY,pointer=e.pointerId;let ghost=null;
  const move=ev=>{
   if(ev.pointerId!==pointer)return;
   if(!ghost&&Math.hypot(ev.clientX-startX,ev.clientY-startY)<12)return;
   ev.preventDefault();
   if(!ghost){startCardDrag(el,item);ghost=el.cloneNode(true);ghost.classList.add('drag-ghost');ghost.style.width=el.offsetWidth+'px';ghost.style.height=el.offsetHeight+'px';document.body.append(ghost)}
   ghost.style.left=(ev.clientX-el.offsetWidth/2)+'px';ghost.style.top=(ev.clientY-el.offsetHeight/2)+'px';
   dragTarget(document.elementFromPoint(ev.clientX,ev.clientY));
  };
  const up=ev=>{
   if(ev.pointerId!==pointer)return;
   removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
   if(!ghost)return;
   ghost.remove();
   if(ev.type==='pointercancel'){clearCardDrag();suppressClickUntil=Date.now()+280;return}
   finishCardDrop(document.elementFromPoint(ev.clientX,ev.clientY));
  };
  addEventListener('pointermove',move,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up);
 });
}

const libraryTribes=new Set(),libraryElements=new Set();
const tribeFilters=[['OverWorld','🛡️','#449cff'],['UnderWorld','🔥','#f04c55'],['Danian','🐜','#48c979'],['Mipedian','🐉','#eac34d'],["M'arrillian",'🌊','#a67ae9'],['Tribeless','◆','#a1a1aa']];
const elementFilters=[['fogo','🔥','#ff794b'],['agua','💧','#49b5f5'],['ar','🌪️','#d8e2ec'],['terra','⛰️','#b6a27d']];
function renderLibraryFilters(){
 let panel=$('libraryFilters');
 if(!panel){panel=document.createElement('div');panel.id='libraryFilters';$('librarySearch').after(panel)}
 panel.hidden=category!=='creature';panel.replaceChildren();
 if(panel.hidden)return;
 for(const [options,active,label] of [[tribeFilters,libraryTribes,'Tribo'],[elementFilters,libraryElements,'Elementos']]){
  const heading=document.createElement('div');heading.textContent=label==='Tribo'?'Tribo':'Elemento';heading.style.cssText='font-size:10px;line-height:1.2;color:#a1a8b3;margin:5px 0 3px;text-transform:uppercase;letter-spacing:.05em';panel.append(heading);
  const row=document.createElement('div');row.setAttribute('role','group');row.setAttribute('aria-label',label);row.style.cssText='display:grid;grid-template-columns:repeat('+options.length+',minmax(0,1fr));gap:4px;margin:3px 0';
  for(const [key,icon,color] of options){const b=document.createElement('button');b.type='button';b.textContent=icon;b.title=localizedTerm(key);b.setAttribute('aria-label',localizedTerm(key));b.setAttribute('aria-pressed',String(active.has(key)));b.style.cssText='min-width:0;min-height:0;padding:0;aspect-ratio:1;max-height:36px;border:1px solid '+(active.has(key)?color:'#343941')+';background:'+(active.has(key)?color+'33':'#191d23')+';color:'+color+';font-size:17px;border-radius:4px';b.onclick=()=>{if(active.has(key))active.delete(key);else active.add(key);$('wheel').scrollTop=0;library();$('libraryFilters').querySelectorAll('button')[options===tribeFilters?options.findIndex(x=>x[0]===key):tribeFilters.length+options.findIndex(x=>x[0]===key)]?.focus()};row.append(b)}
  panel.append(row)
 }
}
function matchesLibraryFilters(id){
 if(category!=='creature')return true;
 const c=creatureById.get(cardId(id));
 return !!c&&(!libraryTribes.size||libraryTribes.has(c.tribe))&&[...libraryElements].every(e=>(c.elements||[]).includes(e));
}

function library(){
 renderLibraryFilters();
 $('prepTabs').replaceChildren();
 for(const [key,name,icon] of tabs){const b=document.createElement('button');b.innerHTML=categoryGlyph(icon)+name;b.setAttribute('aria-pressed',String(category===key));b.onclick=()=>{category=key;selected=null;$('librarySearch').value='';$('wheel').scrollTop=0;library();prepView(key==='gear'||key==='creature'?'formation':key)};$('prepTabs').append(b)}
 $('libraryTitle').textContent=tabs.find(t=>t[0]===category)[1];
 const list=category==='creature'?creatures.map(c=>[c.id,c.name,c.icon,'Energia '+c.energy+(c.role?' • '+localizedTerm(c.role):'')+(c.ability?' • '+c.ability.name+' • '+localizedText(c.ability.description):'')]):Object.entries(category==='gear'?gearCatalog:category==='field'?arenaCatalog:category==='attack'?attacks:mugicCatalog).map(([id,c])=>[id,c.name,category==='gear'?(c.icon||'⚔'):category==='field'?(c.icon||'▤'):category==='attack'?'✦':'♫',category==='attack'?(localizedText(c.description)||'Dano base '+(c.baseDamage??c.damage??0)):category==='mugic'?'Custo '+c.cost+(c.description?' • '+localizedText(c.description):''):(localizedText(c.description)||(category==='gear'?(c.damage?'Dano +'+c.damage:c.energy?'Energia +'+c.energy:c.reduction?'Redução '+c.reduction:c.charges?'Cargas +'+c.charges:'Equipamento'):'') )]);
 const fold=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');const query=fold($('librarySearch').value.trim());const matches=(name,detail)=>!query||query.split(/\s+/).every(q=>fold(name+' '+detail).includes(q));$('libraryCount').textContent=list.filter(x=>x[0]!=='none'&&matchesLibraryFilters(x[0])&&matches(x[1],x[3])).length+' cartas';const scroll=$('wheel').scrollTop;$('wheel').replaceChildren();
 for(const [id,name,icon,detail] of list){
  if(!matchesLibraryFilters(id)||!matches(name,detail))continue;
  const b=document.createElement('button');b.dataset.category=category;b.draggable=true;if(category==='creature'){const c=creatureById.get(cardId(id));b.title=c.ability?c.ability.name+': '+localizedText(c.ability.description):detail}else if(category==='gear'||category==='field'||category==='mugic'){b.title=detail}b.innerHTML=artMark(category==='creature'?creatureById.get(cardId(id)).id:id,icon)+'<strong>'+esc(name)+'</strong><small>'+esc(detail)+'</small>';b.setAttribute('aria-pressed',String(category==='attack'?chosenAttacks.includes(id):selected?.type===category&&selected?.id===id));const item={type:category,id};
  bindCard(b,item,()=>openCardDetail(item.type,item.id));$('wheel').append(b)
 }$('wheel').scrollTop=scroll;
}
$('librarySearch').oninput=library;$('autoDeck').onclick=()=>{chosenAttacks=suggestedDeck();formation();library()};$('clearDeck').onclick=()=>{chosenAttacks=[];formation();library()};

// Select the largest uniform card size that fits every slot in the visible panel.
function choosePrepCardGrid(width,height,count,ratio,gap,maxWidth){
 let best=null;
 for(let cols=1;cols<=count;cols++){
  const rows=Math.ceil(count/cols);
  // Each grid column has half a card and half a gap; reserve the outside half-gaps, too.
  const cardWidth=Math.floor(Math.min(maxWidth,(width-cols*gap)/cols,(height-(rows-1)*gap)*ratio/rows));
  if(cardWidth>0&&(!best||cardWidth>=best.width))best={cols,rows,width:cardWidth,height:Math.floor(cardWidth/ratio*100)/100};
 }
 return best;
}
function fitPrepSlots(panel){
 const cards=[...panel.children].filter(el=>el.matches('button'));
 if(!cards.length||!panel.clientWidth||!panel.clientHeight)return;
 const css=getComputedStyle(panel);
 const num=k=>parseFloat(css[k])||0;
 const width=panel.clientWidth-num('paddingLeft')-num('paddingRight')-8;
 const height=panel.clientHeight-num('paddingTop')-num('paddingBottom')-8;
 const gap=num('rowGap');
 const horizontal=panel.id==='fieldSlots';
 const ratio=horizontal?88/63:63/88;
 const best=choosePrepCardGrid(width,height,cards.length,ratio,gap,horizontal?240*88/63:240);
 if(!best)return;
 const {cols,rows,width:w,height:h}=best;
 const vars={'--slot-grid-cols':cols*2,'--slot-grid-rows':rows,'--slot-track-width':(w+gap)/2+'px','--slot-card-width':w+'px','--slot-card-height':h+'px'};
 for(const [key,value] of Object.entries(vars))panel.style.setProperty(key,String(value));
 cards.forEach((card,index)=>{
  const row=Math.floor(index/cols),pos=index%cols;
  const inRow=Math.min(cols,cards.length-row*cols);
  card.style.gridColumn=(cols-inRow+1+2*pos)+' / span 2';
  card.style.gridRow=String(row+1);
 });
}
function observePrepSlots(){
 for(const id of ['fieldSlots','mugicSlots']){
  const panel=$(id);
  let frame=0;
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;fitPrepSlots(panel)})};
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(schedule).observe(panel);
  new MutationObserver(schedule).observe(panel,{childList:true,attributes:true,attributeFilter:['hidden']});
  window.addEventListener('resize',schedule);
  schedule();
 }
}

function formation(){const n=roster.length,rows=n===6?[3,2,1]:n===3?[2,1]:[1];$('formation').dataset.count=String(n);$('prepMode').textContent=n+' × '+n;$('formation').replaceChildren();let i=0;for(const count of rows){const row=document.createElement('div');row.className='formation-row';for(let j=0;j<count;j++){const k=i++,x=roster[k],b=document.createElement('button');b.className='formation-slot';b.innerHTML=x.creature?artMark(x.creature.id,x.creature.icon)+esc(x.creature.name)+'<small>'+esc(gearCatalog[x.gear]?.name||'Sem equipamento')+'</small>':'<span>+</span><strong>Posição '+(k+1)+'</strong><small>Adicionar criatura</small>';b.setAttribute('aria-label','Posição '+(k+1));if(x.creature)bindCard(b,{type:'prep-creature',index:k},()=>inspectCreature(k));const stack=document.createElement('div');stack.className='formation-stack';stack.dataset.slot=String(k);stack.dataset.filled=String(!!x.creature);if(x.creature&&x.gear!=='none'){const under=document.createElement('button');under.className='gear-under';under.textContent=gearCatalog[x.gear]?.name||'Equipamento';under.title='Equipamento: '+under.textContent;artNode(under,x.gear);bindCard(under,{type:'prep-gear',index:k},()=>openCardDetail('gear',x.gear));stack.append(under)}stack.append(b);if(x.creature){const inspect=document.createElement('button');inspect.className='inspect-trigger';inspect.textContent='ⓘ';inspect.setAttribute('aria-label','Inspecionar '+x.creature.name);inspect.onclick=()=>inspectCreature(k);stack.append(inspect);}row.append(stack)}$('formation').append(row)}$('mugicSlots').replaceChildren();roster.forEach((x,k)=>{const b=document.createElement('button');b.dataset.slot=String(k);b.textContent=x.mugic?mugicCatalog[x.mugic].name:'＋ Mugic '+(k+1);artNode(b,x.mugic);if(x.mugic)bindCard(b,{type:'prep-mugic',index:k},()=>openCardDetail('mugic',x.mugic));$('mugicSlots').append(b)});$('fieldSlots').replaceChildren();chosenFields.forEach((id,k)=>{const b=document.createElement('button');b.dataset.slot=String(k);b.textContent=id?arenaCatalog[id].name:'＋ Local '+(k+1);if(id){b.title=localizedText(arenaCatalog[id].description);artNode(b,id);bindCard(b,{type:'prep-field',index:k},()=>openCardDetail('field',id))}$('fieldSlots').append(b)});renderDeck();const filled=roster.filter(x=>x.creature).length;$('prepStatus').textContent=filled+'/'+n+' criaturas • '+chosenFields.filter(Boolean).length+'/'+fieldLimit()+' locais • '+chosenAttacks.length+'/'+deckLimit()+' ataques';for(const [key,value,max] of [['Creatures',filled,n],['Fields',chosenFields.filter(Boolean).length,fieldLimit()],['Attacks',chosenAttacks.length,deckLimit()]]){$('count'+key).textContent=value+' / '+max;$('progress'+key).dataset.complete=String(value===max)}$('start').disabled=filled!==n||chosenFields.some(v=>!v)||chosenAttacks.length!==deckLimit()}
const fieldLimit=(size=Number($('mode').value))=>size===6?5:size===3?3:1;
function resetFormation(){$('fieldCountConfig').textContent=String(fieldLimit());chosenFields=Array(fieldLimit()).fill(null);roster=Array.from({length:Number($('mode').value)},()=>({creature:null,gear:'none',mugic:null}));selected=null;category='creature';$('librarySearch').value='';chosenAttacks=suggestedDeck();formation();library();prepView('formation')}
$('wheelUp').onclick=()=>$('wheel').scrollBy({top:-160,behavior:'smooth'});$('wheelDown').onclick=()=>$('wheel').scrollBy({top:160,behavior:'smooth'});$('mode').onchange=resetFormation;resetFormation();observePrepSlots();
function start(field){const team=roster.map(x=>({...x,mugic:x.mugic??null}));const opponents=team.map((_,j)=>({creature:creatures[(j+1)%creatures.length],gear:'none',mugic:randomMugic()}));state=team.length>1?createTeamBattle(team,opponents,field):createBattle(fighter(team[0].creature,team[0].gear,team[0].mugic),fighter(opponents[0].creature,'none',randomMugic()),field);state.handSize=Number(handSize.value);render()}
$('quickSetup').onclick=()=>{if(!catalogReady)return;const dialog=$('quickSetupDialog');dialog.returnValue='cancel';if(!dialog.open)dialog.showModal()};
$('quickSetupDialog').addEventListener('close',()=>{if($('quickSetupDialog').returnValue!=='confirm'||!catalogReady||document.body.dataset.screen!=='select')return;const available=shuffleList(creatures);roster.forEach((x,i)=>{x.creature=available[i%available.length];x.gear='none';x.mugic=randomMugic()});chosenFields=shuffleList(Object.keys(arenaCatalog)).slice(0,fieldLimit());chosenAttacks=suggestedDeck();selected=null;formation();library()});
$('prepRoomCopy').onclick=async()=>{if(net)try{await navigator.clipboard.writeText(net.code);notice('Código '+net.code+' copiado!')}catch{notice('Sala '+net.code)}};
function screen(name){if(name!=='battle'&&battleHandView!=='attack')setBattleHandView('attack');if(name!=='battle'&&document.body.dataset.screen==='battle')$('fighters').replaceChildren();if(document.body.dataset.screen!==name&&activeCardDrag)clearCardDrag();if(name!=='select'&&$('quickSetupDialog').open)$('quickSetupDialog').close('cancel');for(const id of ['home','online','spectator','config','select','battle','roulette','board','initiative'])$(id+'Screen').hidden=id!==name;$('prepRoomCopy').hidden=!net;document.body.dataset.screen=name;window.scrollTo(0,0)}
function begin(){if(!catalogReady||$('start').disabled)return;if(net){readyOnline();return}if(rolling||chosenFields.some(v=>!v))return;pool=[...chosenFields.map(id=>({id,side:0})),...shuffleList(Object.keys(arenaCatalog)).slice(0,fieldLimit()).map(id=>({id,side:1}))];setupBoard()}
$('play').onclick=()=>{if(!requireCatalog())return;onlineConfig=false;$('spectatorConfig').hidden=true;$('opponentType').textContent='Computador';renderModes();screen('config')};$('backHome').onclick=()=>{renderModes();screen('config')};$('start').onclick=begin;$('rematch').onclick=begin;$('change').onclick=()=>screen('select');$('finish').onclick=()=>net?leaveOnline():screen('home');$('leave').onclick=()=>{if(net){leaveOnline();return}if(state.over||confirm('Abandonar esta partida?'))screen('select')};screen('home');

function nextField(){if(!fieldBag.length)fieldBag=shuffleList(pool);const i=fieldBag.findLastIndex(x=>x.id!==lastField);const chosen=fieldBag.splice(i<0?fieldBag.length-1:i,1)[0];lastField=chosen.id;return chosen}
function spin(done,winner=nextField()){if(rolling)return;rolling=true;screen('roulette');const pick=()=>pool[Math.floor(Math.random()*pool.length)],items=Array.from({length:34},pick);items[29]=winner;const track=$('rouletteTrack');$('rouletteResult').textContent='';track.replaceChildren(...items.map(x=>{const el=document.createElement('div');el.className='roulette-card'+(x.side?' enemy-field':'');const icon=document.createElement('span');icon.textContent=arenaCatalog[x.id].icon||'▤';icon.className='card-image-icon';artNode(icon,x.id);const name=document.createElement('strong');name.textContent=arenaCatalog[x.id].name;el.title=localizedText(arenaCatalog[x.id].description);el.append(icon,name);return el}));track.style.transition='none';track.style.transform='translateX(-116px)';const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;requestAnimationFrame(()=>requestAnimationFrame(()=>{track.style.transition=reduced?'none':'transform 3s cubic-bezier(.12,.72,.12,1)';track.style.transform='translateX('+(-29*240-116)+'px)';setTimeout(()=>{$('rouletteResult').textContent=arenaCatalog[winner.id].name;setTimeout(()=>{rolling=false;done(winner.id)},reduced?100:850)},reduced?0:3100)}))}

let cells=[],activeCell=-1,priority=0,duel=null,boardEpoch=0,phase='attack',attackSide=0,moveFirst=0,remaining=2;
function setupBoard(){boardEpoch++;const n=roster.length,shape=n===6?[3,2,1]:n===3?[2,1]:[1],depth=shape.length;const team=roster.map(x=>fighter(x.creature,x.gear,x.mugic??null)),enemy=net?net.enemyTeam.map(x=>fighter(x.creature,x.gear,x.mugic??null)):shuffleList(creatures).slice(0,n).map(c=>fighter(c,'none',randomMugic()));[team,enemy].forEach(group=>group.forEach((f,index)=>{f.teamSlot=index}));cells=[];for(let side=0;side<2;side++){let k=0;shape.forEach((count,d)=>{for(let j=0;j<count;j++)cells.push({x:2*j-count+1,y:side?depth-1-d:depth+d,unit:(side?enemy:team)[k++],side})})}state=createBattle(team[0],enemy[0],chosenFields[0]);state.allies=team;state.enemies=enemy;state.teamMode=n>1;state.handSize=Number(handSize.value);state.deckLists={player:[...chosenAttacks],enemy:net?[...net.enemyDeck]:buildDeck(attacks,enemy,pool.filter(x=>x.side===1).map(x=>x.id),deckLimit())};fieldBag=[];lastField=null;initDecks(state,attacks);priority=0;activeCell=-1;duel=null;phase='attack';remaining=2;if(net){net.stage='initiative';net.rps=[null,null];net.rpsWinner=null;showOnlineInitiative()}else openingInitiative()}
function adjacent(a,b){return a!==b&&((a.y===b.y&&Math.abs(a.x-b.x)===2)||(Math.abs(a.y-b.y)===1&&Math.abs(a.x-b.x)<=1))}
// Attack targets are the nearest opposing living units along the board's cell graph.
function nearestAttackTargets(index){
 const origin=cells[index];if(!origin?.unit)return [];
 const distance=new Map([[index,0]]),queue=[index];
 for(let k=0;k<queue.length;k++){const from=queue[k];cells.forEach((b,j)=>{if(!distance.has(j)&&adjacent(cells[from],b)){distance.set(j,distance.get(from)+1);queue.push(j)}})}
 const targets=cells.map((c,j)=>({c,j,d:distance.get(j)??Infinity})).filter(({c})=>c.unit&&c.unit.hp>0&&c.side!==origin.side);
 if(!targets.length)return [];
 const nearest=Math.min(...targets.map(t=>t.d));
 return targets.filter(t=>t.d===nearest).map(t=>t.j);
}
function canBoardMove(i,j,side){
 const a=cells[i],b=cells[j];if(!a?.unit||a.unit.hp<=0||a.side!==side||!b||i===j)return false;
 return phase==='attack'?nearestAttackTargets(i).includes(j):!b.unit&&adjacent(a,b);
}
function moves(side){
 const out=[];cells.forEach((a,i)=>{if(!a.unit||a.unit.hp<=0||a.side!==side)return;
 if(phase==='attack')nearestAttackTargets(i).forEach(j=>out.push([i,j]));
 else cells.forEach((b,j)=>{if(!b.unit&&adjacent(a,b))out.push([i,j])});
 });return out;
}
function showBoard(){clearTimeout(botTimer);for(const el of $('phaseSteps').children)el.classList.toggle('active',el.dataset.phase===phase);const side=mySide();$('boardTeams').textContent='';for(const [i,label] of [[side,'Sua equipe'],[1-side,'Adversário']]){const el=document.createElement('span');el.textContent=label+' • '+cells.filter(c=>c.unit&&c.side===i).length+' restantes';$('boardTeams').append(el)}if(net&&net.host)net.stage='board';shownDuel='';const own=mySide();screen('board');$('boardStatus').textContent=(priority!==own?'Adversário':'Você')+' • '+(phase==='attack'?'Arraste uma criatura para atacar':'Arraste para mover '+(phase==='move1'?'1':'2')+' • '+remaining+'/2 movimentos');$('boardPass').hidden=phase==='attack';$('boardPass').disabled=priority!==own||phase==='attack';$('boardPass').textContent='Concluir movimentação';const root=$('strategyBoard');root.replaceChildren();const ys=[...new Set(cells.map(c=>c.y))].sort((a,b)=>own===1?a-b:b-a);root.style.setProperty('--board-rows',String(ys.length));root.style.setProperty('--board-cols',String(Math.max(...ys.map(y=>cells.filter(c=>c.y===y).length))));ys.forEach((y,index)=>{if(index===ys.length/2){const line=document.createElement('div');line.className='strategy-mid';root.append(line)}const row=document.createElement('div');row.className='strategy-row';cells.map((c,i)=>({c,i})).filter(x=>x.c.y===y).sort((a,b)=>a.c.x-b.c.x).forEach(({c,i})=>{const b=document.createElement('button');const reachable=activeCell>=0&&canBoardMove(activeCell,i,own);b.className='strategy-cell '+(c.unit?(c.side!==own?'foe':'ally'):'empty')+(activeCell===i?' chosen':'')+(reachable?' reachable':'');b.innerHTML=c.unit?artMark(c.unit.id,c.unit.icon)+'<span class="board-card-name">'+esc(c.unit.name)+'</span><small class="board-hp" title="Energia">'+c.unit.hp+'/'+c.unit.max+'</small>':'＋';b.dataset.cell=String(i);if(c.unit)b.dataset.player=String(c.side+1);if(c.unit){bindCard(b,{type:'board-creature',index:i},()=>creatureDetail(c.unit),priority===own&&c.side===own);b.setAttribute('aria-label',c.unit.name+' • Energia '+c.unit.hp+'/'+c.unit.max+' • detalhes'+(priority===own&&c.side===own?' • arraste para mover ou atacar':''))}else{b.setAttribute('aria-label','Posição vazia');b.tabIndex=-1}row.append(b)});root.append(row)});if(!net&&priority===1){const epoch=boardEpoch;setTimeout(()=>{if(epoch!==boardEpoch||$('boardScreen').hidden||priority!==1)return;const options=moves(1);const attack=options.find(([i,j])=>cells[j].unit);const move=attack||options.sort((a,b)=>cells[b[1]].y-cells[a[1]].y)[0];if(move)moveUnit(...move);else if(phase!=='attack')advancePhase()},650)}}
function moveUnit(i,j){const a=cells[i],b=cells[j];if(!canBoardMove(i,j,priority))return;activeCell=-1;if(!b.unit){b.unit=a.unit;b.side=a.side;a.unit=null;remaining--;if(remaining<=0)advancePhase();else showBoard();return}duel={from:i,to:j,attacker:a.side};state.player=a.side===0?a.unit:b.unit;state.enemy=a.side===1?a.unit:b.unit;state.over=false;state.turn=1;state.log=['Novo confronto.'];state.combatSide=duel.attacker;state.defending=null;state.arenaEntered=false;if(net){enterArena(state,nextField().id);net.stage='battle';renderOnlineBattle();return}spin(field=>{enterArena(state,field);render();screen('battle');if(state.combatSide===1)scheduleBot()})}
function resolveDuel(){if(!duel)return;const winner=state.player.hp>0?0:1;const {from,to,attacker}=duel;const a=cells[from],b=cells[to];if(winner===attacker){b.unit=a.unit;b.side=a.side;a.unit=null}else a.unit=null;duel=null;priority=winner;moveFirst=winner;attackSide=1-attackSide;phase='move1';remaining=2;const finished=!cells.some(c=>c.unit&&c.side===0)||!cells.some(c=>c.unit&&c.side===1);if(finished){if(net){net.stage='result';net.winner=winner;renderOnlineBattle();return}$('resultTitle').textContent=winner===0?'Equipe vencedora!':'Equipe derrotada!';return}$('result').hidden=true;showBoard()}
$('boardPass').onclick=()=>{if(phase==='attack')return;if(net){onlineAct('pass');return}if(priority===0){activeCell=-1;advancePhase()}};$('boardLeave').onclick=()=>{if(net){leaveOnline();return}if(confirm('Abandonar esta partida?')){boardEpoch++;screen('select')}};

function openingInitiative(){screen('initiative');const choices=$('initiativeChoices'),controls=$('initiativeControls'),status=$('initiativeStatus');choices.replaceChildren();controls.replaceChildren();status.textContent='Escolha pedra, papel ou tesoura.';const names=['Pedra','Papel','Tesoura'],icons=['✊','✋','✌️'];const control=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;controls.append(b)};const finish=side=>{attackSide=side;phase='attack';priority=side;activeCell=-1;showBoard()};names.forEach((name,i)=>{const b=document.createElement('button');b.innerHTML='<span>'+icons[i]+'</span>'+name;b.onclick=()=>{const bot=Math.floor(Math.random()*3),result=(i-bot+3)%3;choices.replaceChildren();controls.replaceChildren();for(const [label,k] of [['Você',i],['Adversário',bot]]){const el=document.createElement('div');el.innerHTML='<small>'+label+'</small><span>'+icons[k]+'</span>'+names[k];choices.append(el)}status.textContent=result===0?'Empate!':result===1?'Você venceu! Escolha quem começa.':'O adversário venceu!';if(result===0){control('Jogar novamente',openingInitiative);control('Ceder a iniciativa',()=>finish(1))}else if(result===1){control('Começar partida',()=>finish(0));control('Ceder a vez',()=>finish(1))}else control('Continuar',()=>finish(1))};choices.append(b)});control('Ceder a iniciativa',()=>finish(1));control('Voltar',()=>screen('select'))}

function advancePhase(){if(phase==='attack')return;activeCell=-1;remaining=2;if(phase==='move1'){phase='move2';priority=1-moveFirst}else if(phase==='move2'){phase='attack';priority=attackSide}showBoard()}

function prepView(view){$('prepHint').textContent=({formation:category==='gear'?'Arraste o equipamento para uma criatura ou de volta à biblioteca.':'Arraste uma criatura para uma posição. Arraste de volta à biblioteca para remover.',mugic:'Arraste um Mugic para uma posição ou de volta à biblioteca.',field:'Arraste as localizações para os espaços ou de volta à biblioteca.',attack:'Arraste ataques para o baralho. Arraste de volta à biblioteca para remover.'})[view];for(const [id,key] of [['formation','formation'],['mugicSlots','mugic'],['fieldSlots','field'],['attackSlots','attack']])$(id).hidden=key!==view;for(const b of $('prepViews').children)b.setAttribute('aria-pressed',String(b.dataset.view===view));}
function inspectCreature(k){
 const x=roster[k];if(!x?.creature)return;
 const fitted=fighter(x.creature,x.gear,x.mugic??null);
 const creature={artId:x.creature.id,icon:x.creature.icon,name:x.creature.name,rows:[
 ['Tribo',localizedTerm(x.creature.tribe)],['Energia',fitted.max],['Cargas de Mugic',fitted.charges],
 ['Coragem',fitted.courage],['Poder',fitted.power],['Sabedoria',fitted.wisdom],['Velocidade',fitted.speed],
 ['Elementos',(fitted.elements||[]).map(localizedTerm).join(', ')||'Nenhum'],['Habilidade',localizedText(x.creature.ability?.description||'')]
 ]};
 const entries=[{type:'creature',label:'Criatura',data:creature}];
 const add=(type,id,label)=>{if(!id)return;const data=cardDetailData(type,id);if(data)entries.push({type,label,data})};
 if(x.gear!=='none'){add('gear',x.gear,'Equipamento');add('mugic',gearCatalog[x.gear]?.extraMugic,'Mugic extra')}
 add('mugic',x.mugic,'Mugic');
 showCardDetails(entries);
}
for(const b of $('prepViews').children)b.onclick=()=>{const view=b.dataset.view;category=view==='formation'?'creature':view;selected=null;$('librarySearch').value='';$('wheel').scrollTop=0;library();prepView(view)};

function renderModes(){const root=$('modeCards');root.replaceChildren();for(const [n,name] of [[1,'Duelo'],[3,'Escaramuça'],[6,'Batalha completa']]){const b=document.createElement('button');b.setAttribute('aria-pressed',String(Number($('mode').value)===n));const rows=n===6?[3,2,1]:n===3?[2,1]:[1];let shapes='';rows.forEach((count,d)=>{for(let j=0;j<count;j++){const x=60+(j-(count-1)/2)*29-8,y=43-d*15;shapes+='<rect x="'+x+'" y="'+y+'" width="16" height="13" fill="#543b45" stroke="#dc8181"/><rect x="'+x+'" y="'+(110-y-13)+'" width="16" height="13" fill="#254d60" stroke="#00cfff"/>'}});b.innerHTML='<svg viewBox="0 0 120 110" aria-hidden="true">'+shapes+'</svg><strong>'+n+' × '+n+'</strong><small>'+name+' • '+fieldLimit(n)+' '+(fieldLimit(n)===1?'local':'locais')+'</small>';b.onclick=()=>{if(Number($('mode').value)!==n){$('mode').value=String(n);resetFormation()}renderModes()};root.append(b)}}
$('configBack').onclick=()=>net?leaveOnline():screen(onlineConfig?'online':'home');$('prepareTeam').onclick=()=>onlineConfig&&!net?createOnline():screen('select');renderModes();


// Private rooms: host resolves the game, guest submits versioned commands.
function catalogVersion(){const raw=JSON.stringify([creatures,attacks,gearCatalog,mugicCatalog,arenaCatalog]);let h=2166136261;for(let i=0;i<raw.length;i++)h=Math.imul(h^raw.charCodeAt(i),16777619);return '111-'+(h>>>0).toString(16)}
function mySide(){return net&&!net.host?1:0}
function notice(msg){$('onlineNotice').hidden=!msg;$('onlineNotice').textContent=msg||''}
function onlineStatus(msg){$('onlineStatus').textContent=msg}
function showLobby(msg){screen('online');$('onlineEntry').hidden=!!net;$('roomInfo').hidden=!net;$('roomCode').textContent=net?.code||'';$('roomWaiting').textContent=msg||''}
function configOnline(){onlineConfig=true;$('spectatorConfig').hidden=false;$('opponentType').textContent='Jogador online';renderModes();screen('config')}
$('onlinePlay').onclick=()=>{if(!requireCatalog())return;onlineStatus('');showLobby('')};
$('createRoom').onclick=configOnline;
$('onlineBack').onclick=()=>net?leaveOnline():screen('home');
$('copyRoom').onclick=async()=>{try{await navigator.clipboard.writeText(net.code);onlineStatus('Código copiado!')}catch{onlineStatus('Copie o código exibido acima.')}};
async function createOnline(){
 if(net)return;
 const session={code:roomCode(),token:crypto.randomUUID()};
 $('prepareTeam').disabled=true;
 try{const data=await roomRequest(session,'create',{size:Number($('mode').value),hand:Number(handSize.value),catalog:catalogVersion(),spectators:$('allowSpectators').checked});session.code=data.code;connectOnline(session,data);screen('select');notice('Sala '+net.code+' — compartilhe o código com seu amigo.')}
 catch(e){showLobby('');onlineStatus(e.message)}finally{$('prepareTeam').disabled=false}
}
$('joinRoom').onclick=async()=>{
 if(net||watchSession||joiningWatch)return;
 const code=$('joinCode').value.trim();
 if(!/^\d{6}$/.test(code)){onlineStatus('Digite os 6 números da sala.');return}
 const session={code,token:crypto.randomUUID()};$('joinRoom').disabled=true;$('watchRoom').disabled=true;
 try{const data=await roomRequest(session,'join');if(data.config.catalog!==catalogVersion()){await roomRequest(session,'leave');throw Error('Os catálogos são diferentes. Atualize o jogo e use os mesmos dados de cartas.')} $('mode').value=String(data.config.size);handSize.value=String(data.config.hand);resetFormation();connectOnline(session,data);screen('select');notice('Sala '+code+' — prepare sua equipe.')}
 catch(e){onlineStatus(e.message)}finally{$('joinRoom').disabled=false;$('watchRoom').disabled=false}
};
function connectOnline(session,data){
 net={...session,host:data.host,revision:data.revision,stage:'prep',busy:false,ready:false,remoteReady:data.ready,connected:data.connected};
 onlineConfig=true;$('opponentType').textContent='Jogador online';$('start').textContent='Confirmar equipe →';
 $('backHome').onclick=()=>leaveOnline();net.timer=setInterval(pollOnline,1200);
}
function encodeTeam(){return {units:roster.map(x=>({id:cardId(x.creature?.id),gear:x.gear,mugic:x.mugic??'none'})),fields:[...chosenFields],deck:[...chosenAttacks]}}
function decodeTeam(data){
 if(!data||!Array.isArray(data.units)||data.units.length!==roster.length||!Array.isArray(data.fields)||data.fields.length!==fieldLimit()||new Set(data.fields).size!==fieldLimit()||data.fields.some(id=>!Object.hasOwn(arenaCatalog,id)))return null;
 if(!Array.isArray(data.deck)||data.deck.length!==deckLimit()||new Set(data.deck).size!==data.deck.length||data.deck.some(id=>!Object.hasOwn(attacks,id)))return null;
 if(data.units.some(x=>!x||!creatureById.has(cardId(x.id))||!Object.hasOwn(gearCatalog,x.gear)||(x.mugic!=='none'&&!Object.hasOwn(mugicCatalog,x.mugic))))return null;
 return data.units.map(x=>({creature:creatureById.get(cardId(x.id)),gear:x.gear,mugic:x.mugic==='none'?null:x.mugic}));
}
async function readyOnline(){
 if(!net||net.ready||$('start').disabled)return;
 const n=net;if(n.busy){if(!n.queuedReady){n.queuedReady=true;setTimeout(()=>{n.queuedReady=false;if(net===n)readyOnline()},160)}return}n.busy=true;
 try{
  if(!n.host)await roomRequest(n,'ready',encodeTeam());
  if(net!==n)return;
  n.ready=true;n.stage='waiting';showLobby(n.host?'Aguardando seu amigo confirmar a equipe…':'Equipe pronta. Aguardando o anfitrião…');onlineStatus('');
 }catch(e){notice(e.message)}finally{n.busy=false}
}
function snapshot(){
 return JSON.parse(JSON.stringify({stage:net.stage,rps:net.rps,rpsWinner:net.rpsWinner,winner:net.winner,cells,priority,duel,phase,attackSide,moveFirst,remaining,pool,state}));
}
function guestView(full){
 const view=structuredClone(full);if(view.state?.deckLists)delete view.state.deckLists;
 if(view.state?.decks?.player){const d=view.state.decks.player;d.hand=[];d.draw=Array(d.draw.length).fill(null);d.discard=Array(d.discard.length).fill(null);const e=view.state.decks.enemy;e.draw=Array(e.draw.length).fill(null);e.discard=Array(e.discard.length).fill(null)}
 // Do not send the host's RPS choice until both have chosen.
 if(view.rps&&view.rps[1]===null)view.rps[0]=null;
 return view;
}
async function publishOnline(n,ack=null){
 if(state?.log?.length>100)state.log=state.log.slice(0,100);const full=snapshot(),data=await roomRequest(n,'publish',{full,view:guestView(full),ack},n.revision);n.revision=data.revision;n.unsent=false;
}
function applySnapshot(s){
 net.stage=s.stage;net.rps=s.rps;net.rpsWinner=s.rpsWinner;net.winner=s.winner;
 ({cells,priority,duel,phase,attackSide,moveFirst,remaining,pool,state}=s);activeCell=-1;
 if(s.stage==='initiative')showOnlineInitiative();else if(s.stage==='board')showBoard();else if(s.stage==='battle'||s.stage==='result')renderOnlineBattle();
}
async function pollOnline(){
 const n=net;if(!n||n.busy)return;n.busy=true;
 try{
  let data=await roomRequest(n,'read');if(net!==n)return;
  if(n.host){
   n.revision=data.revision;n.connected=data.connected;n.remoteReady=data.ready;
   if(n.unsent){await publishOnline(n,n.ack);return}
   if(n.stage==='waiting'&&n.ready&&data.ready){
    const team=decodeTeam(data.team);if(!team){showLobby('Equipe adversária inválida.');return}
    n.enemyTeam=team;n.enemyDeck=data.team.deck;pool=[...chosenFields.map(id=>({id,side:0})),...data.team.fields.map(id=>({id,side:1}))];
    setupBoard();n.unsent=true;await publishOnline(n);
   }else if(data.pending&&n.stage!=='waiting'&&n.stage!=='prep'){
    executeOnline(1,data.pending.type,data.pending);n.ack=data.pending.id;n.unsent=true;await publishOnline(n,n.ack);
   }else if(n.stage==='prep'){notice('Sala '+n.code+(data.connected?' • Amigo conectado':' • Aguardando amigo'))}
  }else if(data.state&&data.revision!==n.revision){n.revision=data.revision;applySnapshot(data.state)}
  if(n.stage!=='prep')notice(data.waiting&&!n.host?'Enviando jogada…':'Sala '+n.code+' • Online');
 }catch(e){if(net===n)notice('Conexão: '+e.message+' — tentando novamente.')}finally{n.busy=false}
}
function showOnlineInitiative(){
 screen('initiative');const names=['Pedra','Papel','Tesoura'],icons=['✊','✋','✌️'],own=mySide(),choices=$('initiativeChoices'),controls=$('initiativeControls');choices.replaceChildren();controls.replaceChildren();
 const btn=(root,label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;root.append(b)};
 if(net.rpsWinner!==null&&net.rpsWinner!==undefined){
  $('initiativeStatus').textContent=net.rpsWinner===own?'Você venceu! Escolha quem começa.':'Seu amigo escolhe quem começa.';
  for(let i=0;i<2;i++){const el=document.createElement('div');el.textContent=(i===own?'Você: ':'Amigo: ')+icons[net.rps[i]]+' '+names[net.rps[i]];choices.append(el)}
  if(net.rpsWinner===own){btn(controls,'Começar partida',()=>onlineAct('start'));btn(controls,'Ceder a vez',()=>onlineAct('cede'))}
 }else if(net.rps?.[own]!=null){$('initiativeStatus').textContent='Aguardando a escolha do seu amigo…'}
 else{$('initiativeStatus').textContent='Escolha pedra, papel ou tesoura.';names.forEach((name,i)=>btn(choices,icons[i]+' '+name,()=>onlineAct('rps',{choice:i})));btn(controls,'Ceder iniciativa',()=>onlineAct('cede'))}
 btn(controls,'Sair',()=>leaveOnline());
}
function startOnlineBoard(side){attackSide=priority=side;phase='attack';activeCell=-1;net.stage='board';showBoard()}
function executeOnline(side,type,data={}){
 if(net.stage==='initiative'){
  if(type==='cede'&&(net.rpsWinner==null||net.rpsWinner===side)){startOnlineBoard(1-side);return true}
  if(type==='start'&&net.rpsWinner===side){startOnlineBoard(side);return true}
  if(type==='rps'&&net.rpsWinner==null&&net.rps[side]===null&&Number.isInteger(data.choice)&&data.choice>=0&&data.choice<3){
   net.rps[side]=data.choice;
   if(net.rps.every(v=>v!==null)){const result=(net.rps[0]-net.rps[1]+3)%3;if(result===0){net.rps=[null,null];notice('Empate! Joguem novamente.')}else net.rpsWinner=result===1?0:1}
   showOnlineInitiative();return true;
  }
 }
 if(net.stage==='board'&&priority===side){
  if(type==='pass'&&phase!=='attack'){advancePhase();return true}
  if(type==='move'&&Number.isInteger(data.from)&&Number.isInteger(data.to)&&moves(side).some(([i,j])=>i===data.from&&j===data.to)){moveUnit(data.from,data.to);return true}
 }
 if(net.stage==='battle'&&type==='attack'&&playHuman(state,side,data.attack,attacks)){
  if(state.over)resolveDuel();else renderOnlineBattle();return true
 }
 return false;
}
let shownDuel='';
function renderOnlineBattle(){
 const key=duel?duel.from+':'+duel.to+':'+state.field:'';
 const newDuel=net.stage==='battle'&&key!==shownDuel;shownDuel=key;
 screen('battle');
 const original=state;
 if(mySide()===1)state={...original,player:original.enemy,enemy:original.player,allies:original.enemies,enemies:original.allies,decks:{player:original.decks.enemy,enemy:original.decks.player}};
 render();state=original;
 $('location').textContent=fields[state.field]+' • '+(state.combatSide===mySide()?'Sua vez':'Vez do adversário')+' • Turno '+state.turn;
 $('rematch').hidden=true;$('change').hidden=true;
 if(newDuel){$('battleEvent').textContent='Arena selecionada: '+(fields[state.field]||state.field);$('battleEvent').classList.remove('reveal');void $('battleEvent').offsetWidth;$('battleEvent').classList.add('reveal')}
 if(net.stage==='result'){$('result').hidden=false;$('resultTitle').textContent=net.winner===mySide()?'Equipe vencedora!':'Equipe derrotada!'}
}
async function onlineAct(type,data={}){
 const n=net;if(!n||n.unsent)return;if(n.busy){if(!n.queuedAction){n.queuedAction=true;const rev=n.revision;setTimeout(()=>{n.queuedAction=false;if(net===n&&n.revision===rev)onlineAct(type,data)},150)}return}n.busy=true;
 try{
  if(n.host){if(!executeOnline(0,type,data))return;n.unsent=true;n.ack=null;await publishOnline(n)}
  else {await roomRequest(n,'command',{...data,type,id:crypto.randomUUID()},n.revision);notice('Enviando jogada…')}
 }catch(e){notice(e.message)}finally{n.busy=false}
}
async function leaveOnline(){
 if(!net||!confirm('Sair da sala multiplayer?'))return;
 const n=net;net=null;clearInterval(n.timer);clearTimeout(botTimer);boardEpoch++;notice('');onlineConfig=false;
 try{await roomRequest(n,n.host?'close':'leave')}catch{}
 $('start').textContent='Iniciar duelo →';$('backHome').onclick=()=>{renderModes();screen('config')};$('rematch').hidden=false;$('change').hidden=false;resetFormation();screen('home');
}

// Read-only spectator UI; independent from player state and player controls.
let watchSession=null,joiningWatch=false;
$('joinCode').addEventListener('input',e=>{e.target.value=e.target.value.replace(/[^0-9]/g,'').slice(0,6)});
$('watchRoom').onclick=async()=>{
 if(net||watchSession||joiningWatch)return;
 const code=$('joinCode').value.trim();
 if(!/^\d{6}$/.test(code)){onlineStatus('Digite os 6 números da sala.');return}
 joiningWatch=true;for(const id of ['watchRoom','joinRoom','createRoom','onlineBack'])$(id).disabled=true;
 const w={code,token:crypto.randomUUID(),revision:-1,busy:false};
 try{
  const data=await roomRequest(w,'watch');
  watchSession=w;w.revision=data.revision;screen('spectator');renderWatch(data);
  w.timer=setInterval(pollWatch,1600);
 }catch(e){onlineStatus(e.message)}
 finally{joiningWatch=false;for(const id of ['watchRoom','joinRoom','createRoom','onlineBack'])$(id).disabled=false}
};
function exitWatch(){
 const w=watchSession;if(!w)return;
 clearInterval(w.timer);watchSession=null;onlineStatus('');showLobby('');
}
$('watchLeave').onclick=exitWatch;
async function pollWatch(){
 const w=watchSession;if(!w||w.busy)return;w.busy=true;
 try{
  const data=await roomRequest(w,'watch');if(watchSession!==w)return;
  $('watchConnection').textContent='Ao vivo';
  if(data.revision!==w.revision||!data.state){w.revision=data.revision;renderWatch(data)}
 }catch(e){
  if(watchSession!==w)return;
  if(e.message.includes('indisponível')){exitWatch();onlineStatus('A sala foi encerrada ou não permite espectadores.')}
  else $('watchConnection').textContent='Reconectando…';
 }finally{w.busy=false}
}
function renderWatch(data){
 const s=data.state,root=$('watchContent'),status=$('watchStatus'),log=$('watchLog');
 $('watchTitle').textContent='ESPECTADOR • SALA '+data.code;$('watchConnection').textContent='Ao vivo';
 root.replaceChildren();log.textContent='';log.hidden=true;
 const sideName=side=>side===0?'Jogador 1':'Jogador 2';
 const empty=message=>{const p=document.createElement('p');p.className='watch-empty';p.textContent=message;root.append(p)};
 if(!s){status.textContent='Aguardando início';empty(data.connected?'Os jogadores estão preparando as equipes.':'Aguardando o segundo jogador.');return}
 if(s.stage==='initiative'){status.textContent='Definindo iniciativa';empty('Os jogadores estão decidindo quem começa.');return}
 if(s.stage==='board'){
  status.textContent=sideName(s.priority)+' • '+(s.phase==='attack'?'Selecionando ataque':'Movimentação • '+s.remaining+'/2 restantes');
  const groups=new Map();
  for(const c of s.cells||[]){if(!groups.has(c.y))groups.set(c.y,[]);groups.get(c.y).push(c)}
  const rows=[...groups.entries()].sort((a,b)=>a[0]-b[0]);
  rows.forEach(([y,items],index)=>{
   if(index===rows.length/2){const line=document.createElement('div');line.className='strategy-mid';root.append(line)}
   const row=document.createElement('div');row.className='strategy-row';
   items.sort((a,b)=>a.x-b.x).forEach(c=>{
    const card=document.createElement('div');card.className='strategy-cell '+(c.unit?(c.side?'foe':'ally'):'empty');if(c.unit)card.dataset.player=String(c.side+1);
    if(c.unit){const icon=document.createElement('span');icon.textContent=c.unit.icon||'◆';const label=document.createElement('strong');label.textContent=c.unit.name;const hp=document.createElement('small');hp.textContent=c.unit.hp+'/'+c.unit.max;card.append(icon,label,hp)}
    else card.textContent='·';row.append(card)
   });root.append(row)
  });
 }else if(s.stage==='battle'||s.stage==='result'){
  const battle=s.battle||{};
  status.textContent=s.stage==='result'?sideName(s.winner)+' venceu a partida!':(fields[battle.field]||'Arena')+' • '+sideName(battle.combatSide)+' ataca • Turno '+(battle.turn||1);
  const duel=document.createElement('div');duel.className='watch-duel';
  for(const [i,f] of [battle.player,battle.enemy].entries()){
   if(!f)continue;
   const article=document.createElement('article');article.className='watch-fighter '+(i?'foe':'ally');
   const side=document.createElement('small');side.textContent=sideName(i);
   const icon=document.createElement('div');icon.className='watch-portrait';icon.textContent=f.icon||'◆';
   const title=document.createElement('h2');title.textContent=f.name;
   const bar=document.createElement('div');bar.className='bar';const fill=document.createElement('i');fill.style.width=Math.min(100,Math.max(0,100*Number(f.hp)/Math.max(1,Number(f.max))))+'%';bar.append(fill);
   const hp=document.createElement('p');hp.textContent='Energia '+f.hp+'/'+f.max;article.append(side,icon,title,bar,hp);duel.append(article)
  }root.append(duel)
 }else{status.textContent='Aguardando atualização';empty('A partida está sendo sincronizada.')}
 if(Array.isArray(s.battle?.log)&&s.battle.log.length){log.hidden=false;log.textContent=s.battle.log.slice(0,8).join('\n')}
}




startCardImages();
setupLocalization(importedCatalog);
if(importedCatalog){const count=ruleSummary(importedCatalog);const note=document.createElement('small');note.className='card-image-import-status';note.textContent='Regras: '+count.structured+' estruturadas • '+(count.pending+count.unsupported)+' pendentes • '+count.noText+' sem descrição';document.querySelector('.hero-menu')?.append(note)}
