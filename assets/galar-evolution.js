/* Evolution routes are selected per individual, including duplicate species in a party. */
globalThis.installGalarEvolution=function(){
if(globalThis.galarEvolutionRules)return;
const G=galarRules,data=galarData,defs={
 'rusted-sword':['腐朽的劍','Rusted Sword','使蒼響變為劍之王型態。','Changes Zacian into its Crowned Sword form.','rusted_sword',2],
 'rusted-shield':['腐朽的盾','Rusted Shield','使藏瑪然特變為盾之王型態。','Changes Zamazenta into its Crowned Shield form.','rusted_shield',2],
 'reins-of-unity':['牽絆韁繩','Reins of Unity','消耗蕾冠王與雪暴馬或靈幽馬，合為對應的騎乘型態。','Consumes Calyrex and Glastrier or Spectrier to create its corresponding rider form.','reins_of_unity',3],
 'tart-apple':['酸酸蘋果','Tart Apple'], 'sweet-apple':['甜甜蘋果','Sweet Apple'],
 'cracked-pot':['破裂的茶壺','Cracked Pot'],'chipped-pot':['缺損的茶壺','Chipped Pot'],
 'galarica-cuff':['伽勒荳蔻手環','Galarica Cuff'],'galarica-wreath':['伽勒荳蔻花圈','Galarica Wreath'],
 'metal-alloy':['複合金屬','Metal Alloy']
};
for(const [id,entry]of Object.entries(defs)){const [zh,en,desc,eng,sprite,tier]=entry;specialEvolutionItems[id]=[zh,sprite??id.replaceAll('-','_'),desc??'使特定寶可夢進化。'];const item={sprite:id,tier:tier??2,usable:true};Object.defineProperties(item,{name:{enumerable:true,get:()=>musicLabel(zh,en)},description:{enumerable:true,get:()=>musicLabel(desc??'使特定寶可夢進化。',eng??'Evolves an eligible Pokémon.')}});itemCatalog[id]=rewards[id]=item;}
const oldArt=itemArt;itemArt=id=>defs[id]?'<img src="./assets/galar/items/'+(defs[id][4]??id.replaceAll('-','_'))+'.png" alt="">':oldArt(id);
for(const id of ['strawberry-sweet','love-sweet']){const item=itemCatalog[id],old=item.description;item.usable=true;Object.defineProperty(item,'description',{configurable:true,enumerable:true,get:()=>musicLabel(id==='strawberry-sweet'?'持有時提高幸運；也可消耗使小仙奶進化。':'持有時大幅提高幸運；也可消耗使小仙奶進化。',id==='strawberry-sweet'?'Raises Luck while held. Can also be consumed to evolve Milcery.':'Greatly raises Luck while held. Can also be consumed to evolve Milcery.')});}
const oldTargets=evolutionTargets;evolutionTargets=function(id,mon){if(!mon||mon.megaKey||mon.gmaxKey)return [];
 if(id==='rusted-sword')return mon.id===888&&mon.galarForm!=='crowned'?[888]:[];
 if(id==='rusted-shield')return mon.id===889&&mon.galarForm!=='crowned'?[889]:[];
 if(id==='reins-of-unity')return mon.id===898&&!mon.galarForm&&state?.team.some(m=>[896,897].includes(m.id)&&!m.megaKey&&!m.gmaxKey)?[898]:[];
 if(['strawberry-sweet','love-sweet'].includes(id))return mon.id===868?[869]:[];
 if(mon.id===854&&id==='cracked-pot')return mon.galarForm!=='antique'?[855]:[];
 if(mon.id===854&&id==='chipped-pot')return mon.galarForm==='antique'?[855]:[];
 return oldTargets(id,mon);
};
const oldEligible=eligibleEvolutionItems;eligibleEvolutionItems=function(run){const prior=typeof state==='undefined'?null:state;
 // Fusion eligibility is evaluated against the supplied run, never a different save slot.
 let out=oldEligible(run).filter(id=>!['rusted-sword','rusted-shield'].includes(id)||run.stage>=50);
 if((run.items['strawberry-sweet']??0)<3&&run.team.some(m=>m.id===868&&!m.megaKey&&!m.gmaxKey))out.push('strawberry-sweet');
 if(run.team.some(m=>m.id===898&&!m.galarForm&&!m.megaKey&&!m.gmaxKey)&&run.team.some(m=>[896,897].includes(m.id)&&!m.megaKey&&!m.gmaxKey))out.push('reins-of-unity');
 return [...new Set(out)];
};
const oldCan=canApplyItem;canApplyItem=function(run,id){if(['strawberry-sweet','love-sweet'].includes(id))return true;if(defs[id])return run.team.some(m=>id==='reins-of-unity'?m.id===898&&!m.galarForm&&run.team.some(other=>[896,897].includes(other.id)):evolutionTargets(id,m).length);return oldCan(run,id);};
const oldDialog=usesItemTargetDialog;usesItemTargetDialog=id=>Boolean(defs[id])||['strawberry-sweet','love-sweet'].includes(id)||oldDialog(id);
const oldLevelEvo=levelEvolution;levelEvolution=function(mon,level){if(mon.megaKey||mon.gmaxKey)return null;
 if(mon.id===872)return (mon.galarPartyClears??0)>=20?[873,'PARTY_CLEARS',20]:null;
 if(mon.id===4083)return level>=25&&mon.galarCritStage===state?.stage?[865,'CRITICAL_STAGE',25]:null;
 return oldLevelEvo(mon,level);
};
const oldCondition=evolutionCondition;evolutionCondition=function(branch){if(branch[1]==='PARTY_CLEARS')return musicLabel('在隊伍中通過 20 關','Clear 20 stages while in the party');if(branch[1]==='CRITICAL_STAGE')return musicLabel('Lv.25 起，本關曾命中要害','Level 25 or higher and landed a critical hit this stage');return oldCondition(branch);};
function formLearnedMoves(mon,level){const key=mon.gmaxKey??mon.galarForm??mon.alolaForm;return (data.formMoves[mon.id]?.[key]?.learn??[]).filter(([n,id])=>n<=level&&allowedMove(mon,id)&&emeraldData.ms[id]).map(([,id])=>emeraldData.ms[id].name);}
const oldBattle=battleMon;battleMon=function(...args){const mon=oldBattle(...args);if([854,855].includes(mon.id)){const key=Math.random()<.01?'antique':'phony';G.form(mon,key,null,{permanent:true});mon.galarTeaFormRolled=true;}if(mon.id===849){const key=data.evolutionConditions[848].lowkeyNatures.includes(mon.natureId)?'lowkey':'amped';G.form(mon,key,null,{permanent:true});if(key==='lowkey'&&mon.abilityId===57)mon.abilityId=58;}const extra=formLearnedMoves(mon,mon.level);if(extra.length){const key=mon.gmaxKey??mon.galarForm??mon.alolaForm,all=[...(learnsets[mon.id]??[]),...(data.formMoves[mon.id]?.[key]?.learn??[]).map(([n,id])=>[n,emeraldData.ms[id]?.name])].filter(([n,name])=>n<=mon.level&&name&&allowedMove(mon,+skillDetails[name]?.id)).sort((a,b)=>a[0]-b[0]),known=[];for(const [,name]of all){if(known.includes(name))continue;known.push(name);if(known.length>4)known.shift();}mon.moves=known;}return mon;};
function allowedMove(mon,id){const form=mon.galarForm??mon.alolaForm??mon.gmaxKey;return !data.formMoveRestrictions[mon.id]?.[form]?.forbid?.includes(id)&&!(mon.id===891&&[817,818].includes(id));}
async function teach(mon,id,run,required=false){const name=emeraldData.ms[id]?.name;if(!name||mon.moves.includes(name)||!allowedMove(mon,id))return true;let slot=mon.moves.length<4?mon.moves.length:await chooseForgottenMove(mon,name);while(required&&slot<0)slot=await chooseForgottenMove(mon,name);if(slot<0)return false;teachPartyMove(mon,name,slot);run.log.unshift(musicLabel(displayPokemon(mon)+'學會了'+displayMove(name)+'。',displayPokemon(mon)+' learned '+displayMove(name)+'.'));return true;}
async function riderMoves(mon,run){const required=mon.galarForm==='ice'?824:825,forbidden=required===824?825:824,wrong=emeraldData.ms[forbidden].name;const slot=mon.moves.indexOf(wrong);if(slot>=0){mon.moves.splice(slot,1);run.log.unshift(musicLabel(displayPokemon(mon)+'忘記了'+displayMove(wrong)+'。',displayPokemon(mon)+' forgot '+displayMove(wrong)+'.'));const choices=[...new Set((learnsets[898]??[]).filter(([level,name])=>level<=mon.level&&skillDetails[name]&&allowedMove(mon,+skillDetails[name].id)&&!mon.moves.includes(name)).map(([,name])=>name))];if(choices.length){const answer=await itemPrompt(musicLabel('選擇補上的招式','Choose a replacement move'),choices.map((name,i)=>'<button value="'+i+'">'+displayMove(name)+'</button>').join(''));const index=Number(answer);if(Number.isInteger(index)&&index>=0&&index<choices.length)teachPartyMove(mon,choices[index],mon.moves.length);else teachPartyMove(mon,choices[0],mon.moves.length);}}
 await teach(mon,required,run,true);
}
const oldEvolution=evolvePartyMember;evolvePartyMember=async function(mon,target,run){const former=mon.id,formerAbility=mon.abilityId,formerForm=mon.galarForm;
 if((former===109&&[110,4110].includes(target))||(former===439&&[122,4122].includes(target))){const ids=former===109?[110,4110]:[122,4122],answer=await itemPrompt(musicLabel('選擇進化型態','Choose an evolution'),ids.map(id=>'<button value="'+id+'">'+musicLabel(speciesById(id).name,englishNames.pokemon[id])+'</button>').join(''));target=+answer;if(!ids.includes(target))return;}
 await oldEvolution(mon,target,run);
 if(former!==mon.id){for(const field of ['galarForm','galarFormKey','galarName','galarEnglishName','galarPermanentForm'])delete mon[field];}
 if(target===849){const key=data.evolutionConditions[848].lowkeyNatures.includes(mon.natureId)?'lowkey':'amped';G.form(mon,key,run,{permanent:true});const pool=data.forms[849].find(f=>f.key===key)?.abilities;if(pool&&formerAbility!==speciesAbilities[848]?.hidden&&formerAbility!==G.S(848)){const slot=speciesAbilities[848].common.indexOf(formerAbility);mon.abilityId=pool.common[Math.max(0,slot)]??pool.common[0];}}
 if(target===855&&formerForm==='antique')G.form(mon,'antique',run,{permanent:true});
 for(const id of data.evolutionMoves[target]??[])if(allowedMove(mon,id))await teach(mon,id,run);
};
const oldTeach=teachableMoves;teachableMoves=function(mon,id){return oldTeach(mon,id).filter(name=>allowedMove(mon,+skillDetails[name]?.id));};
const oldLevel=levelUp;levelUp=async function(mon,level,run){await oldLevel(mon,level,run);const key=mon.gmaxKey??mon.galarForm??mon.alolaForm;for(const [required,id]of data.formMoves[mon.id]?.[key]?.learn??[])if(required===level)await teach(mon,id,run);};
const oldImmediate=immediateReward;immediateReward=id=>['strawberry-sweet','love-sweet'].includes(id)?false:oldImmediate(id);
const oldUse=useEvolutionItem;useEvolutionItem=async function(run,id,fromReward=false){
 if(['dark-scroll','water-scroll'].includes(id)){
  const index=await chooseItemPartyTarget(run,musicLabel('選擇熊徒弟','Choose Kubfu'),m=>m.id===891&&!m.megaKey&&!m.gmaxKey,null,id);if(index<0)return false;const mon=run.team[index],key=id==='water-scroll'?'rapid-strike':'single-strike';mon.alolaForm=key;await evolvePartyMember(mon,892,run);alolaRules.form(mon,key,run,{permanent:true,ability:true});const forbidden=key==='rapid-strike'?817:818;mon.moves=mon.moves.filter(name=>+skillDetails[name]?.id!==forbidden);await teach(mon,key==='rapid-strike'?818:817,run);if(!fromReward)consumeItem(run,id);render(false);return true;
 }
 if(id==='reins-of-unity'){
  const first=await chooseItemPartyTarget(run,musicLabel('選擇蕾冠王','Choose Calyrex'),m=>m.id===898&&!m.galarForm&&!m.megaKey&&!m.gmaxKey,null,id);if(first<0)return false;
  const second=await chooseItemPartyTarget(run,musicLabel('選擇雪暴馬或靈幽馬','Choose Glastrier or Spectrier'),m=>[896,897].includes(m.id)&&!m.megaKey&&!m.gmaxKey,null,id);if(second<0)return false;
  const crown=run.team[first],horse=run.team[second],key=horse.id===896?'ice':'shadow',next=battleMon(898,Math.max(crown.level,horse.level));G.form(next,key,run,{permanent:true});next.abilityId=next.abilityId===G.S(898)?key==='ice'?G.C(898):60898:data.forms[898].find(f=>f.key===key).abilities.common[0];next.galarKOCount=0;next.moves=crown.moves.slice(0,4);
  await showEvolution(crown,next);const active=run.team[run.active],wasActive=first===run.active||second===run.active,keep=run.team.filter((_,i)=>i!==first&&i!==second),at=Math.min(first,second);keep.splice(at,0,next);run.team=keep;run.active=wasActive?at:Math.max(0,keep.indexOf(active));await riderMoves(next,run);if(!fromReward)consumeItem(run,id);recordSeen(898);render(false);autoSave(run);return true;
 }
 if(['rusted-sword','rusted-shield'].includes(id)){
  const index=await chooseItemPartyTarget(run,musicLabel('選擇變更型態的寶可夢','Choose a Pokémon to change form'),m=>evolutionTargets(id,m).length>0,null,id);if(index<0)return false;const mon=run.team[index],ability=mon.abilityId;await showEvolution(mon,{...mon,galarFormKey:mon.id+'-crowned'});G.form(mon,'crowned',run,{permanent:true});if(ability===G.S(mon.id))mon.abilityId=G.C(mon.id);if(!fromReward)consumeItem(run,id);await teach(mon,mon.id===888?781:782,run);render(false);autoSave(run);return true;
 }
 if(['strawberry-sweet','love-sweet'].includes(id)){
  const index=await chooseItemPartyTarget(run,musicLabel('選擇進化的小仙奶','Choose Milcery to evolve'),m=>m.id===868&&!m.megaKey&&!m.gmaxKey,null,id);if(index<0)return false;await evolvePartyMember(run.team[index],869,run);if(!fromReward)consumeItem(run,id);render(false);return true;
 }
 return oldUse(run,id,fromReward);
};
const oldUsable=applyUsableItem;applyUsableItem=async function(run,id,fromReward=false){if(['strawberry-sweet','love-sweet'].includes(id))return useEvolutionItem(run,id,fromReward);return oldUsable(run,id,fromReward);};
const oldFinish=finishStage;finishStage=async function(run,...args){for(const mon of run.team){if(mon.id===872&&(mon.galarPartyClears??0)+1>=20)await evolvePartyMember(mon,873,run);if(mon.id===4083&&mon.level>=25&&mon.galarCritStage===run.stage)await evolvePartyMember(mon,865,run);}return oldFinish(run,...args);};
globalThis.galarEvolutionRules={allowedMove,teach,riderMoves,formLearnedMoves,defs,exclusiveOffer:(run,id)=>id==='strawberry-sweet'&&run.team.some(m=>m.id===868&&!m.megaKey&&!m.gmaxKey)};
};
