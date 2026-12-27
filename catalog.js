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

Object.assign(attacks,{
  "DOP-135-232": {
    "name": "Corte de Vento",
    "buildPoints": 1,
    "damage": 5,
    "elementalDamage": {},
    "effects": [
      {
        "type": "revealGear"
      }
    ],
    "conditions": [],
    "description": "Revela equipamentos adversários"
  },
  "DOP-107-232": {
    "name": "Explosão de Relâmpago",
    "buildPoints": 1,
    "damage": 5,
    "elementalDamage": {
      "ar": 5
    },
    "effects": [
      {
        "type": "modifyDiscipline",
        "stat": "power",
        "value": -25,
        "condition": {
          "type": "element",
          "element": "ar"
        }
      }
    ],
    "conditions": [],
    "description": "Ar: adversário perde 25 de Poder"
  },
  "DOP-100-232": {
    "name": "Ferrugem de Gelo",
    "buildPoints": 2,
    "damage": 5,
    "elementalDamage": {
      "agua": 5
    },
    "effects": [
      {
        "type": "damage",
        "value": 10,
        "condition": {
          "type": "check",
          "stat": "speed",
          "value": 75
        }
      }
    ],
    "conditions": [],
    "description": "Velocidade 75: +10 de dano"
  },
  "DOP-101-232": {
    "name": "Chuva de Granizo",
    "buildPoints": 3,
    "damage": 10,
    "elementalDamage": {
      "ar": 5,
      "agua": 5
    },
    "effects": [],
    "conditions": [],
    "description": "Ar +5; Água +5"
  },
  "DOP-112-232": {
    "name": "Chuva de Pedra",
    "buildPoints": 1,
    "damage": 0,
    "elementalDamage": {
      "ar": 5,
      "terra": 5
    },
    "effects": [],
    "conditions": [],
    "description": "Ar +5; Terra +5"
  },
  "DOP-121-232": {
    "name": "Picada do Sono",
    "buildPoints": 2,
    "damage": 10,
    "elementalDamage": {},
    "effects": [
      {
        "type": "damage",
        "value": 10,
        "condition": {
          "type": "challenge",
          "stat": "wisdom",
          "value": 15
        }
      }
    ],
    "conditions": [],
    "description": "Desafio Sabedoria 15: +10"
  },
  "DOP-104-232": {
    "name": "Temporal do Inferno",
    "buildPoints": 1,
    "damage": 0,
    "elementalDamage": {
      "fogo": 5,
      "ar": 5
    },
    "effects": [
      {
        "type": "damage",
        "value": 10,
        "condition": {
          "type": "challenge",
          "stat": "speed",
          "value": 15
        }
      }
    ],
    "conditions": [],
    "description": "Desafio Velocidade 15: +10"
  },
  "DOP-118-232": {
    "name": "Ataque das Sombras",
    "buildPoints": 0,
    "damage": 0,
    "elementalDamage": {},
    "effects": [
      {
        "type": "damage",
        "value": 10,
        "condition": {
          "type": "challenge",
          "stat": "courage",
          "value": 15
        }
      }
    ],
    "conditions": [],
    "description": "Desafio Coragem 15: +10"
  },
  "DOP-128-232": {
    "name": "Ataque Tornado",
    "buildPoints": 0,
    "damage": 0,
    "elementalDamage": {
      "ar": 0
    },
    "effects": [
      {
        "type": "shuffleDecks",
        "condition": {
          "type": "element",
          "element": "ar"
        }
      }
    ],
    "conditions": [],
    "description": "Ar: embaralha baralhos e descartes"
  }
});
export const storageKey='perim-catalog-v1';
export function loadCatalog(){try{const raw=localStorage.getItem(storageKey);if(raw){const data=JSON.parse(raw);if(Array.isArray(data.creatures)&&data.creatures.length>=2&&data.attacks)return data}}catch{}return {creatures:structuredClone(creatures),attacks:structuredClone(attacks)}}
