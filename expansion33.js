// Original follow-up cards: combinations of proven tactical effects.
const fx=(type,value,target='enemy',duration)=>({type,value,target,...(duration?{duration}:{})});
const pass=(type,value,condition)=>({type,value,...(condition?{condition}:{})});
const condition=(type,value)=>({type,value});
const unit=(id,name,tribe,role,icon,energy,elements,stats,description,passives)=>({id:'p33-'+id,name,tribe,role,icon,energy,elements,courage:stats[0],power:stats[1],wisdom:stats[2],speed:stats[3],ability:{name:role+' tático',description},passives});
export const creatures33=[
 unit('azur','Azur de Cobalto','Círculo Abissal','Guardião','◈',74,['agua'],[78,62,86,61],'Barreira inicial 6. +3 de dano contra rival corroído.',[pass('barrier',6),pass('damage',3,condition('enemyCorrosion',true))]),
 unit('gran','Gran de Tungstênio','Forja Mineral','Vigia','⬢',81,['terra'],[91,81,57,40],'Imune à ruptura. Reduz 2 de dano de ataques.',[pass('ruptureImmune',1),pass('reduction',2)]),
 unit('maia','Maia das Correntes','Vigília Celeste','Tecelã','➶',65,['ar'],[68,63,95,90],'Uma carga inicial extra e imunidade ao medo.',[pass('charges',1),pass('fearImmune',1)]),
 unit('ferron','Ferron da Caldeira','Forja Mineral','Berserker','◆',70,['fogo'],[71,100,50,65],'Imune à corrosão. +5 de dano com energia até 40%.',[pass('corrosionImmune',1),pass('damage',5,condition('hp',.4))])
];
export const attacks33={
 'p33-rain':{name:'Chuva de partículas',damage:9,conditions:[],effects:[fx('corrosion',2,'enemy',3),fx('modifyDiscipline',-6,'enemy')].map((e,i)=>i===1?{...e,stat:'speed'}:e),description:'9 de dano. Corrosão 2 por 3 ações; rival perde 6 de velocidade.'},
 'p33-torque':{name:'Torque prismático',damage:15,conditions:[['barrier',true]],effects:[fx('rupture',3,'enemy',2)],description:'Requer barreira própria. 15 de dano e ruptura 3 por 2 ações.'},
 'p33-passage':{name:'Passagem de Íon',damage:8,elementalDamage:{ar:10},conditions:[['element','ar']],effects:[fx('barrier',4,'self')],description:'Requer Ar. 8 + 10 de Ar e ganha barreira de 4.'},
 'p33-rescue':{name:'Protocolo de resgate',damage:12,conditions:[['hp',.35]],effects:[fx('purge',0,'self'),fx('barrier',7,'self')],description:'Energia até 35%: 12 de dano, remove estados negativos e ganha barreira de 7.'}
};
export const gear33={
 'p33-filter':{name:'Filtro de Cobalto',description:'Imunidade à corrosão e barreira inicial 4.',passives:[pass('corrosionImmune',1),pass('barrier',4)]},
 'p33-buckle':{name:'Fivela de Tungstênio',description:'Energia +6. Se o rival estiver sob ruptura, +3 de dano.',energy:6,passives:[pass('damage',3,condition('enemyRupture',true))]},
 'p33-pendulum':{name:'Pêndulo de Íon',description:'Uma carga extra. Velocidade +8.',charges:1,stats:{speed:8}},
 'p33-lattice':{name:'Treliça de Cobre',description:'Barreira inicial 3; enquanto possuir barreira, reduz 2 de dano de ataques.',passives:[pass('barrier',3),pass('reduction',2,condition('barrier',true))]}
};
export const magic33={
 'p33-m-lull':{name:'Interlúdio de cristal',cost:1,description:'Cura 7 e ganha barreira de 6.',effects:[fx('heal',7,'self'),fx('barrier',6,'self')]},
 'p33-m-peal':{name:'Sino de íons',cost:1,conditions:[['enemyBarrier',true]],description:'Remove a barreira rival e aplica ruptura 3 por 2 ações.',effects:[fx('shatter',0),fx('rupture',3,'enemy',2)]},
 'p33-m-chorus':{name:'Coro de restauração',cost:2,description:'Remove estados negativos, cura 16 e ganha barreira de 4.',effects:[fx('purge',0,'self'),fx('heal',16,'self'),fx('barrier',4,'self')]},
 'p33-m-acid':{name:'Nota de salmoura',cost:1,conditions:[['enemyRupture',true]],description:'Requer ruptura rival. 10 de dano mágico e corrosão 3 por 2 ações.',effects:[fx('damage',10),fx('corrosion',3,'enemy',2)]}
};
export const locations33={
 'p33-l-cobalt':{name:'Muralha de Cobalto',description:'Água recebe barreira 4 na entrada e +5 de Sabedoria.',stats:[{stat:'wisdom',element:'agua',value:5}],rules:[{type:'entryBarrier',value:4,condition:{type:'element',element:'agua'}}]},
 'p33-l-tungsten':{name:'Forja de Tungstênio',description:'Terra recebe +5 de Poder e reduz 2 de dano de ataques.',stats:[{stat:'power',element:'terra',value:5}],rules:[{type:'reduction',value:2,condition:{type:'element',element:'terra'}}]},
 'p33-l-ion':{name:'Câmara de Íons',description:'Ar ganha uma carga ao entrar e +4 de dano elemental.',bonus:{ar:4},rules:[{type:'entryCharge',value:1,condition:{type:'element',element:'ar'}}]},
 'p33-l-copper':{name:'Desfiladeiro de Cobre',description:'Fogo ganha barreira 4 na entrada. Rivais sem Fogo entram com corrosão 2 por 2 ações.',rules:[{type:'entryBarrier',value:4,condition:{type:'element',element:'fogo'}},{type:'entryCorrosion',value:2,condition:{type:'notElement',element:'fogo'}}]}
};
