import assert from 'node:assert/strict';
import {creatures33 as C,attacks33 as A,gear33 as G,magic33 as M,locations33 as L} from './expansion33.js';
import {creatures32,attacks32} from './expansion32.js';
import {expansionCreatures,expansionAttacks} from './expansion31.js';
import {originalCreatures} from './original-creatures.js';
import {originalAttacks} from './original-attacks.js';
import {creatures,attacks as legacy} from './catalog.js';
import {gearCatalog,mugicCatalog,arenaCatalog} from './equipment.js?v=33';
import {fighter,createBattle,enterArena,damageFor,playHuman,blockers,effectiveStat,passive} from './engine.js?v=33';
const allC=[...originalCreatures,...expansionCreatures,...creatures32,...C,...creatures],attacks={...originalAttacks,...expansionAttacks,...attacks32,...A,...legacy};
const base={name:'Alvo',tribe:'Teste',energy:100,elements:['terra','fogo','ar','agua'],courage:80,power:80,wisdom:80,speed:80};
const unit=(c=base,g='none',m='heal')=>fighter(c,g,m),pulse=attacks['p26-pulse'];
function battle(f=unit(),t=unit(),id='p26-pulse',field='city'){const s=createBattle(f,t,field);s.combatSide=0;s.deckLists={player:[id],enemy:['p26-pulse']};assert(enterArena(s,field));return s}
const act=(s,id)=>assert(playHuman(s,s.combatSide,id,attacks),id);
for(const c of C){const f=unit(c),t=unit(),s=battle(f,t);
 switch(c.id){
 case 'p33-azur':assert.equal(f.barrier,6);t.corrosionTurns=2;assert.equal(damageFor(pulse,f,t,s),17);break;
 case 'p33-gran':assert.equal(passive(f,'ruptureImmune'),1);assert.equal(damageFor(pulse,t,f,s),12);break;
 case 'p33-maia':assert.equal(f.charges,3);assert.equal(passive(f,'fearImmune'),1);break;
 case 'p33-ferron':assert.equal(passive(f,'corrosionImmune'),1);f.hp=25;assert.equal(damageFor(pulse,f,t,s),19);break;
 default:assert.fail(c.id);
 }}
for(const [id,a] of Object.entries(A)){const f=unit(),t=unit(),s=battle(f,t,id);
 if(id==='p33-torque')f.barrier=6;if(id==='p33-rescue'){f.hp=30;f.fear=2;f.corrosion=4;f.corrosionTurns=2}
 assert.equal(blockers(a,f,t,s,id).length,0);act(s,id);
 switch(id){
 case 'p33-rain':assert.equal(t.hp,91);assert.equal(t.corrosionTurns,3);assert.equal(t.speed,74);break;
 case 'p33-torque':assert.equal(t.hp,85);assert.equal(t.rupture,3);break;
 case 'p33-passage':assert.equal(t.hp,82);assert.equal(f.barrier,4);break;
 case 'p33-rescue':assert.equal(t.hp,88);assert.equal(f.barrier,7);assert.equal(f.fear+f.corrosionTurns,0);break;
 default:assert.fail(id);
 }}
for(const [id,g] of Object.entries(G)){const f=unit(base,id),t=unit(),s=battle(f,t);assert.deepEqual(gearCatalog[id],g);
 switch(id){
 case 'p33-filter':assert.equal(f.barrier,4);assert.equal(passive(f,'corrosionImmune'),1);break;
 case 'p33-buckle':assert.equal(f.max,106);t.ruptureTurns=1;assert.equal(damageFor(pulse,f,t,s),17);break;
 case 'p33-pendulum':assert.equal(f.speed,88);assert.equal(f.charges,3);break;
 case 'p33-lattice':assert.equal(f.barrier,3);assert.equal(damageFor(pulse,t,f,s),9);break;
 default:assert.fail(id);
 }}
for(const [id,m] of Object.entries(M)){const f=unit(base,'none',id),t=unit(),s=battle(f,t);f.hp=60;if(id==='p33-m-peal')t.barrier=10;if(id==='p33-m-acid'){t.ruptureTurns=2;t.rupture=3}if(id==='p33-m-chorus'){f.fear=2;f.corrosionTurns=2;f.corrosion=3}act(s,'mugic');assert.equal(f.charges,2-m.cost);
 switch(id){
 case 'p33-m-lull':assert.equal(f.hp,67);assert.equal(f.barrier,6);break;
 case 'p33-m-peal':assert.equal(t.barrier,0);assert.equal(t.rupture,3);break;
 case 'p33-m-chorus':assert.equal(f.hp,76);assert.equal(f.barrier,4);assert.equal(f.fear+f.corrosionTurns,0);break;
 case 'p33-m-acid':assert.equal(t.hp,90);assert.equal(t.corrosionTurns,2);break;
 default:assert.fail(id);
 }}
for(const [id,l] of Object.entries(L)){const f=unit(),t=unit({...base,elements:[]}),s=battle(f,t,'p26-pulse',id);assert(!enterArena(s,id));assert.deepEqual(arenaCatalog[id],l);
 switch(id){
 case 'p33-l-cobalt':assert.equal(f.barrier,4);assert.equal(effectiveStat(f,'wisdom',s),85);break;
 case 'p33-l-tungsten':assert.equal(effectiveStat(f,'power',s),85);assert.equal(damageFor(pulse,t,f,s),12);break;
 case 'p33-l-ion':assert.equal(f.charges,3);assert.equal(damageFor({damage:0,elementalDamage:{ar:8}},f,t,s),12);break;
 case 'p33-l-copper':assert.equal(f.barrier,4);assert.equal(t.corrosion,2);assert.equal(t.corrosionTurns,2);break;
 default:assert.fail(id);
 }}
const totals={creature:allC.length,attack:Object.keys(attacks).length,gear:Object.keys(gearCatalog).filter(k=>k!=='none'&&!/^p(34|35|36|37|38)-/.test(k)).length,mugic:Object.keys(mugicCatalog).filter(k=>!/^p(34|35|36|37|38)-/.test(k)).length,field:Object.keys(arenaCatalog).filter(k=>!/^p(34|35|36|37|38)-/.test(k)).length};assert.deepEqual(totals,{creature:55,attack:75,gear:51,mugic:49,field:47});console.log('PASS 20 cards',totals);
