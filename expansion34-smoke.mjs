import assert from 'node:assert/strict';
import {creatures34 as C,attacks34 as A,gear34 as G,magic34 as M,locations34 as L} from './expansion34.js';
import {creatures33,attacks33} from './expansion33.js';
import {creatures32,attacks32} from './expansion32.js';
import {expansionCreatures,expansionAttacks} from './expansion31.js';
import {originalCreatures} from './original-creatures.js';
import {originalAttacks} from './original-attacks.js';
import {creatures,attacks as legacy} from './catalog.js';
import {gearCatalog,mugicCatalog,arenaCatalog} from './equipment.js?v=34';
import {fighter,createBattle,enterArena,damageFor,playHuman,blockers,mugicBlockers,effectiveStat,passive,initDecks,chooseBotAction} from './engine.js?v=34';
const fullCreatures=[...originalCreatures,...expansionCreatures,...creatures32,...creatures33,...C,...creatures],attacks={...originalAttacks,...expansionAttacks,...attacks32,...attacks33,...A,...legacy};
const base={name:'Teste',tribe:'Teste',energy:100,elements:['terra','fogo','ar','agua'],courage:80,power:80,wisdom:80,speed:80};
const unit=(c=base,g='none',m='heal')=>fighter(c,g,m);
function battle(f=unit(),t=unit(),id='p26-pulse',field='city'){const s=createBattle(f,t,field);s.combatSide=0;s.deckLists={player:[id],enemy:['p26-pulse']};assert(enterArena(s,field));return s}
const act=(s,id)=>assert(playHuman(s,s.combatSide,id,attacks),id);
const pos=id=>Number(id.split('-').at(-1))-1;
const element=id=>id.split('-').at(-2);
const pulse=attacks['p26-pulse'];
const mark=(f,key,value=4,turns=2)=>{f[key]=value;f[key+'Turns']=turns};
const allIds=[...C.map(x=>x.id),...Object.keys(A),...Object.keys(G),...Object.keys(M),...Object.keys(L)];assert.equal(allIds.length,80);assert.equal(new Set(allIds).size,80);
const labels=[...fullCreatures.map(x=>x.name),...Object.values(attacks).map(x=>x.name),...Object.values(gearCatalog).map(x=>x.name),...Object.values(mugicCatalog).map(x=>x.name),...Object.values(arenaCatalog).map(x=>x.name)];
for(const name of [...C.map(x=>x.name),...Object.values(A).map(x=>x.name),...Object.values(G).map(x=>x.name),...Object.values(M).map(x=>x.name),...Object.values(L).map(x=>x.name)])assert.equal(labels.filter(x=>x===name).length,1,name);
for(const c of C){
 const f=unit(c),t=unit(),s=battle(f,t);
 switch(pos(c.id)){
 case 0:assert.equal(f.barrier,c.passives[0].value);assert.equal(damageFor(pulse,t,f,s),12-f.barrier);break;
 case 1:mark(t,'rupture');assert.equal(damageFor(pulse,f,t,s),23);break;
 case 2:assert.equal(f.charges,3);f.hp-=10;f.barrier=5;act(s,'defend');assert.equal(f.hp,f.max-7);break;
 case 3:assert.equal(passive(f,'corrosionImmune'),1);f.hp=Math.floor(f.max*.35);assert.equal(damageFor(pulse,f,t,s),20);break;
 default:assert.fail(c.id);
 }
 console.log('PASS',c.id);
}
for(const [id,a] of Object.entries(A)){
 const f=unit(),t=unit(),s=battle(f,t,id);f.hp=80;
 if(pos(id)===2){assert(blockers(a,f,t,s,id).length);assert(!playHuman(s,0,id,attacks));mark(t,'corrosion')}
 assert.equal(blockers(a,f,t,s,id).length,0);const damage=damageFor(a,f,t,s);act(s,id);assert.equal(t.hp,100-damage);
 switch(pos(id)){
 case 0:assert.equal(damage,a.damage+a.elementalDamage[element(id)]);assert.equal(f.barrier,5);assert.equal(f.cooldowns[id],2);break;
 case 1:assert.equal(t.rupture,3);assert.equal(t.ruptureTurns,2);break;
 case 2:assert.equal(f.hp,86);break;
 case 3:assert.equal(t.corrosion,a.effects[0].value);assert.equal(t.corrosionTurns,2);assert.equal(t[a.effects[1].stat],75);break;
 default:assert.fail(id);
 }
 if(a.conditions.length){const u=unit(),v=unit(),b=battle(u,v,id);const [k,value]=a.conditions[0];if(k==='element')u.elements=[];if(k==='enemyCorrosion')v.corrosionTurns=0;if(k!=='element'&&k!=='enemyCorrosion')u[k]=value-1;assert(!playHuman(b,0,id,attacks));assert.equal(v.hp,100);assert.equal(b.turn,1)}
 console.log('PASS',id);
}
for(const [id,g] of Object.entries(G)){
 const f=unit(base,id),t=unit(),s=battle(f,t);assert.deepEqual(gearCatalog[id],g);
 switch(pos(id)){
 case 0:assert.equal(f.barrier,g.passives[0].value);for(const [k,v] of Object.entries(g.stats))assert.equal(f[k],80+v);break;
 case 1:assert.equal(passive(f,'ruptureImmune'),1);assert.equal(damageFor({damage:6,elementalDamage:{[element(id)]:10}},t,f,s),16-g.resistance[element(id)]);break;
 case 2:assert.equal(f.charges,3);mark(t,'corrosion');assert.equal(damageFor(pulse,f,t,s),17);break;
 case 3:assert.equal(damageFor({damage:7,elementalDamage:{[element(id)]:6}},f,t,s),13+g.elementBonus[element(id)]);f.barrier=4;assert.equal(damageFor(pulse,t,f,s),8);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,m] of Object.entries(M)){
 const f=unit(base,'none',id),t=unit(),s=battle(f,t);f.hp=60;assert.deepEqual(mugicCatalog[id],m);
 if(m.conditions?.length){assert(mugicBlockers(f,t,s).length);assert(!playHuman(s,0,'mugic',attacks))}
 if(pos(id)===2){f.fear=3;mark(f,'corrosion');mark(f,'rupture')}
 if(pos(id)===3)mark(t,'rupture');
 assert.equal(mugicBlockers(f,t,s).length,0);act(s,'mugic');assert.equal(f.charges,2-m.cost);
 switch(pos(id)){
 case 0:assert.equal(f.barrier,m.effects[0].value);assert.equal(f.hp,65);break;
 case 1:assert.equal(t.hp,100-m.effects[0].value);assert.equal(t.corrosion,3);assert.equal(t.corrosionTurns,2);break;
 case 2:assert.equal(f.hp,69);assert.equal(f.fear+f.corrosionTurns+f.ruptureTurns,0);break;
 case 3:assert.equal(t.hp,100-m.effects[0].value);assert.equal(t.charges,1);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
for(const [id,l] of Object.entries(L)){
 const f=unit({...base,elements:[element(id)]}),op=l.rules.find(x=>['entryCorrosion','entryRupture'].includes(x.type))?.condition.element,t=unit({...base,elements:[op||'none']});if(pos(id)===3){f.fear=2;mark(f,'corrosion');mark(f,'rupture')}
 const s=battle(f,t,'p26-pulse',id);assert.deepEqual(arenaCatalog[id],l);assert(!enterArena(s,id));
 switch(pos(id)){
 case 0:assert.equal(f.barrier,4);assert.equal(t.barrier,0);assert.equal(damageFor({damage:5,elementalDamage:{[element(id)]:5}},f,t,s),10+l.bonus[element(id)]);break;
 case 1:assert.equal(t.corrosion,3);assert.equal(t.corrosionTurns,2);f.hp=80;act(s,'defend');assert.equal(f.hp,82);break;
 case 2:assert.equal(effectiveStat(f,l.stats[0].stat,s),88);assert.equal(t.rupture,3);assert.equal(t.ruptureTurns,2);break;
 case 3:assert.equal(f.fear+f.corrosionTurns+f.ruptureTurns,0);mark(t,'rupture');assert.equal(damageFor(pulse,f,t,s),21);break;
 default:assert.fail(id);
 }console.log('PASS',id);
}
let seed=34;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,pick=a=>a[Math.floor(rand()*a.length)];
const allAttackIds=Object.keys(attacks),allGearIds=Object.keys(gearCatalog),allMagicIds=Object.keys(mugicCatalog),allFieldIds=Object.keys(arenaCatalog);
for(let i=0;i<80;i++){
 const f=unit(pick(C),pick(Object.keys(G)),pick(Object.keys(M))),t=unit(pick(fullCreatures),pick(allGearIds),pick(allMagicIds)),s=battle(f,t,pick(Object.keys(A)),pick(allFieldIds));
 s.deckLists={player:[...Object.keys(A),...Object.keys(attacks33)],enemy:Array.from({length:12},()=>pick(allAttackIds))};initDecks(s,attacks);
 for(let step=0;step<40&&!s.over;step++){
  if(s.combatSide===1)act(s,chooseBotAction(s,attacks));
  else{const options=s.decks.player.hand.filter(id=>!blockers(attacks[id],f,t,s,id).length);if(!mugicBlockers(f,t,s).length)options.push('mugic');options.push('defend','discard:0');act(s,pick(options))}
  for(const u of [f,t])assert(Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max&&Number.isFinite(u.barrier)&&u.barrier>=0&&u.barrier<=20&&u.corrosionTurns>=0&&u.ruptureTurns>=0&&u.charges>=0);
 }
}
const counts={creatures:fullCreatures.length,attacks:Object.keys(attacks).length,equipment:Object.keys(gearCatalog).filter(k=>!/^p(35|36|37|38)-/.test(k)).length-1,magic:Object.keys(mugicCatalog).filter(k=>!/^p(35|36|37|38)-/.test(k)).length,locations:Object.keys(arenaCatalog).filter(k=>!/^p(35|36|37|38)-/.test(k)).length};
assert.deepEqual(counts,{creatures:71,attacks:91,equipment:67,magic:65,locations:63});
console.log('PASS 80 cards and 80 mixed duels',counts,'TOTAL 357');
