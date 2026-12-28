// Original prototype cards. Definitions are independent of images and of the UI.
export const originalAttacks={
  'p26-pulse':{name:'Pulso de impacto',damage:14,conditions:[],description:'14 de dano direto.'},
  'p26-resonance':{name:'Ressonância vital',damage:8,conditions:[],effects:[{type:'heal',target:'self',value:10}],description:'8 de dano e recupera 10 de energia.'},
  'p26-signal':{name:'Sinal de ruptura',damage:10,conditions:[],effects:[{type:'modifyDiscipline',stat:'speed',value:-12}],description:'10 de dano e reduz a velocidade do alvo em 12.'},
  'p26-veil':{name:'Véu de choque',damage:9,conditions:[],effects:[{type:'fear',value:2}],description:'9 de dano e aplica medo por 2 ações.'},
  'p26-recharge':{name:'Circuito de recarga',damage:7,conditions:[],effects:[{type:'charge',target:'self',value:1}],cooldown:2,description:'7 de dano e +1 carga. Recarga: 2 ações.'},
  'p26-steadfast':{name:'Vontade de ferro',damage:17,conditions:[['fear',false]],effects:[{type:'modifyDiscipline',target:'self',stat:'courage',value:8}],description:'Sem medo: 17 de dano e +8 coragem.'},
  'p26-frenzy':{name:'Contrachoque instintivo',damage:26,conditions:[['fear',true]],effects:[{type:'cleanse',target:'self'}],description:'Sob medo: 26 de dano e remove o próprio medo.'},
  'p26-anchor':{name:'Âncora sísmica',damage:9,elementalDamage:{terra:12},conditions:[['element','terra']],effects:[{type:'modifyDiscipline',stat:'power',value:-8}],description:'Requer Terra. Reduz o poder rival em 8.'},
  'p26-thermal':{name:'Arco térmico',damage:10,elementalDamage:{fogo:9},conditions:[['element','fogo']],effects:[{type:'damage',value:7,condition:{type:'field',value:'lava'}}],description:'Requer Fogo. +7 de dano adicional em Lago de lava.'},
  'p26-slipstream':{name:'Salto de pressão',damage:12,elementalDamage:{ar:8},conditions:[['element','ar']],effects:[{type:'damage',value:9,condition:{type:'challenge',stat:'speed',value:20}}],description:'Requer Ar. +9 se sua velocidade superar a rival em 20.'},
  'p26-rebound':{name:'Rebote de emergência',damage:24,conditions:[['receivedDamage',12],['hp',0.5]],effects:[{type:'heal',target:'self',value:6}],description:'Energia até 50% e sofreu 12+ de dano: 24 de dano, cura 6.'},
  'p26-tide':{name:'Corrente de retorno',damage:11,elementalDamage:{agua:10},conditions:[],effects:[{type:'damage',value:6,condition:{type:'element',element:'agua'}},{type:'heal',target:'self',value:5,condition:{type:'element',element:'agua'}}],description:'11 de dano base. Água: dano adicional e cura 5.'}
};
export const originalAttackIds=Object.keys(originalAttacks);
