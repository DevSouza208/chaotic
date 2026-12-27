const base='https://rqviicxuxgibpktobkve.supabase.co';
const key='sb_publishable_8-8hQD8ePCNPfsJH5AQteg_aR_2P6cT';
export const roomCode=()=>crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase();
export async function roomRequest(session,op,payload={},expected=0){
 const response=await fetch(base+'/rest/v1/rpc/battle_room',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({op,room_code:session.code,token:session.token,payload,expected}),signal:AbortSignal.timeout(10000)});
 const data=await response.json();if(!response.ok)throw Error(data.message||'Falha de conexão');return data;
}
