// Original tactical cards built around resource trade-offs, retaliation and
// energy drain. Definitions remain independent of art and of the network.
const guilds=[
 {el:'terra',tribe:'Forja Mineral',icon:'⬢',stat:'power',delta:2,creatures:['Keldra de Granito','Amon de Cádmio','Tervan das Jazidas','Nox do Geodo','Edris de Hematita'],attacks:['Abalo de Hematita','Prensa de Cádmio','Sifão de Jazida','Arco de Granito','Bastilha de Geodo'],gear:['Espinhos de Hematita','Fuso de Cádmio','Câmara de Granito','Anel de Jazida','Couraça de Geodo'],magic:['Cadência de Hematita','Trinado de Cádmio','Hino da Jazida','Coro de Granito','Ostinato de Geodo'],fields:['Jazida de Hematita','Galeria de Cádmio','Baluarte de Granito','Fosso de Hematita','Coração do Geodo']},
 {el:'fogo',tribe:'Forja Mineral',icon:'◆',stat:'courage',delta:1,creatures:['Kavra de Tungstenita','Ixor das Fornalhas','Pyrel das Centelhas','Cyrna de Silício','Orvak da Brasa Azul'],attacks:['Chama de Tungstenita','Colisão Silícica','Sifão de Centelha','Rastro de Brasa Azul','Baluarte de Fuligem'],gear:['Esporão Silícico','Bobina de Tungstenita','Câmara de Centelhas','Anel de Brasa Azul','Malha Silícica'],magic:['Cântico de Tungstenita','Compasso Silícico','Interlúdio de Centelha','Arranjo da Brasa Azul','Síncope de Fuligem'],fields:['Oficina de Tungstenita','Domo Silícico','Fortaleza das Centelhas','Garganta da Brasa Azul','Pátio de Fuligem']},
 {el:'ar',tribe:'Vigília Celeste',icon:'➶',stat:'speed',delta:0,creatures:['Arelis do Cinturão','Zefor da Mesosfera','Ian de Turmalina','Lyra das Rajadas','Merox do Zênite Boreal'],attacks:['Fratura de Turmalina','Impacto Mesosférico','Sifão de Rajada','Estouro Boreal','Escudo de Isóbara'],gear:['Espinho de Turmalina','Anel Mesosférico','Rotor de Rajada','Núcleo Boreal','Membrana Isobárica'],magic:['Hino de Turmalina','Fuga Mesosférica','Coro das Rajadas','Cantiga Boreal','Ritmo Isobárico'],fields:['Cinturão de Turmalina','Torre Mesosférica','Passo das Rajadas','Estação Boreal','Jardim das Isóbaras']},
 {el:'agua',tribe:'Círculo Abissal',icon:'◈',stat:'wisdom',delta:1,creatures:['Nymar de Pérola Negra','Seldin das Correntes','Arni do Lodo Azul','Vetra das Ondas','Orya de Nácar Verde'],attacks:['Onda de Pérola Negra','Pressão de Lodo Azul','Sifão de Corrente','Eco de Nácar Verde','Muralha de Espuma'],gear:['Espinho de Pérola','Bobina Pelágica','Reservatório de Lodo','Anel de Nácar Verde','Escudo de Espuma'],magic:['Hino de Pérola Negra','Canto de Lodo Azul','Verso das Correntes','Ostinato de Nácar Verde','Síncope de Espuma'],fields:['Jardim de Pérola Negra','Câmara de Lodo Azul','Cânion das Correntes','Recife de Nácar Verde','Fortaleza das Espumas']}
];
const en={terra:'Terra',fogo:'Fogo',ar:'Ar',agua:'Água'},sn={power:'Poder',courage:'Coragem',speed:'Velocidade',wisdom:'Sabedoria'};
const p=(type,value,condition)=>({type,value,...(condition?{condition}:{})});
const condition=(type,value)=>({type,value});
const el=element=>({type:'element',element});
const fx=(type,value,target='enemy',duration)=>({type,value,target,...(duration?{duration}:{})});
const makeId=(category,g,i)=>'p35-'+category+'-'+g.el+'-'+(i+1);
const make=(category,list,fn)=>Object.fromEntries(guilds.flatMap(g=>g[list].map((name,i)=>[makeId(category,g,i),{name,...fn(g,i)}])));
export const creatures35=guilds.flatMap(g=>g.creatures.map((name,i)=>{
 const d=g.delta;
 const profiles=[
  ['Retaliador',79+d,[87,78,59,43],'Contra-choque','Retalia '+(3+d)+' de dano não letal quando perde energia para um ataque e sobrevive.',[p('retaliation',3+d)]],
  ['Regente',63+d,[66,54,104,72],'Sintonia econômica','Mugics custam uma carga a menos, mínimo 1.',[p('magicDiscount',1)]],
  ['Defensor',75+d,[76,73,72,52],'Casco reativo','Barreira inicial 5. Retalia 4 se possuía barreira antes do ataque, perdeu energia e sobreviveu.',[p('barrier',5),p('retaliation',4,condition('barrier',true))]],
  ['Suporte',67+d,[72,64,86,77],'Ressonância defensiva','Uma carga inicial extra; regenera 3 após agir se estiver sob medo.',[p('charges',1),p('regeneration',3,condition('fear',true))]],
  ['Finalizador',69+d,[76,92,57,67],'Foco corrosivo','Imune à ruptura; +5 de dano contra rival corroído.',[p('ruptureImmune',1),p('damage',5,condition('enemyCorrosion',true))]]
 ];
 const [role,energy,stats,ability,description,passives]=profiles[i];
 return {id:makeId('creature',g,i),name,tribe:g.tribe,role,icon:g.icon,energy,elements:[g.el],courage:stats[0],power:stats[1],wisdom:stats[2],speed:stats[3],ability:{name:ability,description},passives};
}));
export const attacks35=make('attack','attacks',(g,i)=>{
 const d=g.delta,n=en[g.el];
 return [
  {damage:12+d,elementalDamage:{[g.el]:7},conditions:[['element',g.el]],effects:[fx('lifesteal',.5,'self')],description:'Requer '+n+'. '+(12+d)+' + 7 elemental. Recupera 50% da energia que o rival realmente perdeu.'},
  {damage:21+d,conditions:[['charges',1]],effects:[fx('charge',-1,'self'),fx('rupture',3,'enemy',2)],description:'Gasta uma carga própria: '+(21+d)+' de dano e ruptura 3 por 2 ações.'},
  {damage:18+d,conditions:[['enemyCharges',1]],effects:[fx('transferCharge',1)],cooldown:3,description:'Requer carga rival. '+(18+d)+' de dano; se o rival sobreviver, transfere 1 carga para si. Recarga 3.'},
  {damage:16+d,conditions:[['fear',true]],effects:[fx('cleanse',0,'self'),fx('lifesteal',.4,'self')],description:'Sob medo: '+(16+d)+' de dano, remove o medo e recupera 40% do dano real.'},
  {damage:8+d,conditions:[],effects:[fx('barrier',6,'self'),{...fx('modifyDiscipline',5,'self'),stat:g.stat}],cooldown:2,description:(8+d)+' de dano, barreira 6 e +5 '+sn[g.stat]+'. Recarga 2.'}
 ][i];
});
export const gear35=make('gear','gear',(g,i)=>{
 const d=g.delta,n=en[g.el];return [
  {passives:[p('retaliation',3+d)],description:'Retalia '+(3+d)+' de dano não letal ao perder energia para um ataque e sobreviver.'},
  {passives:[p('magicDiscount',1)],description:'Mugics custam uma carga a menos (mínimo 1).'},
  {passives:[p('barrier',5),p('retaliation',3,condition('barrier',true))],description:'Barreira inicial 5; retalia 3 ao sofrer dano de ataque e sobreviver se possuía barreira.'},
  {charges:1,stats:{[g.stat]:7},description:'Uma carga extra e +7 '+sn[g.stat]+'.'},
  {resistance:{[g.el]:5+d},passives:[p('damage',3,condition('enemyRupture',true))],description:'Resistência '+n+' '+(5+d)+'; +3 de dano contra rival sob ruptura.'}
 ][i];
});
export const magic35=make('magic','magic',(g,i)=>{
 const d=g.delta;return [
  {cost:2,effects:[fx('heal',18+d,'self'),fx('barrier',5,'self')],description:'Cura '+(18+d)+' e ganha barreira 5.'},
  {cost:2,effects:[fx('damage',16+d),fx('magicLock',2)],description:(16+d)+' de dano mágico; bloqueia magias por 2 ações do rival.'},
  {cost:1,conditions:[['enemyCharges',1]],effects:[fx('transferCharge',1),fx('damage',5)],description:'Requer carga rival. Transfere 1 carga do rival para si e causa 5 de dano.'},
  {cost:1,conditions:[['fear',true]],effects:[fx('purge',0,'self'),fx('barrier',8,'self')],description:'Sob medo: remove efeitos negativos e ganha barreira 8.'},
  {cost:2,conditions:[[g.stat,75]],effects:[fx('damage',13+d),fx('rupture',4,'enemy',2)],description:sn[g.stat]+' ≥ 75: '+(13+d)+' de dano mágico e ruptura 4 por 2 ações.'}
 ][i];
});
export const locations35=make('field','fields',(g,i)=>{
 const d=g.delta,n=en[g.el];return [
  {rules:[p('retaliation',3+d,el(g.el))],description:n+' retalia '+(3+d)+' de dano não letal após perder energia para um ataque e sobreviver.'},
  {rules:[p('magicCost',-1,el(g.el))],description:'Mugics de '+n+' custam uma carga a menos (mínimo 1).'},
  {rules:[p('entryBarrier',5,el(g.el)),p('retaliation',2,condition('barrier',true))],description:n+' ganha barreira 5 na entrada. Quem possuía barreira retalia 2 ao sofrer dano de ataque e sobreviver.'},
  {stats:[{stat:g.stat,element:g.el,value:8}],rules:[p('entryCharge',1,el(g.el))],description:n+' ganha +8 de '+sn[g.stat]+' e uma carga na entrada.'},
  {bonus:{[g.el]:4+d},rules:[p('damage',3,condition('enemyCorrosion',true))],description:n+' +'+(4+d)+' dano elemental; +3 de dano contra rivais corroídos.'}
 ][i];
});
