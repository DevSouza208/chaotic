import assert from 'node:assert/strict';
import {expansionCreatures as C,expansionAttacks as A,expansionEquipment as G,expansionMagic as M,expansionLocations as L} from './expansion31.js';
import {originalCreatures} from './original-creatures.js';
import {originalAttacks} from './original-attacks.js';
import {creatures,attacks as legacyAttacks} from './catalog.js';
import {gearCatalog,mugicCatalog,arenaCatalog} from './equipment.js?v=31';
import {fighter,createBattle,enterArena,blockers,mugicBlockers,damageFor,playHuman,effectiveStat,magicCost,passive} from './engine.js?v=31';
const attacks={...originalAttacks,...A,...legacyAttacks};
const base={name:'Teste',tribe:'Teste',energy:100,elements:['terra','fogo','ar','agua'],courage:100,power:100,wisdom:100,speed:100};
const unit=(c=base,gear='none',magic='heal')=>fighter(c,gear,magic);
const battle=(f,t,card='p26-pulse',field='city')=>{const s=createBattle(f,t,field);assert(enterArena(s,field));s.combatSide=0;s.deckLists={player:[card],enemy:['p26-pulse']};return s};
const suffix=id=>Number(id.split('-').at(-1))-1;
const element=id=>id.split('-').at(-2);
const pulse=attacks['p26-pulse'];
function eligible(f,t,conditions){for(const [type,value] of conditions||[]){if(type==='fear')f.fear=value?3:0;else if(type==='hp')f.hp=Math.floor(f.max*value);else if(type==='enemyCharges')t.charges=value;else if(['power','wisdom','speed','courage'].includes(type))f[type]=Math.max(f[type],value);else if(type==='element')f.elements=[value];}}
function assertValid(f,t){for(const u of [f,t]){assert(Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max);assert(Number.isFinite(u.charges)&&u.charges>=0);for(const k of ['courage','power','wisdom','speed','fear','boostTurns','magicLock'])assert(Number.isFinite(u[k])&&u[k]>=0,k)}}
const ids=[...C.map(c=>c.id),...Object.keys(A),...Object.keys(G),...Object.keys(M),...Object.keys(L)];
assert.equal(ids.length,120);assert.equal(new Set(ids).size,120);
assert.equal(new Set([...C.map(c=>c.name),...Object.values(A).map(c=>c.name),...Object.values(G).map(c=>c.name),...Object.values(M).map(c=>c.name),...Object.values(L).map(c=>c.name)]).size,120);
for(const c of C){
 const f=unit(c),t=unit({...base,speed:45}),s=battle(f,t);const p=c.passives[0],v=p.value;
 switch(p.type){
 case 'reduction':assert.equal(damageFor(pulse,t,f,s),14-v);break;
 case 'damage':if(p.condition?.type==='hp')f.hp=Math.floor(f.max*p.condition.value);assert.equal(damageFor(pulse,f,t,s),14+v);if(p.condition?.type==='challenge'){t.speed=f.speed;assert.equal(damageFor(pulse,f,t,s),14);t.speed=45}break;
 case 'regeneration':f.hp-=10;{const before=f.hp;assert(playHuman(s,0,'discard:0',attacks));assert.equal(f.hp,before+v)}break;
 case 'charges':assert.equal(f.charges,2+v);break;
 case 'fearImmune':{const s2=battle(t,f,'p26-veil');assert(playHuman(s2,0,'p26-veil',attacks));assert.equal(f.fear,0)}break;
 case 'guardReduction':assert.equal(damageFor(pulse,t,f,s,true),7-v);break;
 default:assert.fail(p.type);
 }assertValid(f,t);console.log('PASS',c.id);
}
for(const [id,a] of Object.entries(A)){
 const e=element(id),n=suffix(id),f=unit(),t=unit({...base,courage:60,power:60,wisdom:60,speed:60}),s=battle(f,t,id);eligible(f,t,a.conditions);
 assert.deepEqual(blockers(a,f,t,s,id),[],id);const before=f.hp,expected=damageFor(a,f,t,s);
 assert(playHuman(s,0,id,attacks),id);assert.equal(t.hp,100-expected);assert.equal(s.combatSide,1);
 if(n===2)assert.equal(t[a.effects[0].stat],60+a.effects[0].value);
 if(n===3)assert.equal(f[a.effects[0].stat],100+6);
 if(n===4)assert.equal(f.fear,0);
 if(n===5)assert.equal(f.hp,Math.min(f.max,before+a.effects[0].value));
 if(n===6)assert.equal(expected,10+5+a.effects[0].value);
 if(n===7){assert.equal(t.fear,a.effects[0].value);assert.equal(f.cooldowns[id],2)}
 // Verify denied usage leaves the turn and target unchanged.
 if(a.conditions.length){const x=unit(),y=unit(),b=battle(x,y,id);eligible(x,y,a.conditions);const [type,value]=a.conditions[0];if(type==='element')x.elements=[];if(type==='fear')x.fear=value?0:2;if(type==='hp')x.hp=x.max;assert(blockers(a,x,y,b,id).length);assert(!playHuman(b,0,id,attacks));assert.equal(y.hp,100);assert.equal(b.turn,1)}
 assertValid(f,t);console.log('PASS',id);
}
for(const [id,g] of Object.entries(G)){
 assert.deepEqual(gearCatalog[id],g);const e=element(id),n=suffix(id),f=unit(base,id),t=unit(),s=battle(f,t);
 switch(n){
 case 0:assert.equal(f.max,100+g.energy);for(const [k,v] of Object.entries(g.stats))assert.equal(f[k],100+v);break;
 case 1:assert.equal(damageFor({damage:10,elementalDamage:{[e]:12}},t,f,s),22-g.resistance[e]);assert.equal(damageFor(pulse,t,f,s),14);break;
 case 2:assert.equal(damageFor({damage:5,elementalDamage:{[e]:8}},f,t,s),13+g.elementBonus[e]);break;
 case 3:{const p=g.passives[0];t[p.condition.stat]=40;assert.equal(damageFor(pulse,f,t,s),19);t[p.condition.stat]=f[p.condition.stat];assert.equal(damageFor(pulse,f,t,s),14);break}
 case 4:assert.equal(f.charges,3);assert(Object.hasOwn(mugicCatalog,f.extraMugic));f.hp=70;assert(playHuman(s,0,'mugic:extra',attacks));assert(f.hp>70);assert(f.extraMugicUsed);s.combatSide=0;assert(!playHuman(s,0,'mugic:extra',attacks));break;
 case 5:{const b=battle(t,f);assert.equal(damageFor(pulse,t,f,b),14-g.firstHitReduction);assert(playHuman(b,0,'p26-pulse',attacks));assert(f.gearShieldUsed);assert.equal(damageFor(pulse,t,f,b),14);assert.equal(damageFor(pulse,t,f,b,true),5);break}
 }assertValid(f,t);console.log('PASS',id);
}
for(const [id,m] of Object.entries(M)){
 assert.deepEqual(mugicCatalog[id],m);const n=suffix(id),f=unit(base,'none',id),t=unit(),s=battle(f,t);f.hp=60;eligible(f,t,m.conditions);const before=f.charges,hp=f.hp,charges=t.charges;
 assert.deepEqual(mugicBlockers(f,t,s),[]);assert(playHuman(s,0,'mugic',attacks));assert.equal(f.charges,before-m.cost);
 switch(n){
 case 0:assert.equal(f.hp,hp+m.effects[0].value);assert.equal(f[m.effects[1].stat],105);break;
 case 1:assert.equal(t.hp,100-m.effects[0].value);assert.equal(t[m.effects[1].stat],93);break;
 case 2:assert.equal(f.fear,0);assert.equal(f.boostTurns,2);assert.equal(f.boost,m.effects[1].value);break;
 case 3:assert.equal(t.charges,charges-1);assert.equal(t.hp,100-m.effects[1].value);break;
 case 4:assert.equal(t.magicLock,m.effects[0].value);assert.equal(f.hp,hp+m.effects[1].value);break;
 }
 const x=unit(base,'none',id),y=unit(),b=battle(x,y);eligible(x,y,m.conditions);x.charges=0;assert(!playHuman(b,0,'mugic',attacks));assert.equal(b.turn,1);assertValid(f,t);console.log('PASS',id);
}
for(const [id,l] of Object.entries(L)){
 assert.deepEqual(arenaCatalog[id],l);const n=suffix(id),e=element(id),f=unit({...base,elements:[e]}),t=unit({...base,elements:[]}),s=battle(f,t,'p26-pulse',id);
 switch(n){
 case 0:assert.equal(effectiveStat(f,l.stats[0].stat,s),108);assert.equal(effectiveStat(t,l.stats[0].stat,s),100);assert.equal(damageFor({damage:5,elementalDamage:{[e]:8}},f,t,s),13+l.bonus[e]);s.arenaEntered=false;enterArena(s,'city');assert.equal(effectiveStat(f,l.stats[0].stat,s),100);break;
 case 1:f.hp=80;t.hp=80;assert(playHuman(s,0,'defend',attacks));assert.equal(f.hp,80+l.rules[0].value);assert(playHuman(s,1,'defend',attacks));assert.equal(t.hp,78);break;
 case 2:assert.equal(f.charges,3);assert.equal(t.charges,2);assert(!enterArena(s,id));assert.equal(f.charges,3);assert.equal(damageFor(pulse,t,f,s,true),5);break;
 }assertValid(f,t);console.log('PASS',id);
}
// Deterministic complete-duel combinations exercise cards in shared state and detect deadlocks/nonfinite values.
let seed=3161;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const pick=arr=>arr[Math.floor(rand()*arr.length)];
const matchIds=Object.keys(A),gearIds=Object.keys(G),magicIds=Object.keys(M),fieldIds=Object.keys(L);
for(let i=0;i<40;i++){
 const f=unit(pick(C),pick(gearIds),pick(magicIds)),t=unit(pick(C),pick(gearIds),pick(magicIds)),s=battle(f,t,pick(matchIds),pick(fieldIds));
 s.deckLists={player:[...new Set(Array.from({length:12},()=>pick(matchIds)))],enemy:[...new Set(Array.from({length:12},()=>pick(matchIds)))]};s.handSize=4;
 // Start decks before choosing actions.
 const {initDecks}=await import('./engine.js?v=31');initDecks(s,attacks);
 for(let step=0;step<30&&!s.over;step++){
  const side=s.combatSide,u=side===0?f:t,v=side===0?t:f,d=s.decks[side===0?'player':'enemy'];
  const options=d.hand.filter(k=>!blockers(attacks[k],u,v,s,k).length);
  if(!mugicBlockers(u,v,s).length)options.push('mugic');
  if(!mugicBlockers(u,v,s,'mugic:extra').length)options.push('mugic:extra');
  options.push('defend');if(d.hand.length)options.push('discard:0');
  assert(playHuman(s,side,pick(options),attacks));assertValid(f,t);
 }
}
const totals={creatures:creatures.length+originalCreatures.length+C.length,attacks:Object.keys(attacks).length,equipment:Object.keys(gearCatalog).filter(k=>!/^p(32|33|34|35|36|37|38)-/.test(k)).length-1,magic:Object.keys(mugicCatalog).filter(k=>!/^p(32|33|34|35|36|37|38)-/.test(k)).length,locations:Object.keys(arenaCatalog).filter(k=>!/^p(32|33|34|35|36|37|38)-/.test(k)).length};
assert.equal(Object.values(totals).reduce((a,b)=>a+b,0),217);
console.log('PASS 120 cards & 40 mixed-duel simulations',totals,'TOTAL 217');

