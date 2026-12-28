// Generic declarative game rules. Only supported and explicitly authored data is executable.
const stats=new Set(['courage','power','wisdom','speed']);
const elements=new Set(['fogo','ar','terra','agua']);
const states=new Set(['barrier','enemyBarrier','enemyCorrosion','enemyRupture','ownStatus','corrosion','rupture','fatigue','enemyFatigue','recovery','enemyRecovery','seal','enemySeal']);
const boolStates=new Set([...states,'fear']);
const passives=new Set(['energy','charges','barrier','damage','reduction','regeneration','retaliation','guardReduction','magicDiscount','barrierPierce','fearImmune','corrosionImmune','ruptureImmune','fatigueImmune','recoveryImmune','sealImmune']);
const fieldRules=new Set(['entryCharge','entryFear','entryCleanse','entryPurge','entryBarrier','entryCorrosion','entryRupture','entryFatigue','entryRecovery','entrySeal','magicCost','regeneration','hazard','damage','reduction','guardReduction','retaliation','barrierPierce']);
const statuses=new Set(['corrosion','rupture','fatigue','recovery','seal']);
const effects=new Set(['damage','heal','charge','fear','cleanse','purge','barrier','shatter','corrosion','rupture','fatigue','recovery','seal','dispelRecovery','boost','magicLock','modifyDiscipline','temporaryStat','grantElement','suppressElement','dispelStatBuffs','transferCharge','cooldownReduce','lifesteal','revealGear','shuffleDecks']);
const noValue=new Set(['dispelStatBuffs','cleanse','purge','shatter','dispelRecovery','revealGear','shuffleDecks']);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const number=(x,min=-1000,max=1000)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
import {cardId} from './card-id.js?v=110';
const id=x=>cardId(x)!==null;
const keys=(x,allowed)=>object(x)&&Object.keys(x).every(k=>allowed.includes(k));
function condition(x,depth=0){
 if(!object(x)||depth>8)return false;
 if(x.type==='all'||x.type==='any')return keys(x,['type','conditions'])&&Array.isArray(x.conditions)&&x.conditions.length>0&&x.conditions.length<=16&&x.conditions.every(c=>condition(c,depth+1));
 if(x.type==='not')return keys(x,['type','condition'])&&condition(x.condition,depth+1);
 if(x.type==='compare')return keys(x,['type','target','metric','operator','value'])&&['self','enemy'].includes(x.target)&&new Set([...stats,'hp','hpRatio','charges','barrier','lastDamage']).has(x.metric)&&['lt','lte','eq','neq','gte','gt'].includes(x.operator)&&number(x.value,0,x.metric==='hpRatio'?1:1000);
 if(boolStates.has(x.type))return keys(x,['type','value'])&&typeof x.value==='boolean';
 if(x.type==='element'||x.type==='notElement')return keys(x,['type','element'])&&elements.has(x.element);
 if(x.type==='check'||x.type==='challenge')return keys(x,['type','stat','value'])&&stats.has(x.stat)&&number(x.value);
 if(x.type==='elementsAtLeast')return keys(x,['type','value'])&&number(x.value,0,4);
 if(x.type==='field')return keys(x,['type','value'])&&id(x.value);
 if(x.type==='hp')return keys(x,['type','value'])&&number(x.value,0,1);
 return false;
}
function requirements(x){
 if(!Array.isArray(x)||x.length!==2)return false;
 const [k,v]=x;
 if(k==='element')return elements.has(v);
 if(['fear','barrier','enemyBarrier','enemyCorrosion','enemyRupture','ownStatus','fatigue','enemyFatigue','recovery','enemyRecovery','seal','enemySeal'].includes(k))return typeof v==='boolean';
 if(k==='hp'||k==='hpAbove')return number(v,0,1);
 if(['field','gear'].includes(k))return id(v);
 if(k==='enemyTribe')return typeof v==='string'&&v.length<=100;
 if(stats.has(k)||['receivedDamage','enemyCharges','charges','turn'].includes(k))return number(v,0,1000);
 return false;
}
function effect(x,category){
 if(object(x)&&['grantElement','suppressElement'].includes(x.type))return keys(x,['type','target','element','duration','condition'])&&['self','enemy'].includes(x.target)&&elements.has(x.element)&&Number.isInteger(x.duration)&&number(x.duration,1,30)&&(!('condition' in x)||condition(x.condition));
 if(!object(x)||!effects.has(x.type)||!keys(x,['type','target','value','duration','stat','condition'])||!['self','enemy'].includes(x.target)||('condition' in x&&!condition(x.condition)))return false;
 // Attack damage is additive in damageFor and can only target the opponent.
 if(x.type==='damage'&&category==='attack'&&x.target!=='enemy')return false;
 if(x.type==='lifesteal'&&(category!=='attack'||x.target!=='self'))return false;
 if(['transferCharge','revealGear','shuffleDecks'].includes(x.type)&&x.target!=='enemy')return false;
 if(!noValue.has(x.type)&&!number(x.value,['charge','modifyDiscipline','temporaryStat','boost'].includes(x.type)?-1000:0,x.type==='lifesteal'?1:1000))return false;
 if((statuses.has(x.type)||x.type==='boost'||x.type==='temporaryStat')&&(!Number.isInteger(x.duration)||!number(x.duration,1,30)))return false;
 if(['modifyDiscipline','temporaryStat'].includes(x.type)&&!stats.has(x.stat))return false;
 return true;
}
function passive(x){
 return object(x)&&keys(x,['type','value','condition'])&&passives.has(x.type)&&number(x.value,0,1000)&&(!('condition' in x)||(!['energy','charges','barrier','magicDiscount','fearImmune','corrosionImmune','ruptureImmune','fatigueImmune','recoveryImmune','sealImmune'].includes(x.type)&&condition(x.condition)));
}
function fieldRule(x){return object(x)&&keys(x,['type','value','condition'])&&fieldRules.has(x.type)&&number(x.value, x.type==='magicCost'||x.type==='entryCharge'?-1000:0,1000)&&(!('condition' in x)||condition(x.condition))}
function numericMap(x,allowed,min=0){return object(x)&&Object.entries(x).every(([k,v])=>allowed.has(k)&&number(v,min,1000))}
function fieldStat(x){return object(x)&&keys(x,['stat','value','element'])&&stats.has(x.stat)&&number(x.value)&&(!('element' in x)||elements.has(x.element))}
const config={
 creatures:{passives:x=>Array.isArray(x)&&x.length>0&&x.every(passive)},
 attacks:{playWhen:condition,conditions:x=>Array.isArray(x)&&x.every(requirements),effects:x=>Array.isArray(x)&&x.every(v=>effect(v,'attack')),cooldown:x=>Number.isInteger(x)&&number(x,0,30)},
 mugic:{playWhen:condition,conditions:x=>Array.isArray(x)&&x.every(requirements),effects:x=>Array.isArray(x)&&x.length>0&&x.every(v=>effect(v,'mugic'))},
 gear:{stats:x=>numericMap(x,stats,-1000),energy:x=>number(x,-1000,1000),charges:x=>number(x,-1000,1000),damage:x=>number(x,0,1000),reduction:x=>number(x,0,1000),firstHitReduction:x=>number(x,0,1000),resistance:x=>numericMap(x,elements),elementBonus:x=>numericMap(x,elements),passives:x=>Array.isArray(x)&&x.every(passive)},
 arena:{stats:x=>Array.isArray(x)&&x.every(fieldStat),bonus:x=>numericMap(x,elements),rules:x=>Array.isArray(x)&&x.every(fieldRule)}
};
export function importRuleSpec(category,source,hasText){
 const status=hasText?'pending':'noText';
 if(source==null)return {ruleState:status,ruleData:{}};
 const validate=config[category];
 if(!object(source)||source.version!==1||!validate)return {ruleState:'unsupported',ruleData:{},ruleError:'Formato de regra não reconhecido'};
 const entries=Object.entries(source).filter(([k])=>k!=='version');
 if(!entries.length||!entries.every(([k,v])=>Object.hasOwn(validate,k)&&validate[k](v))||
    (category==='mugic'&&!source.effects?.length)||
    (category==='attacks'&&!source.effects?.length&&!source.conditions?.length&&!source.cooldown&&!source.playWhen))return {ruleState:'unsupported',ruleData:{},ruleError:'Efeito, condição ou parâmetro ainda não suportado'};
 return {ruleState:'structured',ruleData:Object.fromEntries(entries)};
}
export function ruleLabel(c){
 switch(c?.ruleState){case 'structured':return 'Regra estruturada • revisão individual pendente';
 case 'unsupported':return 'Regra não suportada • não aplicada';
 case 'pending':return 'Efeito pendente • apenas dados básicos';
 case 'noText':return 'Sem descrição de habilidade no arquivo';
 default:return 'Não se aplica';}
}
export function ruleSummary(catalog){
 const cards=[...catalog.creatures,...Object.values(catalog.attacks),...Object.values(catalog.gear),...Object.values(catalog.mugic),...Object.values(catalog.arena)];
 const totals={structured:0,pending:0,unsupported:0,noText:0};
 for(const card of cards)if(Object.hasOwn(totals,card.ruleState))totals[card.ruleState]++;
 return totals;
}
