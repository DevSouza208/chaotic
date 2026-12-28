import assert from 'node:assert/strict';
import {creatures37 as C,attacks37 as A,gear37 as G,magic37 as M,locations37 as L} from './expansion37.js';
import {creatures36,attacks36} from './expansion36.js';
import {creatures35,attacks35} from './expansion35.js';
import {creatures34,attacks34} from './expansion34.js';
import {creatures33,attacks33} from './expansion33.js';
import {creatures32,attacks32} from './expansion32.js';
import {expansionCreatures,expansionAttacks} from './expansion31.js';
import {originalCreatures} from './original-creatures.js';
import {originalAttacks} from './original-attacks.js';
import {creatures,attacks as legacy} from './catalog.js';
import {gearCatalog,mugicCatalog,arenaCatalog} from './equipment.js?v=37';
import {fighter,createBattle,enterArena,damageFor,playHuman,blockers,mugicBlockers,effectiveStat,magicCost,passive,initDecks,chooseBotAction,healingAmount} from './engine.js?v=37';
import {buildDeck} from './deck-builder.js';
const allC=[...originalCreatures,...expansionCreatures,...creatures32,...creatures33,...creatures34,...creatures35,...creatures36,...C,...creatures],attacks={...originalAttacks,...expansionAttacks,...attacks32,...attacks33,...attacks34,...attacks35,...attacks36,...A,...legacy};
const base={name:'Teste',tribe:'Teste',energy:100,elements:['terra','fogo','ar','agua'],courage:80,power:80,wisdom:80,speed:80};
const unit=(c=base,g='none',m='heal')=>fighter(c,g,m),pulse=attacks['p26-pulse'];
const battle=(f=unit(),t=unit(),id='p26-pulse',field='city')=>{const s=createBattle(f,t,field);s.combatSide=0;s.deckLists={player:[id],enemy:['p26-pulse']};assert(enterArena(s,field));return s};
const act=(s,id)=>assert(playHuman(s,s.combatSide,id,attacks),id);
const pos=id=>Number(id.split('-').at(-1))-1,element=id=>id.split('-').at(-2);
const mark=(f,key,value=4,turns=2)=>{f[key]=value;f[key+'Turns']=turns};
const ids=[...C.map(x=>x.id),...Object.keys(A),...Object.keys(G),...Object.keys(M),...Object.keys(L)];assert.equal(ids.length,160);assert.equal(new Set(ids).size,160);
const names=[...allC.map(x=>x.name),...Object.values(attacks).map(x=>x.name),...Object.values(gearCatalog).map(x=>x.name),...Object.values(mugicCatalog).map(x=>x.name),...Object.values(arenaCatalog).map(x=>x.name)];
for(const name of [...C.map(x=>x.name),...Object.values(A).map(x=>x.name),...Object.values(G).map(x=>x.name),...Object.values(M).map(x=>x.name),...Object.values(L).map(x=>x.name)])assert.equal(names.filter(x=>x===name).length,1,name);
for(const c of C){
 const f=unit(c),t=unit(),s=battle(f,t);
 switch(pos(c.id)){
 case 0:{const b=battle(t,f,'p37-attack-terra-1');act(b,'p37-attack-terra-1');assert.equal(f.sealTurns,0);assert.equal(passive(f,'regeneration'),2);break}
 case 1:mark(t,'seal',1);assert.equal(damageFor(pulse,f,t,s),19);break;
 case 2:assert.equal(f.charges,3);assert.equal(passive(f,'sealImmune'),1);break;
 case 3:assert.equal(f.barrier,7);assert.equal(damageFor(pulse,t,f,s),5);break;
 case 4:{const b=battle(t,f);act(b,'p26-pulse');assert.equal(t.hp,96);break}
 case 5:assert.equal(magicCost({cost:2},f,t,s),1);break;
 case 6:assert.equal(passive(f,'fearImmune'),1);mark(t,'fatigue');assert.equal(damageFor(pulse,f,t,s),18);break;
 case 7:f.hp-=10;mark(f,'recovery');assert.equal(damageFor(pulse,t,f,s),12);act(s,'defend');assert.equal(f.hp,f.max-4);break;
 default:assert.fail(c.id);
 }console.log('PASS',c.id);
}
for(const [id,a] of Object.entries(A)){
 const f=unit(),t=unit(),s=battle(f,t,id);f.hp=60;
 switch(pos(id)){case 1:assert(!playHuman(s,0,id,attacks));mark(t,'seal',1);break;case 4:assert(!playHuman(s,0,id,attacks));mark(f,'seal',1);mark(f,'fatigue',4);break;case 5:assert(!playHuman(s,0,id,attacks));t.barrier=20;break}
 assert.equal(blockers(a,f,t,s,id).length,0);const damage=damageFor(a,f,t,s);act(s,id);assert.equal(t.hp,100-damage);
 switch(pos(id)){
 case 0:assert.equal(t.sealTurns,2);break;
 case 1:assert.equal(t.fatigue,4);assert.equal(t.fatigueTurns,2);break;
 case 2:assert.equal(f.hp,60+Math.floor(damage*.5));break;
 case 3:assert.equal(t.magicLock,1);break;
 case 4:assert.equal(f.hp,67);assert.equal(f.sealTurns+f.fatigueTurns,0);break;
 case 5:assert.equal(t.barrier,0);assert.equal(t.rupture,3);break;
 case 6:assert.equal(f[a.effects[0].stat],86);break;
 case 7:assert.equal(f.charges,3);assert.equal(f.cooldowns[id],3);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,g] of Object.entries(G)){
 const f=unit(base,id),t=unit(),s=battle(f,t);assert.deepEqual(gearCatalog[id],g);
 switch(pos(id)){
 case 0:assert.equal(passive(f,'sealImmune'),1);assert.equal(f.max,105);break;
 case 1:mark(t,'seal',1);assert.equal(damageFor(pulse,f,t,s),18);break;
 case 2:assert.equal(passive(f,'sealImmune'),1);assert.equal(f.charges,3);break;
 case 3:assert.equal(f.barrier,6);for(const k of Object.keys(g.stats))assert.equal(f[k],86);break;
 case 4:{const b=battle(t,f);act(b,'p26-pulse');assert.equal(t.hp,100-g.passives[0].value);break}
 case 5:assert.equal(magicCost({cost:2},f,t,s),1);break;
 case 6:mark(t,'fatigue');assert.equal(damageFor(pulse,f,t,s),17);break;
 case 7:f.hp=80;mark(f,'recovery');assert.equal(damageFor(pulse,t,f,s),12);act(s,'defend');assert.equal(f.hp,86);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,m] of Object.entries(M)){
 const f=unit(base,'none',id),t=unit(),s=battle(f,t);f.hp=60;assert.deepEqual(mugicCatalog[id],m);
 if(pos(id)===1)mark(t,'seal',1);if(pos(id)===2)mark(f,'seal',1);if(pos(id)===5)mark(t,'fatigue');
 assert.equal(mugicBlockers(f,t,s).length,0);act(s,'mugic');assert.equal(f.charges,2-m.cost+(pos(id)===7?1:0));
 switch(pos(id)){
 case 0:assert.equal(t.sealTurns,3);break;
 case 1:assert.equal(t.hp,100-m.effects[0].value);assert.equal(t.rupture,4);break;
 case 2:assert.equal(f.hp,70);assert.equal(f.sealTurns,0);break;
 case 3:assert.equal(f.hp,71);assert.equal(f.recoveryTurns,2);break;
 case 4:assert.equal(f.barrier,11);break;
 case 5:assert.equal(t.hp,100-m.effects[0].value);assert.equal(t.sealTurns,2);break;
 case 6:assert.equal(f[m.effects[0].stat],92);assert.equal(f.hp,66);break;
 case 7:assert.equal(t.charges,1);assert.equal(t.hp,100-m.effects[1].value);break;
 default:assert.fail(id);
 }
 const u=unit(base,'none',id),v=unit(),b=battle(u,v);u.charges=0;assert(!playHuman(b,0,'mugic',attacks));assert.equal(b.turn,1);console.log('PASS',id);
}
for(const [id,l] of Object.entries(L)){
 const f=unit({...base,elements:[element(id)]}),t=unit({...base,elements:[]});if(pos(id)===2){mark(f,'seal',1);mark(f,'fatigue');f.fear=2}
 const s=battle(f,t,'p26-pulse',id);assert.deepEqual(arenaCatalog[id],l);assert(!enterArena(s,id));
 switch(pos(id)){
 case 0:assert.equal(f.sealTurns,0);assert.equal(t.sealTurns,2);break;
 case 1:mark(t,'seal',1);assert.equal(damageFor({damage:5,elementalDamage:{[element(id)]:5}},f,t,s),16);break;
 case 2:assert.equal(f.sealTurns+f.fatigueTurns+f.fear,0);assert.equal(effectiveStat(f,l.stats[0].stat,s),87);break;
 case 3:assert.equal(f.barrier,6);assert.equal(f.recovery,3);break;
 case 4:{const b=battle(t,f,'p26-pulse',id);act(b,'p26-pulse');assert.equal(t.hp,97);break}
 case 5:assert.equal(magicCost({cost:2},f,t,s),1);assert.equal(magicCost({cost:2},t,f,s),2);break;
 case 6:assert.equal(t.fatigueTurns,2);assert.equal(damageFor(pulse,f,t,s),16);break;
 case 7:mark(f,'recovery');f.hp=80;assert.equal(damageFor(pulse,t,f,s),12);act(s,'defend');assert.equal(f.hp,86);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
// Seal blocks the legacy heal, scripted heal, drain, passive and recovery.
// It expires after affected actions; positive recovery remains active.
{
 const f=unit(base,'none','heal'),t=unit(),s=battle(f,t);f.hp=50;mark(f,'seal',1,2);mark(f,'recovery',7,3);
 assert.equal(healingAmount(f,20),0);act(s,'mugic');assert.equal(f.hp,50);assert.equal(f.sealTurns,1);act(s,'defend');act(s,'discard:0');assert.equal(f.hp,50);assert.equal(f.sealTurns,0);assert.equal(f.recoveryTurns,1);act(s,'defend');act(s,'defend');assert.equal(f.hp,57);
 const u=unit(),v=unit(),b=battle(u,v,'p35-attack-terra-1');u.hp=50;mark(u,'seal',1);act(b,'p35-attack-terra-1');assert.equal(u.hp,50);
 const x=unit(C[0]),y=unit(),z=battle(y,x,'p37-attack-terra-1');act(z,'p37-attack-terra-1');assert.equal(x.sealTurns,0);
 const a=unit(base,'none','p37-magic-terra-3'),r=unit(),q=battle(a,r);a.hp=60;mark(a,'seal',1);mark(a,'recovery',4,2);act(q,'mugic');assert.equal(a.hp,74);assert.equal(a.sealTurns,0);assert.equal(a.recoveryTurns,1);
}
let seed=37;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,pick=a=>a[Math.floor(rand()*a.length)];
for(let i=0;i<120;i++){
 const f=unit(pick(C),pick(Object.keys(G)),pick(Object.keys(M))),t=unit(pick(allC),pick(Object.keys(gearCatalog)),pick(Object.keys(mugicCatalog))),s=battle(f,t,pick(Object.keys(A)),pick(Object.keys(arenaCatalog)));
 s.deckLists={player:buildDeck(attacks,[f],[s.field],12,rand),enemy:buildDeck(attacks,[t],[s.field],12,rand)};assert.equal(new Set(s.deckLists.player).size,12);assert(s.deckLists.player.filter(id=>!attacks[id].conditions?.length).length>=4);initDecks(s,attacks);
 for(let step=0;step<40&&!s.over;step++){
  if(s.combatSide===1)act(s,chooseBotAction(s,attacks));
  else{const options=s.decks.player.hand.filter(id=>!blockers(attacks[id],f,t,s,id).length);if(!mugicBlockers(f,t,s).length)options.push('mugic');options.push('defend','discard:0');act(s,pick(options))}
  for(const u of [f,t])assert(Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max&&u.charges>=0&&u.barrier>=0&&u.barrier<=20&&u.sealTurns>=0);
 }
}
const counts={creatures:allC.length,attacks:Object.keys(attacks).length,equipment:Object.keys(gearCatalog).filter(k=>!k.startsWith("p38-")).length-1,magic:Object.keys(mugicCatalog).filter(k=>!k.startsWith("p38-")).length,locations:Object.keys(arenaCatalog).filter(k=>!k.startsWith("p38-")).length};assert.deepEqual(counts,{creatures:139,attacks:159,equipment:135,magic:133,locations:131});console.log('PASS 160 cards and 120 mixed duels',counts,'TOTAL 697');
