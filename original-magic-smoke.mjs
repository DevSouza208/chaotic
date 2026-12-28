import assert from 'node:assert/strict';
import {originalMagic} from './original-magic.js';
import {mugicCatalog,gearCatalog,arenaCatalog} from './equipment.js?v=29';
import {originalAttacks} from './original-attacks.js';
import {originalCreatures} from './original-creatures.js';
import {creatures,attacks} from './catalog.js';
import {fighter,createBattle,mugicBlockers,playHuman,damageFor,chooseBotAction,initDecks} from './engine.js?v=29';
const unit={name:'Unidade',tribe:'Teste',energy:100,elements:['agua','fogo','terra','ar'],courage:80,power:90,wisdom:85,speed:75};
const make=(magic='heal',gear='none',c=unit)=>fighter(c,gear,magic);
const matchup=(id,{gear='none',field='city',setup=()=>{}}={})=>{const f=make(id,gear),t=make(),s=createBattle(f,t,field);s.combatSide=0;s.deckLists={player:['p26-pulse'],enemy:['p26-pulse']};setup(f,t,s);return {f,t,s}};
const cast=(id,opts,verify)=>{const {f,t,s}=matchup(id,opts);const before=f.charges;assert.deepEqual(mugicBlockers(f,t,s),[]);assert(playHuman(s,0,'mugic',originalAttacks));assert.equal(f.charges,before-originalMagic[id].cost);assert.equal(s.combatSide,1);assert.equal(s.turn,2);verify(f,t,s);console.log('PASS',id);};
assert.equal(Object.keys(originalMagic).length,12);for(const id in originalMagic)assert.deepEqual(mugicCatalog[id],originalMagic[id]);
cast('p29-vital-weave',{setup:f=>f.hp=87},f=>assert.equal(f.hp,100));
cast('p29-breaknote',{},(_,t)=>{assert.equal(t.hp,84);assert.equal(t.lastDamage,16)});
cast('p29-serene',{setup:f=>{f.hp=70;f.fear=3}},f=>{assert.equal(f.hp,78);assert.equal(f.fear,0)});
cast('p29-pressure',{},(_,t)=>assert.equal(t.fear,2));
cast('p29-precision',{},f=>assert.equal(f.speed,93));
cast('p29-contain',{setup:(_,t)=>t.power=12},(_,t)=>assert.equal(t.power,0));
cast('p29-emergency',{setup:f=>f.hp=50},f=>assert.equal(f.hp,77));
cast('p29-embers',{field:'lava'},(_,t)=>{assert.equal(t.hp,74);assert.equal(t.lastDamage,26)});
cast('p29-embers',{},(_,t)=>assert.equal(t.hp,80));
cast('p29-interference',{setup:(_,t)=>t.charges=1},(_,t)=>assert.equal(t.charges,0));
cast('p29-impulse',{},(f,t,s)=>{assert.equal(f.boostTurns,2);assert.equal(damageFor(originalAttacks['p26-pulse'],f,t,s),21);s.combatSide=0;assert(playHuman(s,0,'p26-pulse',originalAttacks));assert.equal(f.boostTurns,1);s.combatSide=0;assert(playHuman(s,0,'p26-pulse',originalAttacks));assert.equal(f.boostTurns,0);assert.equal(damageFor(originalAttacks['p26-pulse'],f,t,s),14)});
cast('p29-mist',{field:'mist',setup:f=>f.hp=84},(f,t)=>{assert.equal(f.hp,94);assert.equal(t.speed,63)});
cast('p29-silence',{},(f,t,s)=>{assert.equal(t.magicLock,2);assert(mugicBlockers(t,f,s).length);assert(!playHuman(s,1,'mugic',originalAttacks));assert.equal(s.turn,2);assert(playHuman(s,1,'discard:0',originalAttacks));assert.equal(t.magicLock,1);s.combatSide=1;assert(playHuman(s,1,'defend',originalAttacks));assert.equal(t.magicLock,0);s.combatSide=1;assert(playHuman(s,1,'mugic',originalAttacks))});
const blocked=[
 ['p29-vital-weave',f=>f.elements=[]],['p29-breaknote',f=>f.power=84],['p29-serene',()=>{}],['p29-pressure',f=>f.courage=74],['p29-emergency',f=>f.hp=51],['p29-embers',f=>f.elements=['agua']],['p29-interference',(_,t)=>t.charges=0],['p29-mist',()=>{}],['p29-silence',f=>f.wisdom=79],['p29-precision',f=>f.charges=0],['p29-precision',f=>f.magicLock=1]
];
for(const [id,setup] of blocked){const {f,t,s}=matchup(id,{setup});const before=f.charges;assert(mugicBlockers(f,t,s).length,id);assert(!playHuman(s,0,'mugic',originalAttacks));assert.equal(f.charges,before);assert.equal(s.turn,1)}
{
 const {f,t,s}=matchup('p29-pressure');t.passives=[{type:'fearImmune',value:1}];assert(playHuman(s,0,'mugic',originalAttacks));assert.equal(t.fear,0);
}
{
 const {f,t,s}=matchup('p29-breaknote');t.gear='p28-veil';s.defending=1;assert(playHuman(s,0,'mugic',originalAttacks));assert.equal(t.hp,84);assert.equal(t.gearShieldUsed,false);
}
{
 const {f,t,s}=matchup('p29-precision',{gear:'p28-resonator'});f.magicLock=1;assert(mugicBlockers(f,t,s,'mugic:extra').length);assert(!playHuman(s,0,'mugic:extra',originalAttacks));assert.equal(f.extraMugicUsed,false);
}
{
 const s=createBattle(make(),make('p29-breaknote'),'city');s.player.hp=15;s.combatSide=1;s.deckLists={player:['p26-pulse'],enemy:['p26-pulse']};initDecks(s,originalAttacks);assert.equal(chooseBotAction(s,originalAttacks),'mugic');
}
const counts={creatures:originalCreatures.length+creatures.length,attacks:Object.keys({...originalAttacks,...attacks}).length,equipment:Object.keys(gearCatalog).filter(x=>x!=='none').length,magic:Object.keys(mugicCatalog).length,locations:Object.keys(arenaCatalog).length};
console.log('PASS: bloqueios, duração, imunidade, magia direta e IA. Catálogo padrão:',counts,'TOTAL',Object.values(counts).reduce((a,b)=>a+b,0));
