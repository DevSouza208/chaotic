import assert from 'node:assert/strict';
import {creatures36 as C,attacks36 as A,gear36 as G,magic36 as M,locations36 as L} from './expansion36.js';
import {creatures35,attacks35} from './expansion35.js';
import {creatures34,attacks34} from './expansion34.js';
import {creatures33,attacks33} from './expansion33.js';
import {creatures32,attacks32} from './expansion32.js';
import {expansionCreatures,expansionAttacks} from './expansion31.js';
import {originalCreatures} from './original-creatures.js';
import {originalAttacks} from './original-attacks.js';
import {creatures,attacks as legacy} from './catalog.js';
import {gearCatalog,mugicCatalog,arenaCatalog} from './equipment.js?v=36';
import {fighter,createBattle,enterArena,damageFor,playHuman,blockers,mugicBlockers,effectiveStat,passive,initDecks,chooseBotAction} from './engine.js?v=36';
const allC=[...originalCreatures,...expansionCreatures,...creatures32,...creatures33,...creatures34,...creatures35,...C,...creatures],attacks={...originalAttacks,...expansionAttacks,...attacks32,...attacks33,...attacks34,...attacks35,...A,...legacy};
const base={name:'Teste',tribe:'Teste',energy:100,elements:['terra','fogo','ar','agua'],courage:80,power:80,wisdom:80,speed:80};
const unit=(c=base,g='none',m='heal')=>fighter(c,g,m),pulse=attacks['p26-pulse'];
const battle=(f=unit(),t=unit(),id='p26-pulse',field='city')=>{const s=createBattle(f,t,field);s.combatSide=0;s.deckLists={player:[id],enemy:['p26-pulse']};assert(enterArena(s,field));return s};
const act=(s,id)=>assert(playHuman(s,s.combatSide,id,attacks),id);
const pos=id=>Number(id.split('-').at(-1))-1,element=id=>id.split('-').at(-2);
const mark=(f,key,value=4,turns=2)=>{f[key]=value;f[key+'Turns']=turns};
const ids=[...C.map(x=>x.id),...Object.keys(A),...Object.keys(G),...Object.keys(M),...Object.keys(L)];
assert.equal(ids.length,80);assert.equal(new Set(ids).size,80);
const names=[...allC.map(x=>x.name),...Object.values(attacks).map(x=>x.name),...Object.values(gearCatalog).map(x=>x.name),...Object.values(mugicCatalog).map(x=>x.name),...Object.values(arenaCatalog).map(x=>x.name)];
for(const name of [...C.map(x=>x.name),...Object.values(A).map(x=>x.name),...Object.values(G).map(x=>x.name),...Object.values(M).map(x=>x.name),...Object.values(L).map(x=>x.name)])assert.equal(names.filter(x=>x===name).length,1,name);
for(const c of C){
 const f=unit(c),t=unit(),s=battle(f,t);
 switch(pos(c.id)){
 case 0:{assert.equal(damageFor(pulse,t,f,s),12);const b=battle(t,f,'p36-attack-terra-1');act(b,'p36-attack-terra-1');assert.equal(f.fatigueTurns,0);break}
 case 1:f.hp-=12;mark(f,'recovery');act(s,'defend');assert.equal(f.hp,f.max-5);assert.equal(f.recoveryTurns,1);break;
 case 2:mark(t,'fatigue');assert.equal(damageFor(pulse,f,t,s),19);break;
 case 3:assert.equal(f.barrier,5);mark(f,'recovery');assert.equal(damageFor(pulse,t,f,s),6);break;
 default:assert.fail(c.id);
 }console.log('PASS',c.id);
}
for(const [id,a] of Object.entries(A)){
 const f=unit(),t=unit(),s=battle(f,t,id);f.hp=70;
 if(pos(id)===2||pos(id)===3){assert(blockers(a,f,t,s,id).length);assert(!playHuman(s,0,id,attacks));mark(t,pos(id)===2?'recovery':'fatigue')}
 assert.equal(blockers(a,f,t,s,id).length,0);const damage=damageFor(a,f,t,s);act(s,id);assert.equal(t.hp,100-damage);
 switch(pos(id)){
 case 0:assert.equal(t.fatigue,5);assert.equal(t.fatigueTurns,2);assert.equal(damageFor(pulse,t,f,s),9);break;
 case 1:assert.equal(f.hp,74);assert.equal(f.recoveryTurns,1);assert.equal(f.cooldowns[id],2);break;
 case 2:assert.equal(t.recovery+t.recoveryTurns,0);break;
 case 3:assert.equal(t[a.effects[0].stat],74);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,g] of Object.entries(G)){
 const f=unit(base,id),t=unit(),s=battle(f,t);assert.deepEqual(gearCatalog[id],g);
 switch(pos(id)){
 case 0:{const b=battle(t,f,'p36-attack-terra-1');act(b,'p36-attack-terra-1');assert.equal(f.fatigueTurns,0);for(const k of Object.keys(g.stats))assert.equal(f[k],86);break}
 case 1:f.hp=70;mark(f,'recovery');act(s,'defend');assert.equal(f.hp,76);break;
 case 2:mark(t,'fatigue');assert.equal(damageFor(pulse,f,t,s),18);break;
 case 3:assert.equal(f.barrier,4);mark(f,'recovery');assert.equal(damageFor(pulse,t,f,s),8);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,m] of Object.entries(M)){
 const f=unit(base,'none',id),t=unit(),s=battle(f,t);f.hp=70;assert.deepEqual(mugicCatalog[id],m);
 if(m.conditions?.length){assert(mugicBlockers(f,t,s).length);assert(!playHuman(s,0,'mugic',attacks))}
 if(pos(id)===2)mark(t,'recovery');if(pos(id)===3){mark(f,'fatigue');mark(f,'corrosion');f.fear=2}
 assert.equal(mugicBlockers(f,t,s).length,0);act(s,'mugic');assert.equal(f.charges,1);
 switch(pos(id)){
 case 0:assert.equal(t.fatigue,m.effects[0].value);assert.equal(t.fatigueTurns,2);break;
 case 1:assert.equal(f.hp,70+m.effects[0].value);assert.equal(f.recoveryTurns,2);break;
 case 2:assert.equal(t.hp,100-m.effects[1].value);assert.equal(t.recoveryTurns,0);break;
 case 3:assert.equal(f.fear+f.fatigueTurns+f.corrosionTurns,0);assert.equal(f.hp,74);assert.equal(f.recoveryTurns,1);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,l] of Object.entries(L)){
 const f=unit({...base,elements:[element(id)]}),t=unit({...base,elements:[]}),s=battle(f,t,'p26-pulse',id);assert.deepEqual(arenaCatalog[id],l);assert(!enterArena(s,id));
 switch(pos(id)){
 case 0:assert.equal(f.fatigueTurns,0);assert.equal(t.fatigue,4);assert.equal(t.fatigueTurns,2);break;
 case 1:assert.equal(f.recovery,4);assert.equal(t.recoveryTurns,0);f.hp=80;act(s,'defend');assert.equal(f.hp,84);break;
 case 2:assert.equal(f.barrier,3);mark(t,'fatigue');assert.equal(damageFor(pulse,f,t,s),17);break;
 case 3:assert.equal(effectiveStat(f,l.stats[0].stat,s),86);mark(f,'recovery');assert.equal(damageFor(pulse,t,f,s),12);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
// Durations and interaction: no stacked fatigue, purge preserves recovery.
{
 const f=unit(),t=unit(),s=battle(f,t,'p36-attack-terra-1');act(s,'p36-attack-terra-1');assert.equal(t.fatigueTurns,2);act(s,'discard:0');assert.equal(t.fatigueTurns,1);act(s,'defend');act(s,'defend');assert.equal(t.fatigueTurns,0);assert.equal(t.fatigue,0);
 const u=unit(base,'none','p36-magic-terra-4'),v=unit(),b=battle(u,v);mark(u,'fatigue',5,2);mark(u,'recovery',7,3);u.hp=80;act(b,'mugic');assert.equal(u.fatigueTurns,0);assert.equal(u.hp,87);assert.equal(u.recovery,7);assert.equal(u.recoveryTurns,2);
 const x=unit(),y=unit(),z=battle(x,y,'p36-attack-terra-2');x.hp=99;act(z,'p36-attack-terra-2');assert.equal(x.hp,100);assert.equal(x.recoveryTurns,1);
}
let seed=36;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,pick=a=>a[Math.floor(rand()*a.length)];
for(let i=0;i<100;i++){
 const f=unit(pick(C),pick(Object.keys(G)),pick(Object.keys(M))),t=unit(pick(allC),pick(Object.keys(gearCatalog)),pick(Object.keys(mugicCatalog))),s=battle(f,t,pick(Object.keys(A)),pick(Object.keys(arenaCatalog)));
 s.deckLists={player:[...Object.keys(A),...Object.keys(attacks35)],enemy:Array.from({length:12},()=>pick(Object.keys(attacks)))};initDecks(s,attacks);
 for(let step=0;step<40&&!s.over;step++){
  if(s.combatSide===1)act(s,chooseBotAction(s,attacks));
  else{const options=s.decks.player.hand.filter(id=>!blockers(attacks[id],f,t,s,id).length);if(!mugicBlockers(f,t,s).length)options.push('mugic');options.push('defend','discard:0');act(s,pick(options))}
  for(const u of [f,t])assert(Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max&&u.charges>=0&&u.barrier>=0&&u.barrier<=20&&u.fatigueTurns>=0&&u.recoveryTurns>=0);
 }
}
const counts={creatures:allC.length,attacks:Object.keys(attacks).length,equipment:Object.keys(gearCatalog).filter(k=>!k.startsWith("p37-")).length-1,magic:Object.keys(mugicCatalog).filter(k=>!k.startsWith("p37-")).length,locations:Object.keys(arenaCatalog).filter(k=>!k.startsWith("p37-")).length};assert.deepEqual(counts,{creatures:107,attacks:127,equipment:103,magic:101,locations:99});console.log('PASS 80 cards and 100 mixed duels',counts,'TOTAL 537');
