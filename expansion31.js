// Expansion 31: original tactical content, built from tested engine primitives.
// Each family has independent names, values, prerequisites and a stable ID.
const elName={terra:'Terra',fogo:'Fogo',ar:'Ar',agua:'Água'};
const statName={power:'Poder',speed:'Velocidade',wisdom:'Sabedoria',courage:'Coragem'};
const id=(family,element,n)=>'p31-'+family+'-'+element+'-'+(n+1);
const groups=[
 {e:'terra',tribe:'Forja Mineral',icon:'⬢',heroes:['Brum, o Monolito','Greda Ferrífera','Ossar de Âmbar','Tálus das Fendas','Marga Dourada','Vigra Cristalina','Drom Granular','Rúnico de Sal'],other:['fogo','agua'],weapons:['Maça de Sedimento','Fuso de Geodo','Lança de Quartzo','Torno de Xisto','Trilho de Âmbar','Garra de Argila','Prensa de Granito','Elo de Cascalho'],gear:['Cinturão de Xisto','Malha de Geodo','Lente de Âmbar','Anel de Sedimento','Matriz de Granito','Escudo de Ardósia'],magic:['Coro da Fenda','Ostinato Calcário','Voto de Quartzo','Verso Ferrífero','Pulso da Câmara'],places:['Galeria dos Geodos','Ponte de Ardósia','Refúgio do Cascalho']},
 {e:'fogo',tribe:'Forja Mineral',icon:'◆',heroes:['Àrkis da Brasa','Fendril Cauterizado','Sôl de Cinzas','Veska da Fuligem','Caldor Vitrificado','Iriú da Chama Fria','Mórax de Cobre','Brasa Nômade'],other:['terra','ar'],weapons:['Fagulha de Cobre','Arco de Cinza','Propulsão Rubra','Rasgo de Fuligem','Torção de Brasa','Fusão de Escória','Prisma Incandescente','Estalo da Fornalha'],gear:['Cápsula de Brasa','Manto de Cobre','Bobina de Escória','Fivela de Cinza','Bobina Rubra','Casco Vitrificado'],magic:['Coro da Fornalha','Contraponto de Brasas','Verso Cauterizante','Hino de Cobre','Coda da Escória'],places:['Oficina da Escória','Mirante de Cinza','Santuário de Cobre']},
 {e:'ar',tribe:'Vigília Celeste',icon:'➶',heroes:['Auri da Estratosfera','Cérion das Nuvens','Isca de Vento','Névol, o Planador','Rísia de Altura','Olar do Horizonte','Zênit Errante','Lira dos Ventos'],other:['agua','fogo'],weapons:['Pulso Barométrico','Ruptura de Altitude','Agulha de Nuvem','Arco de Pressão','Serpente de Corrente','Desvio Estratosférico','Lâmina de Vácuo','Queda de Isóbaras'],gear:['Válvula Barométrica','Manto de Nuvem','Anel de Altitude','Rotor Isobárico','Membrana de Vácuo','Placa de Horizonte'],magic:['Canto Barométrico','Fuga das Nuvens','Cadência de Altitude','Trinado de Pressão','Harmonia do Zênit'],places:['Observatório das Isóbaras','Passarela das Nuvens','Estação do Horizonte']},
 {e:'agua',tribe:'Círculo Abissal',icon:'◈',heroes:['Onda de Nácar','Télia Pelágica','Meral dos Recifes','Ídris de Maré','Lúmen das Profundezas','Ostra de Vidro','Nérea do Estuário','Soril de Coral'],other:['ar','terra'],weapons:['Jato Pelágico','Vórtice de Estuário','Rasgo de Maré','Agulha Salina','Ressonância de Recifes','Pressão Abissal','Rastro de Espuma','Impulso Hidrostático'],gear:['Bóia de Nácar','Película Salina','Bússola Pelágica','Válvula Abissal','Cristal de Maré','Couraça de Coral'],magic:['Hino do Estuário','Voz de Nácar','Verso de Maré','Coro Pelágico','Coda Abissal'],places:['Fosso dos Recifes','Jardim de Nácar','Farol Abissal']}
];
const profiles=[
 ['Defensor',82,84,70,62,48,'Armadura reativa',4,'reduction',null],
 ['Atacante',67,68,98,54,63,'Instinto ofensivo',4,'damage',null],
 ['Veloz',60,59,64,68,107,'Aceleração tática',5,'damage',{type:'challenge',stat:'speed',value:12}],
 ['Sustentação',72,71,61,90,56,'Restauração',3,'regeneration',null],
 ['Suporte',64,69,58,100,75,'Reserva de essência',1,'charges',null],
 ['Resistente',77,104,72,58,49,'Coragem estável',1,'fearImmune',null],
 ['Contra-ataque',71,79,87,56,62,'Último impulso',6,'damage',{type:'hp',value:.4}],
 ['Defensor tático',68,74,57,85,79,'Guarda vetorial',3,'guardReduction',null]
];
function passiveText(type,value,condition){
 const prefix=condition?.type==='challenge'?'Se superar a velocidade do rival em '+condition.value+': ':condition?.type==='hp'?'Com energia até '+Math.round(condition.value*100)+'%: ':condition?.type==='fear'?(condition.value?'Sob medo: ':'Sem medo: '):condition?.type==='element'?'Com '+elName[condition.element]+': ':'';
 return prefix+({damage:'+'+value+' dano de ataque.',reduction:'Reduz '+value+' de dano de ataque recebido.',regeneration:'Regenera até '+value+' após uma ação.',charges:'+'+value+' carga inicial.',fearImmune:'Imunidade a medo.',guardReduction:'Ao defender, reduz mais '+value+' de dano.'}[type]);
}
export const expansionCreatures=groups.flatMap((g,j)=>profiles.map((p,i)=>{
 const [role,hp,courage,power,wisdom,speed,ability,value,type,condition]=p;
 const v=value+((j===2&&i===2)||(j===3&&i===3)?1:0);
 const elements=i===4||i===7?[g.e,g.other[i===4?0:1]]:[g.e];
 const adjusted=condition?{...condition}:null;
 return {id:id('creature',g.e,i),name:g.heroes[i],tribe:g.tribe,role,icon:g.icon,energy:hp+(j===0?3:j===2?-3:0),elements,courage:courage+(g.e==='terra'?4:0),power:power+(g.e==='fogo'?5:0),wisdom:wisdom+(g.e==='agua'?5:0),speed:speed+(g.e==='ar'?5:0),ability:{name:ability+' de '+elName[g.e],description:passiveText(type,v,adjusted)},passives:[{type,value:v,...(adjusted?{condition:adjusted}:{})}]};
}));
const entries=(family,names,make,g)=>Object.fromEntries(names.map((name,i)=>[id(family,g.e,i),{name,...make(g,i)}]));
const merge=(family,names,make)=>Object.assign({},...groups.map(g=>entries(family,g[names],make,g)));
export const expansionAttacks=merge('attack','weapons',(g,i)=>{
 const e=g.e,E=elName[e],j=groups.indexOf(g);
 switch(i){
 case 0:return {damage:10+j,conditions:[],elementalDamage:{[e]:8},description:(10+j)+' dano base; '+E+' +8.'};
 case 1:return {damage:8,conditions:[['element',e]],elementalDamage:{[e]:13+j},description:E+' obrigatório; 8 base e '+(13+j)+' elemental.'};
 case 2:return {damage:12,conditions:[['element',e]],elementalDamage:{[e]:5},effects:[{type:'modifyDiscipline',stat:['power','wisdom','speed','courage'][j],value:-10-j}],description:E+': 12 base +5 elemental; reduz '+statName[['power','wisdom','speed','courage'][j]]+' em '+(10+j)+'.'};
 case 3:return {damage:14,conditions:[['fear',false]],elementalDamage:{[e]:5+j},effects:[{type:'modifyDiscipline',target:'self',stat:['courage','power','speed','wisdom'][j],value:6}],description:'Sem medo: 14 base; '+E+' +'+(5+j)+'; +6 '+statName[['courage','power','speed','wisdom'][j]]+'.'};
 case 4:return {damage:18+j,conditions:[['fear',true]],effects:[{type:'cleanse',target:'self'}],description:'Sob medo: '+(18+j)+' de dano e remove o medo.'};
 case 5:return {damage:14,conditions:[['hp',0.45]],elementalDamage:{[e]:7},effects:[{type:'heal',target:'self',value:5+j}],description:'Energia até 45%: 14 base, '+E+' +7 e cura '+(5+j)+'.'};
 case 6:return {damage:10,conditions:[],elementalDamage:{[e]:5},effects:[{type:'damage',value:8+j,condition:{type:'challenge',stat:['courage','power','speed','wisdom'][j],value:15}}],description:'10 base, '+E+' +5; +'+(8+j)+' se superar '+statName[['courage','power','speed','wisdom'][j]]+' do rival em 15.'};
 default:return {damage:9,conditions:[['element',e]],elementalDamage:{[e]:6},cooldown:2,effects:[{type:'fear',value:1+j%2}],description:E+': 9 base +6 elemental, medo '+(1+j%2)+' ação(ões). Recarga 2 ações.'};
 }
});
export const expansionMagic=merge('magic','magic',(g,i)=>{
 const e=g.e,E=elName[e],j=groups.indexOf(g),stat=['courage','power','speed','wisdom'][j];
 switch(i){
 case 0:return {cost:1,conditions:[['element',e]],effects:[{type:'heal',target:'self',value:14+j},{type:'modifyDiscipline',target:'self',stat,value:5}],description:E+': cura '+(14+j)+' e +5 '+statName[stat]+'.'};
 case 1:return {cost:1,conditions:[[stat,80]],effects:[{type:'damage',value:13+j},{type:'modifyDiscipline',stat,value:-7}],description:statName[stat]+' 80+: '+(13+j)+' dano direto e -7 '+statName[stat]+' rival.'};
 case 2:return {cost:1,conditions:[['fear',true]],effects:[{type:'cleanse',target:'self'},{type:'boost',target:'self',value:4+j,duration:2}],description:'Sob medo: limpa medo e +'+(4+j)+' dano por 2 ações próprias.'};
 case 3:return {cost:2,conditions:[['enemyCharges',1]],effects:[{type:'charge',value:-1},{type:'damage',value:15+j}],description:'Rival com carga: remove 1 e causa '+(15+j)+' dano direto.'};
 default:return {cost:2,conditions:[['element',e]],effects:[{type:'magicLock',value:1+j%2},{type:'heal',target:'self',value:10+j}],description:E+': bloqueia magias por '+(1+j%2)+' ação(ões) do rival e cura '+(10+j)+'.'};
 }
});
export const expansionEquipment=merge('gear','gear',(g,i)=>{
 const e=g.e,E=elName[e],j=groups.indexOf(g),stat=['courage','power','speed','wisdom'][j];
 switch(i){
 case 0:return {icon:g.icon,energy:7+j,stats:{[stat]:10},description:'+'+(7+j)+' energia máxima; +10 '+statName[stat]+'.'};
 case 1:return {icon:'▧',resistance:{[e]:6+j},description:'Reduz até '+(6+j)+' de dano de '+E+' ativo.'};
 case 2:return {icon:'◇',elementBonus:{[e]:5+j},description:E+' ativo: +'+(5+j)+' dano elemental.'};
 case 3:return {icon:'◎',passives:[{type:'damage',value:5,condition:{type:'challenge',stat,value:15+j}}],stats:{[stat]:7},description:'+7 '+statName[stat]+'; +5 dano se superar o rival nesse atributo em '+(15+j)+'.'};
 case 4:return {icon:'♫',charges:1,extraMugic:id('magic',e,0),description:'+1 carga e a magia '+g.magic[0]+' adicional de uso único; requisitos da magia continuam válidos.'};
 default:return {icon:'▣',firstHitReduction:7+j,passives:[{type:'guardReduction',value:2}],description:'Primeiro ataque que causaria dano: absorve até '+(7+j)+'. Ao defender, reduz mais 2.'};
 }
});
export const expansionLocations=merge('field','places',(g,i)=>{
 const e=g.e,E=elName[e],j=groups.indexOf(g),stat=['courage','power','speed','wisdom'][j];
 switch(i){
 case 0:return {icon:g.icon,bonus:{[e]:5+j},stats:[{stat,value:8,element:e}],description:E+': +'+(5+j)+' dano elemental e +8 '+statName[stat]+' neste local.'};
 case 1:return {icon:'◈',rules:[{type:'regeneration',value:2+j,condition:{type:'element',element:e}},{type:'hazard',value:2,condition:{type:'notElement',element:e}}],description:E+': regenera até '+(2+j)+' por ação; outros perdem até 2 (não abaixo de 1).'};
 default:return {icon:'◎',bonus:{[e]:3},rules:[{type:'entryCharge',value:1,condition:{type:'element',element:e}},{type:'guardReduction',value:2,condition:{type:'element',element:e}}],description:E+': +3 dano elemental, +1 carga na entrada e reduz 2 a mais ao defender.'};
 }
});
