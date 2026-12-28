// Original tactical expansion: four independent elemental guilds, each with
// four creature, attack, equipment, spell and location designs.
const families=[
 {element:'terra',tribe:'Forja Mineral',icon:'⬢',stat:'power',opposite:'ar',offset:2,creatures:['Bardun de Obsidiana','Tavra Magnética','Irún de Feldspato','Lomir de Ardósia'],attacks:['Pulso de Magnetita','Fenda Laminada','Compressão de Núcleo','Estilhaço de Níquel'],gear:['Placa de Magnetita','Casulo de Feldspato','Diapasão de Xisto','Prensa de Níquel'],magic:['Cantiga Mineral','Hino das Fendas','Contracanto de Geodo','Ritmo Magnético'],locations:['Câmara de Magnetita','Vale do Feldspato','Ermo de Níquel','Arcada de Xisto']},
 {element:'fogo',tribe:'Forja Mineral',icon:'◆',stat:'courage',opposite:'agua',offset:1,creatures:['Zarra da Caldeira','Vulden Carmesim','Invar da Fornalha','Elora de Mercúrio'],attacks:['Arco de Lava Fria','Ressonância de Escória','Corte de Plasma','Quebra de Espoleta'],gear:['Casco de Escória','Trama de Invar','Condutor de Plasma','Alambique Rubro'],magic:['Canto de Invar','Coda do Vulcão','Acorde Fulgurante','Trinado de Mercúrio'],locations:['Forno Carmesim','Poço de Mercúrio','Terraço de Invar','Muralha de Escória']},
 {element:'ar',tribe:'Vigília Celeste',icon:'➶',stat:'speed',opposite:'terra',offset:0,creatures:['Aelyr da Troposfera','Sairon de Zircônia','Ravena de Vento','Oryn da Ionopausa'],attacks:['Fluxo de Zircônia','Rasgo Troposférico','Golpe de Cisilhamento','Feixe da Ionopausa'],gear:['Cinta de Zircônia','Filtro Troposférico','Turbinador de Vácuo','Válvula de Cisilhamento'],magic:['Canto Troposférico','Nota de Zircônia','Síncope da Ionopausa','Coro do Cisalho'],locations:['Cume Troposférico','Arcada de Zircônia','Passagem da Ionopausa','Vão do Cisalho']},
 {element:'agua',tribe:'Círculo Abissal',icon:'◈',stat:'wisdom',opposite:'fogo',offset:1,creatures:['Namar das Cascatas','Elyra de Salmoura','Veyron de Espuma','Dysis da Hidrosfera'],attacks:['Jato de Sal Negro','Sirga Hidrostática','Colapso de Maré','Estalo de Cascata'],gear:['Carapaça de Sal Negro','Filtro da Hidrosfera','Condensador de Maré','Câmara de Espuma'],magic:['Verso da Hidrosfera','Ritmo Hidrostático','Canto de Espuma Fria','Coda das Cascatas'],locations:['Cascata de Sal Negro','Câmara Hidrostática','Terraço da Hidrosfera','Poço das Espumas']}
];
const nome={terra:'Terra',fogo:'Fogo',ar:'Ar',agua:'Água'},statNome={power:'Poder',courage:'Coragem',speed:'Velocidade',wisdom:'Sabedoria'};
const p=(type,value,condition)=>({type,value,...(condition?{condition}:{})});
const c=(type,value)=>({type,value});
const e=(type,value,target='enemy',duration)=>({type,value,target,...(duration?{duration}:{})});
const el=element=>({type:'element',element});
const id=(type,g,i)=>'p34-'+type+'-'+g.element+'-'+(i+1);
const make=(type,arr,fn)=>Object.fromEntries(families.flatMap(g=>g[arr].map((name,i)=>[id(type,g,i),{name,...fn(g,i)}])));
export const creatures34=families.flatMap(g=>g.creatures.map((name,i)=>{
 const o=g.offset;
 const profiles=[
  ['Guardiã',77+o,[84,76,66,49],'Escudo de reserva','Barreira inicial '+(6+o)+' e redução de 2 de dano.',[p('barrier',6+o),p('reduction',2)]],
  ['Explorador',64+o,[70,77,73,92],'Abertura precisa','+5 de dano contra rival sob ruptura.',[p('damage',5,c('enemyRupture',true))]],
  ['Suporte',67+o,[73,61,96,70],'Reserva vital','Uma carga extra; regenera 3 após agir com barreira.',[p('charges',1),p('regeneration',3,c('barrier',true))]],
  ['Contra-ataque',72+o,[80,89,57,65],'Instinto resiliente','Imune à corrosão; +6 de dano com energia até 35%.',[p('corrosionImmune',1),p('damage',6,c('hp',.35))]]
 ];
 const [role,energy,stats,ability,description,passives]=profiles[i];
 return {id:id('creature',g,i),name,tribe:g.tribe,icon:g.icon,role,energy,elements:[g.element],courage:stats[0],power:stats[1],wisdom:stats[2],speed:stats[3],ability:{name:ability,description},passives};
}));
export const attacks34=make('attack','attacks',(g,i)=>{
 const n=nome[g.element],o=g.offset;
 return [
  {damage:7,elementalDamage:{[g.element]:9+o},conditions:[['element',g.element]],effects:[e('barrier',5,'self')],cooldown:2,description:'Requer '+n+'. 7 + '+(9+o)+' elemental; ganha barreira 5. Recarga 2.'},
  {damage:13+o,conditions:[[g.stat,75]],effects:[e('rupture',3,'enemy',2)],description:statNome[g.stat]+' ≥ 75: '+(13+o)+' de dano e ruptura 3 por 2 ações.'},
  {damage:16+o,conditions:[['enemyCorrosion',true]],effects:[e('heal',6,'self')],description:'Requer rival corroído: '+(16+o)+' de dano e cura 6.'},
  {damage:10+o,conditions:[],effects:[e('corrosion',2+o%2,'enemy',2),e('modifyDiscipline',-5,'enemy')].map((x,j)=>j?{...x,stat:g.stat}:x),description:(10+o)+' de dano, corrosão '+(2+o%2)+' por 2 ações e -5 de '+statNome[g.stat]+' rival.'}
 ][i];
});
export const gear34=make('gear','gear',(g,i)=>{
 const n=nome[g.element],o=g.offset;
 return [
  {passives:[p('barrier',5+o)],stats:{[g.stat]:5},description:'Barreira inicial '+(5+o)+' e +5 de '+statNome[g.stat]+'.'},
  {passives:[p('ruptureImmune',1)],resistance:{[g.element]:4+o},description:'Imune à ruptura; reduz '+(4+o)+' de dano de '+n+'.'},
  {charges:1,passives:[p('damage',3,c('enemyCorrosion',true))],description:'Uma carga extra; +3 de dano contra rival corroído.'},
  {elementBonus:{[g.element]:4+o},passives:[p('reduction',2,c('barrier',true))],description:n+' +'+(4+o)+' de dano elemental; reduz 2 de dano recebido com barreira.'}
 ][i];
});
export const magic34=make('magic','magic',(g,i)=>{
 const o=g.offset;
 return [
  {cost:1,effects:[e('barrier',7+o,'self'),e('heal',5,'self')],description:'Ganha barreira '+(7+o)+' e cura 5.'},
  {cost:1,effects:[e('damage',6+o),e('corrosion',3,'enemy',2)],description:(6+o)+' de dano mágico e corrosão 3 por 2 ações.'},
  {cost:1,conditions:[['ownStatus',true]],effects:[e('purge',0,'self'),e('heal',9,'self')],description:'Requer estado negativo próprio. Remove estados negativos e cura 9.'},
  {cost:2,conditions:[['enemyRupture',true]],effects:[e('damage',14+o),e('charge',-1)],description:'Requer rival sob ruptura: '+(14+o)+' de dano mágico e drena uma carga.'}
 ][i];
});
export const locations34=make('field','locations',(g,i)=>{
 const n=nome[g.element],op=nome[g.opposite],o=g.offset;
 return [
  {bonus:{[g.element]:3+o},rules:[p('entryBarrier',4,el(g.element))],description:n+' +'+(3+o)+' de dano elemental e barreira 4 ao entrar.'},
  {rules:[p('entryCorrosion',3,el(g.opposite)),p('regeneration',2,el(g.element))],description:op+' entra com corrosão 3 por 2 ações; '+n+' regenera 2 após cada ação.'},
  {stats:[{stat:g.stat,element:g.element,value:8}],rules:[p('entryRupture',3,el(g.opposite))],description:n+' ganha +8 de '+statNome[g.stat]+'; '+op+' entra sob ruptura 3 por 2 ações.'},
  {rules:[p('entryPurge',1,el(g.element)),p('damage',3,c('enemyRupture',true))],description:n+' remove estados negativos na entrada. Ataques contra rivais sob ruptura causam +3.'}
 ][i];
});
