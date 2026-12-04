/* Battle shortcuts and a read-only opponent inventory. No save schema changes. */
globalThis.installBattleInterface=function(){
'use strict';
if(globalThis.battleInterfaceRules)return;
const field=$('battleScreen').querySelector('.desktop');
let dexReturn=null;
const text=(zh,en)=>musicLabel(zh,en);
const escaped=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const local=value=>settings.language==='en'?(globalThis.gameEnglishText?.(value)??value):value;
const style=document.createElement('style');style.id='battle-interface-style';style.textContent=`
.nds #battleSwitch,.nds #opponentItemsButton{position:absolute;z-index:7;margin:0;padding:.12cqw .35cqw;background:#eee8ef;color:#242139;border:.16cqw solid #665a74;box-shadow:inset 0 0 0 .13cqw #fffbff;font-family:inherit;font-size:1.08cqw;line-height:1;white-space:nowrap;min-height:0;transform:none;border-radius:0}
.nds #battleSwitch{left:7.15%;top:38.65%;width:8.7%;height:3.35%}
.nds #opponentItemsButton{right:.9%;top:.7%;width:11.1%;height:3.9%}
.nds #enemyHeld{display:none}
.nds :is(#battleSwitch,#opponentItemsButton):disabled{opacity:.55;cursor:default}
.nds :is(#battleSwitch,#opponentItemsButton):active:not(:disabled){translate:0 .13cqw;filter:brightness(.85);box-shadow:inset .12cqw .12cqw .12cqw #665a74}
.nds :is(#battleSwitch,#opponentItemsButton):focus-visible{outline:.16cqw solid #ffd66c;outline-offset:.1cqw}
.nds #battleDexControl{position:absolute;z-index:7;left:8.05%;top:60%;width:4.1%;height:7.1%;margin:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;font-size:0;transform:none}
.nds #battleDexControl:hover:not(:disabled){background:#28432c14}
.nds #battleDexControl:active:not(:disabled){background:#28432c40;translate:0 .1cqw}
.nds #battleDexControl:focus-visible{outline:.18cqw solid #81748c;outline-offset:-.3cqw}
#opponentItemsDialog{width:84cqw;max-width:92vw;height:min(42cqw,88dvh);max-height:88dvh;box-sizing:border-box;padding:1.15cqw;border:.3cqw solid #51475f;border-radius:0;background:#e9e2c9;color:#253d35;box-shadow:inset 0 0 0 .2cqw #fff9df,.35cqw .35cqw #292336;font-family:inherit;font-size:1.25cqw;line-height:1.35;overflow:hidden}
#opponentItemsDialog[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:.6cqw}
#opponentItemsDialog::backdrop{background:#111628b8}
#opponentItemsDialog header{padding:.65cqw .8cqw;background:#244c42;color:#fff1c0;border:.17cqw solid #668774}
#opponentItemsDialog h2{margin:0;font-size:1.65cqw;line-height:1.2}
#opponentItemsDialog .opponent-item-owner{margin:.45cqw 0 0;font-size:1.1cqw}
#opponentItemsDialog .opponent-item-columns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.75cqw;align-items:start;overflow:auto;min-height:0;scrollbar-width:thin}
#opponentItemsDialog section{min-width:0;border:.15cqw solid #929875;background:#f7f3dd;padding:.55cqw}
#opponentItemsDialog h3{margin:0 0 .5cqw;padding-bottom:.4cqw;border-bottom:.13cqw solid #b6b99a;font-size:1.25cqw}
#opponentItemsDialog .opponent-item-row{display:grid;grid-template-columns:3.1cqw minmax(0,1fr);column-gap:.5cqw;padding:.6cqw 0;border-top:.1cqw solid #d2d0b8;break-inside:avoid}
#opponentItemsDialog .opponent-item-row:first-of-type{border-top:0}
#opponentItemsDialog .opponent-item-art{align-self:start;display:grid;place-items:center;width:3.1cqw;height:3.1cqw}
#opponentItemsDialog .opponent-item-art img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
#opponentItemsDialog .opponent-item-name{display:flex;align-items:baseline;justify-content:space-between;gap:.35cqw;font-size:1.16cqw;overflow-wrap:anywhere}
#opponentItemsDialog .opponent-item-name small{flex:none;font:inherit;color:#78542e;white-space:nowrap}
#opponentItemsDialog .opponent-item-description{margin:.3cqw 0 0;font-size:1.05cqw;line-height:1.45;overflow-wrap:anywhere}
#opponentItemsDialog .opponent-item-empty{margin:.5cqw 0;color:#6d7166;font-size:1.1cqw}
#opponentItemsDialog footer{display:flex;justify-content:flex-end;padding:.3cqw 0 .15cqw}
#opponentItemsDialog footer button{font:inherit;padding:.35cqw 1cqw;border:.17cqw solid #665a74;background:#eee8ef;color:#242139;box-shadow:inset 0 0 0 .13cqw #fffbff;min-height:0;border-radius:0}
`;
document.head.append(style);
function button(id,label,handler){const node=document.createElement('button');node.id=id;node.type='button';node.textContent=label;node.onclick=handler;field.append(node);return node;}
const switchButton=button('battleSwitch','',()=>{if(canBrowse()&&state.team.some((_,index)=>canSwap(index)))openPartySwitch();});
switchButton.setAttribute('aria-haspopup','dialog');switchButton.setAttribute('aria-controls','partyPicker');
const itemsButton=button('opponentItemsButton','',openOpponentItems);
itemsButton.setAttribute('aria-haspopup','dialog');itemsButton.setAttribute('aria-controls','opponentItemsDialog');
const dexButton=button('battleDexControl','',openBattleDex);
dexButton.setAttribute('aria-controls','collectionScreen');
const dialog=document.createElement('dialog');dialog.id='opponentItemsDialog';dialog.setAttribute('aria-labelledby','opponentItemsTitle');
dialog.innerHTML='<header><h2 id="opponentItemsTitle"></h2><p class="opponent-item-owner" id="opponentItemsOwner"></p></header><div id="opponentItemsBody" class="opponent-item-columns" tabindex="0" role="region"></div><footer><form method="dialog"><button type="submit" id="opponentItemsClose"></button></form></footer>';
document.body.append(dialog);
dialog.addEventListener('close',()=>{hideItemTip();if(!$('battleScreen').hidden)itemsButton.focus({preventScroll:true});});
dialog.addEventListener('keydown',event=>{
 if(event.target!==$('opponentItemsBody'))return;
 const body=event.target,key=event.code;
 if(!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(key))return;
 event.preventDefault();event.stopPropagation();
 if(key==='Home')body.scrollTop=0;else if(key==='End')body.scrollTop=body.scrollHeight;
 else body.scrollTop+=(key==='ArrowUp'||key==='PageUp'?-1:1)*(key.startsWith('Page')?body.clientHeight*.8:32);
});
function canBrowse(){return !rolling&&!$('battleScreen').hidden&&!state.result&&!document.querySelector('dialog[open]')&&$('levelStatsBox').hidden&&$('trainerIntroAdvance').hidden;}
// Show ownership, even if Magic Room, Unnerve, etc. temporarily suppress an item's effect.
function inventoryRows(run){
 const mon=run.enemy;if(!mon)return [];
 const ids=new Set([...Object.keys(run.enemyItems??{}),...Object.keys(run.enemyStolenItems??{}),...(mon.heldItem?[mon.heldItem]:[]),...(mon.enemyHpBoost?['hp-up']:[])]);
 const rows=[];
 if(mon.enemyBoosterCount>0)rows.push({id:'universal-booster',def:universalBooster,count:mon.enemyBoosterCount,category:'held'});
 for(const id of ids){
  const def=itemCatalog[id];
  const count=Math.max(0,run.enemyItems?.[id]??Number(mon.heldItem===id))+Math.max(0,run.enemyStolenItems?.[id]??0)+(id==='hp-up'?Math.max(0,mon.enemyHpBoost??0):0);
  if(!def||!count)continue;
  rows.push({id,def,count,category:isBattleBerry(id)?'berries':recoveryItem(id)?'recovery':'held'});
 }
 return rows;
}
function opponentDescription(id,def){
 if(id==='quick-claw')return text('每件使我方可拉霸次數減少 1 次。','Each copy reduces your spins before the opponent acts by 1.');
 if(typeItems[id])return text('每件使對手的'+typeItems[id][1]+'系招式威力提高 10%。',"Each copy boosts the opponent's "+dexTypeName(typeItems[id][1])+'-type moves by 10%.');
 if(healingBerries[id])return text('拉霸結算後，對手場上寶可夢低於 50% HP 時，自動消耗並恢復 '+Math.round(healingBerries[id][2]*100)+'% 最大 HP。每次最多觸發一種補血樹果，優先使用恢復量最高的樹果。',"After a spin, automatically consumed if the opponent's active Pokémon is below 50% HP, restoring "+Math.round(healingBerries[id][2]*100)+'% of maximum HP. Only one healing Berry activates per spin, prioritizing the largest heal.');
 if(id==='leftovers')return text('每次拉霸後，每件讓對手場上寶可夢恢復 5% 最大 HP。',"After each spin, each copy restores 5% of maximum HP to the opponent's active Pokémon.");
 if(id==='max-potion')return text('回滿對手一名存活寶可夢的 HP。使用後消耗。',"Fully restores a living Pokémon on the opponent's team. Consumed on use.");
 if(id==='full-heal')return text('解除對手一名存活寶可夢的異常狀態與混亂。使用後消耗。',"Cures status conditions and confusion for a living Pokémon on the opponent's team. Consumed on use.");
 const source=local((def.description??'').replace(' 也可從背包主動選擇隊員使用。',''));
 if(settings.language!=='en')return source.replaceAll('我方','對手').replace('在場隊員','持有者');
 return source.replace(/\byour\b/gi,"the opponent's")
  .replace(/\bthe active ally's\b/g,"the opponent's active Pokémon's")
  .replace(/\bevery ally's\b/g,"every opposing Pokémon's")
  .replace(/\ballied\b/g,'opposing').replace(/\bteammate\b/g,"Pokémon on the opponent's team");
}
function paintOpponentItems(){
 $('opponentItemsTitle').textContent=text('對手持有道具',"Opponent's Items");
 $('opponentItemsOwner').textContent=text('目前對手：','Current opponent: ')+displayPokemon(state.enemy);
 $('opponentItemsClose').textContent=text('關閉視窗','Close');
 $('opponentItemsBody').setAttribute('aria-label',text('道具清單','Item list'));
 const rows=inventoryRows(state);
 $('opponentItemsBody').innerHTML=[['held','持有道具','Held Items'],['berries','樹果','Berries'],['recovery','回復補品','Recovery Items']].map(([key,zh,en])=>{
  const items=rows.filter(row=>row.category===key);
  return '<section><h3>'+escaped(text(zh,en))+'</h3>'+ (items.length?items.map(({id,def,count})=>{
   const description=opponentDescription(id,def);
   return '<article class="opponent-item-row" data-opponent-item="'+escaped(id)+'"><div class="opponent-item-art" aria-hidden="true">'+itemArt(def.sprite)+'</div><div><strong class="opponent-item-name"><span>'+escaped(local(def.name))+'</span><small>×'+count+'</small></strong><p class="opponent-item-description">'+escaped(description)+'</p></div></article>';
  }).join(''):'<p class="opponent-item-empty">'+escaped(text('沒有持有','None'))+'</p>')+'</section>';
 }).join('');
}
function openOpponentItems(){if(!canBrowse())return;hideItemTip();paintOpponentItems();dialog.showModal();$('opponentItemsClose').focus({preventScroll:true});}
function openBattleDex(){
 if(!canBrowse())return;
 dexReturn={run:state,lower:lowerMode,logOpen:!$('log').hidden};
 hideItemTip();renderCollection();screen('collectionScreen');paintDexBack();$('collectionBack').focus({preventScroll:true});
}
function paintDexBack(){if(dexReturn&&$('collectionBack').textContent!==text('返回對戰','Back to battle'))$('collectionBack').textContent=text('返回對戰','Back to battle');}
function returnToBattle(){
 const prior=dexReturn;dexReturn=null;
 if(!prior||prior.run!==state){screen('menu');return;}
 screen('battleScreen');syncKantoMusic();render(false);
 if(prior.lower)setLowerPanel(prior.lower);
 if(prior.logOpen){$('log').hidden=false;$('logControl').setAttribute('aria-expanded','true');renderLog();}
 dexButton.focus({preventScroll:true});
}
function refreshControls(){
 for(const [node,label]of [[switchButton,text('更換寶可夢','Switch Pokémon')],[itemsButton,text('對手持有道具',"Opponent's Items")],[dexButton,text('圖鑑','Pokédex')]]){
  if(node.textContent!==label)node.textContent=label;
  const title=node===dexButton?text('開啟圖鑑','Open Pokédex'):label;
  if(node.title!==title)node.title=title;
 }
 const dexLabel=text('開啟圖鑑','Open Pokédex');if(dexButton.getAttribute('aria-label')!==dexLabel)dexButton.setAttribute('aria-label',dexLabel);
 if(!state)return;
 const blocked=rolling||Boolean(state.result)||!$('levelStatsBox').hidden||!$('trainerIntroAdvance').hidden;
 switchButton.disabled=blocked||!state.team.some((_,index)=>canSwap(index));
 itemsButton.disabled=blocked;dexButton.disabled=blocked;
 paintDexBack();
}
const priorRender=render;render=function(...args){const result=priorRender.apply(this,args);refreshControls();return result;};
const priorCollection=renderCollection;renderCollection=function(...args){const result=priorCollection.apply(this,args);paintDexBack();return result;};
const priorBack=$('collectionBack').onclick;$('collectionBack').onclick=function(...args){if(dexReturn)return returnToBattle();return priorBack?.apply(this,args);};
const priorScreen=screen;screen=function(id,...args){if(!['collectionScreen','battleScreen'].includes(id))dexReturn=null;return priorScreen.call(this,id,...args);};
const priorSettings=applySettings;applySettings=function(...args){const result=priorSettings.apply(this,args);refreshControls();if(dialog.open)paintOpponentItems();return result;};
battleDirections.ArrowUp='battleDexControl';
document.addEventListener('keydown',event=>{if(event.code==='Escape'&&dexReturn&&musicScreen==='collectionScreen'&&!document.querySelector('dialog[open]')){event.preventDefault();returnToBattle();}});
globalThis.battleInterfaceRules={inventoryRows,openBattleDex,openOpponentItems,refreshControls,version:'20261202-1'};
refreshControls();
};
