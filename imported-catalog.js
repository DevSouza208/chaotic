// Optional catalog imported by the player on their own device.
// The game ships without this data; importing stores it only in
// localStorage and never uploads or shares it.
import {importRuleSpec} from './rule-spec.js?v=111';
export const CATALOG_STORAGE_KEY='perim-imported-catalog-v1';
import {cardId} from './card-id.js?v=110';
const ELEMENTS={fire:'fogo',air:'ar',earth:'terra',water:'agua',fogo:'fogo',ar:'ar',terra:'terra',agua:'agua','água':'agua'};
const TRIBE_ICONS={OverWorld:'🛡️',UnderWorld:'🔥',Mipedian:'🐉',Danian:'🐜',"M'arrillian":'🌊',Tribeless:'◆'};
const CATEGORIES={creatures:'creatures',creature:'creatures',criaturas:'creatures',attacks:'attacks',attack:'attacks',ataques:'attacks',battlegear:'gear',gear:'gear',equipamentos:'gear',mugic:'mugic',mugics:'mugic',locations:'arena',location:'arena',locais:'arena',localizacoes:'arena','localizações':'arena'};
function num(value,fallback=0){const n=Number(value);return Number.isFinite(n)?n:fallback}
function text(value){return typeof value==='string'?value.trim():''}
function elementsOf(value){
 if(Array.isArray(value))return value.map(v=>ELEMENTS[text(v).toLowerCase()]).filter(Boolean);
 return text(value).split(/[^A-Za-zÀ-ÿ]+/).map(v=>ELEMENTS[v.toLowerCase()]).filter(Boolean);
}
export function parseImportedCatalog(value){
 const list=Array.isArray(value?.cartas)?value.cartas:Array.isArray(value?.cards)?value.cards:Array.isArray(value)?value:null;
 if(!list)return null;
 const creatures=[],attacks={},gear={},mugic={},arena={},images={},seen=new Set();
 for(const entry of list){
  if(!entry||typeof entry!=='object')continue;
  const id=cardId(entry.id),category=CATEGORIES[text(entry.categoria??entry.category).toLowerCase()];
  if(!id||!category||seen.has(id))continue;
  seen.add(id);
  const data=entry.dados&&typeof entry.dados==='object'?entry.dados:entry.data&&typeof entry.data==='object'?entry.data:entry;
  const name=text(entry.nome_pt)||text(entry.nome_en)||text(entry.name)||text(data.name)||id;
  const ability=text(data.ability);
  const rule=importRuleSpec(category,entry.ruleSpec??data.ruleSpec,Boolean(ability||text(data.brainwashed)||(category==='arena'&&text(data.initiative))));
  const state={ruleState:rule.ruleState,...(rule.ruleError?{ruleError:rule.ruleError}:{})};
  const image=text(entry.imagem??entry.image??entry.url);
  if(/^https?:\/\//.test(image))images[id]=image;
  if(category==='creatures'){
   const tribe=text(data.tribe)||'Tribeless';
   creatures.push({id,name,tribe,icon:TRIBE_ICONS[tribe]||'◆',energy:Math.max(1,num(data.energy,50)),elements:elementsOf(data.elements),courage:num(data.courage),power:num(data.power),wisdom:num(data.wisdom),speed:num(data.speed),mugicCounters:num(data.mugic),attacks:[],ability:ability?{name:'Habilidade',description:ability}:null,...state,...rule.ruleData});
  }else if(category==='attacks'){
   const elementalDamage={};
   for(const [key,element] of [['fire','fogo'],['air','ar'],['earth','terra'],['water','agua']]){
    const amount=num(data[key]);if(amount)elementalDamage[element]=amount;
   }
   attacks[id]={name,buildPoints:num(data.bp??data.buildPoints),damage:num(data.base??data.damage),elementalDamage,effects:[],conditions:[],description:ability||('Dano base '+num(data.base??data.damage)),...state,...rule.ruleData};
  }else if(category==='gear'){
   gear[id]={name,icon:'⚔',description:ability||'Equipamento',...state,...rule.ruleData};
  }else if(category==='mugic'){
   const card={name,icon:'♫',cost:Math.max(0,num(data.cost,1)),description:ability||'Mugic',...state,...rule.ruleData};
   mugic[id]=card;
  }else if(category==='arena'){
   arena[id]={name,icon:'▤',description:[text(data.initiative)?'Iniciativa: '+text(data.initiative):'',ability].filter(Boolean).join(' • ')||'Localização',...state,...rule.ruleData};
  }
 }
 if(!creatures.length||!Object.keys(attacks).length)return null;
 const attackIds=Object.keys(attacks);
 for(const creature of creatures){
  const suited=attackIds.filter(id=>{
   const attack=attacks[id];
   return attack.buildPoints<=1||Object.keys(attack.elementalDamage).some(element=>creature.elements.includes(element));
  });
  creature.attacks=(suited.length?suited:attackIds).slice(0,24);
 }
 return {creatures,attacks,gear,mugic,arena,images,total:creatures.length+attackIds.length+Object.keys(gear).length+Object.keys(mugic).length+Object.keys(arena).length};
}
export function loadImportedCatalog(storage=typeof localStorage!=='undefined'?localStorage:null){
 try{
  const raw=storage?.getItem(CATALOG_STORAGE_KEY);
  return raw?parseImportedCatalog(JSON.parse(raw)):null;
 }catch{return null}
}
export function saveImportedCatalog(value,storage=typeof localStorage!=='undefined'?localStorage:null){
 const parsed=parseImportedCatalog(value);
 if(!parsed)return null;
 try{storage?.setItem(CATALOG_STORAGE_KEY,JSON.stringify(value))}catch{return null}
 return parsed;
}
export function clearImportedCatalog(storage=typeof localStorage!=='undefined'?localStorage:null){
 try{storage?.removeItem(CATALOG_STORAGE_KEY)}catch{}
}
