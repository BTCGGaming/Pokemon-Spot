'use strict';
globalThis.createStageLab=function(){
 const L=(zh,en)=>musicLabel(zh,en);
 const gyms=globalThis.createLabGyms();
 let style='single',trainerTemplate;
 const schedule=new Map();
 function rows(kind,stages,sources=[]){stages.forEach((n,i)=>{
  if(schedule.has(n))throw Error('Stage collision '+n);
  schedule.set(n,{kind,sourceStage:sources[i],index:i});
 })}
 // Source stage numbers select team templates and dialogue, never encounter timing.
 rows('rival',[5,45,85,125,155],[5,25,55,85,85]);
 rows('rivalFinal',[180],[85]);
 rows('grunt',[25,55,95,135],[15,35,45,45]);
 rows('admin',[163,166],[65,75]);rows('leader',[170],[86]);
 rows('totem',[10,30,50,70,90,110,130,150]);
 rows('gym',[20,40,60,80,100,120,140,160],[10,20,30,40,50,60,70,80]);
 rows('elite',[182,184,186,188],[92,94,96,98]);rows('champion',[190],[100]);
 rows('special',Array.from({length:9},(_,i)=>191+i));rows('final',[200]);
 const labels={wild:['野生區','Wild'],event:['奇遇 · 試驗野生戰','Event · wild test'],rival:['宿敵','Rival'],rivalFinal:['宿敵最終戰','Final Rival'],grunt:['反派組織成員','Grunt'],admin:['反派組織幹部','Admin'],leader:['反派組織首領','Leader'],totem:['超極巨化霸主','Gigantamax Totem'],gym:['道館','Gym'],elite:['四天王','Elite Four'],champion:['聯盟冠軍','Champion'],special:['MEGA / 太晶化 / 悖謬','Mega / Tera / Paradox'],mega:['MEGA','Mega'],tera:['太晶化','Tera'],paradox:['悖謬','Paradox'],final:['無極汰那','Eternatus'],legend:['神獸 / 幻獸','Legendary / Mythical']};
 function label(n,k=schedule.get(n)?.kind??'wild'){
  return L(...labels[k])+(['gym','elite','totem'].includes(k)?' '+(schedule.get(n).index+1):'');
 }
 const paradox=new Set([984,985,986,987,988,989,990,991,992,993,994,995,1005,1006,1007,1008,1009,1010,1020,1021,1022,1023]);
 const early=id=>!paradox.has(id)&&![890,1024].includes(id);
 const pools=new Map();
 function wild(n){
  const lv=Math.min(n,100);
  if(!pools.has(lv))pools.set(lv,wildPool(lv).filter(m=>early(m.id)&&!legendarySpeciesIds.has(m.id)));
  return pools.get(lv);
 }
 function areas(stage){
  const start=Math.floor((stage-1)/10)*10+1;
  return Object.keys(types).filter(t=>Array.from({length:10},(_,i)=>start+i).every(n=>schedule.has(n)||wild(n).some(m=>m.type.includes(t))));
 }
 let endPool;
 function battlePool(){
  if(!endPool){
   const available=new Set(wild(100).map(m=>m.id));
   endPool=[...kalosData.mega.filter(f=>speciesById(f.id)).map(form=>({kind:'mega',id:form.id,form})),
    ...[...available].filter(id=>id!==292&&id!==1017&&id!==1024).map(id=>({kind:'tera',id})),
    ...[...paradox].filter(id=>speciesById(id)).map(id=>({kind:'paradox',id}))];
  }
  return endPool;
 }
 function adventure(team,stage){
  const a=gyms.plan(chooseAdventure(team,'lab200'),style);
  const ids=shuffle([...new Set(alolaData.gmax.map(f=>f.id))]).slice(0,8);
  return {...a,lab200:true,start:stage,events:new Set(),totems:ids.map(id=>pick(alolaData.gmax.filter(f=>f.id===id)))};
 }
 function eventRoll(a,n,roll=Math.random){
  const block=Math.floor((n-1)/20);
  if(schedule.has(n)||a.events.has(block)||roll()>=.03)return false;
  a.events.add(block);return true;
 }
 function trainer(n,starter,a){
  const plan=schedule.get(n);
  if(!plan)return null;
  if(plan.kind==='gym')return gyms.encounter(a,plan.index).trainer;
  if(!plan.sourceStage)return null;
  const result=structuredClone(trainerTemplate(plan.sourceStage,starter,a));
  if(!result)throw Error('No trial trainer at '+n);
  const roles={rival:'宿敵',rivalFinal:'宿敵',grunt:'反派組織',admin:'反派組織幹部',leader:'反派組織老大',elite:'四大天王',champion:'地區冠軍'};
  result[0]=roles[plan.kind]??result[0];
  return result;
 }
 function encounter(n,prior,starter,a,luck,party){
  const phase=Math.floor((n-1)/10),plan=schedule.get(n),offered=prior?.nextWildArea;
  const phaseType=n<=10||n>190?null:prior?.phase===phase?prior.phaseType:
    (offered?.stage===n&&offered.options.includes(offered.selected)?offered.selected:pick(areas(n)));
  const info={phase,phaseType,kind:'',labKind:plan?.kind??'wild'};
  if(plan?.kind==='gym')return {...info,sourceStage:plan.sourceStage,...gyms.encounter(a,plan.index)};
  if(plan?.sourceStage){
   const opponent=trainer(n,starter,a);
   return {...info,id:opponent[4][0],trainer:opponent,kind:opponent[0],sourceStage:plan.sourceStage};
  }
  if(plan){
   const target=n===200?{id:890,kind:'final'}:n>=191?pick(battlePool()):{...a.totems[plan.index],kind:'totem'};
   return {...info,id:target.id,labKind:target.kind,kind:label(n,target.kind),fixed:true,target};
  }
  const attacks=n<=5?openingAttackOptions(party):[];
  const safe=id=>!attacks.length||openingOpponentAllowed(id,attacks);
  if(Math.random()<legendaryEncounterChance(luck,itemCount(prior??{},'lure'))){
   const legends=legendaryPool(a).filter(id=>early(id)&&safe(id));
   if(legends.length)return {...info,id:pick(legends),kind:'神獸',labKind:'legend'};
  }
  const pool=wild(n).filter(m=>!phaseType||m.type.includes(phaseType));
  const legal=attacks.length?pool.filter(m=>safe(m.id)):pool;
  const id=pickWildEncounter(legal.length?legal:pool,prior).id;
  if(eventRoll(a,n))info.labKind='event';
  return {...info,id};
 }
 function prepare(run,foe){
  const p=run.enemy,n=run.stage,t=foe.target;
  run.testStartStage=run.adventure.start;run.labKind=foe.labKind;run.labLocked=!!t;
  run.labMusicStage=foe.sourceStage;
  if(foe.gym)gyms.apply(run,foe.gym);
  if(t?.kind==='totem'){
   const layers=schedule.get(n).index+1;
   run.alolaTotem={id:t.id,key:t.key,phase:1,layers};
   run.enemyItems={};
   delete p.heldItem;
   if(t.id===892){
    const rapid=t.key==='gigantamax-rapid';
    p.alolaForm=rapid?'rapid-strike':'single-strike';p.type=['格鬥',rapid?'水':'惡'];
    const move=emeraldData.ms[rapid?818:817].name;
    p.moves=[move,...p.moves.filter(x=>x!==move)].slice(0,4);
   }
  }
  if(t?.kind==='mega')applyMegaForm(p,t.form);
  if(t?.kind==='tera'){
   p.p9Original=p.type.slice();p.p9Tera=pick([...Object.keys(types),'星晶']);p.p9Stars=[];p.p9StarStage=n;paldeaRules.syncTera(p);
  }
  if(t){applyEnemyBoosters(p,n,run.enemyItems);p.left=p.hp}
  if(run.labKind==='event')run.log.unshift(label(n,'event'));
 }
 const boost={values:[0,1,3,5],costs:[500,1500,3000]};
 let tier=0,balance=5000,original=null,draft=0;
 function points(id){
  const root=baseSpeciesId(id);
  if(mythicalEggSpecies.includes(root)||mythicalEggSpecies.includes(id))return 6;
  if(pseudoLegendaryFamilies.includes(root))return 3;
  return legendarySpeciesIds.has(root)||legendarySpeciesIds.has(id)||[890,800].includes(id)?10:1;
 }
 const capacity=()=>15+boost.values[tier], used=()=>selectedTeam.reduce((n,id)=>n+points(id),0);
 function valid(){return !!selectedTeam.length&&selectedTeam.length<=6&&used()<=capacity()}
 function leave(){
  if(original){profile=original;original=null}
  draft=0;$('setup')?.classList.remove('is-lab');
 }
 function setupAt(stage){
  if(!original){original=profile;profile=structuredClone(profile)}
  profile.starterSelectionComplete=true;
  profile.unlocked=[...new Set([...profile.unlocked,...species.map(m=>baseSpeciesId(m.id))])];
  profile.seen=species.map(m=>m.id);
  draft=stage;$('setup').classList.add('is-lab');openSetup('formal');
 }
 function start(){
  const n=draft;
  const run=fresh(n,undefined,undefined,undefined,false,'lab200');
  draft=0;$('setup').classList.remove('is-lab');
  return run;
 }
 function quick(n){
  mode='formal';
  const size=Math.min(6,2+Math.floor((n-1)/15)),level=Math.min(200,startingLevel+n-1);
  const team=shuffle(wild(n).filter(m=>points(m.id)===1)).slice(0,size).map(m=>battleMon(m.id,level));
  selectedTypes=[...new Set([...team.flatMap(m=>m.type),...Object.keys(types)])].slice(0,2);
  selectedTeam=team.map(m=>m.id);
  const run=fresh(n,team,undefined,undefined,false,'lab200');
  return equipDeveloperItems(run,n);
 }
 function restart(){const n=state.testStartStage;leave();$('labStage').value=n;open()}
 function drawSetup(){
  if(!draft)return;
  $('setupTitle').textContent=L('全國試驗 · 第 '+draft+' 關','National Test · '+draft);
  $('startBattle').textContent=L('選擇輪盤','Choose Reels');
  $('startBattle').disabled=!valid();
  $('labPoints').textContent=L('隊伍空間 ','Team cost ')+used()+' / '+capacity();
  for(const b of $('teamCards').querySelectorAll('[data-member]')){
   if(!speciesById(+b.dataset.member))continue;
   const cost=points(+b.dataset.member);
   b.dataset.price=cost;b.classList.toggle('over-cost',used()+cost>capacity());
  }
 }
 function guard(e){
  if(!draft)return;
  const el=e.target.closest('#teamCards [data-member],#teamMemberToggle');
  if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')return;
  const id=Number(el.dataset.member??configuringMember);
  if(used()+points(id)<=capacity()&&selectedTeam.length<6)return;
  e.preventDefault();e.stopImmediatePropagation();
  $('labPoints').textContent=selectedTeam.length===6?L('隊伍已滿','Team full'):L('剩餘 ','Left ')+(capacity()-used())+L(' 點 · 需要 ',' · Need ')+points(id);
  $('labPoints').animate([{color:'#ff8b82'},{color:'#ff8b82'},{color:'#ffdb82'}],{duration:1100});
 }
 function install(){
  gyms.install();
  trainerTemplate=regionalTrainer;
  regionalTrainer=function(n,starter,a=legacyAdventure){
   return a?.lab200?trainer(n,starter,a):trainerTemplate(n,starter,a);
  };
  const box=document.createElement('dialog');box.id='labPanel';
  box.innerHTML='<form id="labForm"><header><strong></strong><button type="button" id="labBack"></button></header><section><label for="labStage"></label><input type="number" id="labStage" value="1" min="1" max="200" required step="1"><b id="labKind"></b></section><nav></nav><fieldset id="labRoutes"><legend></legend><label><input type="radio" name="gymStyle" value="single" required><span></span></label><label><input type="radio" name="gymStyle" value="mixed" required><span></span></label></fieldset><article><strong></strong><span></span><button id="labBuy" type="button"></button></article><p></p><footer><button type="submit" value="quick"></button><button type="submit" value="setup"></button></footer></form>';
  document.body.append(box);
  const badge=document.createElement('strong');badge.id='labPoints';badge.setAttribute('aria-live','polite');$('setupTitle').after(badge);
  const prior=renderSetup;
  renderSetup=function(){const result=prior.apply(this,arguments);drawSetup();return result};
  document.addEventListener('click',guard,true);
  $('labBack').onclick=()=>{box.close();$('developerTools').showModal()};
  $('labStage').oninput=()=>{const i=$('labStage');$('labKind').textContent=i.validity.valid?label(i.valueAsNumber):'1 – 200'};
  box.querySelector('nav').onclick=e=>{if(e.target.dataset.n){$('labStage').value=e.target.dataset.n;$('labStage').oninput()}};
  $('labBuy').onclick=()=>{if(tier<3&&balance>=boost.costs[tier]){balance-=boost.costs[tier++];paint()}};
  $('labForm').onsubmit=e=>{
   e.preventDefault();const n=$('labStage').valueAsNumber;
   if(rolling||!Number.isInteger(n)||n<1||n>200)return;
   const selected=$('labForm').elements.gymStyle.value;
   if(!['single','mixed'].includes(selected))return;
   style=selected;
   box.close();for(const id of ['battlePause','settingsDialog'])if($(id)?.open)$(id).close();
   leave();
   if(e.submitter?.value!=='quick'){setupAt(n);return}
   original=profile;profile=structuredClone(profile);
   state=quick(n);screen('battleScreen');openBattleStage(true);
  };
 }
 function paint(){
  const box=$('labPanel');
  box.querySelector('header strong').textContent=L('全國冒險 · 200 關試驗','National Adventure · 200 Stages');
  $('labBack').textContent=L('返回','Back');
  const routes=$('labRoutes');
  routes.querySelector('legend').textContent=L('道館與聯盟','Gyms & League');
  const [single,mixed]=routes.querySelectorAll('span');
  single.textContent=L('單一地區','Single Region');
  mixed.textContent=L('完全隨機','Fully Random');
  box.querySelector('label').textContent=L('起始關卡','Start at');
  $('labStage').oninput();
  box.querySelector('nav').innerHTML=[1,5,10,20,25,100,163,180,182,190,191,200].map(n=>'<button type="button" data-n="'+n+'">'+n+'</button>').join('');
  box.querySelector('article strong').textContent=L('增強 · 隊伍空間 ','Upgrade · Team capacity ')+capacity();
  box.querySelector('article span').textContent=L('試驗金幣 ','Test gold ')+balance+'   ·   Lv. '+tier+'/3';
  $('labBuy').disabled=tier===3;
  $('labBuy').textContent=tier===3?L('已達上限','Max level'):'+'+boost.values[tier+1]+'  /  '+boost.costs[tier]+L(' 金幣',' gold');
  box.querySelector('p').textContent=L('開局最多 6 隻　傳說 10 · 幻獸 6 · 準神 3 · 一般 1\n四天王與冠軍同區，排除阿羅拉。試驗不存檔，不扣正式金幣。','Up to 6 starters · Legendary 10 / Mythical 6 / Pseudo 3 / Other 1\nElite Four and Champion share a region. No Alola, saves or real gold.');
  box.querySelector('[value=quick]').textContent=L('隨機隊伍開戰','Quick Battle');
  box.querySelector('[value=setup]').textContent=L('自行組隊','Build Team');
 }
 function open(){
  if(rolling)return;
  $('developerTools').close();gyms.preflight();
  for(const b of $('labRoutes').querySelectorAll('input'))b.checked=false;
  paint();$('labPanel').showModal();
 }
 return {gyms,install,open,adventure,trainer,encounter,prepare,areas,label,schedule,battlePool,eventRoll,points,valid,start,quick,restart,leave,
 get draft(){return draft},get active(){return !!original},cap:r=>r?.adventure?.lab200?200:100,
 champion:r=>r.stage===(r.adventure?.lab200?190:100),
 result:r=>L('全國試驗 · 第 ','National Test · ')+r.stage+'/200 · '+(r.finished?L('挑戰完成','Complete'):label(r.stage,r.labKind))};
};


