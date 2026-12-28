import assert from 'node:assert/strict';
import {originalCreatures as creatures} from './original-creatures.js';
import {originalAttacks as attacks} from './original-attacks.js';
import {fighter,createBattle,damageFor,playHuman,passive} from './engine.js?v=27';
const plain={id:'fixture',name:'Unidade teste',tribe:'Teste',energy:100,elements:['terra'],courage:70,power:80,wisdom:60,speed:75};
const unit=id=>fighter(creatures.find(c=>c.id===id),'none','heal');
const fixture=()=>fighter(plain,'none','heal');
const pulse=attacks['p26-pulse'];
const duel=(f,t,id='p26-pulse')=>{const s=createBattle(f,t,'city');s.combatSide=0;s.deckLists={player:[id],enemy:['p26-pulse']};return s};
assert.equal(creatures.length,8);
assert.equal(new Set(creatures.map(c=>c.id)).size,8);
for(const c of creatures){const f=fighter(c,'none','heal');assert.equal(f.hp,c.energy);assert(c.ability.description&&c.passives.length);}
{
 const f=fixture(),t=unit('p27-nacre'),s=duel(f,t);assert.equal(damageFor(pulse,f,t,s),11);assert(playHuman(s,0,'p26-pulse',attacks));assert.equal(t.hp,71);console.log('PASS Nacre: redução e aplicação real');
}
{
 const f=unit('p27-volkar'),t=fixture(),s=duel(f,t);assert.equal(damageFor(pulse,f,t,s),18);assert(playHuman(s,0,'p26-pulse',attacks));assert.equal(t.hp,82);console.log('PASS Volkar: dano extra');
}
{
 const f=unit('p27-velis'),t=fixture(),s=duel(f,t);assert.equal(damageFor(pulse,f,t,s),20);t.speed=94;assert.equal(damageFor(pulse,f,t,s),14);t.speed=93;assert.equal(damageFor(pulse,f,t,s),20);assert(playHuman(s,0,'p26-pulse',attacks));assert.equal(t.hp,80);console.log('PASS Vélis: diferença mínima de velocidade');
}
{
 const f=unit('p27-marul'),t=fixture(),s=duel(f,t);f.hp=60;assert(playHuman(s,0,'discard:0',attacks));assert.equal(f.hp,64);assert.match(s.log[0],/regenerou 4/);s.combatSide=0;f.hp=70;assert(playHuman(s,0,'defend',attacks));assert.equal(f.hp,72);s.combatSide=0;assert(playHuman(s,0,'p26-pulse',attacks));assert.equal(f.hp,72);console.log('PASS Marul: regeneração e limite de energia');
}
{
 const f=unit('p27-oris'),t=fixture(),s=duel(f,t);assert.equal(f.charges,3);f.hp=40;assert(playHuman(s,0,'mugic',attacks));assert.equal(f.charges,2);assert.equal(f.hp,64);console.log('PASS Óris: carga extra utilizável');
}
{
 const f=fixture(),t=unit('p27-sentinel'),s=duel(f,t,'p26-veil');assert(playHuman(s,0,'p26-veil',attacks));assert.equal(t.fear,0);assert.equal(t.hp,67);const control=fixture(),normal=duel(fixture(),control,'p26-veil');assert(playHuman(normal,0,'p26-veil',attacks));assert.equal(control.fear,2);console.log('PASS Sentinela: imunidade ao medo');
}
{
 const f=unit('p27-kairon'),t=fixture(),s=duel(f,t);f.hp=26;assert.equal(damageFor(pulse,f,t,s),14);f.hp=25;assert.equal(damageFor(pulse,f,t,s),21);assert(playHuman(s,0,'p26-pulse',attacks));assert.equal(t.hp,79);console.log('PASS Kairon: limiar de energia');
}
{
 const f=fixture(),t=unit('p27-sirena'),s=duel(f,t);s.combatSide=1;assert(playHuman(s,1,'defend',attacks));assert.equal(damageFor(pulse,f,t,s,true),3);assert.equal(damageFor(pulse,f,t,s,false),14);assert(playHuman(s,0,'p26-pulse',attacks));assert.equal(t.hp,64);assert.equal(s.defending,null);console.log('PASS Sírena: guarda extra somente defendendo');
}
console.log('PASS: oito criaturas com habilidades independentes.');
