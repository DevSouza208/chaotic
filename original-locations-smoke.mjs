import assert from 'node:assert/strict';
import {originalLocations} from './original-locations.js';
import {arenaCatalog,mugicCatalog,gearCatalog} from './equipment.js?v=30';
import {originalAttacks} from './original-attacks.js';
import {originalCreatures} from './original-creatures.js';
import {creatures,attacks} from './catalog.js';
import {fighter,createBattle,enterArena,effectiveStat,magicCost,mugicBlockers,damageFor,blockers,playHuman} from './engine.js?v=30';
const unit={name:'Unidade',tribe:'Teste',energy:100,elements:['fogo','ar','agua','terra'],courage:80,power:80,wisdom:90,speed:75};
const make=(c=unit,gear='none',magic='heal')=>fighter(c,gear,magic);
function match(id,f=make(),t=make()){const s=createBattle(f,t,'city');s.combatSide=0;s.deckLists={player:['p26-pulse'],enemy:['p26-pulse']};assert(enterArena(s,id));return s}
const pulse=originalAttacks['p26-pulse'];
function run(id,fn){fn(id);console.log('PASS',id)}
assert.equal(Object.keys(originalLocations).length,12);for(const id in originalLocations)assert.deepEqual(arenaCatalog[id],originalLocations[id]);
run('p30-storm-node',id=>{const f=make(),t=make({...unit,elements:[],speed:75}),s=match(id,f,t);assert.equal(effectiveStat(f,'speed',s),87);assert.equal(effectiveStat(t,'speed',s),75);assert.equal(damageFor({damage:5,elementalDamage:{ar:5}},f,t,s),17);assert.equal(blockers({conditions:[['speed',85]]},f,t,s,'probe').length,0);assert.equal(f.speed,75);assert(!enterArena(s,'city'));s.arenaEntered=false;assert(enterArena(s,'city'));assert.equal(effectiveStat(f,'speed',s),75);assert.equal(blockers({conditions:[['speed',85]]},f,t,s,'probe').length,1)});
run('p30-ember-kiln',id=>{const f=make({...unit,elements:['ar']}),t=make(),s=match(id,f,t);f.hp=3;assert(playHuman(s,0,'discard:0',originalAttacks));assert.equal(f.hp,1);assert.equal(s.over,false);assert(playHuman(s,1,'defend',originalAttacks));assert.equal(t.hp,100);assert.equal(damageFor({damage:0,elementalDamage:{fogo:5}},t,f,s),12)});
run('p30-spring',id=>{const f=make(),t=make({...unit,elements:['ar']}),s=match(id,f,t);f.hp=93;t.hp=80;assert(playHuman(s,0,'defend',originalAttacks));assert.equal(f.hp,97);assert(playHuman(s,1,'defend',originalAttacks));assert.equal(t.hp,80);assert(playHuman(s,0,'discard:0',originalAttacks));assert.equal(f.hp,100)});
run('p30-basalt-vault',id=>{const f=make(),t=make({...unit,elements:['ar']}),s=match(id,f,t);assert.equal(damageFor(pulse,t,f,s),10);assert.equal(damageFor(pulse,f,t,s),14);assert.equal(damageFor({damage:0,elementalDamage:{terra:5}},f,t,s),11)});
run('p30-zero-frequency',id=>{const f=make(unit,'none','p29-precision'),t=make(),s=match(id,f,t);assert.equal(magicCost(mugicCatalog[f.mugic],f,t,s),2);f.charges=1;assert(mugicBlockers(f,t,s).length);assert(!playHuman(s,0,'mugic',originalAttacks));assert.equal(f.charges,1);f.charges=2;assert(playHuman(s,0,'mugic',originalAttacks));assert.equal(f.charges,0)});
run('p30-resonance',id=>{const f=make(unit,'none','p29-silence'),t=make(),s=match(id,f,t);assert.equal(magicCost(mugicCatalog[f.mugic],f,t,s),1);assert.equal(magicCost(mugicCatalog.heal,f,t,s),1);f.charges=1;assert(playHuman(s,0,'mugic',originalAttacks));assert.equal(f.charges,0);f.wisdom=89;assert.equal(magicCost(mugicCatalog[f.mugic],f,t,s),2)});
run('p30-echo-chamber',id=>{const f=make(),t=make(),s=match(id,f,t);assert.equal(f.charges,3);assert.equal(t.charges,3);assert(!enterArena(s,id));assert.equal(f.charges,3);s.arenaEntered=false;assert(enterArena(s,id));assert.equal(f.charges,4);assert.equal(t.charges,4)});
run('p30-quiet-dome',id=>{const f=make(),t=make();f.fear=3;t.fear=1;match(id,f,t);assert.equal(f.fear,0);assert.equal(t.fear,0)});
run('p30-dread-rift',id=>{const f=make(),t=make({...unit,passives:[{type:'fearImmune',value:1}]});const s=match(id,f,t);assert.equal(f.fear,2);assert.equal(t.fear,0);assert(playHuman(s,0,'discard:0',originalAttacks));assert.equal(f.fear,1)});
run('p30-prism',id=>{const f=make(),t=make({...unit,elements:['terra']}),s=match(id,f,t);assert.equal(damageFor(pulse,f,t,s),17);assert.equal(damageFor(pulse,t,f,s),14)});
run('p30-frost-plateau',id=>{const f=make(),t=make({...unit,elements:['fogo'],speed:10}),s=match(id,f,t);assert.equal(effectiveStat(f,'power',s),90);assert.equal(effectiveStat(f,'speed',s),60);assert.equal(effectiveStat(t,'speed',s),0);assert.equal(effectiveStat(t,'power',s),80);assert.equal(f.power,80);assert.equal(blockers({conditions:[['power',90]]},f,t,s,'probe').length,0)});
run('p30-low-gravity',id=>{const f=make(),t=make(unit,'p28-guard'),s=match(id,f,t);assert.equal(damageFor(pulse,f,t,s,false),14);s.combatSide=1;assert(playHuman(s,1,'defend',originalAttacks));assert.equal(damageFor(pulse,f,t,s,true),0);assert(playHuman(s,0,'p26-pulse',originalAttacks));assert.equal(t.hp,100)});
const count={criaturas:creatures.length+originalCreatures.length,ataques:Object.keys({...attacks,...originalAttacks}).length,equipamentos:Object.keys(gearCatalog).length-1,magias:Object.keys(mugicCatalog).length,locais:Object.keys(arenaCatalog).length};
console.log('TOTAL',count,Object.values(count).reduce((a,b)=>a+b,0));
