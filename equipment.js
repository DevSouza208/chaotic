// The only playable cards are from the catalog the player imports locally.
import {loadImportedCatalog} from './imported-catalog.js?v=110';
export const importedCatalog=loadImportedCatalog();
export const gearCatalog={none:{name:'Nenhum',description:'Sem equipamento'},...(importedCatalog?.gear??{})};
export const mugicCatalog=importedCatalog?.mugic??{};
export const arenaCatalog=importedCatalog?.arena??{};
export const catalogReady=Boolean(importedCatalog&&importedCatalog.creatures.length>=6&&Object.keys(importedCatalog.attacks).length>=5&&Object.keys(arenaCatalog).length>=5&&Object.keys(mugicCatalog).length&&Object.keys(importedCatalog.gear).length);
export function gearFor(id){return Object.hasOwn(gearCatalog,id)?gearCatalog[id]:gearCatalog.none}
export function mugicFor(id){return Object.hasOwn(mugicCatalog,id)?mugicCatalog[id]:null}
