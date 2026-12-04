globalThis.installGalarMoves=function(){
if(globalThis.galarMovesInstalled)return;globalThis.galarMovesInstalled=true;
const G=galarRules,A=G.A,custom={747:3,748:4,752:2,753:5,756:4,777:4,791:3,811:3,816:5,826:4,781:5,782:5,744:5,905:4};
for(const [id,min]of Object.entries(custom)){const name=emeraldData.ms[id]?.name;if(moveRules[name])Object.assign(moveRules[name],{min,explicitLines:true});}
for(const id of [747,748,752,756,777,791,811,816]){const name=emeraldData.ms[id]?.name;if(name&&skillDetails[name])skillDetails[name].self=true;}
const oldStatus=performKalosStatus;performKalosStatus=async function(run,source,target,skill,side){
 const id=+skill.id,other=side==='player'?'enemy':'player',note=(zh,en)=>{run.log.unshift(musicLabel(zh,en));return true;};
 switch(id){
 case 747:{const berry=randomBerry(run,side);if(!berry)return false;eatBattleBerry(run,source,side,berry);changeStage(source,2,2);return true;}
 case 748:if(source.galarNoRetreat)return false;for(let i=1;i<=5;i++)changeStage(source,i,1);source.galarNoRetreat=true;return true;
 case 749:changeOpposingStage(source,target,5,-1);target.galarTarShot=true;return true;
 case 750:target.galarOriginalType??=target.type.slice();target.type=['超能力'];return true;
 case 752:{let ate=false;for(const [mon,owner]of [[source,side],[target,other]]){const berry=randomBerry(run,owner);if(berry){eatBattleBerry(run,mon,owner,berry);ate=true;}}return ate;}
 case 753:target.galarOctolock={owner:source.instanceId};return true;
 case 756:{
   for(const field of ['stickyWeb','spikes','alolaToxicSpikes','kalosFields','wishes']){const value=run[field];if(value)[value.player,value.enemy]=[value.enemy,value.player];}
   const next={};for(const [key,value]of Object.entries(run.fieldEffects??{})){const match=key.match(/^(.*):(player|enemy)$/);next[match?match[1]+':'+(match[2]==='player'?'enemy':'player'):key]=value;}run.fieldEffects=next;
   return note('雙方場地效果對調了。','Both sides swapped their field effects.');
 }
 case 775:if(source.left<=Math.floor(source.hp/3))return false;await G.directDamage(run,source,side,Math.floor(source.hp/3),false);for(let i=1;i<=5;i++)changeStage(source,i,1);return true;
 case 777:{const items=itemKinds(run,side).filter(item=>!(source.galarDisabledItems??[]).includes(item));if(!items.length)return false;(source.galarDisabledItems??=[]).push(pick(items));changeStage(source,1,2);changeStage(source,3,2);return true;}
 case 791:if(source.left>=source.hp||source.healBlocked)return false;healMon(run,source,side,Math.max(1,Math.floor(source.hp/4)));return true;
 case 792:source.counterGuard=true;source.protected=true;source.galarObstructSpin=run.spins;return true;
 case 811:changeStage(source,1,1);changeStage(source,2,1);return true;
 case 816:{let changed=source.left<source.hp||Boolean(source.status||source.burned||source.confusion);healMon(run,source,side,Math.max(1,Math.floor(source.hp/4)));clearMajorStatus(source);source.confusion=0;delete source.confusionUntil;return changed;}
 }
 return oldStatus(run,source,target,skill,side);
};
const oldType=kalosMoveType;kalosMoveType=function(run,source,skill,target){if(+skill.id===783)return activeAbility(source)===A(258)&&source.galarBerryStage===run.stage?'惡':'電';if(+skill.id===805&&run.terrain)return ({electric:'電',grass:'草',psychic:'超能力',mist:'妖精'})[run.terrain.kind]??skill.type;return oldType(run,source,skill,target);};
// The original line type remains the full-power requirement when terrain or an ability changes damage type.
const oldFull=kalosFullPower;kalosFullPower=function(name,matched,mon){if([783,805].includes(+skillDetails[name]?.id)){const type=moveRules[name]?.lineType??skillDetails[name].type;return type==='普通'||matched.filter(line=>lineMatchesMoveType(line,type,activeAbility(mon))).length>=moveLineMinimum(name,mon);}return oldFull(name,matched,mon);};
const oldDamage=damageForMove;damageForMove=function(run,source,target,skill,side){let next=skill;
 if(+skill.id===776){const stats=source.stats.slice();stats[1]=effectiveBattleStat(source,2);return oldDamage(run,{...source,stats,stages:source.stages.map((n,i)=>i===1?0:n)},target,skill,side);}
 if(+skill.id===820)next={...skill,power:Math.max(1,Math.floor(150*source.left/source.hp))};
 if(+skill.id===912)next={...skill,power:Math.max(1,Math.floor(100*target.left/target.hp))};
 if(+skill.id===788&&run.gravity)next={...skill,power:skill.power*1.5};
 if(+skill.id===797&&run.terrain?.kind==='psychic')next={...skill,power:skill.power*1.5};
 if(+skill.id===802&&run.terrain?.kind==='mist')next={...skill,power:skill.power*1.5};
 if(+skill.id===804&&run.terrain?.kind==='electric')next={...skill,power:skill.power*2};
 if(+skill.id===805&&run.terrain)next={...skill,power:skill.power*2};
 return oldDamage(run,source,target,next,side);
};
const oldExec=executeMove;executeMove=async function(run,source,target,name,side,...args){if(activeAbility(source)===A(255)&&source.moves[0])name=source.moves[0];const skill=skillDetails[name],id=+skill?.id;if(!skill)return false;
 if(source.galarNoRetreat&&['escapeWild','pivot'].includes(moveRules[name]?.effect))return moveFailure(run,musicLabel(displayPokemon(source)+'無法逃走或替換。',displayPokemon(source)+' cannot escape or switch out.'));
 if(id===802&&[source,target].some(m=>m.left&&activeAbility(m)===6))return moveFailure(run,musicLabel('濕氣阻止了薄霧炸裂。','Damp prevented Misty Explosion.'));
 if(id===798&&!run.terrain)return moveFailure(run,musicLabel('鐵滾輪失敗了！','Steel Roller failed!'));
 const blocked=Boolean(target.counterGuard||target.protected),a=activeAbility(source);
 if(blocked&&target.galarObstructSpin===run.spins&&kalosContactMoves.has(id)&&a!==A(203))changeOpposingStage(target,source,2,-2);
 const before=target.left,serial=source.actionSerial??0,used=await oldExec(run,source,target,name,side,...args);
 if([796,802].includes(id)&&(used||(source.actionSerial??0)>serial)&&source.left)await G.directDamage(run,source,side,id===802?source.left:Math.max(1,Math.floor(source.hp/2)),false);
 if(used){
  if(id===798)delete run.terrain;
  if(id===799){changeStage(source,5,1);changeStage(source,2,-1);}
  if(id===801&&before>target.left&&target.left&&activeAbility(source)!==125&&Math.random()<.2*(args[5]??1))giveStatus(run,target,'poison',true);
  if(id===822&&before>target.left&&target.left&&activeAbility(source)!==125&&activeAbility(target)!==19&&Math.random()<.2*(args[5]??1))alterSpinDelay(run,side,1);
  if([779,819].includes(id)&&before>target.left&&target.left){target.spinDrain=1/8;target.drainStart=run.spins+1;target.drainMove=name;target.galarBindingUntil=run.spins+pick([4,5]);}
 }
 return used;
};
const oldCan=enemyMoveCanAffect;enemyMoveCanAffect=function(run,mon,target,name){const id=+skillDetails[name]?.id;
 if((skillDetails[name]?.effect==='ROAR'||moveRules[name]?.effect==='forceSwitch')&&(target.galarNoRetreat||target.galarJawLock===mon.instanceId||target.galarOctolock?.owner===mon.instanceId))return false;
 if([800,905].includes(id)&&mon.deferredMove&&!run.actionFlags?.releasingDeferred)return false;
 if(id===747&&!randomBerry(run,'enemy')||id===752&&!randomBerry(run,'enemy')&&!randomBerry(run,'player')||id===748&&mon.galarNoRetreat||id===798&&!run.terrain||id===775&&mon.left<=mon.hp/3||id===791&&(mon.left>=mon.hp||mon.healBlocked)||id===816&&mon.left>=mon.hp&&!mon.status&&!mon.confusion)return false;
 return oldCan(run,mon,target,name);
};
let countSide='player';const oldCount=enemyItemCount;enemyItemCount=function(run,id){if(run.enemy?.galarDisabledItems?.includes(id))return 0;const prior=countSide;countSide='enemy';try{return oldCount(run,id);}finally{countSide=prior;}};
// itemCount is a const in the legacy engine, so its per-individual suppression is hooked at its shared gate.
const oldSuppressed=itemsSuppressed;itemsSuppressed=(run,id)=>countSide==='player'&&run.team?.[run.active]?.galarDisabledItems?.includes(id)||oldSuppressed(run,id);
const oldBerries=berriesSuppressed;berriesSuppressed=(run,id,side)=>oldBerries(run,id,side)||[A(266),A(267)].includes(activeAbility(side==='player'?run.enemy:run.team?.[run.active]))&&isBattleBerry(id);
for(const id of Object.keys(resistanceBerries))itemCatalog[id].usable=true;
const oldImmediate=immediateReward;immediateReward=id=>resistanceBerries[id]?false:oldImmediate(id);
const oldCanItem=canApplyItem;canApplyItem=(run,id)=>resistanceBerries[id]?run.team.some(m=>m.left&&activeAbility(m)===G.S(893)):oldCanItem(run,id);
const oldDialog=usesItemTargetDialog;usesItemTargetDialog=id=>Boolean(resistanceBerries[id])||oldDialog(id);
const oldImmune=abilityImmuneToStatus;abilityImmuneToStatus=(mon,status)=>activeAbility(mon)===A(257)&&['poison','toxic'].includes(status)||oldImmune(mon,status);
const oldLeave=leaveAbility;leaveAbility=function(mon,...args){for(const field of ['galarTarShot','galarBindingUntil'])delete mon[field];return oldLeave(mon,...args);};
const oldForce=forcePlayerSwitch;forcePlayerSwitch=function(run,...args){const mon=run.team[run.active];if(mon.galarNoRetreat||run.enemy.left&&(mon.galarJawLock===run.enemy.instanceId||mon.galarOctolock?.owner===run.enemy.instanceId))return moveFailure(run,musicLabel(displayPokemon(mon)+'無法替換。',displayPokemon(mon)+' cannot switch out.'));return oldForce(run,...args);};
const oldFinish=finishStage;finishStage=async function(run,...args){for(const mon of [...run.team,...run.foes])delete mon.galarDisabledItems;return oldFinish(run,...args);};
const oldAfter=G.afterLines;G.afterLines=async function(run,...args){for(const mon of [run.team[run.active],run.enemy])if(mon.galarBindingUntil!=null&&mon.galarBindingUntil<run.spins){delete mon.spinDrain;delete mon.galarBindingUntil;}return oldAfter(run,...args);};
const oldThrow=throwCaptureBall;throwCaptureBall=async function(id){const run=state,mon=run.team[run.active],before=run.balls[id],eligible=activeAbility(mon)===A(237)&&id!=='master'&&!rolling&&!run.result&&!trainerStage(run)&&before>0;try{return await oldThrow(id);}finally{if(eligible&&run.balls[id]<before){run.balls[id]++;abilityNotice(run,mon,A(237));autoSave(run);}}};
};
