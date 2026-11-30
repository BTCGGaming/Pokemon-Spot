/* Extra rewards and held items. All saved fields extend the existing run/wallet records. */
globalThis.installProgressionItems=function(){
  if(globalThis.progressionItems)return;
  'use strict';
  const root='./assets/progression-items/';
  const candyIds=['health-candy','mighty-candy','tough-candy','smart-candy','courage-candy'];
  const names=['元氣糖果','力量糖果','守護糖果','知識糖果','心靈糖果'];
  const english=['Health Candy','Mighty Candy','Tough Candy','Smart Candy','Courage Candy'];
  const stats=['最大 HP','攻擊','防禦','特攻','特防'],enStats=['maximum HP','Attack','Defense','Sp. Atk','Sp. Def'];
  const memories={'普通':'normal','格鬥':'fighting','飛行':'flying','毒':'poison','地面':'ground','岩石':'rock','蟲':'bug','幽靈':'ghost','鋼':'steel','電':'electric','超能力':'psychic','冰':'ice','龍':'dragon','惡':'dark','火':'fire','水':'water','草':'grass','妖精':'fairy'};
  const definitions={
    'egg-ticket':['抽獎券','Egg Voucher',1,'可在商店中抽取寶可夢蛋。','Draw a Pokémon Egg in the shop.','mystic_ticket',true],
    'egg-ticket-5':['抽獎券X5','Egg Voucher ×5',2,'可在商店中抽取寶可夢蛋。','Draw Pokémon Eggs in the shop.','pair_of_tickets',true],
    'pokemon-egg':['寶可夢蛋','Pokémon Egg',0,'累積一定通關數後將會孵化出寶可夢。','Hatches a Pokémon after clearing enough stages.','common_egg',true],
    'rare-pokemon-egg':['稀有寶可夢蛋','Rare Pokémon Egg',2,'累積一定通關數後將會孵化出稀有寶可夢。','Hatches a rare Pokémon after clearing enough stages.','legendary_egg',true],
    'legendary-pokemon-egg':['傳說寶可夢蛋','Legendary Pokémon Egg',3,'累積一定通關數後將會孵化出傳說寶可夢。','Hatches a Legendary Pokémon after clearing enough stages.','epic_egg',true],
    'loaded-dice':['老千骰子','Loaded Dice',1,'每次拉霸最少會有 1 條連線。最多持有 1 個。','Every spin has at least 1 line. Maximum 1.','loaded_dice'],
    map:['地圖','Map',1,'整備時可指定下一個野生區的屬性，不再從隨機三種中選擇。','Choose the next wild area type at resupply instead of three random options.','map'],
    'utility-umbrella':['萬能傘','Utility Umbrella',2,'我方不會受到天氣影響。最多持有 1 個。','Your party is unaffected by weather. Maximum 1.','utility-umbrella'],
    'eject-pack':['避難背包','Eject Pack',2,'我方更換寶可夢上場時，不會引發對手反擊。最多持有 1 個。','Switching your Pokémon in does not trigger a counterattack. Maximum 1.','eject-pack'],
    'assault-vest':['突擊背心','Assault Vest',2,'每關首次拉霸必定有 5 條以上連線。最多持有 1 個。','The first spin of each stage has at least 5 lines. Maximum 1.','assault-vest'],
    'ring-target':['標靶','Ring Target',2,'每個使我方技能的基礎命中率增加 10。最多持有 3 個。','Each copy adds 10 to your moves’ base accuracy. Maximum 3.','ring-target'],
    'rocky-helmet':['凸凸頭盔','Rocky Helmet',2,'對手每次以接觸招式命中時，受到自身最大 HP 10% 的傷害。最多持有 1 個。','Each opposing contact hit deals 10% of the attacker’s maximum HP back to it. Maximum 1.','rocky-helmet']
  };
  for(const [type,key]of Object.entries(memories))definitions['type-memory:'+type]=[type+'屬性記憶碟',key[0].toUpperCase()+key.slice(1)+' Memory',1,'將 1 個'+type+'屬性圖案永久轉為萬能屬性。僅在圖庫持有此屬性時出現。','Permanently converts 1 '+key[0].toUpperCase()+key.slice(1)+' symbol into Wild. Appears only while that type is in your pool.',key+'_memory',true];
  candyIds.forEach((id,i)=>{definitions[id]=[names[i],english[i],0,'接下來 5 個關卡，我方'+stats[i]+(i===0?'每層增加 10%，最多增加 60%。':'上升 1 階，最多累加 6 層。')+'每份效果獨立計時，5 關後從背包移除。','For the next 5 stages, '+(i===0?'each stack increases your party’s maximum HP by 10%, up to 60%.':'raises your party’s '+enStats[i]+' by 1 stage, up to 6 stacks.')+' Each copy expires separately and leaves the bag after 5 stages.',id,true];});
  for(const [id,[zh,en,tier,description,enDescription,spriteKey,usable=false]]of Object.entries(definitions)){
    const def={tier,sprite:id,usable};
    Object.defineProperties(def,{name:{enumerable:true,get:()=>musicLabel(zh,en)},description:{enumerable:true,get:()=>musicLabel(description,enDescription)}});
    if(candyIds.includes(id))def.usable=false;
    itemCatalog[id]=rewards[id]=def;
  }
  Object.assign(passiveStageItemCaps,{'loaded-dice':1,map:1,'utility-umbrella':1,'eject-pack':1,'assault-vest':1,'ring-target':3,'rocky-helmet':1,...Object.fromEntries(candyIds.map(id=>[id,6]))});
  const oldArt=itemArt;itemArt=function(id){return definitions[id]?'<img src="'+root+definitions[id][5]+'.png'+(candyIds.includes(id)?'?v=20261201-candy-2':'')+'" alt="">':oldArt(id);};
  const isShopItem=id=>['egg-ticket','egg-ticket-5','pokemon-egg','rare-pokemon-egg','legendary-pokemon-egg'].includes(id);
  const isCandy=id=>candyIds.includes(id);
  const oldImmediate=immediateReward;immediateReward=id=>isCandy(id)||oldImmediate(id);
  const count=(run,id)=>run?.items?itemCount(run,id):0;
  const oldCan=canApplyItem;canApplyItem=function(run,id){
    if(id.startsWith('type-memory:'))return run.reels.some(reel=>reel.includes(id.slice(12)));
    if(isShopItem(id))return !run.tutorial&&!run.testStartStage;
    if(isCandy(id))return playerCanHoldItem(run,id);
    return oldCan(run,id);
  };
  const oldNew=isNewReward;isNewReward=id=>Boolean(definitions[id])||oldNew(id);
  function normalizeCandies(run){
    run.candyExpiries??={};
    for(const id of candyIds){
      const quantity=Math.max(0,Math.min(6,Math.trunc(run.items?.[id]??0)));
      const list=Array.isArray(run.candyExpiries[id])?run.candyExpiries[id].filter(n=>Number.isInteger(n)&&n>=0):[];
      while(list.length<quantity)list.push(run.stage+4);
      run.candyExpiries[id]=list.slice(0,quantity).sort((a,b)=>a-b);
    }
  }
  function applyCandyStages(run,mon){
    if(!run.team.includes(mon))return;
    if(!candyIds.slice(1).some(id=>count(run,id)))return;
    const key=run.runId+':'+run.stage;
    if(mon.candyStageKey===key)return;
    mon.candyStageKey=key;mon.candyStageDeltas={};
    for(let index=1;index<=4;index++){
      const amount=count(run,candyIds[index]);
      if(!amount)continue;
      const before=mon.stages[index];mon.stages[index]=Math.min(6,before+amount);
      mon.candyStageDeltas[index]=mon.stages[index]-before;
      if(mon===run.team[run.active]&&mon.left&&mon.stages[index]>before)queueStageVisual(mon,index,mon.stages[index]-before);
    }
  }
  function refreshHp(run,ratio=false){
    for(const mon of run.team){const before=mon.hp,left=mon.left;setBattleLevel(mon,mon.level,run);if(ratio&&left>0)mon.left=Math.max(1,Math.min(mon.hp,Math.floor(mon.hp*left/before)));}
  }
  const oldLevel=setBattleLevel;setBattleLevel=function(mon,level,run){
    oldLevel(mon,level,run);
    if(!run?.team?.includes(mon)||mon.id===292)return;
    const stacks=count(run,'health-candy');if(!stacks)return;
    const before=mon.hp;mon.hp=Math.floor(mon.hp*(1+.1*stacks));mon.stats[0]=mon.hp;
    if(mon.transformOriginal)mon.transformOriginal.stats[0]=mon.hp;
    if(mon.left>0)mon.left=Math.min(mon.hp,mon.left+mon.hp-before);
  };
  const oldFresh=fresh;fresh=function(...args){
    const prior=args[3],run=oldFresh(...args);run.progressionItemRules=1;
    run.candyExpiries=structuredClone(prior?.candyExpiries??{});
    run.progressionReward=prior?.progressionReward;
    normalizeCandies(run);
    for(const mon of run.team){if(prior&&run.stage!==prior.stage){delete mon.candyStageKey;delete mon.candyStageDeltas;}applyCandyStages(run,mon);}
    if(count(run,'health-candy'))refreshHp(run);
    return run;
  };
  const oldEntry=activateAbility;activateAbility=function(run,mon,...args){applyCandyStages(run,mon);return oldEntry(run,mon,...args);};
  const oldLeave=leaveAbility;leaveAbility=function(mon,withdrawing=true){
    const had=Boolean(mon.candyStageKey);const out=oldLeave(mon,withdrawing);
    if(had){delete mon.candyStageKey;delete mon.candyStageDeltas;if(withdrawing)mon.stages=neutralStages();}
    return out;
  };
  const oldMigrate=migrateRun;migrateRun=function(run){
    run.progressionItemRules=1;normalizeCandies(run);
    const cleared=run.stage-1+Number(Boolean(run.won||run.finished)),oldHp=run.team.map(mon=>[mon.hp,mon.left]);let expired=false,hpExpired=false;
    for(const id of candyIds){const list=run.candyExpiries[id],remaining=list.filter(until=>until>cleared);if(remaining.length!==list.length){expired=true;hpExpired||=id==='health-candy';run.items[id]=remaining.length;run.candyExpiries[id]=remaining;}}
    if(expired)for(const mon of run.team){for(const [index,delta]of Object.entries(mon.candyStageDeltas??{}))mon.stages[index]=Math.max(-6,mon.stages[index]-delta);delete mon.candyStageKey;delete mon.candyStageDeltas;}
    const out=oldMigrate(run);for(const [i,mon]of run.team.entries()){applyCandyStages(run,mon);if(hpExpired&&oldHp[i][1]>0)mon.left=Math.max(1,Math.min(mon.hp,Math.floor(mon.hp*oldHp[i][1]/oldHp[i][0])));}return out;
  };
  const oldApply=applyUsableItem;applyUsableItem=async function(run,id,fromReward=false){
    if(!definitions[id])return oldApply(run,id,fromReward);
    if(!canApplyItem(run,id)||!fromReward&&(!count(run,id)||run.used[id]))return false;
    if(isShopItem(id)){await awardShop(run,id,'reward:'+run.stage);return true;}
    if(id.startsWith('type-memory:')){
      const type=id.slice(12),cells=run.reels.flatMap((reel,column)=>reel.flatMap((symbol,row)=>symbol===type?[[column,row]]:[]));
      if(!cells.length)return false;const [column,row]=pick(cells),reels=run.reels.map(reel=>reel.slice());reels[column][row]=wildReelType;commitReels(run,reels);
      run.log.unshift(musicLabel('將 1 個'+type+'屬性圖案轉為萬能。','Converted 1 '+dexTypeName(type)+' symbol into Wild.'));
      if(!fromReward)consumeItem(run,id);return true;
    }
    if(isCandy(id)){
      if(!fromReward)return false;
      normalizeCandies(run);run.items[id]=(run.items[id]??0)+1;run.candyExpiries[id].push(run.stage+5);
      if(id==='health-candy')refreshHp(run,true);
      run.log.unshift(musicLabel('取得'+itemCatalog[id].name+'，效果持續至第 '+(run.stage+5)+' 關通關。','Received '+itemCatalog[id].name+'; lasts until stage '+(run.stage+5)+' is cleared.'));
      return true;
    }
    return false;
  };
  function grantKey(run){return run.runId??=newRunId();}
  async function awardShop(run,id,key){
    const result=await changeWallet(wallet=>{
      ensureShopWallet(wallet);wallet.runItemRewards??={};const claims=wallet.runItemRewards[grantKey(run)]??={};
      if(claims[key])return {...claims[key],duplicate:true};
      const record={id,stage:run.stage};
      if(id.startsWith('egg-ticket')){record.quantity=id==='egg-ticket-5'?5:1;wallet.gachaTickets+=record.quantity;}
      else{
        const tier=id==='pokemon-egg'?0:id==='rare-pokemon-egg'?1:2;
        record.egg=drawGachaEgg('reward',false,tier);
        record.egg.earnedDuringRun={runId:run.runId,cleared:run.stage};record.egg.progress=0;
        wallet.shopEggs.push(record.egg);
      }
      claims[key]=record;return record;
    });
    run.progressionReward={...result,key};
    if(!result.duplicate)run.log.unshift(musicLabel('取得 '+itemCatalog[result.id].name+(result.quantity>1?' ×'+result.quantity:'')+'，已加入商店。','Received '+itemCatalog[result.id].name+(result.quantity>1?' ×'+result.quantity:'')+'; added to the shop.'));
    return result;
  }
  const oldChoose=chooseReward;chooseReward=async function(run){
    const prior=readWallet().runItemRewards?.[grantKey(run)]?.['reward:'+run.stage];
    if(prior){run.progressionReward={...prior,key:'reward:'+run.stage};return;}
    return oldChoose(run);
  };
  async function stageCleared(run){
    if(run.tutorial)return;
    normalizeCandies(run);
    let changed=false;
    for(const id of candyIds){
      const list=run.candyExpiries[id],remaining=list.filter(stage=>stage>run.stage),expired=list.length-remaining.length;
      if(!expired)continue;changed=true;run.candyExpiries[id]=remaining;run.items[id]=Math.max(0,(run.items[id]??0)-expired);
      run.log.unshift(musicLabel(itemCatalog[id].name+' ×'+expired+' 的效果已結束，已從背包移除。',itemCatalog[id].name+' ×'+expired+' expired and left the bag.'));
    }
    if(changed){
      for(const mon of run.team){for(const [index,delta]of Object.entries(mon.candyStageDeltas??{}))mon.stages[index]=Math.max(-6,mon.stages[index]-delta);delete mon.candyStageKey;delete mon.candyStageDeltas;applyCandyStages(run,mon);}
      refreshHp(run,true);
    }
    if(mode==='formal'&&!run.testStartStage&&run.stage%10===0&&run.stage<=100){
      const id=run.stage===100?'legendary-pokemon-egg':run.stage===50?'rare-pokemon-egg':'egg-ticket';
      await awardShop(run,id,'milestone:'+run.stage);
    }
  }
  function drawMilestone(run){
    const id=run.stage===50?'rare-pokemon-egg':'egg-ticket',record=readWallet().runItemRewards?.[run.runId]?.['milestone:'+run.stage];
    if(!record){$('resupplyMilestone')?.remove();return;}
    let node=$('resupplyMilestone');if(!node){node=document.createElement('p');node.id='resupplyMilestone';$('resupplyAreaPanel').before(node);}
    node.innerHTML=itemArt(id)+'<span>'+musicLabel('階段獎勵：'+itemCatalog[id].name+' ×1，已加入商店。','Milestone reward: '+itemCatalog[id].name+' ×1, added to the shop.')+'</span>';
  }
  const oldResupply=showStageResupply;showStageResupply=function(run){const promise=oldResupply(run);drawMilestone(run);return promise;};
  let rewardNoticePromise=null;
  async function notifyMilestone(run){
    const key='milestone:'+run.stage,record=readWallet().runItemRewards?.[run.runId]?.[key];
    if(!record||!['rare-pokemon-egg','legendary-pokemon-egg'].includes(record.id)||record.notified)return false;
    if(rewardNoticePromise)return rewardNoticePromise;
    rewardNoticePromise=(async()=>{
      let dialog=$('milestoneEggNotice');
      if(!dialog){dialog=document.createElement('dialog');dialog.id='milestoneEggNotice';dialog.setAttribute('aria-labelledby','milestoneEggTitle');dialog.innerHTML='<h2 id="milestoneEggTitle"></h2><div id="milestoneEggArt"></div><strong id="milestoneEggName"></strong><p id="milestoneEggLocation"></p><form method="dialog"><button id="milestoneEggConfirm" autofocus></button></form>';document.body.append(dialog);}
      $('milestoneEggTitle').textContent=musicLabel('第 '+run.stage+' 關通關獎勵','Stage '+run.stage+' cleared reward');
      $('milestoneEggArt').innerHTML=itemArt(record.id);
      $('milestoneEggName').textContent=musicLabel('獲得 '+itemCatalog[record.id].name+' ×1！','Received '+itemCatalog[record.id].name+' ×1!');
      $('milestoneEggLocation').textContent=musicLabel('已加入商店蛋庫，可至商店查看孵化進度。','Added to the shop’s Egg Library. Visit the shop to view its hatch progress.');
      $('milestoneEggConfirm').textContent=musicLabel('確認','Confirm');
      await new Promise(resolve=>{dialog.addEventListener('close',resolve,{once:true});dialog.showModal();$('milestoneEggConfirm').focus({preventScroll:true});});
      await changeWallet(wallet=>{const saved=wallet.runItemRewards?.[run.runId]?.[key];if(saved?.id===record.id)saved.notified=true;});
      return true;
    })();
    try{return await rewardNoticePromise;}finally{rewardNoticePromise=null;}
  }
  const oldSettlement=openSettlement;openSettlement=async function(run){if(run.finished)await notifyMilestone(run);return oldSettlement(run);};
  const noticeStyle=document.createElement('style');noticeStyle.textContent='#milestoneEggNotice{box-sizing:border-box;width:min(560px,90vw);max-height:92dvh;overflow:auto;border:4px solid #51445b;background:#eee8cc;color:#254238;padding:18px;box-shadow:inset 0 0 0 3px #fff7d9;text-align:center;font:inherit}#milestoneEggNotice::backdrop{background:#101421a8}#milestoneEggNotice h2{margin:0 0 .6em;padding:.5em;background:#234d40;color:#fff0bc;font-size:1.2em}#milestoneEggArt{display:grid;place-items:center;height:105px;background:radial-gradient(ellipse,#e9c4ff8c,transparent 65%)}#milestoneEggArt img{width:96px;height:96px;object-fit:contain;image-rendering:pixelated}#milestoneEggName{display:block;font-size:1.12em;line-height:1.4}#milestoneEggLocation{font-size:.9em;line-height:1.5;margin:.7em 0}#milestoneEggNotice form{display:flex;justify-content:flex-end;margin-top:.7em}#milestoneEggConfirm{font:inherit;padding:.35em 1.3em;min-height:40px;border:3px solid #746583;background:#fff0b1;color:#30283b}@media(max-height:500px) and (orientation:landscape){#milestoneEggNotice{padding:10px;font-size:16px}#milestoneEggNotice h2{padding:.35em;margin-bottom:.3em}#milestoneEggArt{height:76px}#milestoneEggArt img{width:72px;height:72px}#milestoneEggLocation{margin:.35em 0}#milestoneEggNotice form{margin-top:.4em}}';document.head.append(noticeStyle);
  const oldEnemyAct=enemyAct;enemyAct=async function(run,random=false,switching=false,...args){
    if(switching&&count(run,'eject-pack')){run.log.unshift(musicLabel('避難背包避免了換人反擊。','Eject Pack prevented the switching counterattack.'));return;}
    return oldEnemyAct(run,random,switching,...args);
  };
  function minimumLines(run){return Math.max(count(run,'loaded-dice')?1:0,run.spins===0&&count(run,'assault-vest')?5:0);}
  function guaranteeBoard(run,original){
    const minimum=minimumLines(run);if(!minimum)return original;
    const mon=run.team[run.active],normal=activeAbility(mon)===100,flying=activeAbility(mon)===230;
    if(matchingLines(original,false,normal,flying).length>=minimum)return original;
    const board=original.slice(),held=new Set(activeAbility(mon)===20805?mon.alolaRockLocks??[]:[]);
    if(minimum===1){
      const candidates=shuffle(lines).map(cells=>{const entries=Object.entries(cells.reduce((m,i)=>(m[board[i]]=(m[board[i]]??0)+1,m),{})).filter(([t])=>Object.hasOwn(types,t));const type=cells.some(i=>held.has(i))?'岩石':entries.sort((a,b)=>b[1]-a[1])[0]?.[0]??Object.keys(types)[0];return{cells,type,cost:cells.filter(i=>board[i]!==type&&board[i]!==wildReelType).length};});
      const best=candidates.sort((a,b)=>a.cost-b.cost)[0];for(const i of best.cells)if(board[i]!==wildReelType)board[i]=best.type;
    }else{
      for(let row=0;row<5;row++){
        const cells=Array.from({length:5},(_,column)=>row*5+column),counts=new Map();for(const i of cells)if(Object.hasOwn(types,board[i]))counts.set(board[i],(counts.get(board[i])??0)+1);
        const type=cells.some(i=>held.has(i))?'岩石':[...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]??'普通';
        for(const i of cells)if(board[i]!==wildReelType)board[i]=type;
      }
    }
    return board;
  }
  function paintReelEnds(run,tracks,board){
    if(!minimumLines(run))return;
    for(let column=0;column<5;column++)for(let row=0;row<5;row++){
      const tile=tracks[column]?.children[row],type=board[row*5+column];if(!tile)continue;
      tile.setAttribute('aria-label',musicLabel(type,dexTypeName(type)));tile.innerHTML=typeIcon(type);
    }
  }
  async function afterContact(run,source,target,skill,side){
    if(side!=='enemy'||!run.team.includes(target)||!source.left||!count(run,'rocky-helmet')||!kalosContactMoves.has(Number(skill.id))||activeAbility(source)===10203)return;
    await abilityDamage(run,source,'enemy',.1,itemCatalog['rocky-helmet'].name);
  }
  const style=document.createElement('style');style.textContent='#resupplyMilestone{grid-column:1/-1;display:flex;align-items:center;gap:.45em;margin:.4em 0 0;padding:.3em .5em;background:#fff1ba;border:2px solid #899873;font-size:.9em}#resupplyMilestone img{width:30px;height:30px;object-fit:contain;image-rendering:pixelated}#stageResupply.has-map #resupplyAreaChoices{grid-template-columns:repeat(6,minmax(0,1fr))}#stageResupply.has-map #resupplyAreaChoices button{font-size:.82em;min-height:2.5em;padding:.25em .2em}';document.head.append(style);
  globalThis.progressionItems={definitions,candyIds,normalizeCandies,applyCandyStages,stageCleared,awardShop,notifyMilestone,guaranteeBoard,paintReelEnds,minimumLines,afterContact,
    weatherKind:(run,mon)=>run?.team?.includes(mon)&&count(run,'utility-umbrella')?null:run?.weather?.kind,
    hasMap:run=>Boolean(count(run,'map')),
    accuracy:(run,mon,skill)=>run.team.includes(mon)&&skill.accuracy?{...skill,accuracy:skill.accuracy+10*count(run,'ring-target')}:skill,
    eggProgress:(egg,prior,run,cleared)=>Math.max(0,cleared-Math.max(prior.eggStages??0,egg.earnedDuringRun?.runId===run.runId?egg.earnedDuringRun.cleared:0))};
};
