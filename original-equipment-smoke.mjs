import assert from 'node:assert/strict';
import {gearCatalog,gearFor} from './equipment.js?v=28';
import {originalEquipment} from './original-equipment.js';
import {originalCreatures} from './original-creatures.js';
import {originalAttacks as attacks} from './original-attacks.js';
import {fighter,createBattle,damageFor,playHuman} from './engine.js?v=28';
const plain={id:'fixture',name:'Unidade',tribe:'Teste',energy:100,elements:['fogo','ar','agua','terra'],courage:70,power:80,wisdom:60,speed:75};
const make=(gear='none',c=plain)=>fighter(c,gear,'heal');
const pulse=attacks['p26-pulse'];
const duel=(f,t,id='p26-pulse',field='city')=>{const s=createBattle(f,t,field);s.combatSide=0;s.deckLists={player:[id],enemy:['p26-pulse']};return s};
assert.equal(Object.keys(originalEquipment).length,9);for(const id in originalEquipment)assert.deepEqual(gearCatalog[id],originalEquipment[id]);
{
 const f=make('p28-nacre-core');assert.equal(f.hp,110);assert.equal(f.max,110);assert.equal(f.wisdom,70);console.log('PASS Núcleo: atributos iniciais');
}
{
 const f=make('p28-ion-prism'),t=make(),s=duel(f,t,'p26-thermal');
 assert.equal(damageFor(attacks['p26-thermal'],f,t,s),24);
 assert.equal(damageFor(pulse,f,t,s),14);
 f.elements=['agua'];assert.equal(damageFor(attacks['p26-thermal'],f,t,s),10);
 f.elements=['fogo','ar'];const dual={damage:4,elementalDamage:{fogo:2,ar:3}};
 assert.equal(damageFor(dual,f,t,s),19);console.log('PASS Prisma: bônus apenas para elementos ativos');
}
{
 const f=make(),t=make('p28-thermal-mesh'),s=duel(f,t);
 assert.equal(damageFor(pulse,f,t,s),14);
 const dual={damage:10,elementalDamage:{fogo:3,agua:12,ar:5}};assert.equal(damageFor(dual,f,t,s),20);
 f.elements=['ar'];assert.equal(damageFor(dual,f,t,s),15);
 f.elements=['fogo'];assert.equal(damageFor({damage:10,conditions:[['element','fogo']]},f,t,s),3);
 f.elements=['agua'];assert.equal(damageFor({damage:10,elementalDamage:{fogo:5}},f,t,s),10);console.log('PASS Malha: resistência isolada e sem dano negativo');
}
{
 const f=make('p28-gyro'),t=make(),s=duel(f,t);assert.equal(f.speed,87);t.speed=68;assert.equal(damageFor(pulse,f,t,s),14);t.speed=67;assert.equal(damageFor(pulse,f,t,s),19);console.log('PASS Giroscópio: velocidade e limiar de desafio');
}
{
 const f=make(),t=make('p28-guard'),s=duel(f,t);s.combatSide=1;assert(playHuman(s,1,'defend',attacks));assert.equal(damageFor(pulse,f,t,s,true),3);assert(playHuman(s,0,'p26-pulse',attacks));assert.equal(t.hp,97);console.log('PASS Braçadeira: defesa efetiva');
}
{
 const f=make('p28-resonator'),t=make(),s=duel(f,t);f.hp=70;f.fear=3;assert.equal(f.charges,3);assert(playHuman(s,0,'mugic:extra',attacks));assert.equal(f.hp,80);assert.equal(f.fear,0);assert.equal(f.charges,2);s.combatSide=0;assert(!playHuman(s,0,'mugic:extra',attacks));assert.equal(f.charges,2);console.log('PASS Ressonador: carga e magia de uso único');
}
{
 const f=make(),t=make('p28-emergency'),s=duel(f,t);t.hp=36;assert.equal(damageFor(pulse,f,t,s),14);t.hp=35;assert.equal(damageFor(pulse,f,t,s),9);assert(playHuman(s,0,'p26-pulse',attacks));assert.equal(t.hp,26);console.log('PASS Placa: limiar pré-ataque');
}
{
 const c=originalCreatures.find(c=>c.id==='p27-marul');const f=make('p28-recycler',c),t=make(),s=duel(f,t);f.hp=50;assert(playHuman(s,0,'discard:0',attacks));assert.equal(f.hp,57);s.combatSide=0;f.hp=70;assert(playHuman(s,0,'defend',attacks));assert.equal(f.hp,72);console.log('PASS Reciclador: soma de passivas com limite de energia');
}
{
 const f=make(),t=make('p28-veil'),s=duel(f,t);assert.equal(damageFor(pulse,f,t,s),4);assert.equal(t.gearShieldUsed,false);assert(playHuman(s,0,'p26-pulse',attacks));assert.equal(t.hp,96);assert.equal(t.gearShieldUsed,true);s.combatSide=0;assert(playHuman(s,0,'p26-pulse',attacks));assert.equal(t.hp,82);console.log('PASS Película: prévia sem consumo, uso único e segundo ataque normal');
}
{
 const f=make(),t=make('p28-veil'),zero={...attacks,'fixture-zero':{name:'Teste de dano zero',damage:0,conditions:[]}},s=duel(f,t,'fixture-zero');assert(playHuman(s,0,'fixture-zero',zero));assert.equal(t.gearShieldUsed,false);
 const s2=duel(f,t,'p26-recharge');assert(playHuman(s2,0,'p26-recharge',attacks));assert.equal(t.hp,100);assert.equal(t.gearShieldUsed,true);console.log('PASS Película: ataque sem dano não consome; absorção total consome');
}
assert.equal(gearFor('__proto__'),gearCatalog.none);console.log('PASS todos os equipamentos autorais.');
