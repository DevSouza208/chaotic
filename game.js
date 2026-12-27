const creatures=[
{name:'Maxxor',tribe:'OverWorld',icon:'🛡️',energy:75,elements:['terra','fogo'],courage:100,power:80,wisdom:90,speed:60,attacks:['strike','earth','brave','last','city']},
{name:'Chaor',tribe:'UnderWorld',icon:'🔥',energy:80,elements:['fogo'],courage:80,power:110,wisdom:60,speed:50,attacks:['strike','fire','rage','last','lava']},
{name:'Mipedian',tribe:'Mipedian',icon:'🐉',energy:65,elements:['ar'],courage:65,power:65,wisdom:70,speed:110,attacks:['strike','wind','rage','desert','brave']}];
const attacks={
strike:{name:'Golpe básico',damage:12,description:'Sempre disponível',conditions:[]},
earth:{name:'Impacto terrestre',damage:23,description:'Elemento Terra',conditions:[['element','terra']]},
fire:{name:'Explosão ígnea',damage:25,description:'Elemento Fogo',conditions:[['element','fogo']]},
wind:{name:'Corte de vento',damage:22,description:'Elemento Ar',conditions:[['element','ar']]},
brave:{name:'Golpe destemido',damage:24,description:'Sem medo',conditions:[['fear',false]]},
rage:{name:'Fúria do medo',damage:32,description:'Sob efeito de medo',conditions:[['fear',true]]},
last:{name:'Última resistência',damage:38,description:'Energia até 25%',conditions:[['hp',.25]]},
city:{name:'Força da cidade',damage:30,description:'Campo Cidade',conditions:[['field','city']]},
lava:{name:'Erupção',damage:34,description:'Campo Lago de lava',conditions:[['field','lava']]},
desert:{name:'Tempestade de areia',damage:32,description:'Campo Deserto',conditions:[['field','desert']]}};
const $=id=>document.getElementById(id);
const fields={city:'Cidade',lava:'Lago de lava',desert:'Deserto'};
let state;
function fighter(c,gear,mugic){const max=c.energy+(gear==='armor'?15:0);return {...c,max,hp:max,gear,mugic,charges:2,fear:0}}
function allowed(a,f){return a.conditions.every(([type,v])=>{switch(type){case 'element':return f.elements.includes(v);case 'fear':return Boolean(f.fear)===v;case 'hp':return f.hp/f.max<=v;case 'field':return state.field===v;default:return false}})}
function log(t){state.log.unshift(t)}
function hit(a,f,target){const damage=a.damage+(f.gear==='blade'?5:0);target.hp=Math.max(0,target.hp-damage);log(f.name+' usou '+a.name+' e causou '+damage+' de dano.');f.fear=Math.max(0,f.fear-1)}
function cast(f,target){if(!f.charges)return;f.charges--;if(f.mugic==='heal'){f.hp=Math.min(f.max,f.hp+25);log(f.name+' recuperou energia.')}else{target.fear=2;log(target.name+' está com medo por dois turnos.')}f.fear=Math.max(0,f.fear-1)}
function turn(id){if(state.over)return;const {player,enemy}=state;if(id==='mugic'){if(!player.charges)return;cast(player,enemy)}else if(id==='defend'){player.fear=Math.max(0,player.fear-1);log(player.name+' assumiu postura defensiva.')}else{const a=attacks[id];if(!player.attacks.includes(id)||!a||!allowed(a,player))return;hit(a,player,enemy)}
if(enemy.hp>0){if(enemy.hp/enemy.max<.3&&enemy.charges&&enemy.mugic==='heal'){cast(enemy,player)}else{const a=enemy.attacks.map(k=>attacks[k]).filter(a=>allowed(a,enemy)).sort((a,b)=>b.damage-a.damage)[0];hit(id==='defend'?{...a,damage:Math.ceil(a.damage/2)}:a,enemy,player)}}state.over=!player.hp||!enemy.hp;if(state.over)log(player.hp?'Vitória!':'Derrota!');state.turn++;render()}
function render(){$('location').textContent=fields[state.field]+' • Turno '+state.turn;$('fighters').innerHTML=[state.player,state.enemy].map((f,i)=>'<article class="'+(i?'enemy':'')+'"><div class="portrait">'+f.icon+'</div><small>'+f.tribe+'</small><h2>'+f.name+'</h2><div class="bar"><i style="width:'+100*f.hp/f.max+'%"></i></div><p>Energia '+f.hp+'/'+f.max+' · Mugic '+f.charges+'</p><small>Coragem '+f.courage+' · Poder '+f.power+' · Sabedoria '+f.wisdom+' · Velocidade '+f.speed+'</small><p>'+ (f.fear?'⚠ Medo ('+f.fear+')':'Sem medo')+'</p></article>').join('');$('actions').replaceChildren();function button(id,title,desc,enabled){const b=document.createElement('button');b.disabled=!enabled||state.over;b.textContent=title;const s=document.createElement('small');s.textContent=desc;b.append(s);b.onclick=()=>turn(id);$('actions').append(b)}for(const id of state.player.attacks){const a=attacks[id];button(id,a.name+' · '+(a.damage+(state.player.gear==='blade'?5:0)),a.description,allowed(a,state.player))}button('mugic','Usar Mugic',state.player.mugic==='heal'?'Recupera 25 de energia':'Aplica medo',state.player.charges>0);button('defend','Defender','Reduz o próximo ataque',true);$('log').textContent=state.log.join('\n');$('log').style.whiteSpace='pre-line'}
function start(){const i=Number($('creature').value);state={player:fighter(creatures[i],$('gear').value,$('mugic').value),enemy:fighter(creatures[(i+1)%creatures.length],'none','heal'),field:$('field').value,turn:1,over:false,log:['Duelo iniciado.']};render()}
creatures.forEach((c,i)=>$('creature').add(new Option(c.name,i)));$('start').onclick=start;start();
