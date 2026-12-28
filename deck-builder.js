// A playable deck favors attacks the roster can actually cast. Selection stays
// random among comparable options, while ensuring several unrestricted cards.
const disciplines=['courage','power','wisdom','speed'];
export function buildDeck(attacks,units,fields=[],limit=12,random=Math.random){
 const fighters=units.filter(Boolean);
 const available=Object.entries(attacks).map(([id,a])=>{
  const conditions=a.conditions||[];
  const viable=fighters.length===0||fighters.some(f=>conditions.every(([k,v])=>k==='element'?f.elements?.includes(v):k==='gear'?f.gear===v:disciplines.includes(k)?Number(f[k])>=v:true));
  const fieldMatch=conditions.every(([k,v])=>k!=='field'||fields.length===0||fields.includes(v));
  const always=conditions.length===0;
  const score=(viable?100:0)+(fieldMatch?25:0)+(always?8:0)+random()*7;
  return {id,viable,fieldMatch,always,score};
 }).sort((a,b)=>b.score-a.score);
 const chosen=new Set();
 for(const a of available.filter(a=>a.always).slice(0,Math.min(4,limit)))chosen.add(a.id);
 for(const a of available)if(chosen.size<limit)chosen.add(a.id);
 // The caller receives a normal deck; in-game shuffling still happens separately.
 return [...chosen];
}
