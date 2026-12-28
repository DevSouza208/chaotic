import assert from 'node:assert/strict';
const mk=(id,categoria,dados,ruleSpec)=>({id,categoria,nome_pt:id,dados,ruleSpec});
const c={energy:60,courage:40,power:40,wisdom:40,speed:40,mugic:0,elements:'Fire',ability:'Regra de teste'};
const fixture={cartas:[
 mk('test-hero','creatures',c,{version:1,passives:[{type:'energy',value:5}]}),
 mk('test-enemy','creatures',{...c,mugic:3}),
 mk('test-attack','attacks',{base:10,fire:5,ability:'Efeito de teste'}, {version:1,effects:[{type:'damage',target:'enemy',value:5,condition:{type:'check',stat:'courage',value:40}},{type:'charge',target:'self',value:1}]}),
 mk('test-gear','battlegear',{ability:'Equipamento teste'}, {version:1,stats:{courage:10},charges:1}),
 mk('test-magic','mugic',{cost:0,ability:'Magia teste'}, {version:1,effects:[{type:'heal',target:'self',value:7},{type:'damage',target:'enemy',value:6}]}),
 mk('test-unknown-magic','mugic',{cost:1,ability:'Descrição não estruturada'}),
 mk('test-field','locations',{ability:'Local teste'}, {version:1,rules:[{type:'entryBarrier',value:4}]}),
 mk('test-bad','attacks',{base:20,ability:'Não suportada'}, {version:1,effects:[{type:'unknown',target:'enemy',value:10}]}),
]};
globalThis.localStorage={getItem:key=>key==='perim-imported-catalog-v1'?JSON.stringify(fixture):null};
const {importedCatalog,gearCatalog,mugicCatalog}=await import('./equipment.js?v=111');
const {ruleSummary,importRuleSpec}=await import('./rule-spec.js?v=111');
assert.deepEqual(ruleSummary(importedCatalog),{structured:5,pending:2,unsupported:1,noText:0});
assert.equal(importedCatalog.attacks['test-bad'].effects.length,0);
assert.equal(importRuleSpec('mugic',{version:1,effects:[{type:'heal',target:'self',value:3,condition:{type:'notSupported'}}]},true).ruleState,'unsupported');
const e=await import('./engine.js?v=111');
const f=e.fighter(importedCatalog.creatures[0],'test-gear','test-magic'),enemy=e.fighter(importedCatalog.creatures[1],'none','test-unknown-magic');
assert.equal(f.max,65);assert.equal(f.charges,1);assert.equal(f.courage,50);assert.equal(enemy.charges,3);
const empty=e.fighter(importedCatalog.creatures[0],'none',null);assert.equal(empty.charges,0);
const s=e.createBattle(f,enemy,'test-field');s.combatSide=0;s.deckLists={player:['test-attack'],enemy:['test-attack']};e.initDecks(s,importedCatalog.attacks);
assert.equal(e.enterArena(s,'test-field'),true);assert.equal(f.barrier,4);assert.equal(enemy.barrier,4);
assert.equal(e.damageFor(importedCatalog.attacks['test-attack'],f,enemy,s),16);
assert.equal(e.playHuman(s,0,'test-attack',importedCatalog.attacks),true);assert.equal(enemy.hp,44);assert.equal(f.charges,2);
assert.ok(e.mugicBlockers(enemy,f,s).length);assert.equal(e.playHuman(s,1,'mugic',importedCatalog.attacks),false);
assert.equal(e.playHuman(s,1,'defend',importedCatalog.attacks),true);
f.hp=40;assert.equal(e.magicCost(mugicCatalog['test-magic'],f,enemy,s),0);assert.equal(e.playHuman(s,0,'mugic',importedCatalog.attacks),true);assert.equal(f.hp,47);assert.equal(f.charges,2);assert.equal(enemy.hp,38);
console.log('PASS rules validation, structured attack, charged and zero-cost magic, entry effects, invalid effects rejected, exact counters');
