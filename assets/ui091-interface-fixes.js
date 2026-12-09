/* Shared live settings and the remaining charcoal interface surfaces. */
globalThis.installUi091InterfaceFixes=function(){
 'use strict';
 if(globalThis.ui091InterfaceFixes)return;
 const el=id=>document.getElementById(id),text=(zh,en)=>musicLabel(zh,en);
 for(const id of ['wheelPicker','opponentItemsDialog','reelInfoDialog','hotkeyDialog','saveDialog','surrenderDialog'])el(id)?.classList.add('ui091-interface');
 // The static stylesheet aliases the main-settings rules for this dialog.
 // No CSSOM access is needed, so the same theme also works from file://.
 const settingsDialog=el('settingsDialog'),pause=el('battlePause'),original=[...pause.children],pauseFooter=pause.querySelector('footer'),settingsFooter=settingsDialog.querySelector('.settings-footer');
 const common=[...settingsDialog.children],pauseActions=[el('pauseSurrender'),el('pauseHome')],nativeShow=pause.showModal;
 let mounted=false;
 for(const node of original)node.classList.add('ui091-pause-original');
 pause.classList.add('ui091-settings');
 // Keep the native checkbox and its existing save handler available in both
 // settings views. Other original pause inputs stay in the DOM for native sync.
 const mute=el('pauseMuteClick'),muteRow=document.createElement('div'),muteLabel=document.createElement('label');
 muteRow.className='settings-row ui091-mute-row';muteLabel.htmlFor=mute.id;muteRow.append(muteLabel,mute);settingsDialog.querySelector('.settings-group').append(muteRow);
 const fullscreen=pause.querySelector('.mobile-fullscreen-control');if(fullscreen)fullscreen.classList.add('ui091-pause-fullscreen');
 function paintContext(){
  muteLabel.textContent=text('關閉按鍵音效','Mute button sounds');
  el('settingsClose').textContent=mounted?text('繼續對戰','Resume'):text('關閉','Close');
  pauseActions.forEach(button=>button.classList.add('btn'));
 }
 function restore(){
  if(!mounted||pause.open)return;
  for(const node of common)settingsDialog.append(node);
  for(const node of pauseActions)pauseFooter.prepend(node);
  if(fullscreen)pause.querySelector('.pause-options').append(fullscreen);
  pause.setAttribute('aria-labelledby','pauseTitle');mounted=false;paintContext();
 }
 function mount(){
  if(mounted)return;
  if(settingsDialog.open)settingsDialog.close();
  for(const node of common)pause.append(node);
  for(const node of pauseActions)settingsFooter.insertBefore(node,el('settingsClose'));
  if(fullscreen)settingsFooter.insertBefore(fullscreen,el('settingsClose'));
  pause.setAttribute('aria-labelledby','settingsTitle');mounted=true;paintContext();
 }
 pause.showModal=function(){mount();try{return nativeShow.call(this);}catch(error){restore();throw error;}};
 pause.addEventListener('close',restore);
 const nativeApply=applySettings;applySettings=function(){const result=nativeApply.apply(this,arguments);paintContext();return result;};
 const nativeReel=el('reelInfo').onclick;
 el('reelInfo').onclick=function(){
  const result=nativeReel.apply(this,arguments),counts={};for(const type of state.reels.flat())counts[type]=(counts[type]??0)+1;
  const total=Object.values(counts).reduce((sum,n)=>sum+n,0);
  el('reelInfoCounts').innerHTML=Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([type,count])=>'<span class="ui091-library-type">'+typeIcon(type)+'<strong>'+(type===wildReelType?text('萬能','Wild'):dexTypeName(type))+'</strong><small>× '+count+' · '+(100*count/total).toFixed(1)+'%</small></span>').join('');
  el('reelInfoDialog').querySelector('form button').textContent=text('關閉','Close');return result;
 };
 addEventListener('slot-language-changed',paintContext);
 paintContext();globalThis.ui091InterfaceFixes={version:'0.9.1',settingsMounted:()=>mounted,refresh:paintContext};
};
