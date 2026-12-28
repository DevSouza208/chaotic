// Original arena cards. Bonuses are evaluated against the current field and do
// not permanently alter a creature's printed attributes.
export const originalLocations={
 'p30-storm-node':{name:'Nó de Tempestades',icon:'↯',bonus:{ar:7},stats:[{stat:'speed',value:12,element:'ar'}],description:'Ar: +7 dano elemental e +12 velocidade enquanto durar o confronto.'},
 'p30-ember-kiln':{name:'Caldeira de Íons',icon:'◆',bonus:{fogo:7},rules:[{type:'hazard',value:3,condition:{type:'notElement',element:'fogo'}}],description:'Fogo +7. Após cada ação, criaturas sem Fogo perdem até 3 de energia (não abaixo de 1).'},
 'p30-spring':{name:'Nascentes de Vidro',icon:'◈',bonus:{agua:4},rules:[{type:'regeneration',value:4,condition:{type:'element',element:'agua'}}],description:'Água +4. Criaturas de Água recuperam até 4 de energia após cada ação.'},
 'p30-basalt-vault':{name:'Cofre de Obsidiana',icon:'⬢',bonus:{terra:6},rules:[{type:'reduction',value:4,condition:{type:'element',element:'terra'}}],description:'Terra +6. Criaturas de Terra recebem 4 a menos de dano de ataques.'},
 'p30-zero-frequency':{name:'Câmara de Frequência Zero',icon:'⊘',rules:[{type:'magicCost',value:1}],description:'Todas as magias custam 1 carga adicional.'},
 'p30-resonance':{name:'Anfiteatro Harmônico',icon:'♫',rules:[{type:'magicCost',value:-1,condition:{type:'check',stat:'wisdom',value:90}}],description:'Sabedoria 90+: magias custam 1 carga a menos (mínimo 1).'},
 'p30-echo-chamber':{name:'Câmara dos Ecos',icon:'◎',rules:[{type:'entryCharge',value:1}],description:'Ao começar o confronto, ambas as criaturas recebem 1 carga mágica.'},
 'p30-quiet-dome':{name:'Cúpula da Calmaria',icon:'◯',rules:[{type:'entryCleanse',value:1}],description:'Ao começar o confronto, remove o medo das duas criaturas.'},
 'p30-dread-rift':{name:'Abismo do Murmúrio',icon:'✧',rules:[{type:'entryFear',value:2}],description:'Ao começar o confronto, ambas recebem medo por 2 ações; imunidades continuam válidas.'},
 'p30-prism':{name:'Labirinto dos Prismas',icon:'◇',rules:[{type:'damage',value:3,condition:{type:'elementsAtLeast',value:2}}],description:'Criaturas com pelo menos 2 elementos causam +3 de dano com ataques.'},
 'p30-frost-plateau':{name:'Planalto de Geada',icon:'❄',stats:[{stat:'speed',value:-15},{stat:'power',value:10,element:'agua'}],description:'Velocidade -15 para todas; criaturas de Água recebem +10 de Poder.'},
 'p30-low-gravity':{name:'Anel de Gravidade Leve',icon:'◉',rules:[{type:'guardReduction',value:3}],description:'Defender reduz em mais 3 o dano do próximo ataque recebido.'}
};
