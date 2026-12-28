// Original expansion: attrition, shields and counterplay.
// Status durations count the affected creature's actions (including discard).
const effect=(type,value,target='enemy',duration)=>({type,value,target,...(duration?{duration}:{})});
const check=(type,value)=>({type,value});
const creature=(id,name,tribe,role,icon,energy,elements,stats,ability,description,passives)=>({id:'p32-'+id,name,tribe,role,icon,energy,elements,courage:stats[0],power:stats[1],wisdom:stats[2],speed:stats[3],ability:{name:ability,description},passives});
export const creatures32=[
 creature('mural','Mural de Ônix','Forja Mineral','Defensor','⬢',79,['terra'],[85,74,68,38],'Couraça de reserva','Começa com barreira de 10.',[{type:'barrier',value:10}]),
 creature('sarga','Sarga Ferrugem','Forja Mineral','Resistente','◆',73,['terra','fogo'],[76,84,55,55],'Liga anticorrosiva','Imune à corrosão.',[{type:'corrosionImmune',value:1}]),
 creature('veltr','Veltr da Aurora','Vigília Celeste','Atacante','➶',62,['ar'],[64,70,80,105],'Fenda oportunista','+5 de dano contra rival sob ruptura.',[{type:'damage',value:5,condition:check('enemyRupture',true)}]),
 creature('nere','Nére de Vidro','Círculo Abissal','Suporte','◈',68,['agua'],[73,54,94,58],'Véu inicial','Começa com barreira de 7 e uma carga extra.',[{type:'barrier',value:7},{type:'charges',value:1}]),
 creature('vost','Vost da Salmoura','Círculo Abissal','Atacante','◉',70,['agua','terra'],[67,82,72,60],'Pressão salina','+6 de dano contra rival corroído.',[{type:'damage',value:6,condition:check('enemyCorrosion',true)}]),
 creature('arym','Arym do Vácuo','Vigília Celeste','Resistente','✧',63,['ar'],[72,61,89,96],'Integridade prismática','Imune à ruptura.',[{type:'ruptureImmune',value:1}]),
 creature('cindra','Cindra de Níquel','Forja Mineral','Contra-ataque','✦',75,['fogo'],[80,93,51,58],'Último revestimento','Quando possui barreira, causa +4 de dano.',[{type:'damage',value:4,condition:check('barrier',true)}]),
 creature('leumi','Leumi das Marés','Círculo Abissal','Sustentação','◇',67,['agua','ar'],[69,55,98,77],'Recuperação blindada','Regenera 3 após agir se ainda tiver barreira.',[{type:'regeneration',value:3,condition:check('barrier',true)}])
];
const attack=(name,damage,conditions,effects,description,extra={})=>({name,damage,conditions,effects,description,...extra});
export const attacks32={
 'p32-corrosive':attack('Névoa corrosiva',9,[],[effect('corrosion',3,'enemy',2)],'9 de dano. Corrosão: 3 por 2 ações do rival.'),
 'p32-fracture':attack('Fissura de armadura',11,[],[effect('rupture',4,'enemy',2)],'11 de dano. Ruptura: rival recebe +4 de dano de ataques por 2 ações.'),
 'p32-shell':attack('Impacto de proteção',8,[],[effect('barrier',8,'self')],'8 de dano e ganha barreira de 8.',{cooldown:2}),
 'p32-scour':attack('Jato de descalcificação',10,[['enemyBarrier',true]],[effect('shatter',0)],'Requer barreira rival. Remove a barreira restante depois do ataque.'),
 'p32-catalyst':attack('Catalisador ácido',19,[['enemyCorrosion',true]],[effect('corrosion',4,'enemy',2)],'Requer rival corroído. 19 de dano e renova corrosão de 4 por 2 ações.'),
 'p32-suture':attack('Sutura de campo',7,[['ownStatus',true]],[effect('purge',0,'self'),effect('heal',5,'self')],'Requer efeito negativo próprio. Remove estados negativos e cura 5.'),
 'p32-surge':attack('Surto de implosão',21,[['enemyRupture',true]],[],'Requer ruptura rival. 21 de dano base.'),
 'p32-fortify':attack('Reforço de cerâmica',14,[['barrier',true]],[effect('barrier',5,'self')],'Requer barreira própria. 14 de dano e ganha 5 de barreira.')
};
export const gear32={
 'p32-onyx':{name:'Placa de Ônix',description:'Começa com barreira de 8.',passives:[{type:'barrier',value:8}]},
 'p32-alloy':{name:'Liga passivada',description:'Imune à corrosão. Energia +5.',energy:5,passives:[{type:'corrosionImmune',value:1}]},
 'p32-frame':{name:'Chassi articulado',description:'Imune à ruptura. Velocidade +6.',stats:{speed:6},passives:[{type:'ruptureImmune',value:1}]},
 'p32-lens':{name:'Lente de fissuras',description:'+5 de dano contra rival sob ruptura.',passives:[{type:'damage',value:5,condition:check('enemyRupture',true)}]},
 'p32-vial':{name:'Ampola catalítica',description:'+4 de dano contra rival corroído.',passives:[{type:'damage',value:4,condition:check('enemyCorrosion',true)}]},
 'p32-ring':{name:'Anel de contenção',description:'Barreira inicial 5. Uma carga extra.',charges:1,passives:[{type:'barrier',value:5}]},
 'p32-reflector':{name:'Refletor de cerâmica',description:'Enquanto possuir barreira, +3 de redução de ataques.',passives:[{type:'reduction',value:3,condition:check('barrier',true)}]},
 'p32-repair':{name:'Malha autorreparável',description:'Regenera 2 após agir enquanto possuir barreira.',passives:[{type:'regeneration',value:2,condition:check('barrier',true)}]}
};
const magic=(name,cost,description,effects,conditions=[])=>({name,cost,description,effects,conditions});
export const magic32={
 'p32-m-antidote':magic('Canto antídoto',1,'Remove efeitos negativos e cura 8.',[effect('purge',0,'self'),effect('heal',8,'self')]),
 'p32-m-dome':magic('Acorde de cúpula',1,'Ganha barreira de 12.',[effect('barrier',12,'self')]),
 'p32-m-rust':magic('Dissonância oxidante',1,'Corrosão: 5 por 3 ações do rival.',[effect('corrosion',5,'enemy',3)]),
 'p32-m-crack':magic('Cadência de ruptura',1,'Ruptura: rival recebe +6 de dano de ataques por 3 ações.',[effect('rupture',6,'enemy',3)]),
 'p32-m-break':magic('Nota de desmonte',1,'Requer barreira rival. Remove a barreira e causa 8 de dano mágico.',[effect('shatter',0),effect('damage',8)],[['enemyBarrier',true]]),
 'p32-m-repair':magic('Ritmo de recomposição',1,'Requer barreira própria. Cura 14 e reforça a barreira em 5.',[effect('heal',14,'self'),effect('barrier',5,'self')],[['barrier',true]]),
 'p32-m-purge':magic('Coro da integridade',1,'Remove estados negativos e ganha barreira de 5.',[effect('purge',0,'self'),effect('barrier',5,'self')],[['ownStatus',true]]),
 'p32-m-react':magic('Frequência catalítica',2,'Requer rival corroído. 18 de dano mágico e reduz uma carga rival.',[effect('damage',18),effect('charge',-1)],[['enemyCorrosion',true]])
};
const rule=(type,value,condition)=>({type,value,condition});
const el=element=>({type:'element',element});
export const locations32={
 'p32-l-geode':{name:'Cidadela de Geodos',description:'Criaturas de Terra recebem barreira de 6 ao entrar.',rules:[rule('entryBarrier',6,el('terra'))]},
 'p32-l-bay':{name:'Baía de Sal Negro',description:'Quem não possui Água entra com corrosão de 3 por 2 ações.',rules:[rule('entryCorrosion',3,{type:'notElement',element:'agua'})]},
 'p32-l-rift':{name:'Fenda Isobárica',description:'Quem não possui Ar entra com ruptura de 4 por 2 ações.',rules:[rule('entryRupture',4,{type:'notElement',element:'ar'})]},
 'p32-l-sanctum':{name:'Santuário de Silício',description:'Todos removem estados negativos ao entrar.',rules:[rule('entryPurge',1)]},
 'p32-l-dune':{name:'Duna Vitrificada',description:'Fogo ganha barreira 5 na entrada. Fogo +3 de dano elemental.',bonus:{fogo:3},rules:[rule('entryBarrier',5,el('fogo'))]},
 'p32-l-glacier':{name:'Galeria das Agulhas',description:'Água ganha barreira 5 na entrada. Corroídos recebem +2 de dano de ataques.',rules:[rule('entryBarrier',5,el('agua')),rule('reduction',-2,check('corrosion',true))]},
 'p32-l-terrace':{name:'Terraço de Irídio',description:'Ataques contra rivais sob ruptura recebem +3 de dano.',rules:[rule('damage',3,check('enemyRupture',true))]},
 'p32-l-vault':{name:'Cofre da Aurora',description:'Enquanto possuir barreira, recupera 2 de energia após agir.',rules:[rule('regeneration',2,check('barrier',true))]}
};
