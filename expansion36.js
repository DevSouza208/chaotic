// Original tactical expansion: recovery and fatigue create timing decisions.
const families=[
 {e:'terra',tribe:'Forja Mineral',icon:'⬢',stat:'power',d:2,names:['Rauk de Diorito','Mina das Pirites','Kard de Alabastro','Velga de Obsidiana'],attacks:['Cisão de Diorito','Sutura de Pirita','Vácuo de Alabastro','Martelo de Obsidiana'],gear:['Malha de Diorito','Lente de Pirita','Prisma de Alabastro','Anel de Obsidiana'],magic:['Coro de Diorito','Trinado de Pirita','Ritornello de Alabastro','Voto de Obsidiana'],fields:['Arcada de Diorito','Fenda de Pirita','Jardim de Alabastro','Pira de Obsidiana']},
 {e:'fogo',tribe:'Forja Mineral',icon:'◆',stat:'courage',d:1,names:['Cyr de Cadinho','Nara do Ferro Vivo','Dorun das Cinzas Brancas','Feyra do Alvorecer Rubro'],attacks:['Pulso de Cadinho','Costura de Ferro Vivo','Anulação da Cinza Branca','Lança do Alvorecer Rubro'],gear:['Malha de Cadinho','Anel de Ferro Vivo','Lente de Cinza Branca','Foco do Alvorecer'],magic:['Canto do Cadinho','Sinfonia de Ferro Vivo','Ritmo de Cinza Branca','Hino do Alvorecer Rubro'],fields:['Cadinho Suspenso','Ponte de Ferro Vivo','Pátio de Cinzas Brancas','Mirante do Alvorecer']},
 {e:'ar',tribe:'Vigília Celeste',icon:'➶',stat:'speed',d:0,names:['Lyr de Altocúmulo','Eros da Bússola','Syrin de Nuvem Negra','Vela da Corrente Boreal'],attacks:['Fissura de Altocúmulo','Remendo da Bússola','Silêncio da Nuvem Negra','Corte da Corrente Boreal'],gear:['Membrana de Altocúmulo','Bobina da Bússola','Lente de Nuvem Negra','Foco da Corrente Boreal'],magic:['Fuga de Altocúmulo','Ritmo da Bússola','Contracanto da Nuvem Negra','Harmonia da Corrente Boreal'],fields:['Cúpula de Altocúmulo','Torre da Bússola','Passo da Nuvem Negra','Ravina da Corrente Boreal']},
 {e:'agua',tribe:'Círculo Abissal',icon:'◈',stat:'wisdom',d:1,names:['Myr de Jade Marinho','Savan das Lagoas','Hélea da Água Fria','Delor do Arrecife Branco'],attacks:['Fenda de Jade Marinho','Sutura das Lagoas','Anulação da Água Fria','Garra do Arrecife Branco'],gear:['Carapaça de Jade Marinho','Núcleo das Lagoas','Lente de Água Fria','Anel do Arrecife Branco'],magic:['Canto de Jade Marinho','Ostinato das Lagoas','Dissonância da Água Fria','Coro do Arrecife Branco'],fields:['Cais de Jade Marinho','Lagoa Suspensa','Templo de Água Fria','Arrecife Branco']}
];
const elNames={terra:'Terra',fogo:'Fogo',ar:'Ar',agua:'Água'},statNames={power:'Poder',courage:'Coragem',speed:'Velocidade',wisdom:'Sabedoria'};
const p=(type,value,condition)=>({type,value,...(condition?{condition}:{})});
const c=(type,value)=>({type,value});
const el=element=>({type:'element',element});
const fx=(type,value,target='enemy',duration)=>({type,value,target,...(duration?{duration}:{})});
const id=(type,g,i)=>'p36-'+type+'-'+g.e+'-'+(i+1);
const make=(type,k,fn)=>Object.fromEntries(families.flatMap(g=>g[k].map((name,i)=>[id(type,g,i),{name,...fn(g,i)}])));
export const creatures36=families.flatMap(g=>g.names.map((name,i)=>{
 const profiles=[
  ['Resistente',77+g.d,[81,74,66,49],'Fôlego constante','Imune à fadiga e reduz 2 de dano de ataques.',[p('fatigueImmune',1),p('reduction',2)]],
  ['Suporte',66+g.d,[71,58,99,72],'Restauração potencial','Durante recuperação ativa, regenera mais 3 após cada ação.',[p('regeneration',3,c('recovery',true))]],
  ['Controlador',68+g.d,[73,76,78,65],'Pressão calculada','Causa +5 de dano contra rivais fatigados.',[p('damage',5,c('enemyFatigue',true))]],
  ['Guardião',73+g.d,[84,69,74,57],'Defesa adaptativa','Barreira inicial 5; durante recuperação ativa, reduz 3 de dano de ataques.',[p('barrier',5),p('reduction',3,c('recovery',true))]]
 ];
 const [role,energy,stats,ability,description,passives]=profiles[i];
 return {id:id('creature',g,i),name,tribe:g.tribe,icon:g.icon,role,energy,elements:[g.e],courage:stats[0],power:stats[1],wisdom:stats[2],speed:stats[3],ability:{name:ability,description},passives};
}));
export const attacks36=make('attack','attacks',(g,i)=>[
 {damage:9+g.d,elementalDamage:{[g.e]:6},conditions:[['element',g.e]],effects:[fx('fatigue',5,'enemy',2)],description:'Requer '+elNames[g.e]+'. '+(9+g.d)+' + 6 elemental; fadiga 5 por 2 ações rivais.'},
 {damage:8+g.d,conditions:[],effects:[fx('recovery',4,'self',2)],cooldown:2,description:(8+g.d)+' de dano; recupera 4 no fim desta ação e da próxima. Recarga 2.'},
 {damage:18+g.d,conditions:[['enemyRecovery',true]],effects:[fx('dispelRecovery',0)],description:'Requer recuperação rival. '+(18+g.d)+' de dano e remove a recuperação temporária.'},
 {damage:17+g.d,conditions:[['enemyFatigue',true]],effects:[{...fx('modifyDiscipline',-6),stat:g.stat}],description:'Requer rival fatigado. '+(17+g.d)+' de dano e -6 '+statNames[g.stat]+' rival.'}
][i]);
export const gear36=make('gear','gear',(g,i)=>[
 {passives:[p('fatigueImmune',1)],stats:{[g.stat]:6},description:'Imune à fadiga. +6 '+statNames[g.stat]+'.'},
 {passives:[p('regeneration',2,c('recovery',true))],description:'Durante recuperação ativa, regenera mais 2 após cada ação.'},
 {passives:[p('damage',4,c('enemyFatigue',true))],description:'+4 de dano contra rival fatigado.'},
 {passives:[p('barrier',4),p('reduction',2,c('recovery',true))],description:'Barreira inicial 4; reduz 2 de dano de ataques quando possui recuperação ativa.'}
][i]);
export const magic36=make('magic','magic',(g,i)=>[
 {cost:1,effects:[fx('fatigue',6+g.d,'enemy',2)],description:'Aplica fadiga '+(6+g.d)+' por 2 ações rivais.'},
 {cost:1,effects:[fx('recovery',5+g.d,'self',3)],description:'Recupera '+(5+g.d)+' ao fim desta ação e das próximas duas ações próprias.'},
 {cost:1,conditions:[['enemyRecovery',true]],effects:[fx('dispelRecovery',0),fx('damage',9+g.d)],description:'Requer recuperação rival. Remove recuperação e causa '+(9+g.d)+' de dano mágico.'},
 {cost:1,conditions:[['fatigue',true]],effects:[fx('purge',0,'self'),fx('recovery',4,'self',2)],description:'Requer fadiga própria. Remove estados negativos e recupera 4 ao fim desta e da próxima ação.'}
][i]);
export const locations36=make('field','fields',(g,i)=>[
 {rules:[p('entryFatigue',4,{type:'notElement',element:g.e})],description:'Quem não possui '+elNames[g.e]+' entra com fadiga 4 por 2 ações.'},
 {rules:[p('entryRecovery',4,el(g.e))],description:elNames[g.e]+' entra com recuperação de 4 por 2 ações.'},
 {rules:[p('damage',3,c('enemyFatigue',true)),p('entryBarrier',3,el(g.e))],description:'Ataques contra rivais fatigados +3 de dano. '+elNames[g.e]+' entra com barreira 3.'},
 {stats:[{stat:g.stat,element:g.e,value:6}],rules:[p('reduction',2,c('recovery',true))],description:elNames[g.e]+' recebe +6 '+statNames[g.stat]+'. Criaturas com recuperação ativa reduzem 2 de dano de ataques.'}
][i]);
