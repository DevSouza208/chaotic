import {loadImportedCatalog} from './imported-catalog.js?v=40';
const importedCatalog=loadImportedCatalog();
import {gear38,magic38,locations38} from './expansion38.js?v=38';
import {gear37,magic37,locations37} from './expansion37.js?v=37';
import {gear36,magic36,locations36} from './expansion36.js?v=36';
import {gear35,magic35,locations35} from './expansion35.js?v=35';
import {gear33,magic33,locations33} from './expansion33.js?v=34';
import {gear34,magic34,locations34} from './expansion34.js?v=34';
import {gear32,magic32,locations32} from './expansion32.js?v=32';
import {expansionEquipment,expansionMagic,expansionLocations} from './expansion31.js?v=31';
import {originalLocations} from './original-locations.js?v=30';
import {originalMagic} from './original-magic.js?v=29';
import {originalEquipment} from './original-equipment.js?v=28';
export const gearCatalog={none:{name:'Nenhum',description:'Sem equipamento'},...originalEquipment,...expansionEquipment,...gear32,...gear33,...gear34,...gear35,...gear36,...gear37,...gear38,blade:{name:'Lâmina',damage:5},armor:{name:'Armadura',energy:15},shield:{name:'Escudo',reduction:4},boots:{name:'Botas de vento',stats:{speed:20}},focus:{name:'Amuleto musical',charges:1,extraMugic:'purify',description:'Uma carga extra e uma purificação adicional de uso único'},fireguard:{name:'Proteção ígnea',resistance:{fogo:8},description:'Reduz até 8 de dano de Fogo ativo.'},...(importedCatalog?.gear||{})};
export const mugicCatalog={...originalMagic,...expansionMagic,...magic32,...magic33,...magic34,...magic35,...magic36,...magic37,...magic38,heal:{name:'Melodia vital',cost:1,heal:25},fear:{name:'Cântico do medo',cost:1,fear:2},purify:{name:'Melodia purificadora',cost:1,cleanse:true,heal:10},power:{name:'Hino de poder',cost:1,boost:8,duration:3},drain:{name:'Dissonância',cost:2,damage:25},...(importedCatalog?.mugic||{})};
export const arenaCatalog={...originalLocations,...expansionLocations,...locations32,...locations33,...locations34,...locations35,...locations36,...locations37,...locations38,city:{name:'Cidade',description:'Campo neutro'},lava:{name:'Lago de lava',description:'Fogo +5 de dano',bonus:{fogo:5}},desert:{name:'Deserto',description:'Ar +5 de dano',bonus:{ar:5}},forest:{name:'Floresta',description:'Terra +5 de dano',bonus:{terra:5}},river:{name:'Rio',description:'Água +5 de dano',bonus:{agua:5}},ridge:{name:'Mirante Tempestuoso',description:'Ar +8, Terra +2',bonus:{ar:8,terra:2}},basalt:{name:'Fenda de Basalto',description:'Terra +7, Fogo +3',bonus:{terra:7,fogo:3}},mist:{name:'Vale da Névoa',description:'Água +6, Ar +4',bonus:{agua:6,ar:4}},forge:{name:'Forja Abandonada',description:'Fogo +7, Terra +3',bonus:{fogo:7,terra:3}},delta:{name:'Delta de Cristal',description:'Água +8, Terra +2',bonus:{agua:8,terra:2}},canopy:{name:'Copa dos Ventos',description:'Ar +6, Terra +4',bonus:{ar:6,terra:4}},...(importedCatalog?.arena||{})};
export function gearFor(id){return Object.hasOwn(gearCatalog,id)?gearCatalog[id]:gearCatalog.none}
export function mugicFor(id){return Object.hasOwn(mugicCatalog,id)?mugicCatalog[id]:mugicCatalog.heal}


