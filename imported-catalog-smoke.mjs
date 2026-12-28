import assert from 'node:assert/strict';
import {parseImportedCatalog,saveImportedCatalog,loadImportedCatalog,clearImportedCatalog} from './imported-catalog.js';
const sample={cartas:[
 {id:'DOP-1',nome_pt:'Arias',categoria:'creatures',imagem:'https://example.com/arias.webp',dados:{tribe:'OverWorld',energy:'50',courage:'55',power:'65',wisdom:'30',speed:'55',elements:'Earth',ability:'Support: Power 5'}},
 {id:'DOP-101',nome_pt:'Chuva de Granizo',categoria:'attacks',imagem:'https://example.com/granizo.webp',dados:{bp:'3',base:'10',air:'5',water:'5',ability:''}},
 {id:'DOP-87',nome_pt:'Allmageddon',categoria:'attacks',dados:{bp:'5',base:'10',fire:'10'}},
 {id:'DOP-150',nome_pt:'Lira',categoria:'battlegear',dados:{ability:'Gain 10 Energy.'}},
 {id:'DOP-183',nome_pt:'Cânone',categoria:'mugic',dados:{cost:'1',ability:'Deal 20 damage to target Creature.'}},
 {id:'DOP-203',nome_pt:'Cidade',categoria:'locations',dados:{initiative:'Courage',ability:'Teste.'}},
 {id:'../x',nome_pt:'Ruim',categoria:'creatures',dados:{}}
]};
const parsed=parseImportedCatalog(sample);
assert.equal(parsed.total,6);
assert.equal(parsed.creatures[0].energy,50);
assert.deepEqual(parsed.creatures[0].elements,['terra']);
assert.ok(parsed.creatures[0].attacks.length>=1);
assert.equal(parsed.attacks['DOP-101'].elementalDamage.ar,5);
assert.equal(parsed.mugic['DOP-183'].ruleState,'pending');
assert.equal(parsed.mugic['DOP-183'].damage,undefined);
assert.equal(parsed.images['DOP-101'],'https://example.com/granizo.webp');
assert.equal(parseImportedCatalog({cartas:[]}),null);
const store=new Map();
const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
assert.ok(saveImportedCatalog(sample,storage));
assert.equal(loadImportedCatalog(storage).total,6);
clearImportedCatalog(storage);
assert.equal(loadImportedCatalog(storage),null);
console.log('PASS catalogo importado local, conversao e fallback');
