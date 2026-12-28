import assert from 'node:assert/strict';
const unit={energy:100,courage:40,power:40,wisdom:40,speed:40,mugic:2,elements:'Fire'};
const mk=(id,categoria,dados,ruleSpec)=>({id,categoria,nome_pt:id,dados,ruleSpec});
const stat=(target,stat,value,duration)=>({type:'temporaryStat',target,stat,value,duration});
const fixture={cartas:[
 mk('a','creatures',unit),mk('b','creatures',unit),
 mk('test-boost','attacks',{base:1},{version:1,effects:[stat('self','power',10,2),stat('enemy','speed',-15,2),stat('enemy','speed',5,1)]}),
 mk('test-conditional','attacks',{base:1},{version:1,playWhen:{type:'compare',target:'self',metric:'power',operator:'gte',value:50}}),
 mk('test-clean','mugic',{cost:0},{version:1,effects:[{type:'purge',target:'self'},{type:'dispelStatBuffs',target:'enemy'}]}),
 mk('test-field','locations',{}, {version:1,stats:[{stat:'speed',value:5}]})
]};
globalThis.localStorage={getItem:k=>k==='perim-imported-catalog-v1'?JSON.stringify(fixture):null};
const {importedCatalog}=await import('./equipment.js?v=109');
const {importRuleSpec}=await import('./rule-spec.js?v=109');
const e=await import('./engine.js?v=109');
const attacks=importedCatalog.attacks;
const make=()=>{const a=e.fighter(importedCatalog.creatures[0],'none','test-clean'),b=e.fighter(importedCatalog.creatures[1],'none','test-clean');const s=e.createBattle(a,b,'test-field');s.combatSide=0;s.deckLists={player:Object.keys(attacks),enemy:Object.keys(attacks)};e.initDecks(s,attacks);return [s,a,b]};
let [s,a,b]=make();
assert.ok(e.blockers(attacks['test-conditional'],a,b,s,'test-conditional').length);
assert.equal(e.playHuman(s,0,'test-boost',attacks),true);
assert.equal(e.effectiveStat(a,'power',s),50);
assert.equal(e.effectiveStat(b,'speed',s),35);
assert.equal(a.power,40);assert.equal(b.speed,40);
assert.equal(JSON.parse(JSON.stringify(s)).enemy.statMods.length,2);
assert.equal(e.conditionMet({type:'ownStatus',value:true},b,a,s),true);
assert.equal(e.playHuman(s,1,'defend',attacks),true);
assert.equal(e.effectiveStat(b,'speed',s),30);
assert.equal(e.playHuman(s,0,'test-conditional',attacks),true);
assert.equal(e.effectiveStat(a,'power',s),50);
assert.equal(e.playHuman(s,1,'discard:0',attacks),true);
assert.equal(e.effectiveStat(b,'speed',s),45);
assert.equal(e.playHuman(s,0,'defend',attacks),true);
assert.equal(e.effectiveStat(a,'power',s),40);
[s,a,b]=make();
assert.equal(e.playHuman(s,0,'test-boost',attacks),true);
assert.equal(e.playHuman(s,1,'mugic',attacks),true);
assert.equal(e.effectiveStat(a,'power',s),40);
assert.equal(e.effectiveStat(b,'speed',s),45);
for(const x of [stat('self','speed',10,0),stat('enemy','invalid',10,2),stat('self','power',2,1.5)])assert.equal(importRuleSpec('attacks',{version:1,effects:[x]},true).ruleState,'unsupported');
console.log('PASS temporary stats: stacking, expiration, conditions, base values, purge, dispel, snapshot and validation');
