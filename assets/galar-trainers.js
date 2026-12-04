/* Galar trainer rosters. Install after Galar species and mechanics. No backend or existing player data changes. */
globalThis.installGalarTrainers=function(){
'use strict';
if(globalThis.galarTrainerRules)return;
const data=globalThis.galarTrainerData;if(!data)throw Error('Galar trainer roster data was not loaded.');
const text=(zh,en)=>musicLabel(zh,en),gymCounts={10:2,20:3,30:4,40:4,50:4,60:5,70:5,80:6};
const gear={'草':'miracle-seed','水':'mystic-water','火':'charcoal','格鬥':'black-belt','幽靈':'spell-tag','妖精':'fairy-feather','岩石':'hard-stone','冰':'never-melt-ice','惡':'black-glasses','龍':'dragon-fang'};
if(!itemCatalog['fairy-feather'])throw Error('Existing Fairy Feather booster is missing.');
const english={'亞洛':'Milo','露璃娜':'Nessa','卡蕪':'Kabu','彩豆':'Bea','歐尼奧':'Allister','波普菈':'Opal','瑪瓜':'Gordie','美蓉':'Melony','聶梓':'Piers','奇巴納':'Raihan','彼特':'Bede','丹帝':'Leon','赫普':'Hop','奧利薇':'Oleana','洛茲':'Rose','馬洛科蒙集團隊員':'Macro Cosmos Grunt','馬洛科蒙集團':'Macro Cosmos'};
const oldEnglish=globalThis.gameEnglishText;globalThis.gameEnglishText=function(value){if(typeof value!=='string')return oldEnglish?.(value)??value;let result=value;for(const [zh,en]of Object.entries(english).sort((a,b)=>b[0].length-a[0].length))result=result.split(zh).join(en);return oldEnglish?.(result)??result;};
const available=id=>Boolean(speciesById(id))&&id!==890;
function select(choices){const valid=choices.filter(available);if(!valid.length)throw Error('No implemented trainer roster option: '+choices.join(','));return pick(valid);}
function evolved(id,level){if(!available(id))throw Error('Unavailable trainer Pokémon '+id);return wildForm(id,level).id;}
function specialtyPool(type,level){const forbidden=new Set([...gachaLegendary,...mythicalEggSpecies,800,890]);return [...new Set(species.filter(m=>m.type.includes(type)&&!forbidden.has(m.id)&&!m.previewOnly).map(m=>evolved(m.id,level)))];}
function choice(adventure,key,options){const saved=adventure.galarTrainerVariants??={};return saved[key]??=pick(options);}
function gymDefinition(stage,adventure){const list=data.gyms.filter(g=>g.stage===stage);return list.length===1?list[0]:list.find(g=>g.key===choice(adventure,'gym'+stage,list.map(g=>g.key)));}
function gymRoster(def,stage){const count=gymCounts[stage],level=Math.min(100,stage+enemyStartingLevel-1),priority=def.signature.slice(0,count).map(c=>evolved(select(c),level));const ace=priority.shift(),team=[...new Set(priority)].filter(id=>id!==ace);for(const id of shuffle(specialtyPool(def.type,level))){if(team.length>=count-1)break;if(id!==ace&&!team.includes(id))team.push(id);}return [...team.slice(0,count-1),ace];}
function fixedRoster(members){return members.map(select);}
function hopRoster(stage,starter){const level=Math.min(100,stage+enemyStartingLevel-1),base=regionalStarters.galar?.find(id=>[id,id+1,id+2].includes(starter))??starter,main=evolved(base,level);return stage===5?[main,831]:stage===25?[main,832,822]:stage===55?[main,845,849,844]:[main,832,823,871,143,845];}
function macroRoster(stage){const count=stage===15?2:stage===35?3:stage===45?4:5,level=Math.min(100,stage+enemyStartingLevel-1),admin=stage>=65,team=admin?data.adminFixed.slice():[];for(const id of shuffle(admin?data.admin:data.grunt)){if(team.length>=count)break;const next=evolved(id,level);if(!team.includes(next))team.splice(admin?Math.max(0,team.length-data.adminFixed.length):team.length,0,next);}return team.slice(0,count);}
function makeTrainer(stage,starter,adventure){
 if(adventure.rival==='galar'&&nationalRivalStages.includes(stage))return ['宿敵','赫普','galar_hop',text('來吧！讓你看看我和夥伴成長了多少！','Come on! Let me show you how much my team has grown!'),hopRoster(stage,starter),{gear:rivalTypeItems[starter]}];
 if(adventure.villain==='galar'&&villainStages.includes(stage)){const leader=stage===86,admin=stage>=65&&!leader,key=leader?'rose':admin?'oleana':choice(adventure,'macroArt'+stage,['macro_grunt_m','macro_grunt_f']);return [leader?'反派組織老大':admin?'反派組織幹部':'反派組織',leader?'洛茲':admin?'奧利薇':'馬洛科蒙集團隊員','galar_'+key,text('由我來守住馬洛科蒙集團的計畫！','I will defend Macro Cosmos and its plans!'),leader?fixedRoster(data.rose):macroRoster(stage),{gear:'metal-coat',gmax:leader?[{slot:4,id:879}]:[]}];}
 if(adventure.league!=='galar')return null;
 if(gymCounts[stage]){const def=gymDefinition(stage,adventure);return ['道館館主',def.name,'galar_'+def.key,text('讓我們來一場全力的對戰！','Let us battle with everything we have!'),gymRoster(def,stage),{gear:gear[def.type]}];}
 if([92,94,96,98].includes(stage)){const variants=data.elites.filter(g=>g.stage===stage),def=variants.length===1?variants[0]:variants.find(g=>g.key===choice(adventure,'elite'+stage,variants.map(g=>g.key)));return ['四大天王',def.name,'galar_'+def.key,text('全力以赴，讓我見識你的實力！','Give it your all and show me your strength!'),fixedRoster(def.members),{gear:gear[def.type]}];}
 if(stage===100)return ['地區冠軍','丹帝','galar_leon',text('來吧，讓我們享受最棒的冠軍時刻！','Let us make this a champion time to remember!'),fixedRoster(data.champion),{gear:'charcoal',gmax:[{slot:5,id:6}]}];
 return null;
}
const oldTrainer=regionalTrainer;regionalTrainer=function(stage,starter,adventure=legacyAdventure){if((adventure.rival==='galar'&&nationalRivalStages.includes(stage))||(adventure.villain==='galar'&&villainStages.includes(stage))||(adventure.league==='galar'&&(gymCounts[stage]||[92,94,96,98,100].includes(stage)))){const saved=adventure.galarTrainerEncounters??={};return saved[stage]??=makeTrainer(stage,starter,adventure);}return oldTrainer(stage,starter,adventure);};
const oldChoose=chooseAdventure;chooseAdventure=function(party,region='national'){const adventure=oldChoose(party,region);if(adventure.rival==='galar'){const lead=party.find(mon=>regionalStarters.galar.includes(baseSpeciesId(mon.id))),type=regionalStarters.galar.indexOf(baseSpeciesId(lead?.id));adventure.starter=type<0?pick(regionalStarters.galar):regionalStarters.galar[(type+2)%3];}return adventure;};
Object.assign(rivalTypeItems,{810:'miracle-seed',813:'charcoal',816:'mystic-water'});
regionalLeague.galar={};for(const stage of [...Object.keys(gymCounts).map(Number),92,94,96,98,100]){const def=data.gyms.find(g=>g.stage===stage)??data.elites.find(g=>g.stage===stage)??{name:'丹帝',key:'leon',type:'火'};regionalLeague.galar[stage]=[def.name,'galar_'+def.key,[],gear[def.type]];}
const oldInventory=regionalTrainerInventory;regionalTrainerInventory=function(stage,starter,adventure){const trainer=adventure.galarTrainerEncounters?.[stage];if(trainer?.[2]?.startsWith('galar_')){if(nationalRivalStages.includes(stage))return rivalInventory(stage,starter);if(stage===100)return rivalInventory(stage,813,'charcoal');return trainerInventory(stage,trainer[5]?.gear??'metal-coat');}return oldInventory(stage,starter,adventure);};
// Rose's Copperajah is the ace even though PR places a legendary bird after it.
shieldAceSpecies.galar_rose=879;shieldAceSpecies.galar_oleana=569;shieldAceSpecies.galar_leon=6;
function applyForms(run){if(!run.trainer?.[2]?.startsWith('galar_'))return run;for(const entry of run.trainer[5]?.gmax??[]){const mon=run.foes?.[entry.slot];if(!mon||mon.id!==entry.id||mon.gmaxKey)continue;const form=[...(globalThis.galarData?.gmax??[]),...(globalThis.alolaData?.gmax??[])].find(f=>f.id===entry.id);if(!form)throw Error('Missing trainer Gigantamax form '+entry.id);const ratio=mon.left/mon.hp;alolaRules.applyGmax(mon,form,run);applyEnemyBoosters(mon,run.stage,run.enemyItems);mon.left=ratio>0?Math.max(1,Math.min(mon.hp,Math.round(mon.hp*ratio))):0;}assignBossShields(run);return run;}
const oldFresh=fresh;fresh=function(...args){return applyForms(oldFresh(...args));};
const oldMigrate=migrateRun;migrateRun=function(run){oldMigrate(run);applyForms(run);};
const oldSprite=trainerSprite;trainerSprite=key=>key.startsWith('galar_')?'./assets/galar/trainer/'+key.slice(6)+'.png':oldSprite(key);
const oldArt=pokerogueArt.trainer;pokerogueArt.trainer=key=>key.startsWith('galar_')?[new URL('./assets/galar/trainer/'+key.slice(6)+'.png',location.href).href]:oldArt(key);
const oldMusic=resolveMusicTrack;resolveMusicTrack=function(screen,run,intro=false){const key=run?.trainer?.[2]??'';if(screen==='battleScreen'&&key.startsWith('galar_')){const track=key==='galar_rose'?'battle_macro_boss':key==='galar_oleana'?'battle_oleana':key.includes('macro_grunt')?'battle_macro_grunt':key==='galar_leon'?'battle_galar_champion':key==='galar_hop'?'battle_rival':run.stage>=92?'battle_galar_elite':'battle_galar_gym';return {source:track==='battle_rival'?'./assets/alola/music/battle_rival.mp3':'./assets/galar/music/'+track+'.mp3',loop:true};}return oldMusic(screen,run,intro);};
globalThis.galarTrainerRules={version:data.version,gymDefinition,gymRoster,hopRoster,macroRoster,makeTrainer,applyForms,gear};
};
