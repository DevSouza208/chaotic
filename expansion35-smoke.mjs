import assert from 'node:assert/strict';
import {creatures35 as C,attacks35 as A,gear35 as G,magic35 as M,locations35 as L} from './expansion35.js';
import {creatures34,attacks34} from './expansion34.js';
import {creatures33,attacks33} from './expansion33.js';
import {creatures32,attacks32} from './expansion32.js';
import {expansionCreatures,expansionAttacks} from './expansion31.js';
import {originalCreatures} from './original-creatures.js';
import {originalAttacks} from './original-attacks.js';
import {creatures,attacks as legacy} from './catalog.js';
import {gearCatalog,mugicCatalog,arenaCatalog} from './equipment.js?v=35';
import {fighter,createBattle,enterArena,damageFor,playHuman,blockers,mugicBlockers,effectiveStat,magicCost,passive,initDecks,chooseBotAction} from './engine.js?v=35';
const allC=[...originalCreatures,...expansionCreatures,...creatures32,...creatures33,...creatures34,...C,...creatures],attacks={...originalAttacks,...expansionAttacks,...attacks32,...attacks33,...attacks34,...A,...legacy};
const base={name:'Teste',tribe:'Teste',energy:100,elements:['terra','fogo','ar','agua'],courage:80,power:80,wisdom:80,speed:80};
const unit=(c=base,g='none',m='heal')=>fighter(c,g,m);
const battle=(f=unit(),t=unit(),id='p26-pulse',field='city')=>{const s=createBattle(f,t,field);s.combatSide=0;s.deckLists={player:[id],enemy:['p26-pulse']};assert(enterArena(s,field));return s};
const act=(s,id)=>assert(playHuman(s,s.combatSide,id,attacks),id);
const pos=id=>Number(id.split('-').at(-1))-1,element=id=>id.split('-').at(-2);
const pulse=attacks['p26-pulse'];
const mark=(f,key,value=4,turns=2)=>{f[key]=value;f[key+'Turns']=turns};
const ids=[...C.map(c=>c.id),...Object.keys(A),...Object.keys(G),...Object.keys(M),...Object.keys(L)];assert.equal(ids.length,100);assert.equal(new Set(ids).size,100);
const names=[...allC.map(x=>x.name),...Object.values(attacks).map(x=>x.name),...Object.values(gearCatalog).map(x=>x.name),...Object.values(mugicCatalog).map(x=>x.name),...Object.values(arenaCatalog).map(x=>x.name)];
for(const name of [...C.map(x=>x.name),...Object.values(A).map(x=>x.name),...Object.values(G).map(x=>x.name),...Object.values(M).map(x=>x.name),...Object.values(L).map(x=>x.name)])assert.equal(names.filter(x=>x===name).length,1,name);
for(const c of C){
 const f=unit(c),t=unit(),s=battle(f,t);
 switch(pos(c.id)){
 case 0:{const b=battle(t,f);act(b,'p26-pulse');assert.equal(t.hp,100-c.passives[0].value);break}
 case 1:assert.equal(magicCost({cost:2},f,t,s),1);assert.equal(magicCost({cost:1},f,t,s),1);break;
 case 2:{assert.equal(f.barrier,5);const b=battle(t,f);act(b,'p26-pulse');assert.equal(f.barrier,0);assert.equal(t.hp,96);break}
 case 3:f.hp-=10;f.fear=2;assert.equal(f.charges,3);act(s,'defend');assert.equal(f.hp,f.max-7);break;
 case 4:assert.equal(passive(f,'ruptureImmune'),1);mark(t,'corrosion');assert.equal(damageFor(pulse,f,t,s),19);break;
 default:assert.fail(c.id);
 }console.log('PASS',c.id);
}
for(const [id,a] of Object.entries(A)){
 const f=unit(),t=unit(),s=battle(f,t,id);f.hp=60;if(pos(id)===3)f.fear=2;
 const dealt=damageFor(a,f,t,s);
 assert.equal(blockers(a,f,t,s,id).length,0);act(s,id);assert.equal(t.hp,100-dealt);
 switch(pos(id)){
 case 0:assert.equal(f.hp,60+Math.floor(dealt*.5));break;
 case 1:assert.equal(f.charges,1);assert.equal(t.rupture,3);assert.equal(t.ruptureTurns,2);break;
 case 2:assert.equal(f.charges,3);assert.equal(t.charges,1);assert.equal(f.cooldowns[id],3);break;
 case 3:assert.equal(f.fear,0);assert.equal(f.hp,60+Math.floor(dealt*.4));break;
 case 4:assert.equal(f.barrier,6);assert.equal(f[a.effects[1].stat],85);assert.equal(f.cooldowns[id],2);break;
 default:assert.fail(id);
 }
 if(a.conditions.length){const u=unit(),v=unit(),b=battle(u,v,id);const [k]=a.conditions[0];if(k==='element')u.elements=[];if(k==='charges')u.charges=0;if(k==='enemyCharges')v.charges=0;if(k==='fear')u.fear=0;assert(!playHuman(b,0,id,attacks));assert.equal(v.hp,100);assert.equal(b.turn,1)}
 console.log('PASS',id);
}
for(const [id,g] of Object.entries(G)){
 const f=unit(base,id),t=unit(),s=battle(f,t);assert.deepEqual(gearCatalog[id],g);
 switch(pos(id)){
 case 0:{const b=battle(t,f);act(b,'p26-pulse');assert.equal(t.hp,100-g.passives[0].value);break}
 case 1:assert.equal(magicCost({cost:2},f,t,s),1);break;
 case 2:{assert.equal(f.barrier,5);const b=battle(t,f);act(b,'p26-pulse');assert.equal(t.hp,97);break}
 case 3:assert.equal(f.charges,3);for(const k of Object.keys(g.stats))assert.equal(f[k],87);break;
 case 4:assert.equal(damageFor({damage:6,elementalDamage:{[element(id)]:10}},t,f,s),16-g.resistance[element(id)]);mark(t,'rupture');assert.equal(damageFor(pulse,f,t,s),21);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,m] of Object.entries(M)){
 const f=unit(base,'none',id),t=unit(),s=battle(f,t);f.hp=60;if(pos(id)===3){f.fear=2;mark(f,'corrosion');mark(f,'rupture')}
 assert.equal(mugicBlockers(f,t,s).length,0);act(s,'mugic');assert.equal(f.charges,2-m.cost+(pos(id)===2?1:0));
 switch(pos(id)){
 case 0:assert.equal(f.hp,60+m.effects[0].value);assert.equal(f.barrier,5);break;
 case 1:assert.equal(t.hp,100-m.effects[0].value);assert.equal(t.magicLock,2);break;
 case 2:assert.equal(t.charges,1);assert.equal(t.hp,95);break;
 case 3:assert.equal(f.fear+f.corrosionTurns+f.ruptureTurns,0);assert.equal(f.barrier,8);break;
 case 4:assert.equal(t.hp,100-m.effects[0].value);assert.equal(t.rupture,4);break;
 default:assert.fail(id);
 }
 const u=unit(base,'none',id),v=unit(),b=battle(u,v);u.charges=0;assert(!playHuman(b,0,'mugic',attacks));assert.equal(b.turn,1);
 console.log('PASS',id);
}
for(const [id,l] of Object.entries(L)){
 const f=unit({...base,elements:[element(id)]}),t=unit({...base,elements:[]}),s=battle(f,t,'p26-pulse',id);assert.deepEqual(arenaCatalog[id],l);assert(!enterArena(s,id));
 switch(pos(id)){
 case 0:{const b=battle(t,f,'p26-pulse',id);act(b,'p26-pulse');assert.equal(t.hp,100-l.rules[0].value);break}
 case 1:assert.equal(magicCost({cost:2},f,t,s),1);assert.equal(magicCost({cost:2},t,f,s),2);break;
 case 2:{assert.equal(f.barrier,5);const b=battle(t,f,'p26-pulse',id);act(b,'p26-pulse');assert.equal(t.hp,98);break}
 case 3:assert.equal(f.charges,3);assert.equal(effectiveStat(f,l.stats[0].stat,s),88);break;
 case 4:mark(t,'corrosion');assert.equal(damageFor({damage:5,elementalDamage:{[element(id)]:5}},f,t,s),13+l.bonus[element(id)]);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
// Real lost energy and shield absorption, overkill, heal cap, retaliation nonlethal.
{
 const id='p35-attack-terra-1',f=unit(),t=unit();f.hp=50;t.barrier=20;
 const s=battle(f,t,id);const damage=damageFor(A[id],f,t,s);assert.equal(damage,1);act(s,id);assert.equal(f.hp,50);
 const u=unit(),v=unit();u.hp=50;v.hp=3;const b=battle(u,v,id);act(b,id);assert.equal(u.hp,51);assert.equal(v.hp,0);
 const x=unit(),y=unit(C[0]);x.hp=2;const z=battle(x,y);act(z,'p26-pulse');assert.equal(x.hp,1);assert(!z.over);
 const w=unit(),q=unit(C[0]);q.barrier=20;const r=battle(w,q);act(r,'p26-pulse');assert.equal(w.hp,100);
 const j=unit(),k=unit(C[0]);k.hp=1;const dead=battle(j,k);act(dead,'p26-pulse');assert.equal(j.hp,100);
}
// Transfer cannot generate charge from a defeated target or bypass the cost.
{
 const f=unit(),t=unit();t.hp=1;const s=battle(f,t,'p35-attack-terra-3');act(s,'p35-attack-terra-3');assert.equal(f.charges,2);assert.equal(t.charges,2);
 const g=unit(C[1],'p35-gear-terra-2','p35-magic-terra-1'),h=unit(),b=battle(g,h,'p26-pulse','p35-field-terra-2');assert.equal(magicCost(mugicCatalog[g.mugic],g,h,b),1);act(b,'mugic');assert.equal(g.charges,1);
}
let seed=35;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,pick=a=>a[Math.floor(rand()*a.length)];
for(let i=0;i<100;i++){
 const f=unit(pick(C),pick(Object.keys(G)),pick(Object.keys(M))),t=unit(pick(allC),pick(Object.keys(gearCatalog)),pick(Object.keys(mugicCatalog))),s=battle(f,t,pick(Object.keys(A)),pick(Object.keys(arenaCatalog)));
 s.deckLists={player:Object.keys(A),enemy:Array.from({length:12},()=>pick(Object.keys(attacks)))};initDecks(s,attacks);
 for(let step=0;step<40&&!s.over;step++){
  if(s.combatSide===1)act(s,chooseBotAction(s,attacks));
  else{const options=s.decks.player.hand.filter(id=>!blockers(attacks[id],f,t,s,id).length);if(!mugicBlockers(f,t,s).length)options.push('mugic');options.push('defend','discard:0');act(s,pick(options))}
  for(const u of [f,t])assert(Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max&&u.charges>=0&&u.barrier>=0&&u.barrier<=20);
 }
}
const counts={creatures:allC.length,attacks:Object.keys(attacks).length,equipment:Object.keys(gearCatalog).filter(k=>!/^p(36|37|38)-/.test(k)).length-1,magic:Object.keys(mugicCatalog).filter(k=>!/^p(36|37|38)-/.test(k)).length,locations:Object.keys(arenaCatalog).filter(k=>!/^p(36|37|38)-/.test(k)).length};assert.deepEqual(counts,{creatures:91,attacks:111,equipment:87,magic:85,locations:83});console.log('PASS 100 cards and 100 mixed duels',counts,'TOTAL 457');
