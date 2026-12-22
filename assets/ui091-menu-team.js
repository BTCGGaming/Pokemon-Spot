/* Uses live game data and the existing account, setup and detail event handlers. */
globalThis.installUi091MenuTeam=function(){
 'use strict';
 if(globalThis.ui091MenuTeam)return;
 const art='./assets/ui091-menu-team/',roman=['I','II','III','IV','V','VI','VII','VIII','IX'];
 const text=(zh,en)=>musicLabel(zh,en),esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const icon=(key,cls='')=>'<img class="'+cls+'" src="'+art+'normalized-'+key+'.svg" alt="">';
 const canStart=mon=>Boolean(mon&&!mon.previewOnly&&mon.id!==800&&mon.id!==2658&&profile.unlocked.includes(mon.id)&&baseSpeciesId(mon.id)===mon.id);
 let movePage=0,chosenMove=0,evolutionPage=0,lastDetailId=null,lastEvolutionRoot=null,menuReady=false,catalogFirstChild=null,menuRotateHint=false;
 function allowedAbility(id,value){const pool=speciesAbilities[id];return Number.isInteger(value)&&value>0&&isSpeciesAbilityChoice(id,value)&&[...pool.common,pool.hidden,...unlockedSpeciesAbilities(id),signatureAbilities.get(id)].includes(value);}
 function resolveSetupAbility(id,traits={}){
  const pool=speciesAbilities[id],signature=signatureAbilities.get(id),unlocked=unlockedSpeciesAbilities(id),baseline=pool.common[0],pref=profile.teamPreferences[id]??{};
  const permitted=value=>allowedAbility(id,value)&&(value===baseline||value===signature||unlocked.includes(value));
  if(permitted(traits.abilitySlot))return normalizeSpeciesAbility(id,traits.abilitySlot);
  if(permitted(pref.abilitySlot))return normalizeSpeciesAbility(id,pref.abilitySlot);
  const custom=traits.abilityCustomized??pref.abilityCustomized;
  if(signature&&!custom)return signature;
  return pool.common.find(value=>unlocked.includes(value))??(unlocked.includes(pool.hidden)?pool.hidden:null)??baseline;
 }
 function fillNewSetupAbilities(){
  for(let i=0;i<selectedTeam.length;i++){
   const id=selectedTeam[i],traits=globalThis.alolaRules?.setupTraits(i,id)??selectedTraits.get(id);
   if(traits)traits.abilitySlot=resolveSetupAbility(id,traits);
   else selectedTraits.set(id,{abilitySlot:resolveSetupAbility(id)});
  }
 }
 const previousStart=startBattle;
 startBattle=function(region='national'){
  // This path creates a new party from setup. Existing runs, resets, next stages,
  // wild Pokémon and eggs never pass through this setup-only resolver.
  if(mode==='formal'&&!$('setup').hidden&&!rolling&&selectedTypes.length===2&&(region==='national'||nationalRegions.includes(region)))fillNewSetupAbilities();
  return previousStart.apply(this,arguments);
 };
 function menuButton(button,key,label){
  if(!button)return;
  if(!button.querySelector('.ui091-menu-icon'))button.innerHTML='<span class="ui091-menu-icon">'+icon(key)+'</span><span class="ui091-menu-label"></span>';
  button.querySelector('.ui091-menu-label').textContent=label;
 }
 function paintMusicToggle(){
  const button=$('musicToggle');if(!button)return;
  // Preserve the native translated On/Off/Retry label, title and aria state.
  const label=button.textContent;
  button.innerHTML=icon(settings.musicPaused?'speaker-off':'speaker','ui091-tool-icon')+'<span>'+esc(label)+'</span>';
 }
 function syncMobileMenu(){
  const menu=$('menu'),fullscreen=menu.querySelector('.mobile-fullscreen-control');
  // Retain the original fullscreen action while giving it a real canvas box.
  // A display:contents parent cannot position the old floating control safely.
  if(fullscreen){fullscreen.classList.add('ui091-menu-fullscreen');if(fullscreen.parentElement!==menu)menu.append(fullscreen);}
  const portrait=matchMedia('(pointer:coarse)').matches&&innerWidth<innerHeight&&!menu.hidden;
  if(portrait){showMobileFullscreenHelp(true);menuRotateHint=true;}
  else if(menuRotateHint){if($('mobileFullscreenStatus'))$('mobileFullscreenStatus').hidden=true;menuRotateHint=false;}
 }
 function updateMenu(){
  const menu=$('menu');if(!menuReady)return;
  for(const[id,key,zh,en]of [['trialMode','exp-share','新手教學','Tutorial'],['formalMode','poke-ball','開始遊戲','Start Game'],['continueMode','map','繼續遊戲','Continue'],['shopMode','voucher','商店','Shop'],['upgradeMode','rare-candy','強化','Upgrades'],['collectionMode','pokedex','圖鑑','Pokédex']])menuButton($(id),key,text(zh,en));
  $('ui091MenuHeadingLabel').textContent=text('選單','Menu');
  $('ui091MenuHelp').textContent=text('帶著夥伴，前往下一段冒險。','Take your partners on a new adventure.');
  const tools=$('ui091MenuTools');
  for(const[id,key,zh,en]of [['changelogOpen','mail','更新日誌','Changelog'],['settingsOpen','gear','設定','Settings']]){
   const b=$(id);if(!b)continue;if(b.parentElement!==tools)tools.append(b);
   b.innerHTML=icon(key,'ui091-tool-icon')+'<span>'+text(zh,en)+'</span>';
  }
  const account=$('accountOpen'),language=$('accountLanguage');
  if(account&&account.parentElement!==tools)tools.insertBefore(account,$('musicToggle'));
  for(const id of ['changelogOpen','accountOpen','musicToggle','settingsOpen'])if($(id))tools.append($(id));
  if(language&&language.parentElement!==menu)menu.append(language);
  paintMusicToggle();
  syncMobileMenu();
 }
 function ensureMenu(){
  if(!menuReady){
   const menu=$('menu'),window=document.createElement('section');window.className='ui091-menu-window';
   window.innerHTML='<header class="ui091-menu-heading">'+icon('poke-ball')+'<span id="ui091MenuHeadingLabel"></span></header><div class="ui091-menu-grid"></div><div class="ui091-menu-help" id="ui091MenuHelp"></div>';
   const grid=window.querySelector('.ui091-menu-grid');for(const id of ['trialMode','formalMode','continueMode','shopMode','upgradeMode','collectionMode'])grid.append($(id));
   const tools=document.createElement('div');tools.id='ui091MenuTools';tools.className='ui091-menu-tools';menu.append(window,tools);menu.classList.add('ui091-menu');menuReady=true;
  }
  updateMenu();
 }
 function setupShell(){
  const setup=$('setup');setup.classList.add('ui091-team');
  const heading=document.createElement('header');heading.className='ui091-team-heading';heading.append($('setupTitle'),setup.querySelector('.home'));setup.prepend(heading);
  const catalog=document.createElement('section');catalog.className='ui091-catalog';catalog.innerHTML='<header class="ui091-catalog-heading"><span id="ui091CatalogTitle"></span><small id="ui091CatalogCount"></small></header>';catalog.append($('teamCards'));$('partySetup').prepend(catalog);
  const generations=document.createElement('nav');generations.id='ui091-generations';generations.setAttribute('aria-label',text('世代選擇','Generation'));generations.innerHTML=roman.map((r,i)=>'<button type="button" data-ui091-generation="'+i+'" title="'+esc(regions[i]??r)+'">'+r+(!globalThis.paldeaPreviewRules?.regionOpen(i)?' ▫':'')+'</button>').join('');$('partySetup').append(generations);
  generations.onclick=e=>{const b=e.target.closest('[data-ui091-generation]');if(!b)return;dexRegion=Number(b.dataset.ui091Generation);$('teamCards').dataset.ui091Key='';$('teamCards').scrollTop=0;renderSetup();};
  // Unavailable forms remain inspectable but can never reach the native add handler.
  $('teamCards').addEventListener('click',e=>{const b=e.target.closest('[data-member]');if(!b)return;const mon=speciesById(+b.dataset.member);if(!canStart(mon)&&!promotionDraft){e.preventDefault();e.stopImmediatePropagation();showTeamMember(+b.dataset.member,'moves');}},true);
 }
 function browserEntries(){
  const entries=globalThis.paldeaPreviewRules?.dexEntries(dexRegion,false)??species;
  return entries.filter(mon=>mon.id!==800&&mon.id!==2658&&(!globalThis.paldeaPreviewRules||paldeaPreviewRules.inRegion(mon,dexRegion))&&(!ownedDexOnly||canStart(mon))&&matchesDexTypes(teamForms.catalog(mon),teamDexTypes)&&(!setupFavoritesOnly||profile.favorites.includes(mon.id)));
 }
 function decorateSetup(){
  if($('partySetup').hidden)return;
  // Team selection only changes the pressed state. Rebuilding the catalogue
  // here detached every sprite and restarted lazy artwork loading on each click.
  const entries=browserEntries(),cards=$('teamCards'),key=JSON.stringify([settings.language,mode,teamForms.signature(),Boolean(promotionDraft),dexRegion,ownedDexOnly,setupFavoritesOnly,[...teamDexTypes],profile.caught,profile.unlocked,profile.seen,profile.shinyUnlocked,profile.shinyUnlocked.map(id=>[id,profile.teamPreferences[id]?.shiny]),profile.favorites]);
  if(cards.dataset.ui091Key!==key||cards.firstChild!==catalogFirstChild){
   const y=cards.scrollTop;cards.innerHTML=entries.map(mon=>{
    const actual=speciesById(mon.id)??mon,legal=canStart(actual)||Boolean(promotionDraft&&!mon.previewOnly),caught=profile.caught.includes(mon.id),seen=profile.seen.includes(mon.id);
    let html=card(teamForms.catalog(mon),'member',selectedTeam.includes(mon.id),!legal,seen,caught);
    // Retain a readable preview card while the capture listener prevents adding it.
    if(!legal&&!mon.previewOnly)html=html.replace(/\sdisabled(?=[\s>])/,' aria-disabled="true"');
    return html;
   }).join('')||'<p class="empty-region">'+text('沒有符合條件的寶可夢。','No matching Pokémon.')+'</p>';
   cards.dataset.ui091Key=key;catalogFirstChild=cards.firstChild;cards.scrollTop=y;observeDexArtwork(cards);
   cards.querySelectorAll('.dex-caught-ball').forEach(img=>img.src=art+'caught-ball.svg');
  }
  for(const button of cards.querySelectorAll('[data-member]')){
   const pressed=String(selectedTeam.includes(Number(button.dataset.member)));
   if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
  }
  $('ui091CatalogTitle').textContent=text('寶可夢圖鑑','Pokémon')+' · '+roman[dexRegion];$('ui091CatalogCount').textContent=text(entries.length+' 隻',entries.length+' Pokémon');
  $('ui091-generations').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===dexRegion));b.title=text(regions[i]??roman[i],englishRegions[i]??roman[i])+(!globalThis.paldeaPreviewRules?.regionOpen(i)?text(' · 尚未開放',' · Coming later'):'');});
  const opts=$('teamSelection').querySelector('.team-slot-options');
  if(opts){
   opts.querySelector('[data-team-option="ability"]')?.remove();
   let iv=opts.querySelector('[data-team-option="iv"]')??opts.querySelector('[data-ui091-iv]');if(!iv){iv=document.createElement('button');iv.type='button';iv.dataset.ui091Iv='';iv.dataset.teamOption='iv';opts.prepend(iv);}iv.textContent=text('個體值','IVs');iv.title=text('進化鏈最佳個體值','Best family IVs');
   const order=[iv,opts.querySelector('[data-team-option="nature"]'),opts.querySelector('[data-team-option="moves"]'),opts.querySelector('[data-team-option="shiny"]'),opts.querySelector('[data-owned-filter="yes"]'),opts.querySelector('[data-owned-filter="no"]'),opts.querySelector('[data-favorite-filter]')];order.filter(Boolean).forEach(b=>opts.append(b));
  }
  $('teamSelection').querySelectorAll('[data-individual-slot]').forEach(b=>{if(b.querySelector('.ui091-slot-name'))return;const n=document.createElement('small');n.className='ui091-slot-name';n.textContent=displayPokemon(speciesById(+b.dataset.configure));b.append(n);});
  $('startBattle').textContent=promotionDraft?text('自訂圖案','Customize Symbols'):mode==='trial'?text('開始教學','Start Tutorial'):text('選擇模式','Choose Mode');
  $('setupFilterTitle').textContent=text('屬性 · 可複選','Types · multiple');
  // The native renderer may overwrite type labels when the language changes.
  $('typeChoices').querySelectorAll('[data-type]').forEach(b=>{b.innerHTML=typeIcon(b.dataset.type)+'<span>'+dexTypeName(b.dataset.type)+'</span>';});
 }
 function detailShell(){
  const dialog=$('teamMemberDialog');dialog.classList.add('ui091-detail');
  const heading=document.createElement('header');heading.className='ui091-detail-heading';heading.append($('teamMemberTitle'));heading.insertAdjacentHTML('beforeend','<small id="ui091DetailNumber"></small>');
  const body=document.createElement('div');body.className='ui091-detail-body';body.innerHTML='<aside class="ui091-profile"><div class="ui091-profile-portrait"><img id="ui091DetailPortrait" alt=""></div><div class="ui091-profile-types" id="ui091DetailTypes"></div><div class="ui091-evolutions" id="ui091DetailEvolutions"></div><p class="ui091-evolution-note" id="ui091EvolutionNote"></p></aside>';body.append($('teamMemberDetails'));
  const footer=document.createElement('footer');footer.className='ui091-detail-footer';footer.innerHTML='<p id="ui091DetailHelp"></p>';footer.append(dialog.querySelector('form'));
  dialog.prepend(heading);dialog.append(body,footer);
  const iv=document.createElement('button');iv.type='button';iv.className='ui091-iv-tab';iv.dataset.memberTab='iv';iv.innerHTML=text('個體值','IVs');$('teamMemberTabs').prepend(iv);
  $('teamMemberDetails').addEventListener('click',e=>{
   const page=e.target.closest('[data-ui091-move-page]'),move=e.target.closest('[data-ui091-move]');
   if(page){e.preventDefault();e.stopImmediatePropagation();movePage+=Number(page.dataset.ui091MovePage);chosenMove=movePage*8;renderTeamMember();}
   else if(move){e.preventDefault();e.stopImmediatePropagation();chosenMove=Number(move.dataset.ui091Move);renderTeamMember();}
  },true);
  $('ui091DetailEvolutions').onclick=e=>{const b=e.target.closest('[data-ui091-evolution]');if(!b)return;memberEvolutionPath.push(+b.dataset.ui091Evolution);renderTeamMember();};
  $('ui091EvolutionNote').onclick=e=>{const b=e.target.closest('[data-ui091-evolution-page]');if(!b||b.disabled)return;evolutionPage+=Number(b.dataset.ui091EvolutionPage);renderTeamMember();};
 }
 function fitDetail(){const d=$('teamMemberDialog');if(!d.open)return;const v=visualViewport,w=Math.min(innerWidth,v?.width??innerWidth),h=Math.min(innerHeight,v?.height??innerHeight);d.style.setProperty('--ui091-detail-scale',Math.min(1,(w-20)/1200,(h-20)/704));}
 function fitDescription(){for(const node of $('teamMemberDetails').querySelectorAll('.ui091-desc')){const p=node.querySelector('p');if(!p)continue;let font=parseFloat(getComputedStyle(p).fontSize);while(node.scrollHeight>node.clientHeight+1&&font>12){font-=.5;p.style.fontSize=font+'px';}}}
 function pageTitle(title,note=''){return'<header class="ui091-page-title"><span>'+title+'</span><small>'+esc(note)+'</small></header>';}
 function detailContent(){
  const root=configuringMember,id=memberEvolutionPath.at(-1)??root,mon=speciesById(id);if(!mon)return;
  if(lastDetailId!==id){movePage=0;chosenMove=0;lastDetailId=id;}
  if(lastEvolutionRoot!==root){evolutionPage=0;lastEvolutionRoot=root;}
  const readonly=musicScreen==='collectionScreen'||id!==root||(!canStart(speciesById(root))&&!promotionDraft),traits=(musicScreen==='collectionScreen'?profile.teamPreferences[root]:selectedTraits.get(root))??{},family=baseSpeciesId(root),known=profile.traitUnlocks[musicScreen==='collectionScreen'?family:root]??{natures:[],abilities:[]};
  const shiny=musicScreen==='collectionScreen'?profile.shinyUnlocked.includes(family):selectedShiny.has(root),details=$('teamMemberDetails');
  const spec=teamForms.families.get(id);
  const previewSpecies=memberTab==='shiny'&&spec?speciesById(spec.target):mon;
  const detailPreview=teamForms.preview(previewSpecies,traits,shiny);
  $('ui091DetailNumber').textContent='NO. '+String(id>=2000?id%1000:id).padStart(3,'0');$('ui091DetailPortrait').src=sprite(detailPreview);$('ui091DetailTypes').innerHTML=detailPreview.type.map(t=>'<span>'+typeIcon(t)+esc(dexTypeName(t))+'</span>').join('');
  const branchIds=[root,...(speciesById(root)?.evol??[]).map(e=>e[0])].filter((v,i,a)=>speciesById(v)&&a.indexOf(v)===i);
  const evolutionPages=Math.max(1,Math.ceil(branchIds.length/3));evolutionPage=Math.max(0,Math.min(evolutionPage,evolutionPages-1));
  $('ui091DetailEvolutions').innerHTML=branchIds.slice(evolutionPage*3,evolutionPage*3+3).map(next=>'<button type="button" data-ui091-evolution="'+next+'" '+(next===id?'disabled':'')+'><img src="'+sprite(teamForms.preview(speciesById(next),traits,shiny))+'" alt=""><span>'+esc(displayPokemon(speciesById(next)))+'</span></button>').join('');
  const evolutionCaption=id!==root?'<button type="button" id="ui091EvolutionBack">'+text('返回初始型態','Back to initial form')+'</button>':text('進化型態','Evolution forms');
  $('ui091EvolutionNote').innerHTML=evolutionPages>1?'<button type="button" data-ui091-evolution-page="-1" aria-label="'+esc(text('上一組進化型態','Previous evolution forms'))+'" '+(!evolutionPage?'disabled':'')+'>‹</button><span>'+evolutionCaption+'<small> '+(evolutionPage+1)+' / '+evolutionPages+'</small></span><button type="button" data-ui091-evolution-page="1" aria-label="'+esc(text('下一組進化型態','Next evolution forms'))+'" '+(evolutionPage===evolutionPages-1?'disabled':'')+'>›</button>':evolutionCaption;
  $('ui091EvolutionBack')?.addEventListener('click',()=>{memberEvolutionPath=[];renderTeamMember();});
  let help='';
  if(memberTab==='iv'){
   details.innerHTML=individualValues.panel(individualValues.best(id));help=text('開局隊伍使用這組進化鏈最佳值。','Your starting party uses these best family IVs.');
  }else if(memberTab==='ability'){
   const pool=speciesAbilities[id],unlocked=unlockedSpeciesAbilities(id,musicScreen==='collectionScreen'?family:root),baseline=resolveSetupAbility(id,traits),signature=signatureAbilities.get(id),options=[...new Set([...pool.common,...(pool.hidden?[pool.hidden]:[]),...unlocked,...(signature?[signature]:[])])].filter(a=>a&&isSpeciesAbilityChoice(id,a));
   details.innerHTML='<section class="ui091-detail-page ui091-ability-page">'+pageTitle(text('特性選擇','Ability'),readonly?text('查看特性','View abilities'):text('選擇開局使用的特性','Choose a starting ability'))+'<div class="ui091-abilities">'+options.map(a=>{const locked=readonly||(!unlocked.includes(a)&&a!==baseline);return'<button type="button" class="ui091-ability" data-ability-option="'+a+'" aria-disabled="'+locked+'" aria-pressed="'+(a===baseline)+'"><span>'+esc(displayAbility(a))+'</span><small>'+esc(a===signature?text('專屬','Signature'):locked?text('未解鎖','Locked'):a===pool.hidden?text('隱藏','Hidden'):'')+'</small></button>';}).join('')+'</div><section id="abilityBagDesc" class="ui091-desc">'+abilityBagDescription(baseline,readonly,false)+'</section></section>';
   help=text('已選擇：','Selected: ')+displayAbility(baseline);
  }else if(memberTab==='shiny'&&spec){
   const view=teamForms.display(mon,traits,shiny,{readonly,available:profile.shinyUnlocked.includes(family)});
   details.innerHTML=view.html;help=view.help;
  }else if(memberTab==='shiny'){
   const available=profile.shinyUnlocked.includes(family),versions=[false,true];details.innerHTML='<section class="ui091-detail-page ui091-shiny-page">'+pageTitle(text('色違收藏','Shiny collection'),text('可選配色 '+(available?2:1)+' 種',(available?2:1)+' available colors'))+'<div class="ui091-shiny-cards">'+Array.from({length:8},(_,i)=>{if(i>=2)return'<div class="ui091-shiny-card ui091-color-closed" aria-disabled="true"><span aria-hidden="true">♙</span><strong>'+text('未開放','Unavailable')+'</strong></div>';const variant=versions[i],locked=variant&&!available,label=text(variant?'色違':'普通',variant?'Shiny':'Normal');return'<button type="button" class="ui091-shiny-card" data-shiny-version="'+(variant?'shiny':'normal')+'" '+(readonly||locked?'disabled':'')+' aria-pressed="'+(shiny===variant&&!locked)+'"><img src="'+sprite({...mon,shiny:variant&&!locked})+'" alt=""><strong>'+label+'</strong><small>'+text(locked?'未解鎖':shiny===variant?'使用中':'可使用',locked?'Locked':shiny===variant?'In use':'Available')+'</small></button>';}).join('')+'</div><p class="ui091-detail-note">'+text('選擇上場時使用的配色。','Choose your color for battle.')+'</p></section>';help=text('目前配色：','Current color: ')+text(shiny?'色違':'普通',shiny?'Shiny':'Normal');
  }else if(memberTab==='nature'){
   const chosen=traits.natureId??0,choices=[0,...Object.keys(natures).map(Number).filter(Boolean)];details.innerHTML='<section class="ui091-detail-page ui091-natures-page">'+pageTitle(text('性格選擇','Nature'),text('未解鎖項目暫不可選','Locked natures cannot be selected'))+'<div class="ui091-natures">'+choices.map(value=>{const n=natures[value],unlocked=!value||known.natures.includes(value),effect=!n?text('出場時隨機','Random on entry'):n.up===n.down?text('能力無變化','No stat changes'):'＋'+text(statNames[n.up],['HP','Attack','Defense','Sp. Atk','Sp. Def','Speed'][n.up])+' ／ −'+text(statNames[n.down],['HP','Attack','Defense','Sp. Atk','Sp. Def','Speed'][n.down]);return'<button type="button" class="ui091-nature" data-member-nature="'+value+'" aria-pressed="'+(value===chosen)+'" '+(readonly||!unlocked?'disabled':'')+'><strong>'+esc(n?musicLabel(n.name,englishNames.natures?.[value]??n.name):text('隨機','Random'))+'</strong><small>'+esc(effect)+'</small></button>';}).join('')+'</div><p class="ui091-detail-note">'+text('收服不同性格的寶可夢後解鎖。','Catch Pokémon to unlock their natures.')+'</p></section>';help=text('已選擇：','Selected: ')+natureLabel(chosen);
  }else{
   const all=learnsets[id]??[],pages=Math.max(1,Math.ceil(all.length/8));movePage=Math.max(0,Math.min(movePage,pages-1));chosenMove=Math.max(0,Math.min(chosenMove,all.length-1));const entry=all[chosenMove],name=entry?.[1],skill=name&&skillDetails[name];
   details.innerHTML='<section class="ui091-detail-page ui091-moves-page">'+pageTitle(text('升等招式','Level-up moves'),text(all.length+' 個技能',all.length+' moves'))+'<div class="ui091-moves">'+all.slice(movePage*8,movePage*8+8).map(([level,move],i)=>'<button type="button" class="ui091-move" data-ui091-move="'+(movePage*8+i)+'" aria-pressed="'+(movePage*8+i===chosenMove)+'"><small>Lv.'+level+'</small>'+typeIcon(skillDetails[move].type)+'<span>'+esc(displayMove(move))+'</span></button>').join('')+'</div><nav class="ui091-pager"><button type="button" data-ui091-move-page="-1" '+(!movePage?'disabled':'')+'>'+text('上一頁','Previous')+'</button><span>'+(movePage+1)+' / '+pages+'</span><button type="button" data-ui091-move-page="1" '+(movePage>=pages-1?'disabled':'')+'>'+text('下一頁','Next')+'</button></nav><section class="ui091-desc"><strong>'+esc(name?displayMove(name):text('沒有招式','No moves'))+(skill?' · '+esc(dexTypeName(skill.type))+' · '+esc(moveDamageCategory(skill)):'')+'</strong><p>'+esc(name?moveEffectText(name):'')+'</p></section></section>';help=skill?text('威力 ','Power ')+movePowerText(name,mon)+' · '+moveLineMinimum(name,mon)+text(' 條連線',' lines'):'';
  }
  $('ui091DetailHelp').textContent=help;
  $('teamMemberToggle').hidden=readonly;$('teamMemberToggle').disabled=readonly||selectedTeam.length>=6;$('teamMemberToggle').textContent=text('加入隊伍','Add to team');
  const iv=$('teamMemberTabs').querySelector('.ui091-iv-tab');iv.innerHTML=text('個體值','IVs');
  requestAnimationFrame(()=>{fitDetail();fitDescription();});
 }
 const priorMusicRefresh=refreshMusicToggle;refreshMusicToggle=function(){const result=priorMusicRefresh.apply(this,arguments);paintMusicToggle();return result;};
 const priorSettings=applySettings;applySettings=function(){const result=priorSettings.apply(this,arguments);updateMenu();return result;};
 setupShell();detailShell();ensureMenu();
 const priorSetup=renderSetup;renderSetup=function(){const result=priorSetup.apply(this,arguments);decorateSetup();return result;};
 const priorMember=renderTeamMember;renderTeamMember=function(){const result=priorMember.apply(this,arguments);detailContent();return result;};
 const priorRender=render;render=function(){const result=priorRender.apply(this,arguments);updateMenu();return result;};
 const priorPreview=previewAbilityOption;previewAbilityOption=function(e){priorPreview(e);requestAnimationFrame(fitDescription);};$('teamMemberDetails').onpointerover=previewAbilityOption;$('teamMemberDetails').onfocusin=previewAbilityOption;
 addEventListener('resize',()=>{fitDetail();syncMobileMenu();});visualViewport?.addEventListener('resize',fitDetail);
 addEventListener('slot-language-changed',()=>{updateMenu();if(!$('setup').hidden)renderSetup();if($('teamMemberDialog').open)renderTeamMember();});
 addEventListener('slot-account-state',ensureMenu);
 // player-account adds its real Google/language buttons just after game boot.
 setTimeout(ensureMenu,0);setTimeout(ensureMenu,100);
 globalThis.ui091MenuTeam={resolveSetupAbility,fillNewSetupAbilities,decorateSetup,detailContent,ensureMenu,canStart};
};
