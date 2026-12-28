import assert from 'node:assert/strict';
const unit={energy:80,courage:40,power:40,wisdom:40,speed:40,mugic:2,elements:'Air'};
const card=(id,categoria,dados,ruleSpec)=>({id,categoria,nome_pt:'Teste '+id,dados,ruleSpec});
const effect=(type,target,element,duration)=>({type,target,element,duration});
const fixture={cartas:[
 card(1,'creatures',unit),card(2,'creatures',unit),
 card(3,'attacks',{base:1},{version:1,effects:[effect('grantElement','self','agua',2),effect('suppressElement','enemy','ar',2)]}),
 card(4,'attacks',{base:3,water:7},{version:1,conditions:[['element','agua']]}),
 card(5,'mugic',{cost:0},{version:1,effects:[{type:'purge',target:'self'}]}),
 card(6,'locations',{}, {version:1,stats:[{stat:'power',value:5,element:'agua'}]})
]};
globalThis.localStorage={getItem:key=>key==='perim-imported-catalog-v1'?JSON.stringify(fixture):null};
const {importedCatalog}=await import('./equipment.js?v=111'),{importRuleSpec}=await import('./rule-spec.js?v=111'),e=await import('./engine.js?v=111');
const attacks=importedCatalog.attacks;
const make=()=>{const f=e.fighter(importedCatalog.creatures[0],'none',5),t=e.fighter(importedCatalog.creatures[1],'none',5),s=e.createBattle(f,t,6);s.combatSide=0;s.deckLists={player:[3,4],enemy:[3,4]};e.initDecks(s,attacks);return [s,f,t]};
let [s,f,t]=make();
assert.ok(e.blockers(attacks['4'],f,t,s,'4').length);
assert.equal(e.playHuman(s,0,3,attacks),true);
assert.deepEqual(e.effectiveElements(f),['ar','agua']);assert.deepEqual(e.effectiveElements(t),[]);
assert.equal(e.effectiveStat(f,'power',s),45);assert.equal(e.damageFor(attacks['4'],f,t,s),10);
assert.deepEqual(f.elements,['ar']);assert.ok(e.conditionMet({type:'ownStatus',value:true},t,f,s));
assert.equal(e.playHuman(s,1,'mugic',attacks),true);assert.deepEqual(e.effectiveElements(t),['ar']);
assert.equal(e.playHuman(s,0,4,attacks),true);assert.equal(e.effectiveElements(f).includes('agua'),true);
assert.equal(e.playHuman(s,1,'defend',attacks),true);assert.equal(e.playHuman(s,0,'defend',attacks),true);
assert.deepEqual(e.effectiveElements(f),['ar']);assert.equal(e.effectiveStat(f,'power',s),40);assert.ok(e.blockers(attacks['4'],f,t,s,'4').length);
f.elementMods=[{element:'agua',granted:true,remaining:3},{element:'agua',granted:false,remaining:1}];assert.deepEqual(e.effectiveElements(f),['ar']);
const restored=JSON.parse(JSON.stringify(f));restored.elementMods[1].remaining=0;assert.deepEqual(e.effectiveElements(restored),['ar','agua']);
for(const x of [effect('grantElement','self','bad',2),effect('suppressElement','enemy','ar',0),effect('grantElement','self','ar',1.2)])assert.equal(importRuleSpec('attacks',{version:1,effects:[x]},true).ruleState,'unsupported');
console.log('PASS elemental grants and suppression, requirements, damage, arena attributes, cleanse, expiry, serialization and validation');
