// Original tactical expansion: healing denial and synergistic team loadouts.
const guilds=[
 {e:'terra',tribe:'Forja Mineral',icon:'⬢',stat:'power',d:2,theme:['Jaspe','Magnetita Negra','Crisoberilo','Mica','Dolomita','Pórfiro','Granada','Espinélio'],people:['Daran','Torgal','Runa','Varek','Liora','Norr','Kavri','Sorin']},
 {e:'fogo',tribe:'Forja Mineral',icon:'◆',stat:'courage',d:1,theme:['Chama Azul','Breu Rubro','Ferro Líquido','Âmbar Ígneo','Brasa Violeta','Escória Brilhante','Vitrina','Enxofre'],people:['Ravok','Cayra','Solvar','Meryn','Zarok','Ivara','Keldor','Vesryn']},
 {e:'ar',tribe:'Vigília Celeste',icon:'➶',stat:'speed',d:0,theme:['Cirro','Nimbo','Estrato','Alísio','Zéfiro','Vórtice Branco','Brisa Boreal','Altiplano'],people:['Elvar','Vayn','Tirya','Aeron','Cyra','Zevin','Orla','Veyra']},
 {e:'agua',tribe:'Círculo Abissal',icon:'◈',stat:'wisdom',d:1,theme:['Coral Negro','Maré de Prata','Jade Submerso','Nácar Azul','Espuma de Sal','Estuário Verde','Pérola Cinza','Abismo Branco'],people:['Nydra','Lavor','Miral','Deyra','Sarn','Vella','Olyr','Nerith']}
];
const elNames={terra:'Terra',fogo:'Fogo',ar:'Ar',agua:'Água'},statNames={power:'Poder',courage:'Coragem',speed:'Velocidade',wisdom:'Sabedoria'};
const p=(type,value,condition)=>({type,value,...(condition?{condition}:{})}),c=(type,value)=>({type,value}),el=element=>({type:'element',element});
const fx=(type,value,target='enemy',duration)=>({type,value,target,...(duration?{duration}:{})});
const id=(type,g,i)=>'p37-'+type+'-'+g.e+'-'+(i+1);
const make=(type,prefixes,fn)=>Object.fromEntries(guilds.flatMap(g=>prefixes.map((prefix,i)=>[id(type,g,i),{name:prefix+' — '+g.theme[i],...fn(g,i)}])));
export const creatures37=guilds.flatMap(g=>g.people.map((name,i)=>{
 const profiles=[
  ['Guardião',77+g.d,[83,74,66,54],'Cura protegida','Imune ao selo de cura; regenera 2 ao agir.',[p('sealImmune',1),p('regeneration',2)]],
  ['Executor',69+g.d,[75,91,59,65],'Caçada selada','+5 de dano contra rival sob selo de cura.',[p('damage',5,c('enemySeal',true))]],
  ['Curador',65+g.d,[70,58,103,75],'Restauração de reserva','Uma carga adicional; imunidade ao selo de cura.',[p('charges',1),p('sealImmune',1)]],
  ['Defensor',81+g.d,[89,73,62,44],'Escudo vigoroso','Barreira inicial 7; reduz 2 de dano de ataques.',[p('barrier',7),p('reduction',2)]],
  ['Vingador',73+g.d,[80,85,61,59],'Resposta de emergência','Retalia 4 de dano não letal ao sofrer dano real de ataque e sobreviver.',[p('retaliation',4)]],
  ['Condutor',66+g.d,[69,63,96,78],'Economia elemental','Mugics custam uma carga a menos (mínimo 1).',[p('magicDiscount',1)]],
  ['Combatente',70+g.d,[73,87,67,68],'Determinação','Imune ao medo; +4 de dano contra rival fatigado.',[p('fearImmune',1),p('damage',4,c('enemyFatigue',true))]],
  ['Recuperador',68+g.d,[74,62,92,71],'Regeneração blindada','Durante recuperação ativa, regenera mais 2 e reduz 2 de dano recebido.',[p('regeneration',2,c('recovery',true)),p('reduction',2,c('recovery',true))]]
 ];
 const [role,energy,stats,ability,description,passives]=profiles[i];
 return {id:id('creature',g,i),name:name+' de '+g.theme[i],tribe:g.tribe,icon:g.icon,role,energy,elements:[g.e],courage:stats[0],power:stats[1],wisdom:stats[2],speed:stats[3],ability:{name:ability,description},passives};
}));
export const attacks37=make('attack',['Inibidor','Pressão selada','Transfusão','Prisão elemental','Golpe de resgate','Ruptura de guarda','Impulso disciplinar','Chave de carga'],(g,i)=>[
 {damage:9+g.d,conditions:[],effects:[fx('seal',1,'enemy',2)],description:(9+g.d)+' de dano e bloqueia curas por 2 ações do rival.'},
 {damage:18+g.d,conditions:[['enemySeal',true]],effects:[fx('fatigue',4,'enemy',2)],description:'Requer rival sob selo de cura. '+(18+g.d)+' de dano e fadiga 4 por 2 ações.'},
 {damage:12+g.d,conditions:[['hp',.6]],effects:[fx('lifesteal',.5,'self')],description:'Energia até 60%. '+(12+g.d)+' de dano e cura de 50% do dano real.'},
 {damage:8,elementalDamage:{[g.e]:9+g.d},conditions:[['element',g.e]],effects:[fx('magicLock',1)],description:'Requer '+elNames[g.e]+'. 8 + '+(9+g.d)+' elemental e bloqueia magias por uma ação.'},
 {damage:10+g.d,conditions:[['seal',true]],effects:[fx('purge',0,'self'),fx('heal',7,'self')],description:'Requer selo próprio. '+(10+g.d)+' de dano, remove estados negativos e cura 7.'},
 {damage:12+g.d,conditions:[['enemyBarrier',true]],effects:[fx('shatter',0),fx('rupture',3,'enemy',2)],description:'Requer barreira rival. '+(12+g.d)+' de dano, quebra a barreira restante e aplica ruptura 3 por 2 ações.'},
 {damage:15+g.d,conditions:[[g.stat,75]],effects:[{...fx('modifyDiscipline',6,'self'),stat:g.stat}],description:statNames[g.stat]+' ≥ 75: '+(15+g.d)+' de dano e +6 '+statNames[g.stat]+'.'},
 {damage:8+g.d,conditions:[],effects:[fx('charge',1,'self')],cooldown:3,description:(8+g.d)+' de dano e uma carga própria. Recarga 3.'}
][i]);
export const gear37=make('gear',['Talismã restaurador','Lente de contenção','Ampola de proteção','Placa de reserva','Esporão de reação','Foco econômico','Catalisador de fadiga','Matriz regenerativa'],(g,i)=>[
 {passives:[p('sealImmune',1)],energy:5,description:'Imune ao selo de cura. Energia +5.'},
 {passives:[p('damage',4,c('enemySeal',true))],description:'+4 de dano contra rival sob selo de cura.'},
 {charges:1,passives:[p('sealImmune',1)],description:'Uma carga extra; imunidade ao selo de cura.'},
 {passives:[p('barrier',6)],stats:{[g.stat]:6},description:'Barreira inicial 6 e +6 '+statNames[g.stat]+'.'},
 {passives:[p('retaliation',3+g.d)],description:'Retalia '+(3+g.d)+' de dano não letal ao perder energia para um ataque e sobreviver.'},
 {passives:[p('magicDiscount',1)],description:'Mugics custam uma carga a menos (mínimo 1).'},
 {passives:[p('damage',3,c('enemyFatigue',true))],description:'+3 de dano contra rival fatigado.'},
 {passives:[p('regeneration',2,c('recovery',true)),p('reduction',2,c('recovery',true))],description:'Durante recuperação ativa, regenera mais 2 ao agir e reduz 2 de dano de ataques.'}
][i]);
export const magic37=make('magic',['Acorde de interrupção','Eco selado','Coro de desbloqueio','Cadência curativa','Hino do escudo','Nota catalítica','Trinado de vigor','Dissonância drenante'],(g,i)=>[
 {cost:1,effects:[fx('seal',1,'enemy',3)],description:'Bloqueia curas por 3 ações rivais.'},
 {cost:2,conditions:[['enemySeal',true]],effects:[fx('damage',16+g.d),fx('rupture',4,'enemy',2)],description:'Requer rival sob selo de cura. '+(16+g.d)+' de dano mágico e ruptura 4 por 2 ações.'},
 {cost:1,conditions:[['seal',true]],effects:[fx('purge',0,'self'),fx('heal',10,'self')],description:'Requer selo próprio. Remove estados negativos e cura 10.'},
 {cost:2,effects:[fx('recovery',6,'self',3),fx('heal',5,'self')],description:'Cura 5 e recupera 6 no fim desta ação e das próximas duas.'},
 {cost:1,effects:[fx('barrier',11,'self')],description:'Ganha barreira 11.'},
 {cost:1,conditions:[['enemyFatigue',true]],effects:[fx('damage',10+g.d),fx('seal',1,'enemy',2)],description:'Requer rival fatigado. '+(10+g.d)+' de dano mágico e selo de cura por 2 ações.'},
 {cost:1,effects:[{...fx('modifyDiscipline',12,'self'),stat:g.stat},fx('heal',6,'self')],description:'+12 '+statNames[g.stat]+' e cura 6.'},
 {cost:2,conditions:[['enemyCharges',1]],effects:[fx('transferCharge',1),fx('damage',11+g.d)],description:'Requer uma carga rival. Transfere uma carga e causa '+(11+g.d)+' de dano mágico.'}
][i]);
export const locations37=make('field',['Santuário lacrado','Arena da contenção','Refúgio purificador','Bastião vital','Passarela reativa','Observatório musical','Câmara de exaustão','Jardim revitalizante'],(g,i)=>[
 {rules:[p('entrySeal',2,{type:'notElement',element:g.e})],description:'Quem não possui '+elNames[g.e]+' entra com selo de cura por 2 ações.'},
 {rules:[p('damage',3,c('enemySeal',true))],bonus:{[g.e]:3},description:'+3 de dano contra rivais selados; '+elNames[g.e]+' +3 de dano elemental.'},
 {rules:[p('entryPurge',1,el(g.e))],stats:[{stat:g.stat,element:g.e,value:7}],description:elNames[g.e]+' remove estados negativos na entrada e ganha +7 '+statNames[g.stat]+'.'},
 {rules:[p('entryBarrier',6,el(g.e)),p('entryRecovery',3,el(g.e))],description:elNames[g.e]+' ganha barreira 6 e recuperação 3 por 2 ações na entrada.'},
 {rules:[p('retaliation',3,el(g.e))],description:elNames[g.e]+' retalia 3 de dano não letal ao sofrer dano real de ataque e sobreviver.'},
 {rules:[p('magicCost',-1,el(g.e))],description:'Mugics de '+elNames[g.e]+' custam uma carga a menos (mínimo 1).'},
 {rules:[p('entryFatigue',3,{type:'notElement',element:g.e}),p('damage',2,c('enemyFatigue',true))],description:'Outros elementos entram com fadiga 3 por 2 ações; +2 dano contra rivais fatigados.'},
 {rules:[p('regeneration',2,c('recovery',true)),p('reduction',2,c('recovery',true))],description:'Criaturas com recuperação ativa regeneram mais 2 ao agir e reduzem 2 de dano de ataques.'}
][i]);
