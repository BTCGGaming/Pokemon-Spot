'use strict';
// Each row is a gym position. A position with multiple leaders is drawn once per run.
globalThis.createLabGyms=function(){
 const gym=(name,en,type,art,ids,extra={})=>({name,en,type,art,ids,...extra});
 const book={
 kanto:[
  gym('小剛','Brock','岩石','leader_brock',[74,138,95]),
  gym('小霞','Misty','水','leader_misty',[130,73,171,121]),
  gym('馬志士','Lt. Surge','電','leader_lt_surge',[101,82,125,587,172]),
  gym('莉佳','Erika','草','leader_erika',[114,47,71,3,272,45]),
  gym('阿桔','Koga','毒','leader_koga',[89,169,34,24,452,110]),
  gym('娜姿','Sabrina','超能力','leader_sabrina',[97,196,103,199,122,65]),
  gym('夏伯','Blaine','火','leader_blaine',[38,78,6,59,229,467]),
  gym('坂木','Giovanni','地面','leader_giovanni',[31,464,51,28,537,76])
 ],
 johto:[
  gym('阿速','Falkner','飛行','johto_falkner',[177,207,17]),
  gym('阿筆','Bugsy','蟲','johto_bugsy',[127,49,213,123]),
  gym('小茜','Whitney','普通','johto_whitney',[40,132,85,217,241],{milk:true}),
  gym('松葉','Morty','幽靈','johto_morty',[200,354,356,442,426,94]),
  gym('阿四','Chuck','格鬥','johto_chuck',[979,107,106,237,560,62]),
  gym('阿蜜','Jasmine','鋼','johto_jasmine',[462,212,205,227,395,208]),
  gym('柳伯','Pryce','冰','johto_pryce',[87,91,124,131,461,473]),
  gym('小椿','Clair','龍','johto_clair',[330,715,691,706,149,230])
 ],
 hoenn:[
  gym('杜娟','Roxanne','岩石','hoenn_leader_roxanne',[304,345,299]),
  gym('藤樹','Brawly','格鬥','hoenn_leader_brawly',[256,307,67,297]),
  gym('鐵旋','Wattson','電','hoenn_leader_wattson',[26,311,312,479,310],{form:'479-wash'}),
  gym('亞莎','Flannery','火','hoenn_leader_flannery',[323,219,257,157,126,324]),
  gym('千里','Norman','普通','hoenn_leader_norman',[277,264,335,295,352,289]),
  gym('娜琪','Winona','飛行','hoenn_leader_winona',[279,357,284,291,227,334]),
  gym('小楓與小南','Tate & Liza','超能力','hoenn_leader_tate_and_liza',[178,358,344,282,337,338],{aces:2}),
  gym('米可利','Wallace','水','hoenn_champion_wallace',[272,260,319,321,367,350])
 ],
 sinnoh:[
  gym('瓢太','Roark','岩石','sinnoh_roark',[140,410,408]),
  gym('菜種','Gardenia','草','sinnoh_gardenia',[421,389,345,407]),
  gym('阿李','Maylene','格鬥','sinnoh_maylene',[214,308,286,454,448]),
  gym('吉憲','Crasher Wake','水','sinnoh_crasher_wake',[400,457,342,195,395,419]),
  gym('梅麗莎','Fantina','幽靈','sinnoh_fantina',[477,292,479,563,302,429]),
  gym('東瓜','Byron','鋼','sinnoh_byron',[413,437,303,476,306,411],{form:'413-trash'}),
  gym('小菘','Candice','冰','sinnoh_candice',[362,365,471,460,461,478]),
  gym('電次','Volkner','電','sinnoh_volkner',[466,462,181,417,479,405],{form:'479-heat'})
 ],
 unova:[
  [gym('天桐','Cilan','草','unova_cilan',[496,597,511]),
   gym('伯特','Chili','火','unova_chili',[499,607,513],{artFile:'chili'}),
   gym('寇恩','Cress','水','unova_cress',[502,580,515],{artFile:'cress'})],
  gym('蘆薈','Lenora','普通','unova_lenora',[508,137,203,505]),
  gym('亞堤','Burgh','蟲','unova_burgh',[545,596,558,589,542]),
  gym('小菊兒','Elesa','電','unova_elesa',[587,604,618,466,171,523]),
  gym('菊老大','Clay','地面','unova_clay',[553,623,450,232,340,530]),
  gym('風露','Skyla','飛行','unova_skyla',[521,528,628,567,472,581]),
  gym('哈奇庫','Brycen','冰','unova_brycen',[584,614,478,471,460,615]),
  gym('夏卡','Drayden','龍','unova_drayden',[621,635,373,445,230,612])
 ],
 kalos:[
  gym('紫羅蘭','Viola','蟲','kalos_viola',[283,557,666]),
  gym('查克洛','Grant','岩石','kalos_grant',[698,142,347,696]),
  gym('可爾妮','Korrina','格鬥','kalos_korrina',[701,675,475,57,448],{mega:true}),
  gym('福爺','Ramos','草','kalos_ramos',[652,709,711,254,598,673]),
  gym('希特隆','Clemont','電','kalos_clemont',[702,181,26,596,479,695],{form:'479-mow'}),
  gym('瑪綉','Valerie','妖精','kalos_valerie',[36,210,184,547,707,700]),
  gym('葛吉花','Olympia','超能力','kalos_olympia',[561,579,576,687,376,678]),
  gym('得撫','Wulfric','冰','kalos_wulfric',[713,699,362,365,2028,460],{mega:true})
 ],
 galar:[
  gym('亞洛','Milo','草','galar_milo',[271,841]),
  gym('露璃娜','Nessa','水','galar_nessa',[847,423,834]),
  gym('卡蕪','Kabu','火','galar_kabu',[815,758,663,851]),
  [gym('彩豆','Bea','格鬥','galar_bea',[865,870,853,454,68]),gym('歐尼奧','Allister','幽靈','galar_allister',[864,855,867,778,94])],
  [gym('波普菈','Opal','妖精','galar_opal',[683,685,4110,468,869]),gym('彼特','Bede','妖精','galar_bede',[4078,764,743,303,858])],
  [gym('瑪瓜','Gordie','岩石','galar_gordie',[874,526,745,346,839]),gym('美蓉','Melony','冰','galar_melony',[873,866,875,4555,131])],
  gym('瑪俐','Marnie','惡','galar_marnie',[877,828,862,630,861],{artFile:'marnie'}),
  gym('奇巴納','Raihan','龍','galar_raihan',[887,842,882,776,884])
 ],
 paldea:[
  gym('阿楓','Katy','蟲','paldea_katy',[918,737,216]),
  gym('寇沙','Brassius','草','paldea_brassius',[929,952,189,185]),
  gym('奇樹','Iono','電','paldea_iono',[923,939,941,777,429]),
  gym('海岱','Kofu','水','paldea_kofu',[914,961,964,977,978,740]),
  gym('青木','Larry','普通','paldea_larry',[775,945,981,925,982,398]),
  gym('萊姆','Ryme','幽靈','paldea_ryme',[972,947,1000,937,302,849]),
  gym('莉普','Tulip','超能力','paldea_tulip',[956,936,976,2026,876,671]),
  gym('古魯夏','Grusha','冰','paldea_grusha',[975,998,991,2038,740,334])
 ]};

 const regions=Object.keys(book);
 const appliances=[50,65,107,105,107,86];
 const specialForms={
  '479-wash':['清洗洛托姆','Wash Rotom',['電','水'],appliances,56],
  '479-heat':['加熱洛托姆','Heat Rotom',['電','火'],appliances,315],
  '479-mow':['切割洛托姆','Mow Rotom',['電','草'],appliances,437],
  '413-trash':['結草貴婦（垃圾蓑衣）','Wormadam (Trash)',['蟲','鋼'],[60,69,95,69,95,36],430]
 };
 function plan(a,style){
  a.gymStyle=style;
  a.gymRoute=Array.from({length:8},(_,index)=>{
   const region=style==='single'?a.league:pick(regions);
   const options=[book[region][index]].flat();
   const leader=pick(options),count=leader.ids.length,firstAce=count-(leader.aces||1);
   const tier=index<2?1:index<5?2:3;
   const shields=leader.ids.map((_,i)=>i>=firstAce?tier:index===7?1:0);
   if(index===5||index===6){
    const pool=Array.from({length:firstAce},(_,i)=>i);
    for(const i of shuffle(pool).slice(0,2))shields[i]=1;
   }
   return {region,art:leader.art,firstAce,shields};
  });
  return a;
 }
 function encounter(a,index){
  const {region,art,firstAce,shields}=a.gymRoute[index];
  const def=[book[region][index]].flat().find(x=>x.art===art);
  const ids=def.ids.slice(),name=musicLabel(def.name,def.en);
  const data={region,firstAce,shields,form:def.form,mega:def.mega,milk:def.milk};
  if(region==='paldea')data.tera=def.type;
  if(region==='galar')data.gmax=[{slot:firstAce,id:ids[firstAce]}];
  const line=musicLabel('讓我看看你和夥伴的實力！','Show me what you and your team can do!');
  const trainer=['道館館主',name,art,line,ids,data];
  return {id:ids[0],kind:trainer[0],trainer,fixed:true,gym:data};
 }
 function apply(run,data){
  run.labGym=data;
  run.foes.forEach((p,i)=>{
   p.labAce=i>=data.firstAce;
   if(p.labAce&&data.milk)p.moves=[205,208].map(id=>emeraldData.ms[id].name);
   if(p.labAce&&data.mega)applyMegaForm(p,kalosData.mega.find(f=>f.id===p.id));
   if(data.form&&data.form.startsWith(p.id+'-')){
    const [zh,en,types,stats,move]=specialForms[data.form];
    p.labForm=data.form;p.name=musicLabel(zh,en);p.base=stats.slice();p.type=types.slice();
    const name=emeraldData.ms[move].name;
    p.moves=[name,...p.moves.filter(m=>m!==name&&(p.id!==413||skillDetails[m]?.type!=='草'))].slice(0,4);
   }
   applyEnemyBoosters(p,run.stage,run.enemyItems);
   p.left=p.hp;
  });
 }
 function shields(run){
  const shield=run.labGym.shields;
  run.foes.forEach((mon,i)=>{
   if(shield[i])mon.bossShieldLayers=shield[i];else delete mon.bossShieldLayers;
  });
 }
 function caption(run){
  const region=run.labGym?.region??run.adventure.league;
  return adventureLabel(region)+' · '+lab200.label(run.stage,run.labKind)+' · '+run.trainer[1];
 }
 const artFiles=new Map(Object.values(book).flat(2).filter(d=>d.artFile).map(d=>[d.art,d]));
 const artBase='./assets/lab200-art/';
 function preflight(){
  for(const key of [...artFiles.values()].map(d=>d.artFile).concat(Object.keys(specialForms))){
   const img=new Image();img.src=artBase+key+'.png';
  }
 }
 function install(){
  const baseTrainer=pokerogueArt.trainer;
  pokerogueArt.trainer=function(key,...args){
   const d=artFiles.get(key);
   return d?[artBase+d.artFile+'.png']:baseTrainer.call(this,key,...args);
  };
  const baseSprite=trainerSprite;
  trainerSprite=function(key){return artFiles.has(key)?pokerogueArt.trainer(key)[0]:baseSprite(key)};
  const baseDisplay=displayPokemon;
  displayPokemon=function(p,...args){
   if(p?.labForm&&!p.displayId)return musicLabel(...specialForms[p.labForm].slice(0,2));
   return baseDisplay(p,...args);
  };
  const previous=sprite;
  sprite=function(p,alt=false,back=false){
   if(p?.labForm&&!p.displayId&&specialForms[p.labForm]){
    const shiny=!!p.shiny;
    return artBase+(back?'back/':'')+(shiny?'shiny/':'')+p.labForm+'.png';
   }
   return previous(p,alt,back);
  };
  // Reuse the corresponding original music cue without altering the actual stage number.
  const track=resolveMusicTrack;
  resolveMusicTrack=function(screen,run,...args){
   if(screen==='battleScreen'&&run?.adventure?.lab200&&run.trainer){
    const region=encounterRegion(run);
    if(['paldea','galar','alola'].includes(region)&&run.labMusicStage)
     return track(screen,{...run,stage:run.labMusicStage},...args);
   }
   return track(screen,run,...args);
  };
 }
 return {regions,book,plan,encounter,apply,shields,caption,install,preflight};
};

