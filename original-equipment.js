// Original equipment: one per creature, independent of art and existing card names.
export const originalEquipment={
 'p28-nacre-core':{name:'Núcleo de Nacre',icon:'⬡',energy:10,stats:{wisdom:10},description:'+10 energia máxima e +10 sabedoria.'},
 'p28-ion-prism':{name:'Prisma de Íon',icon:'◇',elementBonus:{fogo:5,ar:5},description:'+5 de dano por componente Fogo ou Ar que a criatura conseguir ativar.'},
 'p28-thermal-mesh':{name:'Malha Termostática',icon:'▧',resistance:{fogo:7,agua:7},description:'Reduz até 7 de dano de cada componente Fogo ou Água ativo, sem reduzir dano neutro.'},
 'p28-gyro':{name:'Giroscópio Vetorial',icon:'◎',stats:{speed:12},passives:[{type:'damage',value:5,condition:{type:'challenge',stat:'speed',value:20}}],description:'+12 velocidade; +5 dano se superar a velocidade do rival em pelo menos 20.'},
 'p28-guard':{name:'Braçadeira de Inércia',icon:'▣',passives:[{type:'guardReduction',value:4}],description:'Ao defender, reduz mais 4 do próximo ataque recebido.'},
 'p28-resonator':{name:'Ressonador Fractal',icon:'♫',charges:1,extraMugic:'purify',description:'+1 carga inicial e uma Melodia purificadora adicional, utilizável uma vez.'},
 'p28-emergency':{name:'Placa de Emergência',icon:'⊞',passives:[{type:'reduction',value:5,condition:{type:'hp',value:0.35}}],description:'Com energia em 35% ou menos, reduz em 5 o dano de ataques recebidos.'},
 'p28-recycler':{name:'Reciclador de Fluxo',icon:'↻',passives:[{type:'regeneration',value:3}],description:'Recupera até 3 de energia após cada ação, inclusive descarte.'},
 'p28-veil':{name:'Película de Pulsos',icon:'◈',firstHitReduction:10,description:'Reduz até 10 de dano do primeiro ataque que causaria dano nesta partida. Uso único por criatura.'}
};
