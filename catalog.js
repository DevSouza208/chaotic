export const creatures=[
{name:'Maxxor',tribe:'OverWorld',icon:'🛡️',energy:75,elements:['terra','fogo'],courage:100,power:80,wisdom:90,speed:60,attacks:['strike','earth','brave','last','city']},
{name:'Chaor',tribe:'UnderWorld',icon:'🔥',energy:80,elements:['fogo'],courage:80,power:110,wisdom:60,speed:50,attacks:['strike','fire','rage','last','lava']},
{name:'Mipedian',tribe:'Mipedian',icon:'🐉',energy:65,elements:['ar'],courage:65,power:65,wisdom:70,speed:110,attacks:['strike','wind','rage','desert','brave']}];
export const attacks={
strike:{name:'Golpe básico',damage:12,description:'Sempre disponível',conditions:[]},
earth:{name:'Impacto terrestre',damage:23,description:'Elemento Terra',conditions:[['element','terra']]},
fire:{name:'Explosão ígnea',damage:25,description:'Elemento Fogo',conditions:[['element','fogo']]},
wind:{name:'Corte de vento',damage:22,description:'Elemento Ar',conditions:[['element','ar']]},
brave:{name:'Golpe destemido',damage:24,description:'Sem medo',conditions:[['fear',false]]},
rage:{name:'Fúria do medo',damage:32,description:'Sob efeito de medo',conditions:[['fear',true]]},
last:{name:'Última resistência',damage:38,description:'Energia até 25%',conditions:[['hp',.25]]},
city:{name:'Força da cidade',damage:30,description:'Campo Cidade',conditions:[['field','city']]},
lava:{name:'Erupção',damage:34,description:'Campo Lago de lava',conditions:[['field','lava']]},
desert:{name:'Tempestade de areia',damage:32,description:'Campo Deserto',conditions:[['field','desert']]}};

export const storageKey='perim-catalog-v1';
export function loadCatalog(){try{const raw=localStorage.getItem(storageKey);if(raw){const data=JSON.parse(raw);if(Array.isArray(data.creatures)&&data.creatures.length>=2&&data.attacks)return data}}catch{}return {creatures:structuredClone(creatures),attacks:structuredClone(attacks)}}
