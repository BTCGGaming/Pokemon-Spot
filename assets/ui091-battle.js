/* UI 0.9.1 battle presentation. Existing game nodes, calculations and handlers remain authoritative. */
globalThis.installUi091Battle=function(){
  'use strict';
  if (globalThis.ui091Battle) return;
  const byId=id=>document.getElementById(id);
  const field=byId('battleScreen')?.querySelector('.desktop.nds');
  if (!field || typeof showCombatStats!=='function') return;
  const text=(zh,en)=>musicLabel(zh,en);
  const el=(tag,cls,content)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n;};
  const statusText=mon=>{const s=statusNames[mon.status]||(mon.burned?'灼傷':mon.confusion?'混亂':'正常');return text(s,({'正常':'Normal','灼傷':'Burn','混亂':'Confused','中毒':'Poison','劇毒':'Badly poisoned','麻痺':'Paralysis','睡眠':'Sleep','冰凍':'Frozen','凍傷':'Frostbite'})[s]??globalThis.gameEnglishText?.(s)??s);};
  function fit(){const main=field.closest('main');const w=main?.getBoundingClientRect().width||Math.min(innerWidth,innerHeight*16/9);document.documentElement.style.setProperty('--ui091-u',(w/100)+'px');}
  fit();new ResizeObserver(fit).observe(field.closest('main')||field);addEventListener('resize',fit);
  document.body.classList.add('ui091-battle');
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 480 270');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.setAttribute('shape-rendering','crispEdges');svg.classList.add('ui091-native-panels');
  for(const x of [6,375]){const p=document.createElementNS(ns,'path');p.setAttribute('d','M2 0H97V1H98V2H99V97H98V98H97V99H2V98H1V97H0V2H1V1H2Z');p.setAttribute('transform',`translate(${x} 16)`);p.setAttribute('fill','#24242c');svg.append(p);}
  field.prepend(svg);

  const dialog=byId('combatStats'),body=byId('combatStatBody'),content=byId('combatSummaryContent');
  const heading=el('h1','ui091-summary-heading');body.prepend(heading);
  const profile=body.querySelector('.summary-mon');
  const level=el('span','ui091-summary-level');byId('combatStatTitle').after(level);
  const artBox=el('div','ui091-summary-art');byId('combatStatSprite').before(artBox);artBox.append(byId('combatStatSprite'));
  const hpBox=el('div','ui091-hp-box'),bar=el('progress','ui091-summary-hp');bar.setAttribute('aria-label','HP');byId('combatStatHp').before(hpBox);hpBox.append(byId('combatStatHp'),bar);
  const profileStatus=el('span','ui091-summary-status');profile.append(profileStatus);
  let currentMon=null,currentPage='info',resupplyRun=null;
  function profileFor(mon){
    currentMon=mon;heading.textContent=text('寶可夢詳細資料','Pokémon Details');
    byId('combatStatTitle').textContent=displayPokemon(mon);level.textContent='Lv. '+mon.level;
    bar.max=mon.hp;bar.value=Math.max(0,mon.left);bar.dataset.band=mon.left*4<mon.hp?'red':mon.left*5<mon.hp*3?'yellow':'green';
    profileStatus.textContent=text('狀態　','Status: ')+statusText(mon);
  }
  function decorateInfo(mon){
    const oldProfile=content.querySelector('.summary-profile'),ability=content.querySelector('.summary-ability'),effect=content.querySelector('.summary-ability-effect'),memo=content.querySelector('.summary-memo');
    const top=el('div','ui091-info-top');
    for(const [label,value]of [[text('全國圖鑑','National Dex'),String(mon.id).padStart(3,'0')],[text('狀態','Status'),statusText(mon)]]){const cell=el('div','ui091-info-cell');cell.append(el('span','',label),el('strong','',value));top.append(cell);}
    oldProfile?.replaceWith(top);
    const box=el('section','ui091-ability-box');box.append(el('h3','ui091-section-label',text('特性','Ability')));if(ability)box.append(ability);if(effect)box.append(effect);
    const overview=el('section','ui091-overview');overview.append(el('h3','ui091-section-label',text('招式','Moves')));const grid=el('div','ui091-overview-grid');
    mon.moves.forEach((name,index)=>{const b=el('button','ui091-overview-move');b.type='button';b.dataset.ui091Move=String(index);b.innerHTML=summaryType(skillDetails[name].type);b.append(el('span','',displayMove(name)));b.onclick=()=>renderCombatSummary(mon,'moves',index);grid.append(b);});overview.append(grid);box.append(overview);content.insertBefore(box,memo||null);
    if(memo)memo.classList.add('ui091-nature');
  }
  function syncMove(){
    if(currentPage!=='moves'||!content.querySelector('.ui091-move-detail'))return;
    const selected=content.querySelector('[data-summary-move][aria-current="true"]');
    const name=currentMon?.moves[Number(selected?.dataset.summaryMove??0)];
    const title=content.querySelector('.ui091-move-title');if(title&&name)title.textContent=displayMove(name);
    const footer=content.querySelector('.ui091-move-footer'),reorder=content.querySelector('.summary-reorder');if(footer&&reorder&&reorder.parentNode!==footer)footer.append(reorder);
  }
  function decorateMoves(){
    const description=byId('combatMoveDescription');const box=el('section','ui091-move-detail');box.append(el('h2','ui091-move-title'),el('h3','ui091-section-label',text('效果說明','Move effect')));if(description)box.append(description);box.append(el('div','ui091-move-footer'));content.append(box);syncMove();
  }
  const oldRenderSummary=renderCombatSummary;
  renderCombatSummary=function(mon,page,selectedMove=0){
    oldRenderSummary(mon,page,selectedMove);currentPage=page;profileFor(mon);
    if(page==='info')decorateInfo(mon);else if(page==='moves')decorateMoves();
  };
  content.addEventListener('click',event=>{if(currentPage!=='moves')return;const reorder=event.target.closest('.summary-reorder');syncMove();if(reorder)content.querySelector('.summary-reorder')?.focus({preventScroll:true});});
  const oldShowSummary=showCombatStats;
  showCombatStats=function(mon,index=null){
    if(!mon||rolling||document.querySelector('dialog[open]'))return oldShowSummary(mon,index);
    const allyIndex=state.team.indexOf(mon);oldShowSummary(mon,allyIndex>=0?allyIndex:null);
    if(!dialog.open)return;
    const swap=byId('combatSwap');swap.textContent=text('更換上場','Switch In');swap.hidden=allyIndex<0;
    if(allyIndex>=0){swap.disabled=allyIndex===state.active||!mon.left||state.tutorial||Boolean(state.result)||!canSwap(allyIndex);swap.title=allyIndex===state.active?text('目前已在場上。','Already on the field.'):!mon.left?text('倒下的寶可夢無法上場。','A fainted Pokémon cannot enter battle.'):swap.disabled?text('目前無法更換寶可夢。','Switching is unavailable right now.'):'';}
  };
  dialog.addEventListener('close',()=>{currentMon=null;});
  addEventListener('slot-language-changed',()=>{if(dialog.open&&currentMon){const mon=currentMon,index=state.team.indexOf(mon);byId('combatStatHp').textContent='HP '+mon.left+' / '+mon.hp;renderCombatSummary(mon,currentPage);const b=byId('combatSwap');b.textContent=text('更換上場','Switch In');byId('combatStatTypes').innerHTML=mon.type.map(summaryType).join('');}});

  // Decorate the original resupply DOM only. Its closures still own ordering, conversion, supply grants and departures.
  function localizeAreas(){
    for(const button of byId('resupplyAreaChoices').querySelectorAll('[data-area-type]')){
      const type=button.dataset.areaType,label=button.lastElementChild;
      if(label){label.setAttribute('translate','no');label.textContent=text(type+'系野生區',(dexTypeEnglish[typeAtlas.indexOf(type)]??type)+' Wild Area');}
    }
  }
  const oldResupply=showStageResupply;
  showStageResupply=function(run){resupplyRun=run;fit();const promise=oldResupply(run);localizeAreas();return promise;};
  addEventListener('slot-language-changed',()=>{if(byId('stageResupply').open)localizeAreas();});
  byId('stageResupply').addEventListener('click',event=>{
    const button=event.target.closest('[data-supply]');if(!button)return;
    queueMicrotask(()=>{if(resupplyRun?.resupplyClaimStage!==resupplyRun?.stage)return;for(const node of byId('resupplySupply').querySelectorAll('[data-supply]'))node.classList.toggle('ui091-claimed',node.dataset.supply===button.dataset.supply);});
  });
  globalThis.ui091Battle={version:'0.9.1',nativeFillBounds:[[6,16,99,99],[375,16,99,99]],fit};
};

