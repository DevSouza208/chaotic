import assert from 'node:assert/strict';
const compare=(target,metric,operator,value)=>({type:'compare',target,metric,operator,value});
const selfLow=compare('self','hpRatio','lt',.4),enemyCharged=compare('enemy','charges','gt',2);
const gate={type:'any',conditions:[selfLow,enemyCharged]};
const bonus={type:'all',conditions:[selfLow,{type:'not',condition:enemyCharged}]};
const base={energy:60,power:40,courage:40,wisdom:40,speed:40,mugic:2,elements:'Fire',ability:'Teste fictício'};
const card=(id,categoria,dados,ruleSpec)=>({id,categoria,nome_pt:id,dados,ruleSpec});
const fixture={cartas:[
 card('unit-a','creatures',base),card('unit-b','creatures',base),
 card('strike-a','attacks',{base:10,ability:'Teste fictício'},{version:1,playWhen:gate,effects:[{type:'damage',target:'enemy',value:5,condition:bonus}]}),
 card('spell-a','mugic',{cost:0,ability:'Teste fictício'},{version:1,playWhen:gate,effects:[{type:'heal',target:'self',value:4,condition:bonus}]}),
 card('field-a','locations',{})
]};
globalThis.localStorage={getItem:key=>key==='perim-imported-catalog-v1'?JSON.stringify(fixture):null};
const {importedCatalog}=await import('./equipment.js?v=110');
const {importRuleSpec}=await import('./rule-spec.js?v=110');
const e=await import('./engine.js?v=110');
const f=e.fighter(importedCatalog.creatures[0],'none','spell-a'),t=e.fighter(importedCatalog.creatures[1],'none',null),s=e.createBattle(f,t,'field-a');
const a=importedCatalog.attacks['strike-a'];
assert.equal(a.ruleState,'structured');
assert.ok(e.blockers(a,f,t,s,'strike-a').length);
assert.ok(e.mugicBlockers(f,t,s).length);
t.charges=3;
assert.deepEqual(e.blockers(a,f,t,s,'strike-a'),[]);
assert.equal(e.damageFor(a,f,t,s),10);
t.charges=2;f.hp=20;
assert.equal(e.damageFor(a,f,t,s),15);
assert.deepEqual(e.mugicBlockers(f,t,s),[]);
assert.ok(e.conditionMet(bonus,f,t,s));
s.deckLists={player:['strike-a'],enemy:['strike-a']};s.combatSide=0;
e.initDecks(s,importedCatalog.attacks);
assert.equal(e.playHuman(s,0,'mugic',importedCatalog.attacks),true);
assert.equal(f.hp,24);
assert.equal(e.playHuman(s,1,'defend',importedCatalog.attacks),true);
assert.equal(e.playHuman(s,0,'strike-a',importedCatalog.attacks),false);
const invalid=[{type:'all',conditions:[]},{type:'not',condition:null},compare('enemy','hpRatio','gt',2),compare('self','hp','invalid',5)];
let deep=selfLow;for(let i=0;i<10;i++)deep={type:'not',condition:deep};invalid.push(deep);
for(const playWhen of invalid)assert.equal(importRuleSpec('attacks',{version:1,playWhen},true).ruleState,'unsupported');
assert.equal(importRuleSpec('attacks',{version:1,playWhen:gate},true).ruleState,'structured');
console.log('PASS compound conditions, comparisons, attack and magic gates, effect conditions, malformed and deeply nested definitions rejected');
