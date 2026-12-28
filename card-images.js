// Card art has two sources, both optional and local to the player:
// 1. Original/authorized art published under the game-art prefix.
// 2. A JSON file the player imports on their own device, mapping card id
//    to an image URL they provide. The imported map is stored only in
//    localStorage; nothing is uploaded or shared by the game.
export const ART_BASE='https://rqviicxuxgibpktobkve.supabase.co/storage/v1/object/public/chaotic%20cards/game-art/';
export const MANIFEST_URL=ART_BASE+'manifest.json';
import {loadImportedCatalog,saveImportedCatalog,clearImportedCatalog} from './imported-catalog.js?v=110';
export const IMPORT_STORAGE_KEY='perim-card-images-v1';
const VALID_ID=/^p[0-9]{2,4}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
import {cardId,numericCardId} from './card-id.js?v=110';
const validArtId=id=>numericCardId(id)!==null||VALID_ID.test(id);
export function manifestIds(value){
 if(value?.version!==1||!Array.isArray(value.ids))return new Set();
 return new Set(value.ids.map(cardId).filter(id=>id!==null&&validArtId(id)));
}
function safeImageUrl(value){
 if(typeof value!=='string'||value.length>2048)return null;
 try{
  const url=new URL(value);
  return url.protocol==='https:'||url.protocol==='http:'?url.href:null;
 }catch{return null}
}
// Accepts {"id":"url"}, {"images":{"id":"url"}} or
// {"cartas":[{"id":"...","imagem":"url"}]} / {"cards":[...]}.
export function parseImageMap(value){
 const map=new Map();
 const add=(id,url)=>{
  const clean=safeImageUrl(url);
  const key=cardId(id);if(key!==null&&clean)map.set(key,clean);
 };
 if(!value||typeof value!=='object')return map;
 const list=Array.isArray(value.cartas)?value.cartas:Array.isArray(value.cards)?value.cards:null;
 if(list){
  for(const entry of list)if(entry&&typeof entry==='object')add(entry.id,entry.imagem??entry.image??entry.url);
  return map;
 }
 const source=value.images&&typeof value.images==='object'?value.images:value;
 for(const [id,url] of Object.entries(source))add(id,url);
 return map;
}
export function cardImageUrl(id,ids,imported){
 id=cardId(id);if(id===null)return null;
 if(imported instanceof Map&&imported.has(id))return imported.get(id);
 return validArtId(id)&&ids instanceof Set&&ids.has(id)?ART_BASE+id+'.webp':null;
}
export async function fetchImageManifest(fetcher=globalThis.fetch){
 try{
  const result=await fetcher(MANIFEST_URL,{cache:'no-cache',signal:AbortSignal.timeout(7000)});
  if(!result.ok)return new Set();
  return manifestIds(await result.json());
 }catch{return new Set()}
}
function loadImported(storage){
 try{
  const raw=storage?.getItem(IMPORT_STORAGE_KEY);
  return raw?parseImageMap(JSON.parse(raw)):new Map();
 }catch{return new Map()}
}
function saveImported(storage,map){
 try{storage?.setItem(IMPORT_STORAGE_KEY,JSON.stringify(Object.fromEntries(map)))}catch{}
}
// Rendering stays independent of rules/network state; missing images keep icons.
export function startCardImages(root=document){
 if(typeof root.querySelectorAll!=='function'||typeof MutationObserver==='undefined')return;
 const storage=typeof localStorage!=='undefined'?localStorage:null;
 let ids=new Set(),imported=loadImported(storage),observer=null,queued=false;
 function scan(){
  queued=false;
  for(const host of root.querySelectorAll('[data-card-image]')){
   const id=host.dataset.cardImage,src=cardImageUrl(id,ids,imported);
   if(!src){
    if(host.dataset.imageAttempt){delete host.dataset.imageAttempt;host.classList.remove('has-card-image');host.querySelector(':scope > img.card-remote-image')?.remove()}
    continue;
   }
   if(host.dataset.imageAttempt===id&&host.querySelector(':scope > img.card-remote-image'))continue;
   host.dataset.imageAttempt=id;
   host.querySelector(':scope > img.card-remote-image')?.remove();
   const img=root.createElement('img');img.className='card-remote-image';img.alt='';img.loading='eager';img.decoding='async';
   img.onload=()=>{if(host.dataset.cardImage===id)host.classList.add('has-card-image')};
   img.onerror=()=>img.remove();img.src=src;host.prepend(img);
  }
 }
 function queue(){if(!queued){queued=true;queueMicrotask(scan)}}
 function refresh(){scan();queue()}
 let preloadToken=0;
 function preloadImages(map){
  const urls=[...new Set(map.values())];
  if(!urls.length||typeof Image==='undefined')return;
  const token=++preloadToken;
  let index=0,done=0;
  const status=()=>root.querySelector('.card-image-import-status');
  const worker=()=>{
   if(token!==preloadToken)return;
   if(index>=urls.length){
    const el=status();if(el&&loadImportedCatalog(storage))el.textContent=loadImportedCatalog(storage).total+' carta(s) importada(s) • imagens prontas';
    return;
   }
   const img=new Image();
   img.decoding='async';
   img.onload=img.onerror=()=>{done++;const el=status();if(el&&done%50===0)el.textContent='Carregando imagens em segundo plano: '+done+'/'+urls.length;worker()};
   img.src=urls[index++];
  };
  const start=()=>{for(let i=0;i<8;i++)worker()};
  if(typeof requestIdleCallback==='function')requestIdleCallback(start,{timeout:1500});
  else setTimeout(start,300);
 }
 function buildImportTool(){
  const menu=root.querySelector('.hero-menu');
  if(!menu||root.getElementById('cardImageImport'))return;
  const wrap=root.createElement('div');
  wrap.className='card-image-import';
  const button=root.createElement('button');
  button.id='cardImageImport';button.type='button';
  const label=root.createElement('span');label.className='menu-symbol';label.setAttribute('aria-hidden','true');label.textContent='▦';
  const strong=root.createElement('strong');strong.textContent='Cartas e imagens (JSON)';
  const arrow=root.createElement('span');arrow.className='menu-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='›';
  button.append(label,strong,arrow);
  const input=root.createElement('input');
  input.type='file';input.accept='.json,application/json';input.hidden=true;
  input.setAttribute('aria-label','Importar JSON de imagens das cartas');
  const status=root.createElement('small');
  status.className='card-image-import-status';status.setAttribute('aria-live','polite');
  const clear=root.createElement('button');
  clear.type='button';clear.className='card-image-import-clear';clear.textContent='Remover catálogo e imagens importados';
  function updateStatus(){
   const catalog=loadImportedCatalog(storage);
   status.textContent=catalog?catalog.total+' carta(s) do catálogo importado neste aparelho':imported.size?imported.size+' imagem(ns) ligada(s) neste aparelho':'Nenhum catálogo importado';
   clear.hidden=!imported.size&&!catalog;
  }
  button.onclick=()=>input.click();
  input.onchange=async()=>{
   const file=input.files?.[0];input.value='';
   if(!file)return;
   try{
    const value=JSON.parse(await file.text());
    const catalog=saveImportedCatalog(value,storage);
    const parsed=parseImageMap(value);
    if(catalog)for(const [id,url] of Object.entries(catalog.images))parsed.set(id,url);
    if(!catalog&&!parsed.size){status.textContent='JSON sem cartas ou imagens válidas.';return}
    imported=parsed;saveImported(storage,imported);updateStatus();refresh();preloadImages(imported);
    if(catalog){status.textContent=catalog.total+' carta(s) importada(s). Recarregando...';setTimeout(()=>location.reload(),600)}
   }catch{status.textContent='Não consegui ler esse JSON.'}
  };
  clear.onclick=()=>{
   const hadCatalog=!!loadImportedCatalog(storage);
   imported=new Map();
   try{storage?.removeItem(IMPORT_STORAGE_KEY)}catch{}
   clearImportedCatalog(storage);
   updateStatus();refresh();
   if(hadCatalog)setTimeout(()=>location.reload(),300);
  };
  wrap.append(button,input,status,clear);
  menu.append(wrap);
  updateStatus();
 }
 buildImportTool();
 preloadImages(imported);
 fetchImageManifest().then(available=>{
  ids=available;refresh();
 });
 observer=new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&n.tagName!=='IMG')))queue()});
 observer.observe(root.documentElement,{childList:true,subtree:true});
 refresh();
 return ()=>observer?.disconnect();
}
