/* Paldea runtime. Reuse the same dex, party, inventory and save records as earlier regions. */
globalThis.installPaldeaRegion=function(){
'use strict';
if(globalThis.paldeaRegion)return;
const data=paldeaRoster, say=(zh,en)=>musicLabel(zh,en);
const hasMove=mid=>!!skillDetails[emeraldData.ms[mid]?.name];
const nameOf=mid=>emeraldData.ms[mid]?.name;
const routeIDs=new Set(data.mons.map(m=>m.id));
const moveRows=(m)=>m.learn.filter(([,id])=>hasMove(id)).map(([lv,id])=>[lv,nameOf(id)]);
for(const record of data.mons){
 let m=speciesById(record.id);
 if(!species.includes(m)){
  species.push(m);
  speciesAbilities[m.id]=structuredClone(m.abilities);
 }else{
  // Archaludon has already been collected in Galar. Keep its ID and unlocks.
  m.paldea=true;
  for(const row of record.learn)if(!m.learn.some(x=>x[1]===row[1]))m.learn.push(row);
  m.learn.sort((a,b)=>a[0]-b[0]);
 }
 englishNames.pokemon[m.id]=record.english;
 speciesWeight[m.id]=record.weight;
 learnsets[m.id]=moveRows(m);
}
for(const [id,list]of Object.entries(data.touched)){
 const old=speciesAbilities[id];if(!old)continue;
 for(const a of list.slice(0,2))if(a&&!old.common.includes(a))old.common.push(a);
 if(list[2]&&list[2]!==old.hidden){
  old.legacy=[...new Set([...(old.legacy??[]),old.hidden].filter(Boolean))];old.hidden=list[2];
 }
}
for(const [id,L] of Object.entries(data.legacy)){
 const m=speciesById(+id);if(!m)continue;
 for(const row of L)if(hasMove(row[1])&&!m.learn.some(x=>x[0]===row[0]&&x[1]===row[1]))m.learn.push(row);
 m.learn.sort((a,b)=>a[0]-b[0]);learnsets[id]=moveRows(m);
}
for(const [id,list] of Object.entries(data.extra)){
 const m=speciesById(+id);for(const route of list)if(!m.evol.some(x=>x[0]===route[0]))m.evol.push(route);
}
for(const m of species)for(const [next]of m.evol??[])if(routeIDs.has(next))parentIds.set(next,m.id);
const existing=new Map();
const tmCount=()=>Object.values(technicalMachines).filter(t=>!t.signature).length;
const oldCount=tmCount();
for(const disc of Object.values(technicalMachines)){
 const n=+skillDetails[disc.name]?.id;
 if(!existing.has(n))existing.set(n,[]);
 existing.get(n).push(disc);
}
const tutors=new Map();
for(const [id,moves]of Object.entries(data.tm)){
 if(!speciesById(+id))continue;
 for(const mid of moves){
  if(!hasMove(mid))continue;
  if(existing.has(mid)){for(const disc of existing.get(mid))disc.species.add(+id);continue}
  if(mid<851||mid>=896&&mid<=900)continue;
  if(!tutors.has(mid))tutors.set(mid,new Set());
  tutors.get(mid).add(+id);
 }
}
for(const [mid,ids]of tutors){
 const skill=skillDetails[nameOf(mid)],key='tutor:'+mid,tier=technicalMachineTier(skill);
 technicalMachines[key]={name:skill.name,type:skill.type,power:skill.power,tier,species:ids};
 itemCatalog[key]=rewards[key]={tier,sprite:key,usable:true,
  get name(){return say('招式教學機 · '+skill.name,'Move Tutor · '+displayMove(skill.name))},
  get description(){return say('讓相容的寶可夢學會'+skill.name+'。','Teaches '+displayMove(skill.name)+' to a compatible Pokémon.')}};
}
machineRewardWeightScale*=oldCount/tmCount();
// Non-signature descriptions use the locale currently selected, including changes during a run.
const english={
 268:'Shares Lingering Aroma with an attacker on contact.',
 269:'Creates Grassy Terrain when hit.',
 270:'Prevents burns and raises Attack one stage when hit by Fire.',
 271:'Below half HP, lowers both defenses two stages and raises both attacks two stages.',
 272:'Prevents major status conditions and halves Ghost damage.',
 273:'Absorbs Fire attacks and raises Defense two stages.',
 274:'Raises Attack in Tailwind or when hit by a wind move. Wind moves deal no damage.',
 275:'Intimidate raises Attack. Prevents forced switches.',
 276:'Boosts Rock moves by 50%.',
 277:'Wind moves or Tailwind power up the next Electric attack.',
 278:'Changes to Hero Form after switching out and returning in the same stage.',
 279:'Cannot enter while an allied Dondozo is alive. Dondozo gets one boost to all five stats. The first living Commander determines Order Up.',
 280:'Taking a hit powers up the next Electric move.',
 281:'Sun or Booster Energy raises the highest attacking or defensive stat by 30%.',
 282:'Electric Terrain or Booster Energy raises the highest attacking or defensive stat by 30%.',
 283:'Blocks opposing status moves targeting this Pokémon.',
 290:'Copies stat increases gained by the opponent.',
 291:'Automatically triggered Berries are not consumed.',
 292:'Boosts slicing moves by 50%.',
 293:'On switching in, raises both attacks one stage per fainted ally.',
 294:'On entry, copies positive stat stages from the previous teammate.',
 295:'A physical hit scatters Toxic Spikes on the opposing field. Up to two layers.',
 296:'Blocks one counter per stage. On the opposing team, blocks the first damaging move, including all hits.',
 297:'Absorbs Ground attacks and restores 25% of maximum HP.',
 298:'One fewer spin while active, or one extra spin if the foe has this Ability. Status moves ignore opposing Abilities.',
 299:'Normal and Fighting moves can hit Ghost types. Ignores evasion and prevents accuracy drops.',
 300:'On the first entry each stage, lowers the opposing Pokémon’s evasion by one stage.',
 301:'Fully heals the previous teammate on entry if it has not fainted.',
 302:'Hits have a 30% chance to badly poison the target.'
};
for(const [n,en] of Object.entries(english)){
 const id=10000+Number(n),zh=abilityDescriptions[id];
 if(zh&&!Object.getOwnPropertyDescriptor(abilityDescriptions,id)?.get)Object.defineProperty(abilityDescriptions,id,{configurable:true,enumerable:true,get:()=>say(zh,en)});
}
for(const n of [284,285,286,287,288,289,307,308,309,310]){
 const id=10000+n;
 Object.defineProperty(abilityDescriptions,id,{configurable:true,enumerable:true,get:()=>say('目前尚無戰鬥效果。','No battle effect yet.')});
}
const goods={
 'leaders-crest':['頭領憑證',"Leader's Crest",625,983],
 'auspicious-armor':['慶祝之鎧','Auspicious Armor',935,936],
 'malicious-armor':['咒術之鎧','Malicious Armor',935,937],
 'syrupy-apple':['蜜汁蘋果','Syrupy Apple',840,1011],
 'unremarkable-teacup':['凡作茶碗','Unremarkable Teacup',1012,1013],
 'masterpiece-teacup':['傑作茶碗','Masterpiece Teacup',1012,1013]
};
for(const [key,[zh,en,id,next]]of Object.entries(goods)){
 const qualifier=id===1012?(key.startsWith('master')?['傑作型','Artisan ']:['凡作型','Counterfeit ']):['',''];
 const text=()=>say('使'+qualifier[0]+speciesById(id).name+'進化成'+speciesById(next).name+'。','Evolves '+qualifier[1]+englishNames.pokemon[id]+' into '+englishNames.pokemon[next]+'.');
 specialEvolutionItems[key]=[zh,key,text()];
 itemCatalog[key]=rewards[key]={tier:2,sprite:key,usable:true,get name(){return say(zh,en)},get description(){return text()}};
}
for(const key of Object.keys(goods))paldeaItemKeys.set(key,key.replaceAll('-','_'));
const targets=evolutionTargets;
evolutionTargets=function(key,m){
 if(!m||m.megaKey||m.gmaxKey)return [];
 if(m.id===971&&key==='dusk-stone'&&m.level<30)return [];
 if(m.id===1012&&['unremarkable-teacup','masterpiece-teacup'].includes(key)&&((m.p9Form==='artisan')!==key.startsWith('master')))return [];
 return targets(key,m);
};
const oldCan=canApplyItem;
canApplyItem=function(run,id){
 if(goods[id]||id==='dusk-stone')return run.team.some(m=>evolutionTargets(id,m).length);
 return oldCan(run,id);
};
const oldDialog=usesItemTargetDialog;
usesItemTargetDialog=id=>!!goods[id]||oldDialog(id);
const oldLevel=levelEvolution;
levelEvolution=function(m,lv){
 if(m.megaKey||m.gmaxKey)return null;
 for(const b of m.evol??[]){
  const [,kind,min,mid]=b;
  if(kind==='LEVEL_MOVE'&&lv>=min&&m.moves.includes(nameOf(mid)))return b;
  if(kind==='TEAM_CLEARS'&&(m.p9Clears??0)>=min)return b;
 }
 return oldLevel(m,lv);
};
const oldCondition=evolutionCondition;
evolutionCondition=function(b){
 const [id,k,min,mid]=b;
 if(k==='LEVEL_MOVE')return (min>1?'Lv. '+min+' · ':'')+say('帶著'+nameOf(mid)+'升級','Level up knowing '+displayMove(nameOf(mid)));
 if(k==='TEAM_CLEARS')return say('在隊伍中通過 10 關後升級','Level up after 10 party clears');
 if(id===972)return 'Lv. 30 · '+oldCondition(b);
 if(id===1013)return (min.startsWith('master')?say('傑作型','Artisan'):say('凡作型','Counterfeit'))+' · '+oldCondition(b);
 return oldCondition(b);
};
function creditClear(run){
 if(run.tutorial)return;
 for(const m of run.team)if(m.id===999&&m.p9LastClear!==run.stage){
  m.p9LastClear=run.stage;m.p9Clears=Math.min(10,(m.p9Clears??0)+1);
 }
}
const formLabels={curly:['上弓','Curly'],droopy:['下垂','Droopy'],stretchy:['平挺','Stretchy'],chest:['寶箱','Chest'],roaming:['徒步','Roaming'],counterfeit:['凡作','Counterfeit'],artisan:['傑作','Artisan'],unremarkable:['凡作','Unremarkable'],masterpiece:['傑作','Masterpiece'],three:['三隻','Three'],four:['四隻','Four'],'two-segment':['二節','Two'],'three-segment':['三節','Three'],combat:['鬥戰','Combat'],blaze:['火熾','Blaze'],aqua:['水瀾','Aqua'],'green-plumage':['綠','Green'],'blue-plumage':['藍','Blue'],'yellow-plumage':['黃','Yellow'],'white-plumage':['白','White']};
function formFor(m,was){
 const seed=(m.personality??0)>>>0,rare=(seed>>>16)%4===0;
 switch(m.id){
 case 916:return m.gender==='female'?'female':'male';
 case 925:return rare?'three':'four';
 case 931:return Object.keys(data.shapes[931])[(seed>>>8)%4];
 case 978:return ['curly','droopy','stretchy'][seed%3];
 case 982:return rare?'three-segment':'two-segment';
 case 999:return seed%2?'chest':'roaming';
 case 1012:return seed%100===0?'artisan':'counterfeit';
 case 1013:return was==='artisan'||!was&&seed%100===0?'masterpiece':'unremarkable';
 case 8128:return ['combat','blaze','aqua'][seed%3];
 }
}
function restoreForm(m,run){
 const f=data.shapes[m.id]?.[m.p9Form];
 if(m.id===8128)m.p9BreedType=({combat:'格鬥',blaze:'火',aqua:'水'})[m.p9Form]??'格鬥';
 if(m.id===964&&m.p9Zero&&m.p9?.stage===run?.stage&&!m.transformOriginal){m.base=data.shapes[964].hero.base.slice();return}
 if(!f||m.transformOriginal)return;
 m.base=f.base.slice();
 if(!m.p9Tera&&!m.p9Type&&!m.temporaryMoveType)m.type=f.type.slice();
}
function assignForm(m,run,was,requested){
 const key=requested&&data.shapes[m.id]?.[requested]?requested:formFor(m,was);
 if(!key){if(was)delete m.p9Form;return}
 m.p9Form=key;
 const shape=data.shapes[m.id]?.[key],base=speciesAbilities[m.id],next=shape?.abilities;
 if(next&&base){
  const i=base.common.indexOf(m.abilityId);
  if(i>=0)m.abilityId=next.common[i]??next.common[0];
  else if(base.hidden&&m.abilityId===base.hidden&&next.hidden)m.abilityId=next.hidden;
 }
 const prev=m.base;
 restoreForm(m,run);
 if(m.base.some((v,i)=>v!==prev[i]))setBattleLevel(m,m.level,run);
}
Object.assign(formLabels,{
 male:['雄性','Male'],female:['雌性','Female'],
 'teal-mask-tera':['碧草','Teal'],'wellspring-mask':['水井','Wellspring'],'hearthflame-mask':['火灶','Hearthflame'],'cornerstone-mask':['礎石','Cornerstone']
});
for(const k of ['wellspring-mask','hearthflame-mask','cornerstone-mask'])formLabels[k+'-tera']=formLabels[k];
const oldDisplay=displayPokemon;
displayPokemon=function(m,...rest){
 const name=oldDisplay(m,...rest),extra=formLabels[m.p9Form];
 return extra?name+' ('+say(...extra)+')':name;
};
// Keep each individual's form-specific level moves apart from the species list.
function formLearn(m,lv){
 return (data.shapes[m.id]?.[m.p9Form]?.learn??[]).filter(([n,id])=>n<=lv&&hasMove(id)).map(([n,id])=>[n,nameOf(id)]);
}
const oldBattle=battleMon;
battleMon=function(entry,lv,traits,...args){
 const m=oldBattle(entry,lv,traits,...args);
 if(routeIDs.has(m.id)){
  assignForm(m,null,null,traits?.p9Form??globalThis.teamForms?.valid(m.id,traits?.setupForm));
  const plus=formLearn(m,m.level);
  if(plus.length){
   m.moves=[...new Set([...learnsets[m.id],...plus].sort((a,b)=>a[0]-b[0]).filter(r=>r[0]<=m.level).map(r=>r[1]))].slice(-4);
  }
 }
 return m;
};
const evolve=evolvePartyMember;
evolvePartyMember=async function(m,target,s){
 const before=m.id,key=m.p9Form;
 await evolve(m,target,s);
 if(m.id===before||!routeIDs.has(m.id))return;
 m.paldea=true;m.baseDex=speciesById(m.id).baseDex;m.yield=speciesById(m.id).yield;
 if(m.id===916)m.gender=pokemonGender(916,m.personality);
 assignForm(m,s,key,globalThis.teamForms?.valid(m.id,m.setupForm));
 for(const [n,move] of formLearn(m,m.level))if(n===m.level&&!m.moves.includes(move))await galarEvolutionRules.teach(m,+skillDetails[move].id,s);
 if(m.id===1011&&!m.moves.includes(nameOf(913))){
  m.forgottenMoves??=[];if(!m.forgottenMoves.includes(nameOf(913)))m.forgottenMoves.push(nameOf(913));
 }
 for(const mid of data.evoMoves[m.id]??[])if(hasMove(mid)&&!galarData.evolutionMoves[m.id]?.includes(mid))await galarEvolutionRules.teach(m,mid,s);
};
const beforeLevel=levelUp;
levelUp=async function(m,n,s){
 const before=m.id;
 await beforeLevel(m,n,s);
 if(m.id===before)for(const [lv,name] of formLearn(m,n))if(lv===n&&!m.moves.includes(name))await galarEvolutionRules.teach(m,+skillDetails[name].id,s);
};
const beforeRecall=teachableMoves;
teachableMoves=function(m,id){
 const list=beforeRecall(m,id);
 const disc=technicalMachines[id],mid=+skillDetails[disc?.name]?.id;
 if(disc&&data.shapes[m.id]?.[m.p9Form]?.tm?.includes(mid)&&!m.moves.includes(disc.name))return [disc.name];
 if(m.id===1011&&id==='memory-mushroom'&&!m.moves.includes(nameOf(913)))return [...new Set([...list,nameOf(913)])];
 return list;
};
const legends=[1001,1002,1003,1004,1007,1008,1009,1010,1014,1015,1016,1017,1020,1021,1022,1023,1024];
const rare=[996,1025],myths=[1025];
regionalDex.paldea={first:906,last:1025,legends};
nationalRegions.push('paldea');regionalStarters.paldea=[906,909,912];
regionalStarters.paldea.forEach((id,i)=>starterTypes[i].push(id));
const add=(list,ids)=>{for(const id of ids)if(!list.includes(id))list.push(id)};
for(const id of [...legends,...myths])legendarySpeciesIds.add(id);
add(gachaLegendary,[...legends,...myths]);add(mythicalEggSpecies,myths);add(pseudoLegendaryFamilies,[996]);
add(rareEggPool,rare);for(const id of rare)rareEggSpecies.add(id);
add(legendaryEggPool,legends);add(nonFeaturedLegends,legends.filter(id=>id!==featuredLegendaryId));
add(regularEggPool,data.mons.filter(m=>baseSpeciesId(m.id)===m.id&&!legendarySpeciesIds.has(m.id)&&!rareEggSpecies.has(m.id)).map(m=>m.id));
const oldLegend=legendaryPool;
legendaryPool=function(a){
 if(a?.region==='paldea')return [...legends,...myths];
 const prev=oldLegend(a);
 return a?.national||a?.region==='national'?[...new Set([...prev,...legends,...myths])]:prev;
};
const oldWild=wildPool,oldForm=wildForm;
wildForm=function(id,level){
 const chosen=oldForm(id,level);
 // Preserve encounters with the original parent species in its home region.
 if(!routeIDs.has(id)&&routeIDs.has(chosen.id)&&chosen.id!==1018)return speciesById(id);
 if(id===971||id===972)return speciesById(level<30?971:972);
 // The generic evolution walker cannot test whether the wild individual knows Dragon Cheer.
 if(id===1011&&chosen.id===1019)return speciesById(1011);
 return chosen;
};
const wildCache=new Map();wildPoolCache.clear();
wildPool=function(stage,region){
 if(region&&region!=='paldea')return oldWild(stage,region);
 const key=(region||'national')+':'+stage;
 if(wildCache.has(key))return wildCache.get(key);
 const mons=new Map((region?[]:oldWild(stage,region)).map(m=>[m.id,m]));
 const lv=Math.min(100,stage+enemyStartingLevel-1);
 for(const m of data.mons){
  if(legendarySpeciesIds.has(m.id)||stage<=10&&!(m.id<=934||m.id===8194))continue;
  const next=wildForm(m.id,lv);
  if(routeIDs.has(next.id)&&!legendarySpeciesIds.has(next.id))mons.set(next.id,next);
 }
 const list=[...mons.values()];wildCache.set(key,list);return list;
};
$('dexSpecies').innerHTML=species.slice().sort((a,b)=>a.id-b.id).map(m=>'<option value="'+m.id+'">'+String(m.id).padStart(3,'0')+' '+m.name+'</option>').join('');
globalThis.paldeaRegion={restoreForm,creditClear,goods,routeIDs,legends,formFor,formLearn};
installPaldeaLeague();
};


function installPaldeaLeague(){
const say=(zh,en)=>musicLabel(zh,en);
const gyms={
 10:['阿楓','Katy','蟲','silver-powder',2,[216,919,917,953]],
 20:['寇沙','Brassius','草','miracle-seed',3,[438,928,946,[548,285]]],
 30:['奇樹','Iono','電','magnet',4,[200,938,940,81]],
 40:['海岱','Kofu','水','mystic-water',4,[739,976,960,278]],
 50:['青木','Larry','普通','silk-scarf',4,[396,206,915,775]],
 60:['萊姆','Ryme','幽靈','spell-tag',5,[848,971,353,778,979]],
 70:['莉普','Tulip','超能力','twisted-spoon',5,[669,955,280,203,976]],
 80:['古魯夏','Grusha','冰','never-melt-ice',6,[333,974,872,613,91,998]]
};
const league={
 92:['辛俐','Rika','地面','soft-sand',[51,232,[389,949],323,980]],
 94:['波琵','Poppy','鋼','metal-coat',[879,462,[437,823],208,959]],
 96:['青木','Larry','飛行','sharp-beak',[334,962,357,[398,628],973]],
 98:['八朔','Hassel','龍','dragon-fang',[715,691,[841,842],612,998]],
 100:['也慈','Geeta','岩石','hard-stone',[956,1000,[652,655,658],983,1008,970]]
};
const star={
 15:['皮拿','Giacomo','black-glasses',[943,966],'segin',897],
 35:['梅洛可','Mela','charcoal',[952,936,966],'schedar',896],
 45:['秋明','Atticus','poison-barb',[435,945,966,966],'navi',898],
 65:['奧爾迪加','Ortega','fairy-feather',[184,40,959,927,966],'ruchbah',900],
 75:['枇琶','Eri','black-belt',[454,448,973,979,966],'caph',899],
 86:['牡丹','Penny','fairy-feather',[196,197,[470,471],[134,135,136],700,133]]
};
const select=x=>Array.isArray(x)?pick(x):x;
const keys={},names={};
for(const row of [...Object.values(gyms),...Object.values(league),...Object.values(star),['妮莫','Nemona']]){
 const [zh,en]=row;
 names[zh]=en;keys['paldea_'+en.toLowerCase()]=[zh,en];
}
const previousEnglish=globalThis.gameEnglishText;
globalThis.gameEnglishText=function(t){
 if(typeof t==='string'&&names[t])return names[t];
 return previousEnglish?.(t)??t;
};
Object.assign(rivalTypeItems,{906:'miracle-seed',909:'charcoal',912:'mystic-water'});
const choose=chooseAdventure;
chooseAdventure=function(team,region){
 const a=choose(team,region);
 if(a.rival==='paldea'){
  const trio=regionalStarters.paldea;
  const p=team.find(m=>trio.includes(baseSpeciesId(m.id)));
  a.starter=p?trio[(trio.indexOf(baseSpeciesId(p.id))+2)%3]:pick(trio);
 }
 return a;
};
function trainer(stage,starter,a){
 const make=(kind,zh,en,ids,gear,more={})=>[kind,say(zh,en),'paldea_'+en.toLowerCase(),
  say('讓我看看你和夥伴的默契！','Show me how well you and your team work together!'),ids.map(select),{gear,...more}];
 if(a.rival==='paldea'&&nationalRivalStages.includes(stage)){
  const base=regionalStarters.paldea.includes(starter)?starter:906;
  const lead=wildForm(base,stage+enemyStartingLevel-1).id;
  const roster=stage===5?[lead,921]:stage===25?[lead,922,744]:stage===55?[lead,923,982,968]:[lead,923,[982,968],[936,937],998,1007];
  return make('宿敵','妮莫','Nemona',roster,rivalTypeItems[base],{tera:speciesById(lead).type[0],slot:0});
 }
 if(a.villain==='paldea'&&star[stage]){
  const [zh,en,gear,ids,mobile,move]=star[stage];
  return make(stage===86?'反派組織老大':'反派組織幹部',zh,en,ids,gear,mobile?{mobile:mobile+'-starmobile',move}:stage===86?{tera:'妖精',slot:ids.indexOf(700),gmax:ids.indexOf(133)}:{});
 }
 if(a.league!=='paldea')return null;
 if(gyms[stage]){
  const [zh,en,tera,gear,n,pool]=gyms[stage],lv=stage+enemyStartingLevel-1;
  const ids=pool.slice(0,n).map(x=>wildForm(select(x),lv).id);
  ids.push(ids.shift());return make('道館館主',zh,en,ids,gear,{tera});
 }
 if(league[stage]){
  const [zh,en,tera,gear,ids]=league[stage];
  return make(stage===100?'地區冠軍':'四大天王',zh,en,ids,gear,{tera});
 }
}
regionalLeague.paldea={};
for(const [stage,[zh,en,,gear]] of Object.entries({...gyms,...league}))regionalLeague.paldea[stage]=[zh,'paldea_'+en.toLowerCase(),[],gear];
const priorTrainer=regionalTrainer;
regionalTrainer=function(stage,starter,a=legacyAdventure){
 if(a?.p9Encounters?.[stage])return a.p9Encounters[stage];
 const result=trainer(stage,starter,a);if(!result)return priorTrainer(stage,starter,a);
 (a.p9Encounters??={})[stage]=result;return result;
};
const priorItems=regionalTrainerInventory;
regionalTrainerInventory=function(stage,starter,a){
 const t=a.p9Encounters?.[stage];
 if(!t)return priorItems(stage,starter,a);
 const gear=t[5].gear;
 return nationalRivalStages.includes(stage)||stage===100?rivalInventory(stage,starter,gear):trainerInventory(stage,gear);
};
const oldFresh=fresh;
fresh=function(...args){
 const run=oldFresh(...args);
 if(!run.trainer?.[2]?.startsWith('paldea_'))return run;
 const extra=run.trainer[5]??{};
 const ace=run.foes[extra.slot??run.foes.length-1];
 if(extra.mobile&&ace.id===966){
  const shape=paldeaRoster.shapes[966][extra.mobile];
  ace.p9Form=extra.mobile;ace.base=shape.base.slice();ace.type=shape.type.slice();ace.abilityId=shape.abilities.common[0];
  const unique=emeraldData.ms[extra.move].name;
  ace.moves=[unique,...ace.moves.filter(x=>x!==unique)].slice(0,4);
  applyEnemyBoosters(ace,run.stage,run.enemyItems);ace.left=ace.hp;
 }
 if(extra.gmax>=0){
  const member=run.foes[extra.gmax],entry=member&&alolaRules.gmaxForm(member);
  if(entry){alolaRules.applyGmax(member,entry,null);applyEnemyBoosters(member,run.stage,run.enemyItems);member.left=member.hp}
 }
 if(extra.tera){
  ace.p9Original=ace.type.slice();ace.p9Tera=extra.tera;ace.p9Stars=[];ace.p9StarStage=run.stage;
  paldeaRules.syncTera(ace);
 }
 return run;
};
globalThis.paldeaLeague={gyms,league,star,trainer};
}

