// Original 168-card milestone expansion: piercing, recharging and combinations.
const guilds=[
 {e:'terra',tribe:'Forja Mineral',icon:'⬢',stat:'power',d:2,theme:['Bauxita','Selenita','Mármore Negro','Calcedônia','Aragonita','Topázio','Apatita','Malaquita','Rodonita'],people:['Ardan','Nael','Trovik','Mylra','Keran','Vorla','Sildur','Zayra','Beron']},
 {e:'fogo',tribe:'Forja Mineral',icon:'◆',stat:'courage',d:1,theme:['Brasas de Vidro','Cobre Incandescente','Vapores de Bronze','Sopro Rubi','Fulgor de Âmbar','Cinza de Prata','Forno Turquesa','Latão Rubro','Chama de Safira'],people:['Cyran','Davra','Malrok','Inyra','Ravik','Teldra','Vorin','Kyara','Solren']},
 {e:'ar',tribe:'Vigília Celeste',icon:'➶',stat:'speed',d:0,theme:['Sopros de Altura','Nimbo Dourado','Estrato de Prata','Vento do Norte','Frente Polar','Névoa de Íon','Arco de Nuvens','Cinturão de Brisa','Céu Violeta'],people:['Avaris','Zephra','Elvyn','Nivara','Orlyn','Syven','Talira','Variel','Orryn']},
 {e:'agua',tribe:'Círculo Abissal',icon:'◈',stat:'wisdom',d:1,theme:['Nácar de Marfim','Coral Escarlate','Sal Azul','Laguna de Vidro','Maré de Cobalto','Algas de Prata','Salina da Lua','Ágata Pelágica','Lago de Madrepérola'],people:['Nerek','Veyla','Miran','Tyssa','Aqual','Meria','Lynor','Davrae','Orissa']}
];
const en={terra:'Terra',fogo:'Fogo',ar:'Ar',agua:'Água'},sn={power:'Poder',courage:'Coragem',speed:'Velocidade',wisdom:'Sabedoria'};
const p=(type,value,condition)=>({type,value,...(condition?{condition}:{})}),c=(type,value)=>({type,value}),el=element=>({type:'element',element});
const fx=(type,value,target='enemy',duration)=>({type,value,target,...(duration?{duration}:{})});
const id=(type,g,i)=>'p38-'+type+'-'+g.e+'-'+(i+1);
const make=(type,prefixes,fn)=>Object.fromEntries(guilds.flatMap(g=>prefixes.map((prefix,i)=>[id(type,g,i),{name:prefix+' de '+g.theme[i],...fn(g,i)}])));
export const creatures38=guilds.flatMap(g=>g.people.map((name,i)=>{
 const profiles=[
  ['Perfurador',66+g.d,[73,92,59,74],'Ponta penetrante','Ataques perfuram até '+(4+g.d)+' de barreira após outras reduções.',[p('barrierPierce',4+g.d)]],
  ['Vanguarda',76+g.d,[82,79,65,54],'Pressão blindada','Barreira inicial 6; ataques perfuram 3 de barreira enquanto tiver barreira própria.',[p('barrier',6),p('barrierPierce',3,c('barrier',true))]],
  ['Guardião',79+g.d,[88,75,62,44],'Proteção vital','Imune ao selo de cura e reduz 3 de dano de ataques.',[p('sealImmune',1),p('reduction',3)]],
  ['Tático',64+g.d,[71,61,96,85],'Escuta profunda','Uma carga extra; +4 de dano contra rival com recuperação ativa.',[p('charges',1),p('damage',4,c('enemyRecovery',true))]],
  ['Resistente',74+g.d,[83,72,74,54],'Ânimo robusto','Imune à fadiga e ao medo.',[p('fatigueImmune',1),p('fearImmune',1)]],
  ['Sustentação',70+g.d,[74,64,89,64],'Restauro em combate','Regenera 2 ao agir; com recuperação ativa regenera mais 2.',[p('regeneration',2),p('regeneration',2,c('recovery',true))]],
  ['Vingador',71+g.d,[80,86,60,64],'Espinhos de defesa','Retalia 4 de dano não letal ao perder energia por ataque e sobreviver.',[p('retaliation',4)]],
  ['Condutor',65+g.d,[70,57,99,80],'Condução eficiente','Mugics custam uma carga a menos (mínimo 1).',[p('magicDiscount',1)]],
  ['Executor',68+g.d,[77,95,58,69],'Último impulso','+6 de dano com energia até 35%; imune à ruptura.',[p('damage',6,c('hp',.35)),p('ruptureImmune',1)]]
 ];
 const [role,energy,stats,ability,description,passives]=profiles[i];
 return {id:id('creature',g,i),name:name+' — '+g.theme[i],tribe:g.tribe,icon:g.icon,role,energy,elements:[g.e],courage:stats[0],power:stats[1],wisdom:stats[2],speed:stats[3],ability:{name:ability,description},passives};
}));
export const attacks38=make('attack',['Agulha perfurante','Pulsação blindada','Impulso veloz','Vórtice de recarga','Corte restaurador','Reação selada','Fragmentação','Sutura de pressão','Pulso de disciplina'],(g,i)=>[
 {damage:13+g.d,barrierPierce:6,conditions:[],description:(13+g.d)+' de dano; até 6 atravessam a barreira.'},
 {damage:16+g.d,barrierPierce:8,conditions:[['enemyBarrier',true]],description:'Requer barreira rival. '+(16+g.d)+' de dano; até 8 atravessam a barreira.'},
 {damage:8,elementalDamage:{[g.e]:10+g.d},conditions:[['element',g.e]],effects:[fx('boost',4,'self',2)],description:'Requer '+en[g.e]+'. 8 + '+(10+g.d)+' elemental e +4 dano por 2 ações próprias.'},
 {damage:8+g.d,conditions:[],effects:[fx('cooldownReduce',2,'self')],cooldown:3,description:(8+g.d)+' de dano e reduz outras recargas em mais 2. Recarga própria 3.'},
 {damage:15+g.d,conditions:[['enemyRecovery',true]],effects:[fx('dispelRecovery',0),fx('lifesteal',.3,'self')],description:'Requer recuperação rival. '+(15+g.d)+' de dano; remove recuperação e cura 30% do dano real.'},
 {damage:17+g.d,conditions:[['enemySeal',true]],effects:[fx('rupture',3,'enemy',2)],description:'Requer rival selado. '+(17+g.d)+' de dano e ruptura 3 por 2 ações.'},
 {damage:14+g.d,conditions:[['enemyFatigue',true]],barrierPierce:4,effects:[fx('corrosion',2,'enemy',2)],description:'Requer fadiga rival. '+(14+g.d)+' de dano, perfura até 4 de barreira e aplica corrosão 2 por 2 ações.'},
 {damage:11+g.d,conditions:[['hp',.4]],effects:[fx('purge',0,'self'),fx('barrier',7,'self')],description:'Energia até 40%: '+(11+g.d)+' de dano, remove estados negativos e ganha barreira 7.'},
 {damage:14+g.d,conditions:[[g.stat,75]],effects:[{...fx('modifyDiscipline',-8),stat:g.stat}],description:sn[g.stat]+' ≥ 75: '+(14+g.d)+' de dano e -8 '+sn[g.stat]+' rival.'}
][i]);
export const gear38=make('gear',['Ponta penetrante','Emissor blindado','Talismã vital','Anel de sintonia','Revestimento estável','Reservatório de cura','Esporão reativo','Condutor híbrido'],(g,i)=>[
 {passives:[p('barrierPierce',4+g.d)],description:'Ataques perfuram até '+(4+g.d)+' de barreira.'},
 {passives:[p('barrier',4),p('barrierPierce',3,c('barrier',true))],description:'Barreira inicial 4; perfura 3 de barreira enquanto tiver barreira própria.'},
 {passives:[p('sealImmune',1),p('reduction',1)],description:'Imune ao selo de cura; reduz 1 de dano de ataques.'},
 {charges:1,passives:[p('damage',3,c('enemyRecovery',true))],description:'Uma carga extra e +3 de dano contra rival com recuperação ativa.'},
 {passives:[p('fatigueImmune',1)],stats:{[g.stat]:8},description:'Imune à fadiga e +8 '+sn[g.stat]+'.'},
 {passives:[p('regeneration',2,c('recovery',true)),p('reduction',2,c('recovery',true))],description:'Com recuperação ativa, regenera mais 2 ao agir e reduz 2 de dano recebido.'},
 {passives:[p('retaliation',3)],resistance:{[g.e]:4},description:'Retalia 3 de dano não letal se sofrer dano real de ataque e sobreviver. Resistência '+en[g.e]+' 4.'},
 {passives:[p('magicDiscount',1)],stats:{[g.stat]:4},description:'Mugics custam uma carga a menos (mínimo 1); +4 '+sn[g.stat]+'.'}
][i]);
export const magic38=make('magic',['Acorde de recarga','Frequência de proteção','Hino de purificação','Contracanto de cura','Cadência da ruptura','Coda corrosiva','Nota de transferência','Sinfonia disciplinar'],(g,i)=>[
 {cost:1,effects:[fx('cooldownReduce',2,'self'),fx('heal',4,'self')],description:'Reduz recargas existentes em mais 2 e cura 4.'},
 {cost:2,effects:[fx('barrier',13,'self'),fx('recovery',4,'self',2)],description:'Barreira 13 e recuperação 4 nesta e na próxima ação própria.'},
 {cost:1,conditions:[['ownStatus',true]],effects:[fx('purge',0,'self'),fx('heal',10,'self')],description:'Requer estado negativo próprio. Purifica e cura 10.'},
 {cost:1,conditions:[['enemyRecovery',true]],effects:[fx('dispelRecovery',0),fx('seal',1,'enemy',2)],description:'Requer recuperação rival. Remove recuperação e bloqueia cura por 2 ações.'},
 {cost:2,effects:[fx('rupture',5,'enemy',2),fx('damage',10+g.d)],description:'Ruptura 5 por 2 ações e '+(10+g.d)+' de dano mágico.'},
 {cost:1,conditions:[['enemyFatigue',true]],effects:[fx('corrosion',4,'enemy',2),fx('damage',6+g.d)],description:'Requer rival fatigado. Corrosão 4 por 2 ações e '+(6+g.d)+' de dano.'},
 {cost:1,conditions:[['enemyCharges',1]],effects:[fx('transferCharge',1),fx('cooldownReduce',1,'self')],description:'Requer carga rival. Transfere uma carga e reduz recargas próprias em mais 1.'},
 {cost:1,conditions:[[g.stat,75]],effects:[{...fx('modifyDiscipline',10,'self'),stat:g.stat},fx('barrier',4,'self')],description:sn[g.stat]+' ≥ 75: +10 '+sn[g.stat]+' e barreira 4.'}
][i]);
export const locations38=make('field',['Corredor perfurante','Muralha de ressonância','Refúgio propício','Santuário de recarga','Fosso de contenção','Bastião restaurador','Ponte reativa','Observatório dos ecos'],(g,i)=>[
 {rules:[p('barrierPierce',4,el(g.e))],description:'Ataques de criaturas de '+en[g.e]+' perfuram até 4 de barreira.'},
 {rules:[p('entryBarrier',5,el(g.e)),p('barrierPierce',2,c('barrier',true))],description:en[g.e]+' ganha barreira 5 na entrada. Quem tem barreira perfura 2 de barreira rival.'},
 {rules:[p('entryPurge',1,el(g.e)),p('regeneration',2,el(g.e))],description:en[g.e]+' remove estados negativos na entrada e regenera 2 por ação.'},
 {rules:[p('entryCharge',1,el(g.e))],stats:[{stat:g.stat,element:g.e,value:7}],description:en[g.e]+' ganha uma carga e +7 '+sn[g.stat]+'.'},
 {rules:[p('entrySeal',2,{type:'notElement',element:g.e}),p('damage',2,c('enemySeal',true))],description:'Quem não tem '+en[g.e]+' entra selado por 2 ações. Ataques contra rivais selados +2 de dano.'},
 {rules:[p('entryRecovery',3,el(g.e)),p('reduction',2,c('recovery',true))],description:en[g.e]+' ganha recuperação 3 por 2 ações. Recuperação ativa reduz 2 de dano de ataques.'},
 {rules:[p('retaliation',3,el(g.e))],bonus:{[g.e]:2},description:en[g.e]+' retalia 3 de dano não letal ao sofrer dano real e sobreviver; +2 dano elemental.'},
 {rules:[p('magicCost',-1,el(g.e)),p('damage',2,c('enemyFatigue',true))],description:'Mugics de '+en[g.e]+' custam uma carga a menos (mínimo 1). +2 dano contra rivais fatigados.'}
][i]);
