/* UI 0.9.1: presentation only; all transactions use the existing game functions. */
(function(){'use strict';
  globalThis.installUi091Pages=function(){
    if(globalThis.ui091Pages)return;
    const el=id=>document.getElementById(id),txt=(zh,en)=>musicLabel(zh,en);
    const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    const local=value=>settings.language==='en'?(globalThis.gameEnglishText?.(String(value))??String(value)):settings.language==='zh-Hans'?gameLocales.simplify(String(value)):String(value);
    for(const [id,disc]of Object.entries(technicalMachines)){
      if(!id.startsWith('tutor:'))continue;
      for(const def of new Set([itemCatalog[id],rewards[id]].filter(Boolean))){
        if(!Object.getOwnPropertyDescriptor(def,'name')?.get){
          const zh=def.name;
          Object.defineProperty(def,'name',{configurable:true,enumerable:true,get:()=>txt(zh,'Move Tutor · '+displayMove(disc.name))});
        }
        if(!Object.getOwnPropertyDescriptor(def,'description')?.get){
          const zh=def.description;
          Object.defineProperty(def,'description',{configurable:true,enumerable:true,get:()=>txt(zh,'Teaches '+displayMove(disc.name)+' to a compatible Pokémon.')});
        }
      }
    }
    // Teaching-item labels are derived in the active language. Legacy startup pairs
    // can contain a Chinese move name in their English template after a language switch.
    const itemName=(id,def)=>{const tm=technicalMachines[id];if(!tm)return local(def.name);const name=displayMove(tm.name);return id.startsWith('signature:')?txt('專屬招式光碟 · '+name,'Signature Move Disc · '+name):id.startsWith('tutor:')?txt('招式教學機 · '+name,'Move Tutor · '+name):local(def.name).replace(/ · .+$/,' · '+name);};
    const itemDescription=(id,def)=>technicalMachines[id]?txt('讓相容的寶可夢學會'+displayMove(technicalMachines[id].name)+'。','Teaches '+displayMove(technicalMachines[id].name)+' to a compatible Pokémon.'):local(def.description);
    const art=id=>id==='strawberry-sweet'||id==='love-sweet'?'<img src="./assets/ui091-pages/'+id+'.png" alt="">':itemArt(id);
    const rarity=tier=>txt(rarityNames[tier],['Common','Uncommon','Epic','Legendary'][tier]);
    const button=(label,attrs='')=>{const classes=attrs.match(/class="([^"]*)"/)?.[1]??'';return '<button type="button" class="btn '+classes+'" '+attrs.replace(/class="[^"]*"/,'')+'>'+label+'</button>';};
    const panel=(tag,classes,html)=>'<'+tag+' class="panel '+classes+'">'+html+'</'+tag+'>';
    for(const id of ['shop','upgradeScreen','collectionScreen'])el(id).classList.add('ui091-page');
    // Keep existing controls and their event bindings, moving only their DOM placement.
    const shop=el('shop'),shopHeader=shop.querySelector('header');shopHeader.className='page-header panel';
    const resources=document.createElement('div');resources.className='header-right';
    for(const id of ['shopGold','shopTickets','shopHome'])resources.append(el(id));
    shopHeader.append(resources);el('shopTicketArt').hidden=true;
    const shopTabs=shop.querySelector('.shop-tabs');shopTabs.className='toolbar';
    const tabRow=document.createElement('div');tabRow.className='tab-row';tabRow.append(el('shopMachineTab'),el('shopEggTab'));shopTabs.prepend(tabRow);
    el('shopStatus').className='page-footnote';
    el('shopGold').className=el('shopTickets').className='resource';
    el('shopMachines').className='machine-grid';
    let eggPage=0,eggListKey='';
    const pager=document.createElement('div');pager.id='ui091EggPager';pager.className='ui091-egg-pager';el('shopEggLibrary').append(pager);
    pager.onclick=event=>{const b=event.target.closest('[data-egg-page]');if(b&&!b.disabled){eggPage+=Number(b.dataset.eggPage);renderShopEggs(ensureShopWallet(readWallet()));}};
    el('shopMachines').addEventListener('click',event=>{const b=event.target.closest('[data-draw][data-machine]');if(b&&!b.disabled)selectedMachine=b.dataset.machine;},true);
    machineDisplay=id=>id==='shiny'?sprite({id:130,shiny:true}):id==='legendary'?sprite({id:featuredLegendaryId}):shopArt.legendary;
    renderShopMachines=function(wallet,tickets){
      el('shopMachines').innerHTML=Object.entries(gachaMachines).map(([id,entry])=>{
        const count=gachaPityCount(wallet,id);
        return panel('article','machine-card',
          '<h2 class="machine-title">'+esc(txt(...entry.name))+'</h2><div class="machine-art '+(id==='hidden'?'egg-machine':'')+'"><img src="'+machineDisplay(id)+'" alt=""></div><p class="machine-note">'+esc(txt(...entry.note))+(id==='legendary'?'<span id="dailyFeaturedCountdown" data-featured="'+featuredLegendaryId+'" aria-live="off"></span>':'')+'</p>'+
          '<section class="pity-panel"><div class="pity-heading"><span>'+txt('傳說蛋保底','Legendary Egg pity')+'</span><strong>'+count+' / '+gachaPityLimit+'</strong></div><progress value="'+count+'" max="'+gachaPityLimit+'"></progress><p>'+txt('連續 '+gachaPityLimit+' 抽未獲傳說蛋，額外贈送一顆；各機台分開計算。','Receive a bonus Legendary Egg after '+gachaPityLimit+' draws without one. Each machine has a separate counter.')+'</p></section><div class="draw-row">'+[1,10,50].map(n=>button(txt('抽 '+n+' 次','Draw '+n),'data-draw="'+n+'" data-machine="'+id+'" '+(shopBusy||tickets<n?'disabled':''))).join('')+'</div>');
      }).join('');
    };
    renderShopEggs=function(wallet){
      el('shopSpecialIncubators').textContent=txt('特殊孵蛋器 ×','Special Incubators ×')+wallet.specialIncubators;
      el('shopEggSortLabel').textContent=txt('排序','Sort');
      el('shopEggSort').options[0].textContent=txt('稀有度優先','Rarity first');el('shopEggSort').options[1].textContent=txt('最快孵化','Closest to hatching');el('shopEggSort').value=eggSort;
      const eggs=orderedEggs(wallet.shopEggs),filters=[['all',txt('全部','All'),eggs.length],...eggCategories.map(({id},index)=>[id,txt(...[['一般','Regular'],['珍稀','Rare'],['傳說','Legendary']][index]),eggs.filter(({egg})=>eggCategory(egg)===index).length])];
      el('shopEggFilters').innerHTML=filters.map(([id,label,count])=>button(esc(label)+' '+count,'data-egg-filter="'+id+'" aria-pressed="'+(id===eggFilter)+'"')).join('');
      const visible=eggs.filter(({egg})=>eggFilter==='all'||eggCategories[eggCategory(egg)].id===eggFilter);
      if(eggSort==='speed')visible.sort((a,b)=>(eggTarget(a.egg)-(a.egg.progress??0))-(eggTarget(b.egg)-(b.egg.progress??0)));
      const key=eggFilter+'|'+eggSort;if(key!==eggListKey){eggPage=0;eggListKey=key;}
      const pages=Math.max(1,Math.ceil(visible.length/8));eggPage=Math.max(0,Math.min(eggPage,pages-1));
      // The index belongs to wallet.shopEggs, not the visible/sorted/paginated list.
      el('shopEggs').innerHTML=visible.slice(eggPage*8,eggPage*8+8).map(({egg,index})=>{
        const tier=eggCategory(egg),target=eggTarget(egg),progress=Math.max(0,Math.min(target,egg.progress??0));
        return panel('article','egg-card','<div class="egg-art" data-rarity="'+eggCategories[tier].id+'"><img src="'+shopArt[tier===2?'legendary':'egg']+'" alt=""></div><h3>'+esc(txt(...eggCategories[tier].label))+'</h3><div class="egg-progress-label"><span>#'+(index+1)+'</span><span>'+progress+' / '+target+'</span></div><progress value="'+progress+'" max="'+target+'"></progress><p class="egg-remaining">'+txt('剩 '+(target-progress)+' 關',(target-progress)+' stages left')+'</p>'+button(txt('立即孵化','Hatch now'),'data-hatch-egg="'+index+'" '+(shopBusy||!wallet.specialIncubators?'disabled':'')));
      }).join('')||'<p class="egg-empty">'+txt('目前沒有符合條件的蛋。','No matching eggs.')+'</p>';
      pager.innerHTML=button('‹','data-egg-page="-1" '+(eggPage===0||shopBusy?'disabled':''))+'<span>'+(eggPage+1)+' / '+pages+' · '+visible.length+' '+txt('顆蛋','eggs')+'</span>'+button('›','data-egg-page="1" '+(eggPage===pages-1||shopBusy?'disabled':''));
    };
    const nativeShop=renderShop;renderShop=function(...args){const result=nativeShop(...args);el('shopTitle').textContent=txt('商店','Shop');if(shopTab==='machines'&&!el('shopStatus').textContent)el('shopStatus').textContent=txt('一般 88% · 珍稀 9% · 傳說 3%','Regular 88% · Rare 9% · Legendary 3%');shop.querySelectorAll('button').forEach(b=>b.classList.add('btn'));return result;};
    // Permanent upgrade details use the original confirmation and atomic wallet mutation.
    const upgrades=el('upgradeScreen'),upgradeHeader=document.createElement('header');upgradeHeader.className='page-header panel';
    upgradeHeader.append(upgrades.querySelector('h1'));const upgradeResources=document.createElement('div');upgradeResources.className='header-right';upgradeResources.append(el('walletBalance'),upgrades.querySelector('.home'));upgradeHeader.append(upgradeResources);upgrades.prepend(upgradeHeader);el('walletBalance').className='resource';el('upgradeCards').className='upgrade-grid';
    const detail=document.createElement('aside');detail.id='ui091UpgradeDetail';detail.className='upgrade-detail panel';upgrades.append(detail);
    let selectedUpgrade='hp';const nativeUpgrades=openUpgrades,nativeUpgradeClick=el('upgradeCards').onclick;
    const upgradeEnglish={hp:'HP Boost',attack:'Attack Boost',specialAttack:'Sp. Atk Boost',defense:'Defense Boost',specialDefense:'Sp. Def Boost',gold:'Bonus Gold',healing:'Team Recovery',luck:'Luck',rewardChoices:'Reward Choices',delay:'Delay Opponent',startLevel:'Starting Level',startBalls:'Starting Poké Balls'};
    const upgradeName=(id,def)=>txt(def.name,upgradeEnglish[id]);
    function effect(value,def){if(!value)return txt('基本配備','Base');return local(upgradeText(value,def));}
    function paintUpgrades(){
      const wallet=readWallet();if(!upgradesCatalog[selectedUpgrade])selectedUpgrade=Object.keys(upgradesCatalog)[0];
      el('upgradeCards').innerHTML=Object.entries(upgradesCatalog).map(([id,def])=>{const level=upgradeLevel(wallet,id),max=def.values.length;return '<button type="button" class="upgrade-card btn panel" data-upgrade="'+id+'" aria-pressed="'+(id===selectedUpgrade)+'">'+art(def.sprite)+'<strong>'+esc(upgradeName(id,def))+'</strong><span class="upgrade-current">'+esc(effect(upgradeEffect(wallet,id),def))+'</span><span class="tier-row"><span>Lv. '+level+' / '+max+'</span><span class="tier-dots">'+def.values.map((_,i)=>'<i class="'+(i<level?'filled':'')+'"></i>').join('')+'</span></span></button>';}).join('');
      const id=selectedUpgrade,def=upgradesCatalog[id],level=upgradeLevel(wallet,id),max=def.values.length,costs=def.costs??upgradeCosts[max],cost=costs[level];
      detail.innerHTML='<div class="upgrade-detail-title">'+art(def.sprite)+'<span>'+esc(upgradeName(id,def))+'</span></div><div class="upgrade-level"><span>'+txt('目前階級','Current tier')+'</span><span>'+level+' / '+max+'</span></div><div class="upgrade-effects">'+[['目前效果','Current effect',effect(upgradeEffect(wallet,id),def)],['下一階效果','Next tier',level<max?effect(def.values[level],def):txt('已達上限','Maximum')]].map(([zh,en,v])=>'<div class="upgrade-effect"><small>'+txt(zh,en)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div><section class="upgrade-tier-table"><h3>'+txt('各階效果與價格','Effects and prices')+'</h3>'+def.values.map((v,i)=>'<div class="upgrade-tier-line '+(i+1===level?'current':i===level?'next':'')+'"><span>Lv. '+(i+1)+' · '+esc(effect(v,def))+'</span><span>'+costs[i]+' '+txt('金幣','Gold')+'</span></div>').join('')+'</section>'+button(cost?txt('購買升級','Purchase upgrade')+' · '+cost+' '+txt('金幣','Gold'):txt('已達最高階','Maximum tier'),'class="btn upgrade-confirm" id="ui091BuyUpgrade" '+(!cost||wallet.gold<cost?'disabled':''))+'<p class="upgrade-permanent-note">'+txt('永久增強套用於之後開始的遊戲。','Permanent upgrades apply to future runs.')+'</p>';
      el('ui091BuyUpgrade').onclick=()=>nativeUpgradeClick({target:el('upgradeCards').querySelector('[data-upgrade="'+selectedUpgrade+'"]')});
      upgrades.querySelector('h1').textContent=txt('增強','Upgrades');upgrades.querySelector('.home').textContent=txt('返回主畫面','Main Menu');upgrades.querySelectorAll('button').forEach(b=>b.classList.add('btn'));
    }
    openUpgrades=function(...args){const result=nativeUpgrades(...args);paintUpgrades();return result;};
    el('upgradeCards').onclick=event=>{const b=event.target.closest('[data-upgrade]');if(b){selectedUpgrade=b.dataset.upgrade;paintUpgrades();}};
    // Main Pokédex retains native family ownership, all evolved forms and member details.
    const dex=el('collectionScreen');dex.querySelector('header').className='page-header panel';dex.querySelector('.collection-filters').className='dex-sidebar panel';
    const dexWindow=document.createElement('div');dexWindow.className='dex-window panel';const dexHeading=document.createElement('div');dexHeading.className='dex-list-heading';dexHeading.append(el('collectionCount'));dexWindow.append(dexHeading,el('collectionCards'));dex.append(dexWindow);
    const nativeCollection=renderCollection,nativeFilters=el('collectionFilters').onclick;
    renderCollection=function(...args){const result=nativeCollection(...args);el('collectionFilters').innerHTML='<h2 class="sidebar-title">'+txt('顯示條件','Display filters')+'</h2><div class="dex-status-buttons">'+[true,false].map(owned=>button(owned?txt('已擁有','Owned'):txt('未擁有','Unowned'),'data-collection-owned="'+owned+'" aria-pressed="'+(owned===collectionOwned)+'"')).join('')+'</div><div class="dex-types-title"><span>'+txt('屬性篩選','Type filters')+'</span>'+button(txt('全部','All'),'data-ui091-clear-types')+'</div><div class="type-grid">'+typeAtlas.map(type=>button(typeIcon(type)+'<span>'+esc(dexTypeName(type))+'</span>','data-ui091-type="'+type+'" aria-pressed="'+collectionDexTypes.has(type)+'"')).join('')+'</div>'+button('★ '+txt('我的最愛','Favorites'),'data-favorite-filter aria-pressed="'+collectionFavoritesOnly+'" class="btn dex-favorites"')+button(txt('道具圖鑑','Item Dex'),'data-ui091-item-dex class="btn item-dex-entry"');dex.querySelectorAll('button').forEach(b=>b.classList.add('btn'));return result;};
    el('collectionFilters').onclick=event=>{const t=event.target.closest('[data-ui091-type]');if(t){const value=t.dataset.ui091Type;collectionDexTypes.has(value)?collectionDexTypes.delete(value):collectionDexTypes.add(value);renderCollection();return;}if(event.target.closest('[data-ui091-clear-types]')){collectionDexTypes.clear();renderCollection();return;}if(event.target.closest('[data-ui091-item-dex]')){openItems();return;}nativeFilters(event);};
    // Full live catalog. This creates no unlock tracker and changes no profile/save fields.
    const itemPage=document.createElement('section');itemPage.id='ui091ItemDex';itemPage.setAttribute('translate','no');itemPage.className='screen ui091-page';itemPage.hidden=true;dex.after(itemPage);
    let itemTier=-1,selectedItem='';const allItems=()=>Object.entries(rewards).filter(([,def])=>def&&!def.poolOnly&&typeof def.name==='string').map(([id,def],order)=>({id,def,order})).sort((a,b)=>a.def.tier-b.def.tier||a.order-b.order);
    function paintItemDetail(list){const selected=list.find(x=>x.id===selectedItem)||list[0];if(!selected){el('ui091ItemDetail').innerHTML='';return;}selectedItem=selected.id;const {id,def}=selected;el('ui091ItemDetail').innerHTML='<div class="item-detail-art">'+art(def.sprite??id)+'</div><h2>'+esc(itemName(id,def))+'</h2><span class="rarity-label rarity-'+def.tier+'">'+rarity(def.tier)+'</span><h3>'+txt('道具效果','Item effect')+'</h3><div class="item-description">'+esc(itemDescription(id,def))+'</div>';itemPage.querySelectorAll('[data-ui091-item]').forEach(b=>b.classList.toggle('selected',b.dataset.ui091Item===selectedItem));}
    function paintItems(){const list=allItems().filter(x=>itemTier<0||x.def.tier===itemTier);itemPage.innerHTML='<header class="page-header panel"><h1>'+txt('道具圖鑑','Item Dex')+'</h1>'+button(txt('返回圖鑑','Back to Pokédex'),'id="ui091ItemBack"')+'</header><aside class="item-sidebar panel"><h2 class="sidebar-title">'+txt('稀有度篩選','Rarity filter')+'</h2>'+[-1,0,1,2,3].map(tier=>button(tier<0?txt('全部道具','All items'):rarity(tier),'class="btn item-rarity" data-ui091-rarity="'+tier+'" aria-pressed="'+(tier===itemTier)+'"')).join('')+'</aside><div class="item-window panel"><div class="dex-list-heading">'+txt('道具','Items')+' · '+list.length+'</div><div class="item-scroll"><div class="item-grid">'+list.map(({id,def})=>'<button type="button" class="item-card btn" data-ui091-item="'+esc(id)+'">'+art(def.sprite??id)+'<strong>'+esc(itemName(id,def))+'</strong><span class="rarity-label rarity-'+def.tier+'">'+rarity(def.tier)+'</span></button>').join('')+'</div></div></div><aside class="item-detail panel" id="ui091ItemDetail"></aside>';paintItemDetail(list);el('ui091ItemBack').onclick=()=>{renderCollection();screen('collectionScreen');};}
    function openItems(){paintItems();screen('ui091ItemDex');}
    itemPage.onclick=event=>{const filter=event.target.closest('[data-ui091-rarity]');if(filter){itemTier=Number(filter.dataset.ui091Rarity);paintItems();return;}const item=event.target.closest('[data-ui091-item]');if(item){selectedItem=item.dataset.ui091Item;paintItemDetail(allItems().filter(x=>itemTier<0||x.def.tier===itemTier));}};
    const nativeScreen=screen;screen=function(id){const result=nativeScreen(id);itemPage.hidden=id!=='ui091ItemDex';return result;};
    // Settings reuses every original select, range, localization and permission gate.
    const dialog=el('settingsDialog');dialog.classList.add('ui091-settings');
    const columns=document.createElement('div');columns.className='settings-columns';const sound=document.createElement('section'),game=document.createElement('section');sound.className=game.className='settings-group panel';
    sound.innerHTML='<h3 data-ui091-sound></h3>';game.innerHTML='<h3 data-ui091-game></h3>';
    const speedSelect=el('settingsBattleSpeed'),speedRow=speedSelect.closest('.settings-row');speedSelect.hidden=true;game.append(speedRow);const speedOptions=document.createElement('div');speedOptions.className='speed-options';speedRow.append(speedOptions);
    for(const id of ['musicVolume','clickVolume','effectsVolume']){const row=el(id).closest('.settings-row');row.classList.add('ui091-range-row');sound.append(row);}
    const muteRow=document.createElement('div');muteRow.className='settings-row';muteRow.innerHTML='<label id="ui091MusicLabel"></label>'+button('','id="ui091MusicToggle"');sound.append(muteRow);
    for(const id of ['menuMusicStyle','wildMusicStyle'])sound.append(el(id).closest('.settings-row'));sound.append(el('wildMusicHelp'));
    for(const id of ['playerStyle','gameLanguage'])game.append(el(id).closest('.settings-row'));
    const keySummary=document.createElement('div');keySummary.className='ui091-key-summary';game.append(keySummary);const shortcuts=document.createElement('div');shortcuts.className='settings-shortcuts';shortcuts.append(el('settingsHotkeys'),el('settingsDeveloper'));game.append(shortcuts);columns.append(sound,game);
    dialog.querySelector('.settings-rows').replaceWith(columns);const footer=dialog.querySelector('.settings-actions');footer.className='settings-footer';footer.prepend(el('musicStyleStatus'));dialog.insertBefore(columns,footer);
    el('ui091MusicToggle').onclick=()=>musicToggle.click();
    speedOptions.onclick=event=>{const b=event.target.closest('[data-ui091-speed]');if(b)setBattleSpeed(b.dataset.ui091Speed);};
    function paintSettings(){keySummary.innerHTML='<h3>'+txt('快捷鍵','Hotkeys')+'</h3><div>'+Object.keys(hotkeyActions).map(action=>'<span><kbd>'+esc(keyLabel(hotkeyFor(action)))+'</kbd><small>'+txt(hotkeyActions[action],{spin:'Spin',itemBox:'Bag',ballBox:'Catch'}[action])+'</small></span>').join('')+'</div>';sound.querySelector('h3').textContent=txt('聲音','Sound');game.querySelector('h3').textContent=txt('遊戲','Game');el('ui091MusicLabel').textContent=txt('背景音樂','Background music');el('ui091MusicToggle').textContent=settings.musicPaused?txt('關','Off'):txt('開','On');el('ui091MusicToggle').setAttribute('aria-pressed',String(!settings.musicPaused));speedOptions.innerHTML=[1,2,3].map(n=>button(n+'X','data-ui091-speed="'+n+'" aria-pressed="'+(settings.battleSpeed===n)+'"')).join('');dialog.querySelectorAll('button').forEach(b=>b.classList.add('btn'));}
    const nativeApply=applySettings;applySettings=function(...args){const result=nativeApply(...args);paintSettings();if(!itemPage.hidden)paintItems();if(!upgrades.hidden)paintUpgrades();return result;};
    const nativeMusicRefresh=refreshMusicToggle;refreshMusicToggle=function(...args){const result=nativeMusicRefresh(...args);paintSettings();return result;};
    globalThis.ui091Pages={openItems,paintItems,paintSettings,version:'0.9.1',itemCount:()=>allItems().length};paintSettings();
  };
})();
