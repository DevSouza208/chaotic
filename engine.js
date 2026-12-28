import {cardId} from './card-id.js?v=110';
import {gearFor,mugicFor,mugicCatalog,arenaCatalog} from './equipment.js?v=111';
export const fields=Object.fromEntries(Object.entries(arenaCatalog).map(([id,a])=>[id,a.name]));
export function passive(f,key,target=null,state=null){return [...(f.passives||[]),...(gearFor(f.gear).passives||[])].filter(p=>p.type===key&&(!p.condition||(target&&state&&conditionMet(p.condition,f,target,state)))).reduce((n,p)=>n+(Number(p.value)||0),0)}
export function fighter(c,gear,mugic){gear=cardId(gear)||'none';mugic=cardId(mugic);const item=gearFor(gear),unit={...c,gear},max=Math.max(1,c.energy+(item.energy||0)+passive(unit,'energy')),charges=Math.max(0,Math.trunc((c.mugicCounters??0)+(item.charges||0)+passive(unit,'charges')));const stats=Object.fromEntries(['speed','power','wisdom','courage'].map(k=>[k,c[k]+(item.stats?.[k]||0)]));return {...c,id:cardId(c.id),...stats,max,hp:max,gear,mugic,charges,mugicPeak:Math.max(0,charges),fear:0,elementMods:[],statMods:[],boost:0,boostTurns:0,cooldowns:{},lastDamage:0,extraMugic:item.extraMugic||null,extraMugicUsed:false,gearShieldUsed:false,magicLock:0,barrier:Math.min(20,(c.passives||[]).concat(item.passives||[]).filter(p=>p.type==='barrier').reduce((n,p)=>n+p.value,0)),corrosion:0,corrosionTurns:0,rupture:0,ruptureTurns:0,fatigue:0,fatigueTurns:0,recovery:0,recoveryTurns:0,seal:0,sealTurns:0}}
export function createBattle(player,enemy,field){return {player,enemy,field:cardId(field),arenaEntered:false,turn:1,over:false,log:['Duelo iniciado.']}}
// A later active change overrides an earlier change to the same element.
export function effectiveElements(f){
 const active=new Set(f.elements||[]);
 for(const mod of f.elementMods||[]){if(mod.remaining<=0)continue;if(mod.granted)active.add(mod.element);else active.delete(mod.element)}
 return [...active];
}
// Arena and temporary unit modifiers are calculated without changing the base attribute.
export function effectiveStat(f,stat,s){
 const changes=arenaCatalog[s?.field]?.stats||[];
 const temporary=(f.statMods||[]).filter(x=>x.stat===stat&&x.remaining>0).reduce((n,x)=>n+x.value,0);
 return Math.max(0,(Number(f[stat])||0)+temporary+changes.filter(x=>x.stat===stat&&(!x.element||effectiveElements(f).includes(x.element))).reduce((n,x)=>n+x.value,0));
}
export function arenaRule(f,key,s,t=null){
 return (arenaCatalog[s?.field]?.rules||[]).filter(x=>x.type===key&&conditionMet(x.condition,f,t,s)).reduce((n,x)=>n+x.value,0);
}
export function magicCost(m,f,t,s){return Math.max(0,(m?.cost??1)+arenaRule(f,'magicCost',s,t)-passive(f,'magicDiscount',t,s))}
export function enterArena(s,id){
 id=cardId(id);if(id===null)return false;
 if(s.arenaEntered||!Object.hasOwn(arenaCatalog,id))return false;
 s.field=id;s.arenaEntered=true;
 const field=arenaCatalog[id];s.log.unshift('Localização: '+field.name+'.');
 for(const [f,t] of [[s.player,s.enemy],[s.enemy,s.player]]){
  const charge=arenaRule(f,'entryCharge',s,t),fear=arenaRule(f,'entryFear',s,t),cleanse=arenaRule(f,'entryCleanse',s,t);
  if(charge){f.charges=Math.max(0,f.charges+charge);f.mugicPeak=Math.max(f.mugicPeak||0,f.charges);s.log.unshift(f.name+' recebeu '+charge+' carga(s) da localização.')}
  if(cleanse&&f.fear){f.fear=0;s.log.unshift(f.name+' perdeu o medo na localização.')}
  if(arenaRule(f,'entryPurge',s,t))purge(f);
  const barrier=arenaRule(f,'entryBarrier',s,t);if(barrier)grantBarrier(f,barrier,s);
  const corrosion=arenaRule(f,'entryCorrosion',s,t);if(corrosion)applyStatus(f,'corrosion',corrosion,2,t,s);
  const rupture=arenaRule(f,'entryRupture',s,t);if(rupture)applyStatus(f,'rupture',rupture,2,t,s);
  const fatigue=arenaRule(f,'entryFatigue',s,t);if(fatigue)applyStatus(f,'fatigue',fatigue,2,t,s);
  const recovery=arenaRule(f,'entryRecovery',s,t);if(recovery)applyStatus(f,'recovery',recovery,2,t,s);
  const seal=arenaRule(f,'entrySeal',s,t);if(seal)applyStatus(f,'seal',1,seal,t,s);
  if(fear&&!passive(f,'fearImmune',t,s)){f.fear=Math.max(f.fear,fear);s.log.unshift(f.name+' recebeu medo da localização.')}
 }
 return true;
}
export function initDecks(s,attacks){if(s.decks)return;const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};const make=side=>{const ids=s.deckLists?.[side]||Object.keys(attacks);const draw=shuffle([...ids].map(cardId).filter(id=>id!==null&&Object.hasOwn(attacks,id)));return {draw,hand:draw.splice(0,s.handSize||4),discard:[]}};s.decks={player:make('player'),enemy:make('enemy')};s.shuffle=shuffle}
function replaceCard(s,side,index){const d=s.decks[side];if(index<0||index>=d.hand.length)return false;const used=d.hand.splice(index,1)[0];d.discard.push(used);if(!d.draw.length)d.draw=s.shuffle(d.discard.splice(0));if(d.draw.length)d.hand.push(d.draw.shift());return true}
export function blockers(a,f,target,state,id){const reasons=[];if(!a)return ['Ataque inexistente'];if(a.playWhen&&!conditionMet(a.playWhen,f,target,state))reasons.push('Condição de uso não atendida');if(f.cooldowns[id]>0)reasons.push('Recarga: '+f.cooldowns[id]);for(const [type,v] of (a.conditions||[])){let ok=false;switch(type){case 'element':ok=effectiveElements(f).includes(v);break;case 'fear':ok=Boolean(f.fear)===v;break;case 'hp':ok=f.hp/f.max<=v;break;case 'hpAbove':ok=f.hp/f.max>=v;break;case 'field':ok=state.field===cardId(v);break;case 'courage':case 'power':case 'wisdom':case 'speed':ok=effectiveStat(f,type,state)>=v;break;case 'enemyTribe':ok=target.tribe===v;break;case 'gear':ok=f.gear===cardId(v);break;case 'receivedDamage':ok=f.lastDamage>=v;break;case 'enemyCharges':ok=target.charges>=v;break;case 'charges':ok=f.charges>=v;break;case 'turn':ok=state.turn>=v;break;case 'barrier':case 'enemyBarrier':case 'enemyCorrosion':case 'enemyRupture':case 'ownStatus':case 'fatigue':case 'enemyFatigue':case 'recovery':case 'enemyRecovery':case 'seal':case 'enemySeal':ok=conditionMet({type,value:v},f,target,state);break}if(!ok){const names={courage:'Coragem',power:'Poder',wisdom:'Sabedoria',speed:'Velocidade'};const msg=type==='element'?'Requer elemento '+v:type==='fear'?(v?'Requer medo':'Requer ausência de medo'):type==='hp'?'Energia até '+Math.round(v*100)+'%':type==='hpAbove'?'Energia acima de '+Math.round(v*100)+'%':type==='field'?'Requer '+(fields[v]||v):names[type]?names[type]+' ≥ '+v:type==='enemyTribe'?'Tribo adversária: '+v:type==='gear'?'Requer equipamento '+v:type==='receivedDamage'?'Receber '+v+' de dano':type==='charges'?'Requer '+v+' carga(s) própria(s)':type==='enemyCharges'?'Rival precisa de '+v+' carga(s)':type==='turn'?'A partir do turno '+v:({barrier:'Requer barreira própria',enemyBarrier:'Requer barreira rival',enemyCorrosion:'Requer rival corroído',enemyRupture:'Requer ruptura rival',ownStatus:'Requer estado negativo próprio',fatigue:'Requer fadiga própria',enemyFatigue:'Requer rival fatigado',recovery:'Requer recuperação ativa',enemyRecovery:'Requer recuperação rival',seal:'Requer selo de cura próprio',enemySeal:'Requer selo de cura rival'}[type]||type+': '+v);reasons.push(msg)}}return reasons}
export function conditionMet(c,f,t,state){if(!c)return true;
 if(c.type==='all')return Array.isArray(c.conditions)&&c.conditions.length>0&&c.conditions.every(x=>conditionMet(x,f,t,state));
 if(c.type==='any')return Array.isArray(c.conditions)&&c.conditions.some(x=>conditionMet(x,f,t,state));
 if(c.type==='not')return !!c.condition&&!conditionMet(c.condition,f,t,state);
 if(c.type==='compare'){
  const u=c.target==='enemy'?t:f;if(!u)return false;
  const actual=['speed','power','wisdom','courage'].includes(c.metric)?effectiveStat(u,c.metric,state):c.metric==='hpRatio'?u.hp/u.max:u[c.metric];
  if(!Number.isFinite(actual))return false;
  switch(c.operator){case 'lt':return actual<c.value;case 'lte':return actual<=c.value;case 'eq':return actual===c.value;case 'neq':return actual!==c.value;case 'gte':return actual>=c.value;case 'gt':return actual>c.value;default:return false}
 }
 if(['barrier','enemyBarrier','enemyCorrosion','enemyRupture','ownStatus','corrosion','rupture','fatigue','enemyFatigue','recovery','enemyRecovery','seal','enemySeal'].includes(c.type)){const other=c.type.startsWith('enemy'),u=other?t:f;if(!u)return false;const key=other?c.type.slice(5).toLowerCase():c.type;const active=key==='ownStatus'?Boolean(u.fear||u.magicLock||u.corrosionTurns||u.ruptureTurns||u.fatigueTurns||u.sealTurns||(u.statMods||[]).some(x=>x.value<0)||(u.elementMods||[]).some(x=>!x.granted)):key==='barrier'?Boolean(u.barrier):Boolean(u[key+'Turns']);return active===c.value}if(c.type==='element')return effectiveElements(f).includes(c.element);if(c.type==='check')return effectiveStat(f,c.stat,state)>=c.value;if(c.type==='challenge')return !!t&&effectiveStat(f,c.stat,state)-effectiveStat(t,c.stat,state)>=c.value;if(c.type==='notElement')return !effectiveElements(f).includes(c.element);if(c.type==='elementsAtLeast')return effectiveElements(f).length>=c.value;if(c.type==='field')return state?.field===cardId(c.value);if(c.type==='fear')return Boolean(f.fear)===c.value;if(c.type==='hp')return f.hp/f.max<=c.value;return false}
export function mugicBlockers(f,t,s,action='mugic'){
 const extra=action==='mugic:extra',id=extra?f.extraMugic:f.mugic;
 if(!id||!Object.hasOwn(mugicCatalog,id))return ['Magia inexistente'];
 const m=mugicCatalog[id],reasons=[];
 if(m.ruleState&&m.ruleState!=='structured')return ['Efeito desta magia ainda não implementado'];
 if(extra&&f.extraMugicUsed)reasons.push('Magia adicional usada');
 if(f.charges<magicCost(m,f,t,s))reasons.push('Cargas insuficientes');
 if(f.magicLock>0)reasons.push('Magias bloqueadas: '+f.magicLock+' ações');
 return reasons.concat(blockers(m,f,t,s,'magic:'+id));
}
// Split elemental contributions so resistance only mitigates damage of its own element.
export function damageFor(a,f,target,state,defend=false,ignoreFirstShield=false,ignoreBarrier=false){
 const item=gearFor(f.gear),armor=gearFor(target.gear);
 let base=a.baseDamage??a.damage??0;
 const components={};
 for(const [element,value] of Object.entries(a.elementalDamage||{})){
  if(effectiveElements(f).includes(element))components[element]=Math.max(0,value+(arenaCatalog[state.field]?.bonus?.[element]||0)+(item.elementBonus?.[element]||0));
 }
 const implicit=a.element||(a.conditions||[]).find(([k])=>k==='element')?.[1];
 if(implicit&&effectiveElements(f).includes(implicit)&&!Object.hasOwn(a.elementalDamage||{},implicit)){
  components[implicit]=Math.max(0,base+(arenaCatalog[state.field]?.bonus?.[implicit]||0)+(item.elementBonus?.[implicit]||0));base=0;
 }
 const elemental=Object.entries(components).reduce((total,[element,value])=>total+Math.max(0,value-(armor.resistance?.[element]||0)),0);
 let n=base+elemental+(a.effects||[]).filter(x=>x.type==='damage'&&conditionMet(x.condition,f,target,state)).reduce((sum,x)=>sum+x.value,0)+(item.damage||0)+(f.boostTurns?f.boost:0);
 n-=armor.reduction||0;n+=passive(f,'damage',target,state)+arenaRule(f,'damage',state,target);n-=passive(target,'reduction',f,state)+arenaRule(target,'reduction',state,f);
 if(f.fatigueTurns)n-=f.fatigue||0;
 if(target.ruptureTurns&&n>0)n+=target.rupture||0;
 if(defend)n=Math.ceil(Math.max(0,n)/2)-passive(target,'guardReduction',f,state)-arenaRule(target,'guardReduction',state,f);
 if(!ignoreFirstShield&&!target.gearShieldUsed)n-=armor.firstHitReduction||0;
 n=Math.max(0,n);
 if(ignoreBarrier)return n;
 const pierce=Math.min(n,Math.max(0,(a.barrierPierce||0)+passive(f,'barrierPierce',target,state)+arenaRule(f,'barrierPierce',state,target)));
 return n-Math.min(Math.max(0,n-pierce),target.barrier||0);
}
function grantBarrier(f,value,s){const before=f.barrier||0;f.barrier=Math.min(20,before+Math.max(0,value));if(f.barrier>before)s.log.unshift(f.name+' ganhou '+(f.barrier-before)+' de barreira.')}
function purge(f){f.elementMods=(f.elementMods||[]).filter(x=>x.granted);f.statMods=(f.statMods||[]).filter(x=>x.value>=0);f.fear=0;f.magicLock=0;f.corrosion=f.corrosionTurns=f.rupture=f.ruptureTurns=f.fatigue=f.fatigueTurns=f.seal=f.sealTurns=0}
function applyStatus(f,type,value,duration,t,s){if(passive(f,type+'Immune',t,s))return;const turns=type+'Turns';if(!f[turns]||f[type]<value){f[type]=value;f[turns]=duration}else if(f[type]===value)f[turns]=Math.max(f[turns],duration);s.log.unshift(f.name+' recebeu '+({corrosion:'corrosão',rupture:'ruptura',fatigue:'fadiga',recovery:'recuperação',seal:'selo de cura'}[type]||type)+'.')}
function tickStatuses(s,f,t){
 if(f.corrosionTurns>0){const damage=Math.min(Math.max(0,f.hp-1),f.corrosion);if(damage){f.hp-=damage;s.log.unshift(f.name+' perdeu '+damage+' de energia por corrosão.')}if(!--f.corrosionTurns)f.corrosion=0}
 if(f.ruptureTurns>0&&!--f.ruptureTurns)f.rupture=0;
 if(f.fatigueTurns>0&&!--f.fatigueTurns)f.fatigue=0;
 if(f.recoveryTurns>0&&!--f.recoveryTurns)f.recovery=0;
 if(f.sealTurns>0&&!--f.sealTurns)f.seal=0;
}
export function healingAmount(f,value){return f.hp>0&&!f.sealTurns?Math.max(0,Math.min(f.max-f.hp,Math.max(0,value))):0}
function healEnergy(f,value){const amount=healingAmount(f,value);f.hp+=amount;return amount}
function finishAction(s,f,t){f.fear=Math.max(0,f.fear-1);f.magicLock=Math.max(0,(f.magicLock||0)-1);if(f.hp>0){const before=f.hp;healEnergy(f,passive(f,'regeneration',t,s)+arenaRule(f,'regeneration',s,t)+(f.recoveryTurns?f.recovery:0));if(f.hp>before)s.log.unshift(f.name+' regenerou '+(f.hp-before)+' de energia.');const hazard=Math.min(Math.max(0,f.hp-1),Math.max(0,arenaRule(f,'hazard',s,t)));if(hazard){f.hp-=hazard;s.log.unshift(f.name+' perdeu '+hazard+' de energia pela localização.')}}tickStatuses(s,f,t);f.lastDamage=0;f.boostTurns=Math.max(0,f.boostTurns-1);f.statMods=(f.statMods||[]).map(x=>({...x,remaining:x.remaining-1})).filter(x=>x.remaining>0);f.elementMods=(f.elementMods||[]).map(x=>({...x,remaining:x.remaining-1})).filter(x=>x.remaining>0)}
function applyEffects(s,f,t,effects,magic,dealt=0){const log=x=>s.log.unshift(x);for(const x of effects){const subject=x.target==='self'?f:t;
 if(!magic&&x.type==='lifesteal'&&subject===f&&f.hp>0){const heal=healEnergy(f,Math.floor(dealt*Math.max(0,Math.min(1,x.value))));if(heal>0){log(f.name+' recuperou '+heal+' de energia por drenagem.')}}
 if(x.type==='transferCharge'&&f.hp>0&&t.hp>0){const amount=Math.min(t.charges,Math.max(0,x.value));if(amount){t.charges-=amount;f.charges+=amount;f.mugicPeak=Math.max(f.mugicPeak||0,f.charges);log(f.name+' transferiu '+amount+' carga(s) do rival.')}}
 if(x.type==='cooldownReduce'&&subject.hp>0){for(const k of Object.keys(subject.cooldowns))subject.cooldowns[k]=Math.max(0,subject.cooldowns[k]-Math.max(0,x.value));log(subject.name+' reduziu recargas existentes.')}
 if(subject.hp>0&&x.type==='barrier')grantBarrier(subject,x.value,s);
 if(subject.hp>0&&['corrosion','rupture','fatigue','recovery','seal'].includes(x.type))applyStatus(subject,x.type,x.value,x.duration,subject===f?t:f,s);
 if(['grantElement','suppressElement'].includes(x.type)&&subject.hp>0){
  const granted=x.type==='grantElement',remaining=x.duration+(subject===f?1:0);
  subject.elementMods=[...(subject.elementMods||[]),{element:x.element,granted,remaining}];
  log(subject.name+(granted?' ganhou ':' teve suprimido o elemento ')+({fogo:'Fogo',ar:'Ar',terra:'Terra',agua:'Água'}[x.element]||x.element)+' por '+x.duration+' ações.');
 }
 if(x.type==='temporaryStat'&&subject.hp>0&&x.value!==0){
  const modifier={stat:x.stat,value:x.value,remaining:x.duration+(subject===f?1:0)};
  subject.statMods=[...(subject.statMods||[]),modifier];
  log(subject.name+' recebeu alteração temporária de '+({speed:'Velocidade',power:'Poder',wisdom:'Sabedoria',courage:'Coragem'}[x.stat]||x.stat)+' ('+(x.value>0?'+':'')+x.value+', '+x.duration+' ações).');
 }
 if(x.type==='dispelStatBuffs'){subject.statMods=(subject.statMods||[]).filter(x=>x.value<=0);log(subject.name+' perdeu os bônus temporários de atributos.');}
 if(x.type==='dispelRecovery'){subject.recovery=subject.recoveryTurns=0;log(subject.name+' perdeu a recuperação temporária.')}
 if(x.type==='shatter'){subject.barrier=0;log(subject.name+' perdeu sua barreira.')}
 if(x.type==='purge'){purge(subject);log(subject.name+' removeu os estados negativos.')}
 if(x.type==='damage'&&magic&&subject.hp>0){const value=Math.min(subject.hp,Math.max(0,x.value));subject.hp-=value;if(subject===t)subject.lastDamage+=value;log(subject.name+' recebeu '+value+' de dano mágico.')}if(x.type==='boost'&&subject.hp>0){subject.boost=x.value;subject.boostTurns=x.duration+(subject===f?1:0);log(subject.name+' recebeu um bônus de dano.')}if(x.type==='magicLock'&&subject.hp>0){subject.magicLock=Math.max(subject.magicLock||0,x.value);log(subject.name+' teve suas magias bloqueadas.')}if(x.type==='modifyDiscipline'&&['speed','power','wisdom','courage'].includes(x.stat)){subject[x.stat]=Math.max(0,subject[x.stat]+x.value);log(subject.name+' teve '+({speed:'Velocidade',power:'Poder',wisdom:'Sabedoria',courage:'Coragem'}[x.stat]||x.stat)+' alterado em '+x.value)}if(x.type==='heal'&&subject.hp>0){const before=subject.hp;healEnergy(subject,x.value);log(subject.name+' recuperou '+(subject.hp-before)+' de energia.')}if(x.type==='charge'&&subject.hp>0){subject.charges=Math.max(0,subject.charges+x.value);subject.mugicPeak=Math.max(subject.mugicPeak||0,subject.charges);log(subject.name+' teve '+x.value+' de carga alterada.')}if(x.type==='fear'&&subject.hp>0&&!passive(subject,'fearImmune')){subject.fear=Math.max(subject.fear,x.value);log(subject.name+' ficou sob medo.')}if(x.type==='cleanse'){subject.fear=0;log(subject.name+' removeu o medo.')}if(x.type==='revealGear'){for(const target of (t===s.enemy?s.enemies:s.allies)||[t])target.gearRevealed=true;log('Equipamentos adversários revelados.')}if(x.type==='shuffleDecks'){for(const d of Object.values(s.decks)){d.draw=s.shuffle([...d.draw,...d.discard]);d.discard=[]}log('Baralhos e descartes embaralhados.')}}}
function action(s,f,t,id,attacks,defend=false){const log=x=>s.log.unshift(x);for(const k of Object.keys(f.cooldowns))f.cooldowns[k]=Math.max(0,f.cooldowns[k]-1);if(id==='mugic'||id==='mugic:extra'){const m=mugicFor(id==='mugic:extra'?f.extraMugic:f.mugic);if(id==='mugic:extra')f.extraMugicUsed=true;f.charges-=magicCost(m,f,t,s);log(f.name+' usou '+m.name+'.');if(m.heal)healEnergy(f,m.heal);if(m.cleanse)f.fear=0;if(m.fear&&!passive(t,'fearImmune'))t.fear=Math.max(t.fear,m.fear);if(m.damage){t.hp=Math.max(0,t.hp-m.damage);t.lastDamage=m.damage}if(m.boost){f.boost=m.boost;f.boostTurns=m.duration+1}if(m.effects?.length){const effects=m.effects.filter(x=>conditionMet(x.condition,f,t,s));if(effects.some(x=>x.type==='damage'&&x.target!=='self'))t.lastDamage=0;applyEffects(s,f,t,effects,true)}}else if(id==='defend'){log(f.name+' defendeu.')}else{const a=attacks[id],n=damageFor(a,f,t,s,defend),effects=(a.effects||[]).filter(x=>conditionMet(x.condition,f,t,s)),beforeBarrier=damageFor(a,f,t,s,defend,false,true),retaliation=Math.max(0,passive(t,'retaliation',f,s)+arenaRule(t,'retaliation',s,f));if(!t.gearShieldUsed&&gearFor(t.gear).firstHitReduction>0&&damageFor(a,f,t,s,defend,true,true)>0){t.gearShieldUsed=true;log(gearFor(t.gear).name+' absorveu parte do ataque.')}const absorbed=Math.max(0,beforeBarrier-n);if(absorbed){t.barrier-=absorbed;log(t.name+' absorveu '+absorbed+' de dano com barreira.')}const dealt=Math.min(t.hp,n);t.hp-=dealt;t.lastDamage=dealt;applyEffects(s,f,t,effects,false,dealt);if(dealt>0&&t.hp>0&&f.hp>1&&retaliation>0){const recoil=Math.min(f.hp-1,retaliation);f.hp-=recoil;log(t.name+' retaliou: '+recoil+' de dano.')}log(f.name+' usou '+a.name+' e causou '+dealt+' de dano.');if(a.cooldown>0)f.cooldowns[id]=a.cooldown;if(a.fearTurns>0&&t.hp&&!passive(t,'fearImmune'))t.fear=Math.max(t.fear,a.fearTurns)}finishAction(s,f,t)}
export function play(s,id,attacks){if(typeof id==='number')id=cardId(id);if(typeof id!=='string'||s.over)return false;initDecks(s,attacks);const p=s.player,e=s.enemy,d=s.decks.player;const discard=id.startsWith('discard:');if(discard){const index=Number(id.slice(8));if(!Number.isInteger(index)||!replaceCard(s,'player',index))return false;s.log.unshift(p.name+' descartou uma carta.');for(const k of Object.keys(p.cooldowns))p.cooldowns[k]=Math.max(0,p.cooldowns[k]-1);finishAction(s,p,e)}else{if(id==='mugic'||id==='mugic:extra'){if(mugicBlockers(p,e,s,id).length)return false}else if(id!=='defend'&&(!d.hand.includes(id)||blockers(attacks[id],p,e,s,id).length))return false;action(s,p,e,id,attacks);if(d.hand.includes(id))replaceCard(s,'player',d.hand.indexOf(id))}if(e.hp){const hand=s.decks.enemy.hand;const available=hand.filter(k=>!blockers(attacks[k],e,p,s,k).length).sort((a,b)=>damageFor(attacks[b],e,p,s,id==='defend')-damageFor(attacks[a],e,p,s,id==='defend'));const best=available[0];const lethal=best&&damageFor(attacks[best],e,p,s,id==='defend')>=p.hp;const choice=!lethal&&e.hp/e.max<.35&&!mugicBlockers(e,p,s).length&&(mugicFor(e.mugic)?.heal??0)>0?'mugic':best;if(choice){action(s,e,p,choice,attacks,id==='defend');if(hand.includes(choice))replaceCard(s,'enemy',hand.indexOf(choice))}else{action(s,e,p,'defend',attacks);if(hand.length)replaceCard(s,'enemy',0)}}s.over=!p.hp||!e.hp;if(s.over)s.log.unshift(p.hp?'Vitória!':'Derrota!');else s.turn++;return true}

export function enemyOpening(s,attacks){initDecks(s,attacks);const e=s.enemy,p=s.player,hand=s.decks.enemy.hand;const best=hand.filter(id=>!blockers(attacks[id],e,p,s,id).length).sort((a,b)=>damageFor(attacks[b],e,p,s)-damageFor(attacks[a],e,p,s))[0];if(best){action(s,e,p,best,attacks);replaceCard(s,'enemy',hand.indexOf(best))}else if(hand.length){replaceCard(s,'enemy',0);s.log.unshift(e.name+' descartou uma carta.');finishAction(s,e,p)}s.over=p.hp<=0;if(s.over)s.log.unshift('Derrota!');}


// One action for a human-controlled side. The host validates and resolves it.
export function playHuman(s,side,id,attacks){
 if(typeof id==='number')id=cardId(id);
 if(s.over||s.combatSide!==side||typeof id!=='string')return false;
 initDecks(s,attacks);
 const key=side===0?'player':'enemy',f=s[key],target=s[side===0?'enemy':'player'],d=s.decks[key];
 if(id.startsWith('discard:')){
  const i=Number(id.slice(8));if(!Number.isInteger(i)||!replaceCard(s,key,i))return false;
  s.log.unshift(f.name+' descartou uma carta.');
  for(const k of Object.keys(f.cooldowns))f.cooldowns[k]=Math.max(0,f.cooldowns[k]-1);finishAction(s,f,target);
 }else{
  if(id==='mugic'||id==='mugic:extra'){if(mugicBlockers(f,target,s,id).length)return false}
  else if(id!=='defend'&&(!d.hand.includes(id)||blockers(attacks[id],f,target,s,id).length))return false;
  action(s,f,target,id,attacks,s.defending===1-side);
  if(d.hand.includes(id))replaceCard(s,key,d.hand.indexOf(id));
 }
 s.defending=id==='defend'?side:null;
 s.over=!f.hp||!target.hp;s.combatSide=1-side;s.turn++;
 return true;
}


// Shared action selection for offline training: same rules as online duels.
export function chooseBotAction(s,attacks){
 const f=s.enemy,t=s.player,hand=s.decks.enemy.hand;
 const choices=hand.filter(id=>!blockers(attacks[id],f,t,s,id).length)
    .sort((a,b)=>damageFor(attacks[b],f,t,s,s.defending===0)-damageFor(attacks[a],f,t,s,s.defending===0));
 const best=choices[0],damage=best?damageFor(attacks[best],f,t,s,s.defending===0):0;
 if(damage>=t.hp)return best;
 for(const action of ['mugic','mugic:extra']){
  if(mugicBlockers(f,t,s,action).length)continue;
  const m=mugicFor(action==='mugic'?f.mugic:f.extraMugic),effects=(m.effects||[]).filter(x=>conditionMet(x.condition,f,t,s));
  const rawDamage=(m.damage||0)+effects.filter(x=>x.type==='damage'&&x.target!=='self').reduce((n,x)=>n+x.value,0);
  const heal=(m.heal||0)+effects.filter(x=>x.type==='heal'&&x.target==='self').reduce((n,x)=>n+x.value,0);
  if(rawDamage>=t.hp||(heal>0&&f.hp<f.max*.6&&healingAmount(f,heal)>=8)||(Boolean(f.fear||f.corrosionTurns||f.ruptureTurns||f.fatigueTurns||f.sealTurns)&&effects.some(x=>x.type==='purge'&&x.target==='self'))||(f.fear&&(m.cleanse||effects.some(x=>x.type==='cleanse'&&x.target==='self'))))return action;
 }
 // Evaluate new tactical effects without treating barrier as energy or predicting hidden cards.
 const scoreEffect=x=>{
  const subject=x.target==='self'?f:t;
  if(x.type==='barrier'&&subject===f)return Math.min(x.value,20-(f.barrier||0))*.65;
  if(x.type==='cooldownReduce'&&subject===f)return Math.min(6,Object.values(f.cooldowns).reduce((n,v)=>n+Math.min(v,x.value),0));
  if(x.type==='shatter'&&subject===t)return (t.barrier||0)*.8;
  if(x.type==='corrosion'&&subject===t&&!t.corrosionTurns&&!passive(t,'corrosionImmune',f,s))return x.value*x.duration*.65;
  if(x.type==='rupture'&&subject===t&&!t.ruptureTurns&&!passive(t,'ruptureImmune',f,s))return x.value*x.duration*.7;
  if(x.type==='fatigue'&&subject===t&&!t.fatigueTurns&&!passive(t,'fatigueImmune',f,s))return x.value*x.duration*.7;
  if(x.type==='recovery'&&subject===f&&!f.recoveryTurns)return healingAmount(f,x.value*x.duration)*.7;
  if(x.type==='seal'&&subject===t&&!t.sealTurns&&!passive(t,'sealImmune',f,s))return t.hp<t.max*.8||t.recoveryTurns?8:3;
  if(x.type==='dispelRecovery'&&subject===t)return Math.min(t.max-t.hp,(t.recovery||0)*(t.recoveryTurns||0))*.7;
  if(x.type==='purge'&&subject===f&&(f.fear||f.magicLock||f.corrosionTurns||f.ruptureTurns||f.fatigueTurns||f.sealTurns||(f.statMods||[]).some(m=>m.value<0)||(f.elementMods||[]).some(m=>!m.granted)))return 10;
  if(x.type==='grantElement'&&subject===f&&!effectiveElements(f).includes(x.element))return 4;
  if(x.type==='suppressElement'&&subject===t&&effectiveElements(t).includes(x.element))return 4;
  if(x.type==='temporaryStat'&&((subject===f&&x.value>0)||(subject===t&&x.value<0)))return Math.min(6,Math.abs(x.value)*.15*Math.min(3,x.duration));
  if(x.type==='dispelStatBuffs'&&subject===t)return Math.min(8,(t.statMods||[]).filter(m=>m.value>0).reduce((n,m)=>n+m.value*.2,0));
  return 0;
 };
 const scoreAttack=id=>{const damage=damageFor(attacks[id],f,t,s,s.defending===0),dealt=Math.min(t.hp,damage);return damage+(attacks[id].effects||[]).filter(x=>conditionMet(x.condition,f,t,s)).reduce((n,x)=>n+scoreEffect(x)+(x.type==='lifesteal'&&x.target==='self'?healingAmount(f,Math.floor(dealt*x.value))*.85:0),0)-(dealt>0&&dealt<t.hp?Math.max(0,passive(t,'retaliation',f,s)+arenaRule(t,'retaliation',s,f))*.7:0)};
 const tactical=choices.sort((a,b)=>scoreAttack(b)-scoreAttack(a))[0];
 for(const action of ['mugic','mugic:extra']){
  if(mugicBlockers(f,t,s,action).length)continue;
  const m=mugicFor(action==='mugic'?f.mugic:f.extraMugic);
  const score=(m.effects||[]).filter(x=>conditionMet(x.condition,f,t,s)).reduce((n,x)=>n+scoreEffect(x)+(x.type==='damage'?x.value:0),0);
  if(score>=8&&score>(tactical?scoreAttack(tactical):0)+2)return action;
 }
 if(tactical&&scoreAttack(tactical)>0)return tactical;
 if(hand.length)return 'discard:0';
 return 'defend';
}

