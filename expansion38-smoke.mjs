import assert from 'node:assert/strict';
import {creatures38 as C,attacks38 as A,gear38 as G,magic38 as M,locations38 as L} from './expansion38.js';
import {creatures37,attacks37} from './expansion37.js';
import {creatures36,attacks36} from './expansion36.js';
import {creatures35,attacks35} from './expansion35.js';
import {creatures34,attacks34} from './expansion34.js';
import {creatures33,attacks33} from './expansion33.js';
import {creatures32,attacks32} from './expansion32.js';
import {expansionCreatures,expansionAttacks} from './expansion31.js';
import {originalCreatures} from './original-creatures.js';
import {originalAttacks} from './original-attacks.js';
import {creatures,attacks as legacy} from './catalog.js';
import {gearCatalog,mugicCatalog,arenaCatalog} from './equipment.js?v=38';
import {fighter,createBattle,enterArena,damageFor,playHuman,blockers,mugicBlockers,effectiveStat,magicCost,passive,initDecks,chooseBotAction} from './engine.js?v=38';
import {buildDeck} from './deck-builder.js';
const allC=[...originalCreatures,...expansionCreatures,...creatures32,...creatures33,...creatures34,...creatures35,...creatures36,...creatures37,...C,...creatures],attacks={...originalAttacks,...expansionAttacks,...attacks32,...attacks33,...attacks34,...attacks35,...attacks36,...attacks37,...A,...legacy};
const base={name:'Teste',tribe:'Teste',energy:100,elements:['terra','fogo','ar','agua'],courage:80,power:80,wisdom:80,speed:80};
const unit=(c=base,g='none',m='heal')=>fighter(c,g,m),pulse=attacks['p26-pulse'];
const battle=(f=unit(),t=unit(),id='p26-pulse',field='city')=>{const s=createBattle(f,t,field);s.combatSide=0;s.deckLists={player:[id],enemy:['p26-pulse']};assert(enterArena(s,field));return s};
const act=(s,id)=>assert(playHuman(s,s.combatSide,id,attacks),id);
const pos=id=>Number(id.split('-').at(-1))-1,element=id=>id.split('-').at(-2);
const mark=(f,key,value=4,turns=2)=>{f[key]=value;f[key+'Turns']=turns};
const ids=[...C.map(x=>x.id),...Object.keys(A),...Object.keys(G),...Object.keys(M),...Object.keys(L)];assert.equal(ids.length,168);assert.equal(new Set(ids).size,168);
const names=[...allC.map(x=>x.name),...Object.values(attacks).map(x=>x.name),...Object.values(gearCatalog).map(x=>x.name),...Object.values(mugicCatalog).map(x=>x.name),...Object.values(arenaCatalog).map(x=>x.name)];
for(const name of [...C.map(x=>x.name),...Object.values(A).map(x=>x.name),...Object.values(G).map(x=>x.name),...Object.values(M).map(x=>x.name),...Object.values(L).map(x=>x.name)])assert.equal(names.filter(x=>x===name).length,1,name);
for(const c of C){
 const f=unit(c),t=unit(),s=battle(f,t);
 switch(pos(c.id)){
 case 0:t.barrier=20;assert.equal(damageFor(pulse,f,t,s),c.passives[0].value);act(s,'p26-pulse');assert.equal(t.barrier,20-14+c.passives[0].value);break;
 case 1:t.barrier=20;assert.equal(f.barrier,6);assert.equal(damageFor(pulse,f,t,s),3);f.barrier=0;assert.equal(damageFor(pulse,f,t,s),0);break;
 case 2:assert.equal(passive(f,'sealImmune'),1);assert.equal(damageFor(pulse,t,f,s),11);break;
 case 3:mark(t,'recovery');assert.equal(f.charges,3);assert.equal(damageFor(pulse,f,t,s),18);break;
 case 4:assert.equal(passive(f,'fatigueImmune'),1);assert.equal(passive(f,'fearImmune'),1);break;
 case 5:f.hp-=15;mark(f,'recovery');act(s,'defend');assert.equal(f.hp,f.max-7);break;
 case 6:{const b=battle(t,f);act(b,'p26-pulse');assert.equal(t.hp,96);break}
 case 7:assert.equal(magicCost({cost:2},f,t,s),1);break;
 case 8:f.hp=Math.floor(f.max*.35);assert.equal(passive(f,'ruptureImmune'),1);assert.equal(damageFor(pulse,f,t,s),20);break;
 default:assert.fail(c.id);
 }console.log('PASS',c.id);
}
for(const [id,a] of Object.entries(A)){
 const f=unit(),t=unit(),s=battle(f,t,id);f.hp=60;
 switch(pos(id)){
 case 0:case 1:t.barrier=20;break;
 case 3:f.cooldowns.previous=4;break;
 case 4:mark(t,'recovery');break;
 case 5:mark(t,'seal',1);break;
 case 6:mark(t,'fatigue');t.barrier=20;break;
 case 7:f.hp=35;mark(f,'seal',1);mark(f,'fatigue');break;
 }
 assert.equal(blockers(a,f,t,s,id).length,0);const damage=damageFor(a,f,t,s);act(s,id);assert.equal(t.hp,100-damage);
 switch(pos(id)){
 case 0:assert.equal(damage,6);assert.equal(t.barrier,20-a.damage+6);break;
 case 1:assert.equal(damage,8);assert.equal(t.barrier,20-a.damage+8);break;
 case 2:assert.equal(f.boost,4);assert.equal(f.boostTurns,2);break;
 case 3:assert.equal(f.cooldowns.previous,1);assert.equal(f.cooldowns[id],3);break;
 case 4:assert.equal(t.recoveryTurns,0);assert.equal(f.hp,60+Math.floor(damage*.3));break;
 case 5:assert.equal(t.rupture,3);assert.equal(t.ruptureTurns,2);break;
 case 6:assert.equal(damage,4);assert.equal(t.corrosion,2);assert.equal(t.barrier,20-a.damage+4);break;
 case 7:assert.equal(f.barrier,7);assert.equal(f.sealTurns+f.fatigueTurns,0);break;
 case 8:assert.equal(t[a.effects[0].stat],72);break;
 default:assert.fail(id);
 }
 if(a.conditions.length){const u=unit(),v=unit(),b=battle(u,v,id);const [k,value]=a.conditions[0];if(k==='element')u.elements=[];else if(['power','speed','courage','wisdom'].includes(k))u[k]=value-1;assert(!playHuman(b,0,id,attacks));assert.equal(b.turn,1)}
 console.log('PASS',id);
}
for(const [id,g] of Object.entries(G)){
 const f=unit(base,id),t=unit(),s=battle(f,t);assert.deepEqual(gearCatalog[id],g);
 switch(pos(id)){
 case 0:t.barrier=20;assert.equal(damageFor(pulse,f,t,s),g.passives[0].value);break;
 case 1:assert.equal(f.barrier,4);t.barrier=20;assert.equal(damageFor(pulse,f,t,s),3);break;
 case 2:assert.equal(passive(f,'sealImmune'),1);assert.equal(damageFor(pulse,t,f,s),13);break;
 case 3:assert.equal(f.charges,3);mark(t,'recovery');assert.equal(damageFor(pulse,f,t,s),17);break;
 case 4:assert.equal(passive(f,'fatigueImmune'),1);for(const k of Object.keys(g.stats))assert.equal(f[k],88);break;
 case 5:f.hp=70;mark(f,'recovery');assert.equal(damageFor(pulse,t,f,s),12);act(s,'defend');assert.equal(f.hp,76);break;
 case 6:{const b=battle(t,f);act(b,'p26-pulse');assert.equal(t.hp,97);assert.equal(damageFor({damage:5,elementalDamage:{[element(id)]:8}},t,f,s),9);break}
 case 7:assert.equal(magicCost({cost:2},f,t,s),1);for(const k of Object.keys(g.stats))assert.equal(f[k],84);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,m] of Object.entries(M)){
 const f=unit(base,'none',id),t=unit(),s=battle(f,t);f.hp=60;assert.deepEqual(mugicCatalog[id],m);
 switch(pos(id)){case 0:case 6:f.cooldowns.previous=4;break;case 2:mark(f,'seal',1);mark(f,'fatigue');break;case 3:mark(t,'recovery');break;case 5:mark(t,'fatigue');break}
 assert.equal(mugicBlockers(f,t,s).length,0);act(s,'mugic');assert.equal(f.charges,2-m.cost+(pos(id)===6?1:0));
 switch(pos(id)){
 case 0:assert.equal(f.hp,64);assert.equal(f.cooldowns.previous,1);break;
 case 1:assert.equal(f.barrier,13);assert.equal(f.hp,64);assert.equal(f.recoveryTurns,1);break;
 case 2:assert.equal(f.hp,70);assert.equal(f.sealTurns+f.fatigueTurns,0);break;
 case 3:assert.equal(t.recoveryTurns,0);assert.equal(t.sealTurns,2);break;
 case 4:assert.equal(t.rupture,5);assert.equal(t.hp,100-m.effects[1].value);break;
 case 5:assert.equal(t.corrosion,4);assert.equal(t.hp,100-m.effects[1].value);break;
 case 6:assert.equal(t.charges,1);assert.equal(f.cooldowns.previous,2);break;
 case 7:assert.equal(f.barrier,4);assert.equal(f[m.effects[0].stat],90);break;
 default:assert.fail(id);
 }
 const u=unit(base,'none',id),v=unit(),b=battle(u,v);u.charges=0;assert(!playHuman(b,0,'mugic',attacks));assert.equal(b.turn,1);console.log('PASS',id);
}
for(const [id,l] of Object.entries(L)){
 const f=unit({...base,elements:[element(id)]}),t=unit({...base,elements:[]});if(pos(id)===2){mark(f,'seal',1);mark(f,'fatigue');f.fear=2}
 const s=battle(f,t,'p26-pulse',id);assert.deepEqual(arenaCatalog[id],l);assert(!enterArena(s,id));
 switch(pos(id)){
 case 0:t.barrier=20;assert.equal(damageFor(pulse,f,t,s),4);break;
 case 1:assert.equal(f.barrier,5);t.barrier=20;assert.equal(damageFor(pulse,f,t,s),2);break;
 case 2:assert.equal(f.fear+f.sealTurns+f.fatigueTurns,0);f.hp=80;act(s,'defend');assert.equal(f.hp,82);break;
 case 3:assert.equal(f.charges,3);assert.equal(effectiveStat(f,l.stats[0].stat,s),87);break;
 case 4:assert.equal(t.sealTurns,2);assert.equal(damageFor(pulse,f,t,s),16);break;
 case 5:assert.equal(f.recoveryTurns,2);assert.equal(damageFor(pulse,t,f,s),12);break;
 case 6:{const b=battle(t,f,'p26-pulse',id);act(b,'p26-pulse');assert.equal(t.hp,97);assert.equal(damageFor({damage:5,elementalDamage:{[element(id)]:5}},f,t,s),12);break}
 case 7:assert.equal(magicCost({cost:2},f,t,s),1);mark(t,'fatigue');assert.equal(damageFor(pulse,f,t,s),16);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
// Piercing is capped by post-defense damage. Any pierced component never consumes barrier.
{
 const a=unit(C[0],'p38-gear-terra-1'),b=unit();b.barrier=20;const s=battle(a,b,'p38-attack-terra-1','p38-field-terra-1');const expected=damageFor(A['p38-attack-terra-1'],a,b,s);assert.equal(expected,15);assert.equal(b.barrier,20);act(s,'p38-attack-terra-1');assert.equal(b.barrier,20);assert.equal(b.hp,85);
 const x=unit(),y=unit();y.barrier=20;const q=battle(x,y,'p38-attack-terra-1');q.defending=1;const n=damageFor(A['p38-attack-terra-1'],x,y,q,true);assert.equal(n,6);act(q,'p38-attack-terra-1');assert.equal(y.hp,94);assert.equal(y.barrier,18);
 const u=unit(),v=unit();v.barrier=0;const z=battle(u,v,'p38-attack-terra-1');assert.equal(damageFor(A['p38-attack-terra-1'],u,v,z),15);
}
let seed=38;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,pick=a=>a[Math.floor(rand()*a.length)];
for(let i=0;i<140;i++){
 const f=unit(pick(C),pick(Object.keys(G)),pick(Object.keys(M))),t=unit(pick(allC),pick(Object.keys(gearCatalog)),pick(Object.keys(mugicCatalog))),s=battle(f,t,pick(Object.keys(A)),pick(Object.keys(arenaCatalog)));
 s.deckLists={player:buildDeck(attacks,[f],[s.field],12,rand),enemy:buildDeck(attacks,[t],[s.field],12,rand)};initDecks(s,attacks);
 for(let step=0;step<45&&!s.over;step++){
  if(s.combatSide===1)act(s,chooseBotAction(s,attacks));
  else{const options=s.decks.player.hand.filter(id=>!blockers(attacks[id],f,t,s,id).length);if(!mugicBlockers(f,t,s).length)options.push('mugic');options.push('defend','discard:0');act(s,pick(options))}
  for(const u of [f,t])assert(Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max&&u.charges>=0&&u.barrier>=0&&u.barrier<=20&&Object.values(u.cooldowns).every(n=>n>=0));
 }
}
const counts={creatures:allC.length,attacks:Object.keys(attacks).length,equipment:Object.keys(gearCatalog).length-1,magic:Object.keys(mugicCatalog).length,locations:Object.keys(arenaCatalog).length};assert.deepEqual(counts,{creatures:175,attacks:195,equipment:167,magic:165,locations:163});console.log('PASS 168 cards and 140 mixed duels',counts,'TOTAL 865');
