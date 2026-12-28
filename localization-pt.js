// Interface localization. The player's imported text stays on the device.
const KEY='perim-localized-text-pt-v1';
const opt={sourceLanguage:'en',targetLanguage:'pt'};
const terms=new Map(Object.entries({
 'courage':'Coragem','power':'Poder','wisdom':'Sabedoria','speed':'Velocidade',
 'fire':'Fogo','air':'Ar','earth':'Terra','water':'Água','agua':'Água',
 'energy':'Energia','none':'Nenhum','no initiative':'Sem iniciativa',
 'overworld':'Mundo Superior','underworld':'Submundo','mipedian':'Mipediano',
 'danian':'Daniano',"m'arrillian":"M’arrilliano",'tribeless':'Sem tribo',
 'mugic counters':'Cargas de Mugic','battlegear':'Equipamento','unique':'Único'
}));
function loadCache(storage){try{const data=JSON.parse(storage?.getItem(KEY)||'{}');return new Map(Object.entries(data).filter(([k,v])=>k&&typeof v==='string'&&v.trim()))}catch{return new Map()}}
const storage=typeof localStorage!=='undefined'?localStorage:null;
const cache=loadCache(storage);
function persist(){try{storage?.setItem(KEY,JSON.stringify(Object.fromEntries(cache)));return true}catch{return false}}
export function localizedTerm(value){return terms.get(String(value??'').toLowerCase())??String(value??'')}
function pieces(value){return String(value??'').split(' • ').flatMap(p=>p.startsWith('Iniciativa: ')?[{prefix:'Iniciativa: ',source:p.slice(12)}]:[{prefix:'',source:p}])}
function simple(source){return terms.get(source.trim().toLowerCase())??null}
function skip(source){return !source.trim()||!/[a-z]/i.test(source)||/^(?:Dano base \d+|Equipamento|Mugic|Localização|Nenhum|Sem equipamento)$/i.test(source.trim())}
export function localizedText(value){
 return pieces(value).map(({prefix,source})=>prefix+(cache.get(source)??simple(source)??source)).join(' • ');
}
export function translationTargets(catalog){
 if(!catalog)return [];
 const texts=[...catalog.creatures.map(c=>c.ability?.description),...Object.values(catalog.attacks).map(c=>c.description),...Object.values(catalog.gear).map(c=>c.description),...Object.values(catalog.mugic).map(c=>c.description),...Object.values(catalog.arena).map(c=>c.description)];
 return [...new Set(texts.flatMap(pieces).map(p=>p.source).filter(s=>!skip(s)&&!simple(s)&&!cache.has(s)))];
}
// Importers may provide reviewed Portuguese fields alongside the original.
// This never modifies the raw catalog or the multiplayer fingerprint.
export function seedProvidedTranslations(value){
 const list=Array.isArray(value?.cartas)?value.cartas:Array.isArray(value?.cards)?value.cards:Array.isArray(value)?value:[];
 for(const entry of list){
  if(!entry||typeof entry!=='object')continue;
  const d=entry.dados??entry.data??entry;
  for(const [source,target] of [[d.ability,d.ability_pt??d.habilidade_pt??entry.ability_pt??entry.habilidade_pt],[d.initiative,d.initiative_pt??d.iniciativa_pt??entry.initiative_pt??entry.iniciativa_pt]]){
   if(typeof source==='string'&&source.trim()&&typeof target==='string'&&target.trim())cache.set(source.trim(),target.trim());
  }
 }
}
export function initProvidedTranslations(){
 try{seedProvidedTranslations(JSON.parse(storage?.getItem('perim-imported-catalog-v1')||'null'))}catch{}
}
export async function translatePending(catalog,translator,report=()=>{}){
 const pending=translationTargets(catalog);let done=0,failed=0;
 for(const source of pending){
  try{
   const translated=await translator.translate(source);
   if(typeof translated!=='string'||!translated.trim())throw Error('Tradução vazia');
   cache.set(source,translated.trim());done++;
  }catch{failed++}
  if((done+failed)%20===0)persist();
  report({done,failed,total:pending.length});
 }
 const saved=persist();
 return {done,failed,total:pending.length,saved};
}
export function setupLocalization(catalog,root=document){
 if(!catalog)return;
 initProvidedTranslations();
 const menu=root.querySelector('.hero-menu');if(!menu)return;
 const wrap=root.createElement('div');wrap.className='card-image-import';
 const button=root.createElement('button');button.type='button';
 const symbol=root.createElement('span');symbol.className='menu-symbol';symbol.setAttribute('aria-hidden','true');symbol.textContent='文';
 const name=root.createElement('strong');name.textContent='Traduzir cartas para português';
 const arrow=root.createElement('span');arrow.className='menu-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='›';button.append(symbol,name,arrow);
 const status=root.createElement('small');status.className='card-image-import-status';status.setAttribute('aria-live','polite');
 const pending=translationTargets(catalog).length;
 if(!pending){status.textContent='Descrições em português';button.hidden=true}
 else status.textContent=pending+' descrições ou termos ainda sem tradução local';
 wrap.append(button,status);menu.append(wrap);
 if(!pending)return;
 function fallback(){status.textContent='Tradutor local indisponível. Use o Chrome atualizado ou a opção Traduzir para português do navegador.';button.disabled=true}
 if(!globalThis.Translator?.create){fallback();return}
 Promise.resolve(globalThis.Translator.availability(opt)).then(a=>{if(a==='unavailable')fallback()}).catch(()=>{});
 button.onclick=async()=>{
  button.disabled=true;let translator;
  try{
   status.textContent='Preparando tradutor local…';
   translator=await globalThis.Translator.create({...opt,monitor(m){m.addEventListener('downloadprogress',e=>{status.textContent='Baixando idioma: '+Math.round(e.loaded*100)+'%'})}});
   const result=await translatePending(catalog,translator,({done,failed,total})=>{status.textContent='Traduzindo '+(done+failed)+'/'+total+' textos…'});
   status.textContent=result.done+' textos traduzidos'+(result.failed?' • '+result.failed+' pendentes':'')+(result.saved?'':' • não foi possível salvar no navegador');
   if(result.saved&&result.done){name.textContent=result.failed?'Aplicar tradução parcial':'Aplicar tradução';button.onclick=()=>location.reload();button.disabled=false;status.textContent+=' • clique para aplicar';}
   else {button.disabled=false;}
  }catch(e){status.textContent='Não foi possível iniciar o tradutor. Atualize o Chrome ou use a tradução de página do navegador.';button.disabled=false;}
  finally{translator?.destroy?.();}
 };
}
