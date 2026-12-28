import assert from 'node:assert/strict';
import {creatures32 as C,attacks32 as A,gear32 as G,magic32 as M,locations32 as L} from './expansion32.js';
import {expansionCreatures,expansionAttacks} from './expansion31.js';
import {originalCreatures} from './original-creatures.js';
import {originalAttacks} from './original-attacks.js';
import {creatures,attacks as legacy} from './catalog.js';
import {gearCatalog,mugicCatalog,arenaCatalog} from './equipment.js?v=32';
import {fighter,createBattle,enterArena,damageFor,playHuman,blockers,mugicBlockers,initDecks,chooseBotAction} from './engine.js?v=32';
const attacks={...originalAttacks,...expansionAttacks,...A,...legacy};
const pulse=attacks['p26-pulse'];
const base={name:'Teste',tribe:'Teste',energy:100,elements:['terra','fogo','ar','agua'],courage:80,power:80,wisdom:80,speed:80};
const unit=(c=base,g='none',m='heal')=>fighter(c,g,m);
const battle=(f=unit(),t=unit(),id='p26-pulse',field='city')=>{const s=createBattle(f,t,field);s.combatSide=0;s.deckLists={player:[id],enemy:['p26-pulse']};assert(enterArena(s,field));return s};
const act=(s,id)=>assert(playHuman(s,s.combatSide,id,attacks),id);
const ids=[...C.map(x=>x.id),...Object.keys(A),...Object.keys(G),...Object.keys(M),...Object.keys(L)];
assert.equal(ids.length,40);assert.equal(new Set(ids).size,40);
const mark=(f,type,value=4,duration=2)=>{f[type]=value;f[type+'Turns']=duration};
const unlock=(f,t,conditions)=>{for(const [k] of conditions||[]){if(k==='barrier')f.barrier=10;if(k==='enemyBarrier')t.barrier=20;if(k==='enemyCorrosion')mark(t,'corrosion');if(k==='enemyRupture')mark(t,'rupture');if(k==='ownStatus'){f.fear=2;mark(f,'corrosion');mark(f,'rupture')}}};
for(const c of C){
 const f=unit(c),t=unit(),s=battle(f,t);
 switch(c.id){
 case 'p32-mural':assert.equal(f.barrier,10);break;
 case 'p32-sarga':{const e=battle(t,f,'p32-corrosive');act(e,'p32-corrosive');assert.equal(f.corrosionTurns,0);break}
 case 'p32-veltr':mark(t,'rupture');assert.equal(damageFor(pulse,f,t,s),14+4+5);break;
 case 'p32-nere':assert.equal(f.barrier,7);assert.equal(f.charges,3);break;
 case 'p32-vost':mark(t,'corrosion');assert.equal(damageFor(pulse,f,t,s),20);break;
 case 'p32-arym':{const e=battle(t,f,'p32-fracture');act(e,'p32-fracture');assert.equal(f.ruptureTurns,0);break}
 case 'p32-cindra':f.barrier=5;assert.equal(damageFor(pulse,f,t,s),18);break;
 case 'p32-leumi':f.barrier=5;f.hp-=10;act(s,'defend');assert.equal(f.hp,f.max-7);break;
 default:assert.fail(c.id);
 }console.log('PASS',c.id);
}
for(const [id,a] of Object.entries(A)){
 const f=unit(),t=unit(),s=battle(f,t,id);f.hp=80;
 if(a.conditions.length){assert(blockers(a,f,t,s,id).length);assert(!playHuman(s,0,id,attacks));assert.equal(s.turn,1)}
 unlock(f,t,a.conditions);assert.equal(blockers(a,f,t,s,id).length,0);const expected=damageFor(a,f,t,s);act(s,id);assert.equal(t.hp,100-expected);
 switch(id){
 case 'p32-corrosive':assert.equal(t.corrosion,3);assert.equal(t.corrosionTurns,2);break;
 case 'p32-fracture':assert.equal(t.rupture,4);assert.equal(t.ruptureTurns,2);break;
 case 'p32-shell':assert.equal(f.barrier,8);assert.equal(f.cooldowns[id],2);break;
 case 'p32-scour':assert.equal(t.barrier,0);break;
 case 'p32-catalyst':assert.equal(t.corrosionTurns,2);assert.equal(t.corrosion,4);break;
 case 'p32-suture':assert.equal(f.fear+f.corrosionTurns+f.ruptureTurns,0);assert.equal(f.hp,85);break;
 case 'p32-surge':assert.equal(expected,25);break;
 case 'p32-fortify':assert.equal(f.barrier,15);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,g] of Object.entries(G)){
 assert.deepEqual(gearCatalog[id],g);const f=unit(base,id),t=unit(),s=battle(f,t);
 switch(id){
 case 'p32-onyx':assert.equal(f.barrier,8);break;
 case 'p32-alloy':{const e=battle(t,f,'p32-corrosive');act(e,'p32-corrosive');assert.equal(f.corrosionTurns,0);assert.equal(f.max,105);break}
 case 'p32-frame':{const e=battle(t,f,'p32-fracture');act(e,'p32-fracture');assert.equal(f.ruptureTurns,0);assert.equal(f.speed,86);break}
 case 'p32-lens':mark(t,'rupture');assert.equal(damageFor(pulse,f,t,s),23);break;
 case 'p32-vial':mark(t,'corrosion');assert.equal(damageFor(pulse,f,t,s),18);break;
 case 'p32-ring':assert.equal(f.barrier,5);assert.equal(f.charges,3);break;
 case 'p32-reflector':f.barrier=5;assert.equal(damageFor(pulse,t,f,s),6);break;
 case 'p32-repair':f.barrier=5;f.hp=80;act(s,'defend');assert.equal(f.hp,82);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,m] of Object.entries(M)){
 assert.deepEqual(mugicCatalog[id],m);const f=unit(base,'none',id),t=unit(),s=battle(f,t);f.hp=70;
 if(m.conditions.length){assert(mugicBlockers(f,t,s).length);assert(!playHuman(s,0,'mugic',attacks))}
 unlock(f,t,m.conditions);if(id==='p32-m-antidote'){f.fear=3;mark(f,'corrosion');mark(f,'rupture')}
 assert.equal(mugicBlockers(f,t,s).length,0);act(s,'mugic');assert.equal(f.charges,2-m.cost);
 switch(id){
 case 'p32-m-antidote':assert.equal(f.hp,78);assert.equal(f.fear+f.corrosionTurns+f.ruptureTurns,0);break;
 case 'p32-m-dome':assert.equal(f.barrier,12);break;
 case 'p32-m-rust':assert.equal(t.corrosion,5);assert.equal(t.corrosionTurns,3);break;
 case 'p32-m-crack':assert.equal(t.rupture,6);assert.equal(t.ruptureTurns,3);break;
 case 'p32-m-break':assert.equal(t.barrier,0);assert.equal(t.hp,92);break;
 case 'p32-m-repair':assert.equal(f.hp,84);assert.equal(f.barrier,15);break;
 case 'p32-m-purge':assert.equal(f.barrier,5);assert.equal(f.fear+f.corrosionTurns+f.ruptureTurns,0);break;
 case 'p32-m-react':assert.equal(t.hp,82);assert.equal(t.charges,1);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,l] of Object.entries(L)){
 assert.deepEqual(arenaCatalog[id],l);const f=unit(),t=unit({...base,elements:[]});
 if(id==='p32-l-sanctum'){mark(f,'rupture');mark(f,'corrosion');f.fear=2;f.magicLock=2}
 const s=battle(f,t,'p26-pulse',id);assert(!enterArena(s,id));
 switch(id){
 case 'p32-l-geode':assert.equal(f.barrier,6);assert.equal(t.barrier,0);break;
 case 'p32-l-bay':assert.equal(f.corrosionTurns,0);assert.equal(t.corrosion,3);break;
 case 'p32-l-rift':assert.equal(f.ruptureTurns,0);assert.equal(t.rupture,4);break;
 case 'p32-l-sanctum':assert.equal(f.fear+f.magicLock+f.corrosionTurns+f.ruptureTurns,0);break;
 case 'p32-l-dune':assert.equal(f.barrier,5);assert.equal(damageFor({damage:0,elementalDamage:{fogo:10}},f,t,s),13);break;
 case 'p32-l-glacier':assert.equal(f.barrier,5);mark(t,'corrosion');assert.equal(damageFor(pulse,f,t,s),16);break;
 case 'p32-l-terrace':mark(t,'rupture');assert.equal(damageFor(pulse,f,t,s),21);break;
 case 'p32-l-vault':f.barrier=5;f.hp=80;act(s,'defend');assert.equal(f.hp,82);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
// Preview does not consume shield, one hit consumes only its actual absorption.
{
 const f=unit(),t=unit();t.barrier=20;const s=battle(f,t);
 assert.equal(damageFor(pulse,f,t,s),0);assert.equal(t.barrier,20);act(s,'p26-pulse');assert.equal(t.barrier,6);assert.equal(t.hp,100);
 act(s,'discard:0');act(s,'p26-pulse');assert.equal(t.barrier,0);assert.equal(t.hp,92);
}
// Both shields compose; magic damage bypasses barrier.
{
 const g=Object.keys(gearCatalog).find(id=>gearCatalog[id].firstHitReduction>=5);assert(g);
 const f=unit(),t=unit(base,g);t.barrier=10;const s=battle(f,t);const reduction=gearCatalog[g].firstHitReduction;
 const before=damageFor(pulse,f,t,s,false,false,true);act(s,'p26-pulse');assert(t.gearShieldUsed);assert.equal(t.barrier,Math.max(0,10-before));assert.equal(t.hp,100-Math.max(0,before-10));assert(reduction>=5);
 const m=unit(base,'none','p32-m-react'),r=unit();r.barrier=15;mark(r,'corrosion');const b=battle(m,r);act(b,'mugic');assert.equal(r.barrier,15);assert.equal(r.hp,82);
}
// Corrosion ticks on discard, expires, is nonlethal, and rupture expires after affected actions.
{
 const f=unit(),t=unit(),s=battle(f,t,'p32-corrosive');act(s,'p32-corrosive');assert.equal(t.corrosionTurns,2);
 mark(t,'rupture',4,2);act(s,'discard:0');assert.equal(t.hp,88);assert.equal(t.corrosionTurns,1);assert.equal(t.ruptureTurns,1);
 act(s,'defend');t.hp=2;act(s,'defend');assert.equal(t.hp,1);assert.equal(t.corrosionTurns+t.ruptureTurns,0);assert(!s.over);
}
// Barrier cap and persistent unit status on field change.
{
 const f=unit(C[0],'p32-onyx','p32-m-dome'),t=unit(),s=battle(f,t);assert.equal(f.barrier,18);act(s,'mugic');assert.equal(f.barrier,20);s.arenaEntered=false;enterArena(s,'city');assert.equal(f.barrier,20);
}
// Mixed bot/manual matches, validate every action and serializable status state.
let seed=32;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const pick=a=>a[Math.floor(rnd()*a.length)];
for(let i=0;i<60;i++){
 const f=unit(pick(C),pick(Object.keys(G)),pick(Object.keys(M))),t=unit(pick([...C,...expansionCreatures]),pick(Object.keys(gearCatalog)),pick(Object.keys(mugicCatalog))),s=battle(f,t,'p32-corrosive',pick(Object.keys(L)));
 s.deckLists={player:[...Object.keys(A),...Object.keys(originalAttacks)],enemy:[...Object.keys(A),...Object.keys(expansionAttacks)]};initDecks(s,attacks);
 for(let turn=0;turn<50&&!s.over;turn++){
  if(s.combatSide===1)act(s,chooseBotAction(s,attacks));else{
   const options=s.decks.player.hand.filter(id=>!blockers(attacks[id],f,t,s,id).length);if(!mugicBlockers(f,t,s).length)options.push('mugic');options.push('defend','discard:0');act(s,pick(options));
  }
  for(const u of [f,t]){assert(Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max);assert(Number.isFinite(u.barrier)&&u.barrier>=0&&u.barrier<=20);assert(u.corrosionTurns>=0&&u.ruptureTurns>=0&&u.charges>=0)}
  const snapshot=JSON.parse(JSON.stringify(s));assert.equal(snapshot.player.barrier,f.barrier);assert.equal(snapshot.enemy.corrosionTurns,t.corrosionTurns);
 }
}
const totals={creatures:creatures.length+originalCreatures.length+expansionCreatures.length+C.length,attacks:Object.keys(attacks).length,equipment:Object.keys(gearCatalog).filter(k=>!/^p(33|34|35|36|37|38)-/.test(k)).length-1,magic:Object.keys(mugicCatalog).filter(k=>!/^p(33|34|35|36|37|38)-/.test(k)).length,locations:Object.keys(arenaCatalog).filter(k=>!/^p(33|34|35|36|37|38)-/.test(k)).length};
assert.deepEqual(totals,{creatures:51,attacks:71,equipment:47,magic:45,locations:43});
console.log('PASS 40 cards + 60 mixed duels',totals,'TOTAL',Object.values(totals).reduce((a,b)=>a+b,0));

