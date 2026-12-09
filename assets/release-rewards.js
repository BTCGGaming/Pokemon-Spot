/* Version rewards share a single wallet commit with their once-only receipt. */
globalThis.installReleaseRewards=function(){
'use strict';
if(globalThis.releaseRewards)return;
const version='0.9.0',walletLock='poke-slot-wallet-v1';
const text=(zh,en)=>musicLabel(zh,en);
let busy=false,lastError='';
const confirmedReceipts=new Set();
const sync=()=>slotAccount.getSyncState?.()??null;
const receipt=wallet=>wallet.releaseRewards?.[version]??null;
function currentWallet(){
 const saved=slotAccount.getItem(walletKey);
 if(saved===null)return readWallet();
 const wallet=JSON.parse(saved);
 if(!wallet||!Number.isSafeInteger(wallet.gold)||wallet.gold<0||!wallet.upgrades||!wallet.settled)throw new Error(text('無法安全讀取錢包，請先確認存檔。','The wallet could not be read safely. Check your save first.'));
 return wallet;
}
function confirmed(entry,state){
 if(!entry||!state)return false;
 const key=JSON.stringify([state.mode,state.accountId??null,entry.claimId??null,entry.claimedAt??null]);
 // An unrelated pending settings/profile save cannot make an already-confirmed
 // reward appear unclaimed. A new receipt still waits for its own revision.
 if(confirmedReceipts.has(key))return true;
 const savedAccountReceipt=state.mode==='account'&&entry.mode==='account'&&Number.isSafeInteger(entry.requiredRevision)&&state.revision>=entry.requiredRevision;
 const done=savedAccountReceipt||!state.blocked&&!state.unsavedKeys?.includes(walletKey)&&(state.mode==='guest'||!state.pending&&(entry.mode!=='account'||Number.isSafeInteger(entry.requiredRevision)&&state.revision>=entry.requiredRevision));
 if(done)confirmedReceipts.add(key);
 return done;
}
function rows(){return [...$('changelogEntries').querySelectorAll('[data-release-reward]')];}
function refresh(){
 const state=sync();let wallet=walletFallback;
 if(!(state?.mode==='guest'&&state.blocked))try{wallet=currentWallet();}catch{}
 const entry=receipt(wallet),done=confirmed(entry,state);
 for(const row of rows()){
  const button=row.querySelector('button'),status=row.querySelector('[role="status"]');
  button.disabled=busy||Boolean(entry);
  button.textContent=busy?text('領取中…','Claiming…'):done?text('已領取獎勵','Reward claimed'):entry?text('領取紀錄儲存中…','Saving claim…'):text('領取獎勵','Claim reward');
  status.textContent=done?'':lastError||(entry?text('此裝置已記錄領取，完成儲存／帳號同步後即可確認。請勿重複領取。','This device has recorded the claim. Finish saving or account sync to confirm it.'): '');
 }
 if(typeof refreshReleaseBadge==='function')refreshReleaseBadge();
}
function storeWallet(wallet){
 const value=JSON.stringify(wallet);
 try{
  slotAccount.setItem(walletKey,value);walletFallback=wallet;walletStorageAvailable=true;
 }catch(error){
  // The adapter retains failed writes for retry. Keep the same receipt in the
  // in-memory wallet too, so a storage failure cannot offer another reward.
  try{if(slotAccount.getItem(walletKey)===value){walletFallback=wallet;walletStorageAvailable=false;}}catch{}
  throw error;
 }
}
const notice=document.createElement('dialog');notice.id='releaseRewardNotice';notice.setAttribute('aria-labelledby','releaseRewardNoticeTitle');
const heading=document.createElement('h2');heading.id='releaseRewardNoticeTitle';
const message=document.createElement('p'),actions=document.createElement('div');actions.className='release-reward-actions';
const shop=document.createElement('button'),home=document.createElement('button');shop.type=home.type='button';shop.dataset.rewardDestination='shop';home.dataset.rewardDestination='home';
shop.onclick=()=>{notice.close();shopTab='eggs';eggFilter='all';eggSort='rarity';renderShop();};
home.onclick=()=>{notice.close();screen('menu');$('changelogOpen').focus();};
actions.append(shop,home);notice.append(heading,message,actions);document.body.append(notice);
function showNotice(){
 $('changelogDialog').close();
 heading.textContent=text('更新獎勵已領取','Update reward claimed');
 message.textContent=text('來去商店查看獎勵吧!','Let’s check your rewards in the shop!');
 shop.textContent=text('商店','Shop');home.textContent=text('主畫面','Main menu');
 if(!notice.open)notice.showModal();shop.focus();
}
async function claim(){
 if(busy||receipt(readWallet()))return;
 busy=true;lastError='';$('changelogClose').disabled=true;refresh();
 try{
  if(!navigator.locks?.request)throw new Error(text('此瀏覽器無法安全領取獎勵，請更新瀏覽器後再試。','Update your browser to claim this reward safely.'));
  const added=await navigator.locks.request(walletLock,async()=>{
   let state=sync();
   if(!state)throw new Error(text('請重新載入最新版後再領取。','Reload the latest game version before claiming.'));
   if(!state.canWrite)throw new Error(text('目前無法安全儲存，請先處理畫面上的存檔提示。','Resolve the save notice before claiming this reward.'));
   if(state.mode==='account'){
    if(!await slotAccount.flush())throw new Error(text('帳號尚未完成同步，請從帳號選單重試後再領取。','Finish account sync from the account menu, then try claiming again.'));
    state=sync();
   }
   const wallet=structuredClone(currentWallet());
   if(receipt(wallet))return false;
   ensureShopWallet(wallet);
   const incubators=Math.max(0,Math.trunc(Number(wallet.specialIncubators)||0));
   if(!Number.isSafeInteger(incubators+1))throw new Error(text('孵化器數量異常，請先確認存檔。','The incubator count is invalid. Check your save first.'));
   const egg=drawGachaEgg('release-reward',true);
   if(eggCategory(egg)!==2)throw new Error('Legendary reward unavailable');
   const claimId=globalThis.crypto?.randomUUID?.()??Date.now()+'-'+Math.random();
   wallet.shopEggs.push(egg);wallet.specialIncubators=incubators+1;
   wallet.releaseRewards={...wallet.releaseRewards,[version]:{claimed:true,claimId,claimedAt:Date.now(),mode:state.mode,requiredRevision:state.mode==='account'?state.revision+1:null}};
   storeWallet(wallet);return true;
  });
  if(!added){refresh();return;}
  await slotAccount.flush();
  if(confirmed(receipt(readWallet()),sync()))showNotice();
  else lastError=text('獎勵已記錄在此裝置，仍待完成儲存或帳號同步。請從畫面上的存檔提示重試；不會再次發放。','The reward is recorded on this device but saving or account sync is still pending. Retry from the save notice; the reward will not be granted again.');
 }catch(error){
  lastError=receipt(readWallet())?text('領取紀錄仍在此裝置，請先完成儲存或帳號同步；不會再次發放。','The claim remains on this device. Finish saving or account sync; it will not be granted again.'):
   error?.message||text('領取失敗，請稍後重試。','The reward could not be claimed. Try again later.');
 }finally{busy=false;$('changelogClose').disabled=false;refresh();}
}
const previousOpen=$('changelogOpen').onclick;
$('changelogOpen').onclick=function(...args){
 previousOpen.apply(this,args);
 const entry=$('changelogEntries').querySelector('[data-release="'+version+'"]');
 if(!entry)return;
 const row=document.createElement('div');row.className='release-reward-row';row.dataset.releaseReward=version;
 const label=document.createElement('p');label.textContent=text('更新獎勵:傳說寶可夢蛋X1 + 立即孵化器X1','Update reward: Legendary Pokémon Egg ×1 + Instant Incubator ×1');
 const button=document.createElement('button');button.type='button';button.dataset.claimReleaseReward=version;button.onclick=claim;
 const status=document.createElement('p');status.className='release-reward-status';status.setAttribute('role','status');
 row.append(label,button,status);entry.append(row);lastError='';refresh();
};
$('changelogDialog').addEventListener('cancel',event=>{if(busy)event.preventDefault();});
addEventListener('slot-account-state',refresh);
addEventListener('storage',event=>{if(event.key===walletKey)refresh();});
globalThis.releaseRewards={version,refresh,isClaimed:()=>Boolean(receipt(readWallet())),isConfirmed:()=>confirmed(receipt(readWallet()),sync()),isBusy:()=>busy};
refresh();
};
