// Canonical card keys keep numbers and JSON object keys interoperable.
const LEGACY=/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;
export function cardId(value){
 if(typeof value==='number')return Number.isSafeInteger(value)&&value>=1&&value<=865?String(value):null;
 if(typeof value!=='string')return null;
 const v=value.trim();
 if(/^\d+$/.test(v))return /^[1-9]\d{0,2}$/.test(v)&&Number(v)<=865?v:null;
 return LEGACY.test(v)?v:null;
}
export function numericCardId(value){const id=cardId(value);return id!==null&&/^\d+$/.test(id)?id:null}
export function indexCards(cards){return new Map(cards.map(c=>[cardId(c.id),c]))}
