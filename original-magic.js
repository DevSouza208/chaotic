// Original magic cards. One selected spell per creature, plus optional equipment spell.
// All effects are resolved by the same host-side combat engine.
export const originalMagic={
 'p29-vital-weave':{name:'Trama Vital',cost:1,conditions:[['element','agua']],effects:[{type:'heal',target:'self',value:18}],description:'Água: recupera até 18 de energia.'},
 'p29-breaknote':{name:'Nota de Ruptura',cost:1,conditions:[['power',85]],effects:[{type:'damage',value:16}],description:'Poder 85+: causa 16 de dano direto.'},
 'p29-serene':{name:'Acorde Sereno',cost:1,conditions:[['fear',true]],effects:[{type:'cleanse',target:'self'},{type:'heal',target:'self',value:8}],description:'Sob medo: remove o medo e recupera até 8 de energia.'},
 'p29-pressure':{name:'Frequência Opressiva',cost:1,conditions:[['courage',75]],effects:[{type:'fear',value:2}],description:'Coragem 75+: aplica medo ao rival por 2 ações.'},
 'p29-precision':{name:'Eco de Precisão',cost:1,conditions:[],effects:[{type:'modifyDiscipline',target:'self',stat:'speed',value:18}],description:'Aumenta sua velocidade em 18.'},
 'p29-contain':{name:'Partitura de Contenção',cost:1,conditions:[],effects:[{type:'modifyDiscipline',stat:'power',value:-18}],description:'Reduz em 18 o poder do rival.'},
 'p29-emergency':{name:'Variação de Emergência',cost:2,conditions:[['hp',0.5]],effects:[{type:'heal',target:'self',value:27}],description:'Energia até 50%: recupera até 27 de energia.'},
 'p29-embers':{name:'Cadência Abrasiva',cost:2,conditions:[['element','fogo']],effects:[{type:'damage',value:20},{type:'damage',value:6,condition:{type:'field',value:'lava'}}],description:'Fogo: 20 de dano direto; +6 no Lago de lava.'},
 'p29-interference':{name:'Voz de Interferência',cost:1,conditions:[['enemyCharges',1]],effects:[{type:'charge',value:-1}],description:'Remove 1 carga mágica do rival se ele tiver alguma.'},
 'p29-impulse':{name:'Compasso de Impulso',cost:1,conditions:[],effects:[{type:'boost',target:'self',value:7,duration:2}],description:'+7 de dano em ataques durante as próximas 2 ações próprias.'},
 'p29-mist':{name:'Contraponto de Bruma',cost:1,conditions:[['field','mist']],effects:[{type:'modifyDiscipline',stat:'speed',value:-12},{type:'heal',target:'self',value:10}],description:'Vale da Névoa: reduz a velocidade do rival em 12 e cura até 10.'},
 'p29-silence':{name:'Silêncio de Vidro',cost:2,conditions:[['wisdom',80]],effects:[{type:'magicLock',value:2}],description:'Sabedoria 80+: impede o rival de usar magias nas próximas 2 ações próprias.'}
};
