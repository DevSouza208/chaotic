import {fighter,createBattle} from './engine.js?v=110';
export function createTeamBattle(roster,opponents,field){const build=x=>fighter(x.creature,x.gear,x.mugic);const allies=roster.map(build),enemies=opponents.map(build);return {...createBattle(allies[0],enemies[0],field),allies,enemies,teamMode:true}}
export function advanceTeam(s){if(!s.over||!s.teamMode)return;const p=s.allies.find(f=>f.hp>0),e=s.enemies.find(f=>f.hp>0);s.log.shift();if(!p||!e){s.log.unshift(p?'Equipe vencedora!':'Equipe derrotada!');return}if(s.player!==p)s.log.unshift(p.name+' entrou no combate.');if(s.enemy!==e)s.log.unshift(e.name+' entrou no combate.');s.player=p;s.enemy=e;s.over=false;s.turn++}


