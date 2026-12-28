// Public URLs for original/authorized game art only, stored under a separate
// game-art prefix. No access to the reference archive is needed.
export const ART_BASE='https://rqviicxuxgibpktobkve.supabase.co/storage/v1/object/public/chaotic%20cards/game-art/';
export const MANIFEST_URL=ART_BASE+'manifest.json';
const VALID_ID=/^p[0-9]{2,4}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function manifestIds(value){
 if(value?.version!==1||!Array.isArray(value.ids))return new Set();
 return new Set(value.ids.filter(id=>typeof id==='string'&&id.length<=100&&VALID_ID.test(id)));
}
export function cardImageUrl(id,ids){
 return typeof id==='string'&&VALID_ID.test(id)&&ids.has(id)?ART_BASE+id+'.webp':null;
}
export async function fetchImageManifest(fetcher=globalThis.fetch){
 try{
  const result=await fetcher(MANIFEST_URL,{cache:'no-cache',signal:AbortSignal.timeout(7000)});
  if(!result.ok)return new Set();
  return manifestIds(await result.json());
 }catch{return new Set()}
}
// Rendering stays independent of rules/network state; missing images keep icons.
export function startCardImages(root=document){
 if(typeof root.querySelectorAll!=='function'||typeof MutationObserver==='undefined')return;
 let ids=new Set(),observer=null,queued=false;
 function scan(){
  queued=false;
  for(const host of root.querySelectorAll('[data-card-image]')){
   const id=host.dataset.cardImage,src=cardImageUrl(id,ids);
   if(!src||host.dataset.imageAttempt===id)continue;
   host.dataset.imageAttempt=id;
   const img=root.createElement('img');img.className='card-remote-image';img.alt='';img.loading='lazy';img.decoding='async';
   img.onload=()=>{if(host.dataset.cardImage===id)host.classList.add('has-card-image')};
   img.onerror=()=>img.remove();img.src=src;host.prepend(img);
  }
 }
 function queue(){if(!queued){queued=true;queueMicrotask(scan)}}
 fetchImageManifest().then(available=>{
  ids=available;if(!ids.size)return;scan();
  observer=new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&n.tagName!=='IMG')))queue()});
  observer.observe(root.documentElement,{childList:true,subtree:true});
 });
 return ()=>observer?.disconnect();
}
