import fs from 'node:fs';import assert from 'node:assert/strict';
class El{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.style={};this.hidden=false;this.disabled=false;this.value='';this.scrollTop=0;this.className='';this.classList={add(){},remove(){},toggle(){}};this.attributes={};}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text||''}
 set innerHTML(v){this._html=v;this.children=[]}get innerHTML(){return this._html||''}
 append(...v){this.children.push(...v)}add(v){this.children.push(v)}replaceChildren(...v){this.children=[...v]}setAttribute(k,v){this.attributes[k]=v}addEventListener(k,v){this['on'+k]=v}scrollBy(){}showModal(){}close(){}
}
const h=fs.readFileSync('index.html','utf8'),map=new Map([...h.matchAll(/id="([^"]+)"([^>]*)>/g)].map(m=>{let e=new El();e.hidden=m[2].includes('hidden');return [m[1],e]}));
map.get('mode').value='1';for(const v of ['formation','mugic','field','attack']){const e=new El('button');e.dataset.view=v;map.get('prepViews').append(e)}for(const v of ['move1','move2','attack']){const e=new El();e.dataset.phase=v;map.get('phaseSteps').append(e)}
globalThis.document={getElementById:id=>map.get(id),createElement:tag=>new El(tag),querySelector:()=>new El(),body:new El()};
globalThis.Option=class extends El{constructor(t,v){super('option');this.textContent=t;this.value=v}};
globalThis.window={scrollTo(){}};globalThis.matchMedia=()=>({matches:true});globalThis.requestAnimationFrame=fn=>fn();globalThis.confirm=()=>true;
await import('./game.js');
const $=id=>map.get(id);
assert(!$('homeScreen').hidden);$('play').onclick();assert(!$('configScreen').hidden);$('prepareTeam').onclick();assert(!$('selectScreen').hidden);
// Choose a known original creature and fit a known equipment through UI events.
$('wheel').children[0].onclick();$('formation').children[0].children[0].children[0].onclick();
$('prepTabs').children[2].onclick();$('wheel').children[1].onclick();
$('formation').children[0].children[0].children[0].onclick();
const stack=$('formation').children[0].children[0];assert.equal(stack.children[0].textContent,'Núcleo de Nacre');stack.children[2].onclick();
assert.match($('inspectCards').children[0].innerHTML,/Energia 92/);assert.match($('inspectCards').children[1].innerHTML,/Núcleo de Nacre/);
$('closeInspect').onclick();console.log('PASS: gear selection, layered slot, and adjusted energy in inspection.');
$('quickSetup').onclick();assert(!$('start').disabled);assert.match($('deckStatus').textContent,/12 \/ 12/);
$('clearDeck').onclick();assert($('start').disabled);$('autoDeck').onclick();assert(!$('start').disabled);
$('start').onclick();assert(!$('initiativeScreen').hidden);
$('initiativeControls').children.find(x=>x.textContent==='Ceder a iniciativa').onclick();
await new Promise(r=>setTimeout(r,1500));
assert(!$('battleScreen').hidden,'battle reached after bot selects target');assert($('actions').children.length>0);assert.match($('handHeading').textContent,/Sua vez/);
$('combatControls').children[0].onclick();await new Promise(r=>setTimeout(r,700));assert.match($('handHeading').textContent,/Sua vez|encerrado/);
console.log('PASS simulated DOM: home → config → setup, deck validation, initiative, board, roulette, battle, bot turns');
