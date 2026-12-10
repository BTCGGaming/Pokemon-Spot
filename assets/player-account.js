/* Pokémon Slot account adapter. Supabase public key only; no admin credentials. */
(() => {
'use strict';
const URL='https://giptktculfrnawpbodqw.supabase.co';
const KEY='sb_publishable_ptQQD8lB-TRK5vjyYjUkCw_ynjp9MFD';
const redirectTo='https://btcggaming.github.io/Pokemon-Spot/';
const keys=['poke-slot-profile-v1','poke-slot-wallet-v1','poke-slot-settings-v1',...['auto',1,2,3].map(x=>'poke-slot-run-v1-'+x)];
const marker='poke-slot-account-active-v1',cachePrefix='poke-slot-cloud-cache-v1-';
const recoveryPrefix='poke-slot-account-recovery-v1-';
const $=id=>document.getElementById(id);
let client,session,records={},revision=0,pending=false,request=null,sending=null,blocked=false,timer,booted=false,busy=false,errorKind='',message='';
let initialized=false,registeredName='',nameReady=false,authLocked=false,authEpoch=0;
let stateEventActive=false;
let writerHeld=false,writerRelease=null,writerUnavailable=false,pageClosing=false,guestReadFailed=false,guestStorageError=null;
let navigating=false,intentionalSignOut=false,checkingCloud=null,lastCloudCheck=0,remoteRevision=0,recoveryAvailable=false,confirmationFinish=null,syncPaused=false;
const guestUnsaved={};
const accountRequests=new Set();
const initialSettings=()=>{try{return JSON.parse(localStorage.getItem('poke-slot-settings-v1')||'{}');}catch{return {};}};
const text=(zh,en)=>{
 const value=booted?settings.language:initialSettings().language;
 const language=globalThis.gameLocales?.normalize(value)??(['zh-Hant','zh-Hans','en'].includes(value)?value:'en');
 return globalThis.gameLocales?.localize(zh,en,language)??(language==='en'?en:zh);
};
function valid(data){return data&&typeof data==='object'&&!Array.isArray(data)&&Object.entries(data).every(([k,v])=>keys.includes(k)&&typeof v==='string');}
function cacheKey(){return cachePrefix+session.user.id;}
function requireWriter(){if(!writerHeld||pageClosing||navigating)throw Object.assign(new Error('This account is not writable in this tab'),{code:'ACCOUNT_TAB_LOCKED'});}
function persist(){if(!session)return;requireWriter();localStorage.setItem(cacheKey(),JSON.stringify({records,revision,pending,request}));}
function resumeScheduledSync(){syncPaused=false;if(session&&writerHeld&&!pageClosing&&!navigating&&!authLocked&&!blocked&&(pending||request)){clearTimeout(timer);timer=setTimeout(flush,350);}}
function validCloud(data){return Number.isSafeInteger(data?.revision)&&data.revision>=0&&valid(data.records);}
function recoveryKey(){return recoveryPrefix+session.user.id;}
function readRecovery(){
 const raw=localStorage.getItem(recoveryKey());
 if(!raw)return {version:1,accountId:session.user.id,entries:[]};
 let value;try{value=JSON.parse(raw);}catch{throw Object.assign(new Error('Invalid device recovery backup'),{code:'DEVICE_RECOVERY_UNAVAILABLE'});}
 if(value?.version!==1||value.accountId!==session.user.id||!Array.isArray(value.entries)||!value.entries.every(entry=>valid(entry.records)&&Number.isSafeInteger(entry.revision)))throw Object.assign(new Error('Invalid device recovery backup'),{code:'DEVICE_RECOVERY_UNAVAILABLE'});
 return value;
}
function preserveRecovery(reason){
 requireWriter();
 if(authLocked)throw accountChanged();
 // Keep the original pending cache intact even if the separate archive is full.
 persist();
 if(!pending&&!request)return;
 const value=readRecovery(),snapshot={records:{...records},revision,pending:Boolean(pending),request:request?JSON.parse(JSON.stringify(request)):null};
 const signature=JSON.stringify(snapshot);
 if(!value.entries.some(entry=>JSON.stringify({records:entry.records,revision:entry.revision,pending:entry.pending,request:entry.request})===signature)){
  value.entries.push({savedAt:new Date().toISOString(),reason,...snapshot});
  localStorage.setItem(recoveryKey(),JSON.stringify(value));
 }
 recoveryAvailable=value.entries.length>0;
}
function confirmRecovery(kind){
 let dialog=$('accountRecoveryConfirm');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='accountRecoveryConfirm';dialog.setAttribute('aria-labelledby','accountRecoveryTitle');
  dialog.innerHTML='<h2 id="accountRecoveryTitle"></h2><p id="accountRecoveryDescription"></p><form method="dialog"><button id="accountRecoveryCancel" type="button"></button><button id="accountRecoveryAccept" type="button"></button></form>';
  document.body.append(dialog);
 }
 const dirty=Boolean(pending||request),logout=kind==='logout';
 $('accountRecoveryTitle').textContent=logout?text('保留紀錄並登出？','Keep device progress and sign out?'):text('讀取最新雲端進度？','Load the latest cloud progress?');
 $('accountRecoveryDescription').textContent=logout?
  text('此裝置有尚未同步的紀錄。確認後會保留在這個瀏覽器，再登出帳號；不會覆蓋另一台裝置的雲端進度。請保留網站資料。','This device has unsynced progress. It will be kept in this browser before signing out. The cloud progress from your other device will not be overwritten. Keep this website’s browser data.'):
  dirty?text('會先在這個瀏覽器保留未同步備份，再讀取最新雲端進度並重新載入遊戲。不需要下載檔案；目前關卡將以雲端存檔為準。','An unsynced backup will be kept in this browser before loading the latest cloud progress and reloading the game. No file download is required. The current run will use the cloud save.'):
  text('會讀取最新雲端進度並重新載入遊戲。目前關卡將以雲端存檔為準。','The latest cloud progress will be loaded and the game will reload. The current run will use the cloud save.');
 $('accountRecoveryCancel').textContent=text('取消','Cancel');
 $('accountRecoveryAccept').textContent=logout?text('保留紀錄並登出','Keep progress and sign out'):text('讀取最新雲端進度','Load latest cloud progress');
 return new Promise(resolve=>{
  const finish=value=>{if(confirmationFinish!==finish)return;confirmationFinish=null;dialog.close();resolve(value);};
  confirmationFinish=finish;
  $('accountRecoveryAccept').onclick=()=>finish(true);$('accountRecoveryCancel').onclick=()=>finish(false);
  dialog.oncancel=event=>{event.preventDefault();finish(false);};
  try{dialog.showModal();$('accountRecoveryCancel').focus({preventScroll:true});}catch{finish(false);}
 });
}
async function reloadCloud(){
 if(!session||busy||sending||authLocked||writerUnavailable||!writerHeld||pageClosing||navigating)return;
 busy=true;syncPaused=true;clearTimeout(timer);render();
 try{
  if(!await confirmRecovery('cloud'))return;
  if(authLocked)throw accountChanged();
  if(pending||request)preserveRecovery('cloud-reload');
  const {data,error}=await accountRpc('get_player_save');if(error)throw error;if(!validCloud(data)||data.revision<revision)throw new Error('Outdated cloud response');
  // A battle autosave may have run while the cloud GET was in flight.
  if(pending||request)preserveRecovery('cloud-reload');
  requireWriter();if(authLocked)throw accountChanged();
  const clean=JSON.stringify({records:data.records,revision:data.revision,pending:false,request:null});
  navigating=true;clearTimeout(timer);
  try{localStorage.setItem(cacheKey(),clean);}catch(error){navigating=false;throw error;}
  records=data.records;revision=data.revision;remoteRevision=revision;pending=false;request=null;blocked=true;
  location.reload();
 }catch(error){
  navigating=false;
  if(authLocked||error?.code==='ACCOUNT_CHANGED'){lockAccount();return;}
  failure(error);
  if(error?.name!=='QuotaExceededError'&&error?.code!=='DEVICE_RECOVERY_UNAVAILABLE')message=text('無法讀取最新雲端進度，此裝置的紀錄仍已保留。請重新連線後再試。','The latest cloud progress could not be loaded. This device’s progress is still preserved. Reconnect and retry.');
 }finally{resumeScheduledSync();busy=false;render();}
}
async function checkCloudUpdate(){
 if(!session||!booted||busy||sending||pending||request||blocked||authLocked||!writerHeld||pageClosing||navigating||document.visibilityState==='hidden')return;
 if(checkingCloud)return checkingCloud;
 if(Date.now()-lastCloudCheck<3000)return;
 lastCloudCheck=Date.now();const baseRevision=revision;
 checkingCloud=(async()=>{
  try{
   const {data,error}=await accountRpc('get_player_save');if(error)throw error;if(!validCloud(data))throw new Error('response');
   if(authLocked||busy||sending||pending||request||navigating||pageClosing||revision!==baseRevision)return;
   if(data.revision>revision){
    remoteRevision=data.revision;blocked=true;errorKind='remote';
    message=text('另一台裝置已有較新進度。請按「讀取最新雲端進度」切換；目前畫面不會自動被中斷。','Another device has newer progress. Select Load latest cloud progress to switch. Your current screen will not be interrupted automatically.');render();
   }
  }catch(error){if(error?.code==='ACCOUNT_CHANGED'||authLocked)lockAccount();}
  finally{checkingCloud=null;}
 })();return checkingCloud;
}
function writerBlocked(unsupported=false){
 writerUnavailable=true;blocked=true;errorKind='tab';
 message=unsupported?text('此瀏覽器目前無法安全鎖定帳號存檔。請使用支援分頁鎖的新版瀏覽器，並從 HTTPS 正式網站登入。訪客遊玩不受影響。','This browser cannot safely lock account saves. Use an up-to-date browser with Web Locks on the HTTPS game website. Guest play remains available.'):
 text('這個帳號已在另一個分頁開啟。請回到原分頁繼續，避免覆蓋尚未同步的紀錄。關閉原分頁後，再按「重新檢查」。','This account is already open in another tab. Continue there to protect unsynced progress. After closing that tab, select Check again.');
 $('accountStartup').hidden=false;render();
 let dialog=$('accountWriterLock');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='accountWriterLock';dialog.setAttribute('aria-labelledby','accountWriterLockTitle');
  Object.assign(dialog.style,{width:'min(640px,94vw)',maxHeight:'90dvh',border:'4px solid #554966',background:'#ece7d4',color:'#253c36',padding:'1rem',font:'inherit'});
  const title=document.createElement('h2');title.id='accountWriterLockTitle';title.textContent=text('帳號存檔保護','Account save protection');
  const note=document.createElement('p');note.textContent=message;
  const retry=document.createElement('button');retry.id='accountWriterRetry';retry.type='button';retry.textContent=text('重新檢查','Check again');retry.onclick=()=>location.reload();
  dialog.append(title,note,retry);dialog.oncancel=e=>e.preventDefault();document.body.append(dialog);
 }
 if(!dialog.open)dialog.showModal();
}
async function acquireWriter(){
 if(!navigator.locks?.request){writerBlocked(true);return false;}
 return new Promise(resolve=>{
  let answered=false;
  navigator.locks.request('poke-slot-account-writer-v1-'+session.user.id,{mode:'exclusive',ifAvailable:true},lock=>{
   answered=true;
   if(!lock){writerBlocked();resolve(false);return;}
   if(authLocked||pageClosing){resolve(false);return;}
   writerHeld=true;resolve(true);
   return new Promise(release=>{writerRelease=()=>{writerHeld=false;release();};});
  }).catch(()=>{if(!answered){writerBlocked(true);resolve(false);}});
 });
}
function releaseWriter(){
 clearTimeout(timer);
 confirmationFinish?.(false);
 if(writerHeld&&(pending||request))try{persist();}catch{}
 pageClosing=true;
 for(const controller of accountRequests)controller.abort();
 const release=writerRelease;writerRelease=null;writerHeld=false;release?.();
}
function guestStorageFailure(error,read=false){
 guestStorageError=error;guestReadFailed||=read;errorKind='storage';
 message=guestReadFailed?text('無法讀取此瀏覽器的本機紀錄，已停止載入與寫入，避免覆蓋原有進度。請允許網站儲存後重新載入。','Local progress cannot be read. Loading and writing have stopped to protect existing progress. Allow website storage, then reload.'):
 text('本機儲存失敗，最新變更暫時只在這個分頁。請重試儲存或下載未同步備份，確認成功後再關閉分頁。','Local storage failed. Recent changes remain only in this tab. Retry saving or download an unsynced backup before closing it.');
 render();if(guestReadFailed)$('accountStartup').hidden=false;
}
function retryGuestStorage(){
 if(guestReadFailed){location.reload();return;}
 try{for(const [key,value]of Object.entries(guestUnsaved)){localStorage.setItem(key,value);delete guestUnsaved[key];}guestStorageError=null;errorKind='';message=text('本機紀錄已儲存。','Local progress saved.');render();}
 catch(error){guestStorageFailure(error);}
}
function checkGuestReadable(){for(const key of keys)try{localStorage.getItem(key);}catch(error){guestStorageFailure(error,true);throw error;}}
function loadScript(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(new Error('script'));document.head.append(s);});}
async function sdk(){if(!client){await loadScript('./assets/vendor/supabase.js?v=20261125');client=supabase.createClient(URL,KEY,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true},global:{fetch:(input,options={})=>fetch(input,{...options,signal:options.signal||AbortSignal.timeout(12000)})}});}return client;}
function accountChanged(){return Object.assign(new Error('Account identity changed'),{code:'ACCOUNT_CHANGED'});}
function lockAccount(){
 if(!authLocked){authLocked=true;authEpoch++;clearTimeout(timer);for(const controller of accountRequests)controller.abort();try{persist();}catch{}}
 confirmationFinish?.(false);
 blocked=true;errorKind='auth';
 message=text('登入狀態已改變。此帳號的未同步紀錄已保留，請重新載入後再繼續。','Sign-in status changed. Unsynced progress is preserved for its original account. Reload before continuing.');
 $('accountStartup').hidden=false;render();
 let dialog=$('accountAuthLock');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='accountAuthLock';dialog.setAttribute('aria-labelledby','accountAuthLockTitle');
  Object.assign(dialog.style,{width:'min(640px,94vw)',maxHeight:'90dvh',border:'4px solid #554966',background:'#ece7d4',color:'#253c36',padding:'1rem',font:'inherit'});
  const title=document.createElement('h2');title.id='accountAuthLockTitle';title.textContent=text('請重新讀取帳號','Reload account progress');
  const note=document.createElement('p');note.textContent=message;
  const backup=document.createElement('button');backup.type='button';backup.textContent=text('下載未同步備份','Download unsynced backup');backup.onclick=download;
  const reload=document.createElement('button');reload.type='button';reload.textContent=text('重新載入','Reload');reload.onclick=()=>location.reload();
  const guest=document.createElement('button');guest.type='button';guest.textContent=text('登出並使用訪客紀錄','Sign out and use guest progress');guest.onclick=()=>{$('accountStartupGuest').click();};
  dialog.append(title,note,backup,reload,guest);document.body.append(dialog);dialog.oncancel=e=>e.preventDefault();
 }
 if(!dialog.open)dialog.showModal();
}
async function accountRpc(name,args){
 if(authLocked||!session)throw accountChanged();
 requireWriter();
 const owner=session.user.id,epoch=authEpoch;
 const current=await client.auth.getSession();if(current.error)throw current.error;
 const identity=current.data?.session;
 if(authLocked||epoch!==authEpoch||identity?.user?.id!==owner){lockAccount();throw accountChanged();}
 requireWriter();
 // Pin this request to the verified owner's token. A later SDK auth event must
 // never attach a different user's bearer token to this owner's record snapshot.
 const call=client.rpc(name,args);
 if(!identity.access_token||typeof call.setHeader!=='function'||typeof call.abortSignal!=='function')throw new Error('Account transport unavailable');
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);accountRequests.add(controller);
 try{
  const result=await call.setHeader('Authorization','Bearer '+identity.access_token).abortSignal(controller.signal);
  if(authLocked||epoch!==authEpoch){lockAccount();throw accountChanged();}
  requireWriter();
  return result;
 }finally{clearTimeout(timeout);accountRequests.delete(controller);}
}
function ui(){
 if(!$('accountDialog')){
 const style=document.createElement('style');style.textContent=`
 #accountDialog,#accountInheritance{width:min(640px,94vw);max-height:90dvh;border:4px solid #554966;background:#ece7d4;color:#253c36;padding:1rem;box-shadow:inset 0 0 0 3px #fff8e3;font:inherit}#accountDialog::backdrop,#accountInheritance::backdrop{background:#000b}#accountDialog h2,#accountInheritance h2{margin:0 0 .8rem;background:#43374f;color:#fff0bc;padding:.6rem}#accountDialog p,#accountInheritance p{overflow-wrap:anywhere}#accountDialog button,#accountInheritance button{font:inherit;min-height:44px;margin:.25rem;padding:.45rem .7rem;border-radius:0}#accountDialog .account-actions,#accountInheritance .account-actions{display:flex;gap:.3rem;flex-wrap:wrap}#accountGoogle{background:white;color:#253c36;display:inline-flex;align-items:center;gap:.7rem}#accountGoogle svg{width:24px;height:24px;flex:none}#accountBadge{position:fixed;right:.4rem;bottom:.4rem;z-index:200;background:#fff0bc;color:#322c40;border:2px solid #554966;padding:.3rem;max-width:85vw;font:inherit;font-size:.8rem}#accountStartup{position:fixed;inset:0;z-index:2000;background:#d5cfdd;display:grid;place-content:center;text-align:center;color:#30283c;padding:1rem}#accountStartup[hidden],#accountBadge[hidden]{display:none}#accountControls{position:absolute;left:1.5%;bottom:2%;z-index:3;display:flex;gap:.4em;align-items:stretch;max-width:70%}#accountControls #changelogOpen{position:relative;left:auto;bottom:auto;flex:none}#accountControls button{font-size:clamp(10px,1.25cqw,20px);min-height:2.5em;padding:.3em .6em;margin:0;border-radius:0;white-space:nowrap}#accountLanguage{font:inherit}#accountQuickLogout{font:inherit;min-height:44px;margin:0;padding:.4em .7em;font-size:clamp(12px,1.2cqw,20px);border-radius:0}#accountQuickLogout[hidden]{display:none}#accountOpenLabel{max-width:17ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#accountNameSection{border:2px solid #8c8198;background:#fff4cf;padding:.7rem;margin:.7rem 0}#accountNameSection label{display:block;margin-bottom:.4rem}#accountNameInput{font:inherit;width:min(100%,18em);min-height:44px;border:2px solid #554966;border-radius:0;background:#fffef6;color:#253c36;padding:.3rem;user-select:text!important}#accountNameSection[hidden]{display:none}#accountOpen{font:inherit;display:flex;align-items:center;gap:.5em;min-height:44px;margin:0;padding:.4em .7em;font-size:clamp(12px,1.2cqw,20px);border-radius:0}#accountOpen svg{width:24px;height:24px;flex:none}#accountHint{font-size:.9em}#accountMessage{white-space:pre-line}#accountDialog button:focus-visible{outline:3px solid #d79829;outline-offset:2px}
@media(max-width:700px){
 #menu>h1.menu-logo{position:absolute;left:4%;top:6%;margin:0;width:46cqw}
 #menu>p.menu-subtitle{position:absolute;left:4%;top:24%;margin:0}
 #menu nav{position:absolute;left:4%;top:33%;bottom:15%;width:40%;margin:0;gap:.5cqw;grid-template-rows:repeat(6,minmax(0,1fr))}
 #menu nav button{min-height:0;font-size:1.8cqw;line-height:1.1;padding:.2cqw .6cqw;border-width:.35cqw}
 #menu #accountControls{left:1.5%;bottom:2%;width:65%;max-width:65%;gap:.6cqw;display:flex;align-items:stretch}
 #menu #accountControls button,#menu .menu-controls button{font-size:1.65cqw;line-height:1.1;min-height:4.5cqw;height:4.5cqw;padding:.3cqw .7cqw;border-width:.35cqw;margin:0}
 #menu #accountOpen{min-width:0;flex:1;gap:.6cqw}
 #menu #accountOpenLabel{min-width:0;max-width:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #menu #accountOpen svg{width:2.8cqw;height:2.8cqw;flex:none}
 #menu #changelogOpen,#menu #accountLanguage,#menu #accountQuickLogout{flex:none}
 #menu .menu-controls{right:1.5%;bottom:2%;width:30%;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6cqw}
 #menu .menu-controls .mobile-fullscreen-control{grid-column:1/-1;justify-self:stretch}
}
`;
 document.head.append(style);
 const wrapper=document.createElement('div');wrapper.innerHTML=`<dialog id="accountDialog" aria-labelledby="accountTitle"><h2 id="accountTitle"></h2><p id="accountIdentity" translate="no"></p><section id="accountNameSection" hidden><label id="accountNameLabel" for="accountNameInput"></label><input id="accountNameInput" type="text" maxlength="15" pattern="[A-Za-z0-9]{1,15}" autocomplete="nickname" translate="no"><button id="accountNameSave" type="button"></button><p id="accountNameHint"></p></section><p id="accountHint"></p><p id="accountMessage" role="status" aria-live="polite"></p><p id="accountRecoveryInfo" hidden></p><div class="account-actions"><button id="accountGoogle" type="button"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.5-.1-2.9-.4-4.3H24v8.1h11a9.4 9.4 0 0 1-4.1 6.2v5.2h6.7c3.9-3.6 6-8.9 6-15.2Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.2c-1.8 1.2-4.1 1.9-6.8 1.9-5.3 0-9.9-3.6-11.5-8.4H5.6v5.3A20.4 20.4 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.5 27.4a12.2 12.2 0 0 1 0-7.8v-5.3H5.6a20.1 20.1 0 0 0 0 18.4Z"/><path fill="#EA4335" d="M24 11.2c3 0 5.6 1 7.7 3l5.8-5.8A19.4 19.4 0 0 0 24 3 20.4 20.4 0 0 0 5.6 14.3l6.9 5.3C14.1 14.8 18.7 11.2 24 11.2Z"/></svg><span id="accountGoogleText"></span></button><button id="accountImport" type="button"></button><button id="accountRetry" type="button"></button><button id="accountDownload" type="button"></button><button id="accountRecoveryDownload" type="button"></button><button id="accountReload" type="button"></button><button id="accountLogout" type="button"></button><button id="accountClose" type="button"></button></div><p id="accountImportPrompt" hidden></p><div id="accountImportConfirm" hidden><button id="accountImportYes" type="button"></button><button id="accountImportNo" type="button"></button></div></dialog><button id="accountBadge" type="button" hidden></button><div id="accountStartup"><p id="accountStartupText"></p><button id="accountStartupRetry" type="button"></button><button id="accountStartupGuest" type="button"></button></div>`;
 document.body.append(wrapper);
 $('accountClose').onclick=()=>{if(navigating)return;$('accountDialog').close();$('accountOpen')?.focus();};
 $('accountDialog').addEventListener('cancel',event=>{if(navigating)event.preventDefault();});
 $('accountGoogle').onclick=login;
 $('accountLogout').onclick=logout;$('accountNameSave').onclick=saveName;$('accountNameInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();saveName();}};
 $('accountRetry').onclick=async()=>{if(busy)return;if(!session){retryGuestStorage();return;}if(authLocked||writerUnavailable||errorKind==='conflict')return;blocked=false;await flush();};
 $('accountDownload').onclick=download;
 $('accountReload').onclick=reloadCloud;
 $('accountRecoveryDownload').onclick=downloadRecovery;
 $('accountImport').onclick=()=>{$('accountImportConfirm').hidden=false;$('accountImportPrompt').hidden=false;$('accountImportYes').focus();};
 $('accountImportNo').onclick=()=>{$('accountImportConfirm').hidden=true;$('accountImportPrompt').hidden=true;$('accountImport').focus();};
 $('accountImportYes').onclick=importGuest;
 $('accountBadge').onclick=open;
 $('accountStartupRetry').onclick=()=>location.reload();
 $('accountStartupGuest').onclick=()=>logout(true);
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 }
}
function render(){
 if(!$('accountDialog'))return;
 $('accountTitle').textContent=text('玩家帳號','Player account');
 $('accountIdentity').textContent=session?text('目前登入帳號：','Signed-in account: ')+(session.user.email||session.user.user_metadata?.email||text('Google 帳號','Google account')):text('訪客模式','Guest mode');
 $('accountNameSection').hidden=!session;
 $('accountNameLabel').textContent=text('玩家暱稱','Player nickname');
 $('accountNameSave').textContent=text('儲存暱稱','Save nickname');
 $('accountNameHint').textContent=text('僅限 1–15 個英文字母或數字，不可與其他玩家重複（不分大小寫）。','Use 1–15 letters or digits. Names must be unique, ignoring letter case.');
 $('accountNameSave').disabled=!booted||busy||!!sending||blocked||!nameReady;$('accountNameInput').disabled=!nameReady;
 if($('accountQuickLogout')){$('accountQuickLogout').hidden=!session;$('accountQuickLogout').disabled=busy||!!sending||navigating;$('accountQuickLogout').textContent=text('登出','Sign out');}
 $('accountHint').textContent=text('登入後跨裝置保存進度。本機訪客紀錄會保留，首次登入不會自動匯入。','Sign in to save progress across devices. Guest progress stays on this device and is never imported automatically.');
 $('accountGoogleText').textContent=text('使用 Google 登入','Sign in with Google');
 for(const [id,zh,en]of [['accountImport','匯入本機訪客進度','Import guest progress'],['accountRetry','重試同步','Retry sync'],['accountDownload','下載未同步備份','Download unsynced backup'],['accountRecoveryDownload','下載保留的裝置備份','Download preserved device backups'],['accountReload','讀取最新雲端進度','Load latest cloud progress'],['accountLogout','登出','Sign out'],['accountClose','關閉','Close'],['accountImportYes','確認匯入並重新載入','Import and reload'],['accountImportNo','取消','Cancel'],['accountStartupRetry','重新連線','Reconnect'],['accountStartupGuest','登出並使用訪客紀錄','Sign out and use guest progress']])$(id).textContent=text(zh,en);
 $('accountImportPrompt').textContent=text('確定把此瀏覽器的訪客紀錄匯入這個全新帳號？匯入後重新載入遊戲。本機原紀錄仍會保留。','Import this browser’s guest progress into this new account? The game will reload. The original guest progress will remain.');
 $('accountMessage').textContent=message;
 $('accountGoogle').hidden=!!session;
 $('accountImport').hidden=!session||revision!==0||Object.keys(records).length>0||pending||!booted;
 $('accountLogout').hidden=!session;
 $('accountRetry').hidden=session?(!pending||errorKind==='conflict'||authLocked||writerUnavailable):!guestStorageError;
 $('accountDownload').hidden=session?!pending:!Object.keys(guestUnsaved).length;
 $('accountRecoveryDownload').hidden=!session||!recoveryAvailable;
 $('accountRecoveryInfo').hidden=!session||!recoveryAvailable;
 $('accountRecoveryInfo').textContent=text('此瀏覽器已保留未同步的裝置備份。讀取雲端或登出後仍會保留；請勿清除此網站資料。','Unsynced device backups are preserved in this browser, including after loading cloud progress or signing out. Keep this website’s browser data.');
 $('accountReload').hidden=!session||authLocked||writerUnavailable||!writerHeld;
 if($('accountLanguage')){$('accountLanguage').textContent='LANGUAGE';$('accountLanguage').title='LANGUAGE';$('accountLanguage').setAttribute('aria-label','LANGUAGE');$('accountLanguage').setAttribute('aria-haspopup','dialog');}
 for(const id of ['accountGoogle','accountLogout','accountImport','accountImportYes','accountReload'])$(id).disabled=busy||!!sending||navigating;
 $('accountClose').disabled=navigating;
 const badge=$('accountBadge');badge.hidden=session?(!booted||(!pending&&!request&&errorKind!=='remote'&&errorKind!=='conflict')):!guestStorageError;
 badge.textContent=!session&&guestStorageError?text('本機未儲存・查看','Local changes not saved · Details'):errorKind==='remote'?text('另一裝置有新進度・查看','New progress on another device · Details'):blocked?text('雲端尚未同步・查看','Cloud not synced · Details'):text('雲端同步中…','Syncing cloud progress…');
 $('accountStartupText').textContent=message||text('讀取帳號進度中…','Loading account progress…');
 $('accountStartupRetry').hidden=!errorKind;
 $('accountStartupGuest').hidden=!errorKind||writerUnavailable||guestReadFailed;
 if($('accountOpenLabel'))$('accountOpenLabel').textContent=session?(nickname()||text('已登入','Signed in'))+text('・帳號',' · Account'):busy?text('連線中…','Connecting…'):text('Google 登入','Sign in with Google');
 if(!stateEventActive){stateEventActive=true;try{dispatchEvent(new Event('slot-account-state'));}finally{stateEventActive=false;}}
}
function nickname(){return registeredName;}
async function saveName(){
 if(!session||!booted||busy||sending||blocked||!nameReady)return;
 const name=$('accountNameInput').value.trim();
 if(!/^[A-Za-z0-9]{1,15}$/.test(name)){message=text('暱稱僅可包含 1–15 個英文字母或數字。','Nicknames must contain 1–15 letters or digits.');render();$('accountNameInput').focus();return;}
 busy=true;render();
 try{const {data,error}=await accountRpc('set_player_nickname',{new_nickname:name});if(error)throw error;if(data?.nickname!==name)throw new Error('response');registeredName=data.nickname;profile.playerName=registeredName;saveProfile();await flush();}
 catch(e){message=e?.code==='PT409'?text('此暱稱已被使用，請換一個。','This nickname is already taken. Choose another.'):text('暱稱尚未儲存，請稍後重試。','Nickname was not saved. Please retry.');}
 finally{busy=false;render();}
}
function open(){if(document.activeElement!==$('accountNameInput'))$('accountNameInput').value=nickname();render();if(!$('accountDialog').open)$('accountDialog').showModal();checkCloudUpdate();}
function failure(error){if(pageClosing)return;if(authLocked||error?.code==='ACCOUNT_CHANGED'){lockAccount();return;}blocked=true;if(error?.code==='DEVICE_RECOVERY_UNAVAILABLE'){errorKind='storage';message=text('無法安全讀取此裝置的既有備份，已停止切換或登出並保留紀錄。請先下載目前的未同步備份，再重試；不要清除此網站資料。','Existing device backups could not be read safely. Switching progress or signing out has stopped and your records are preserved. Download the current unsynced backup and retry. Do not clear this website’s data.');render();return;}if(error?.name==='QuotaExceededError'){errorKind='storage';message=text('此裝置儲存空間不足，已停止切換或登出以保留紀錄。請下載未同步備份，清理瀏覽器空間後重試；不要清除此網站資料。','Device storage is full. Switching progress or signing out has stopped to preserve your records. Download an unsynced backup, free browser storage, and retry. Do not clear this website’s data.');render();return;}errorKind=error?.code==='PT409'||error?.status===409?'conflict':'network';message=errorKind==='conflict'?text('另一個裝置已有較新進度。此裝置的未同步紀錄已保留。可讀取最新雲端進度，或保留紀錄並登出；不需要先下載檔案。','Another device has newer progress. This device’s unsynced records are preserved. Load the latest cloud progress, or keep device progress and sign out. No file download is required.'):text('雲端同步失敗，此裝置的變更已保留。可重試同步，或保留紀錄後重試登出。','Cloud sync failed. This device’s changes are preserved. Retry syncing, or keep device progress and retry signing out.');render();}
async function flush(){
 clearTimeout(timer);
 if(sending)return sending;
 if(syncPaused||navigating)return false;
 if(!session)return !guestStorageError;
 if(authLocked||session&&(!writerHeld||pageClosing))return false;
 if(!session||blocked||(!pending&&!request))return !pending;
 sending=(async()=>{try{while(pending||request){if(!request){request={expected_revision:revision,new_records:{...records}};pending=false;persist();}const {data,error}=await accountRpc('save_player_game',request);if(error)throw error;if(!Number.isSafeInteger(data?.revision))throw new Error('response');revision=data.revision;remoteRevision=revision;pending=JSON.stringify(records)!==JSON.stringify(request.new_records);request=null;persist();}message=text('雲端進度已同步。','Cloud progress synced.');errorKind='';return true;}catch(e){pending=true;try{persist();}catch{}failure(e);return false;}finally{sending=null;render();}})();render();return sending;
}
async function login(){if(busy)return;busy=true;render();try{const c=await sdk();const {error}=await c.auth.signInWithOAuth({provider:'google',options:{redirectTo,queryParams:{prompt:'select_account'}}});if(error)throw error;}catch{busy=false;message=text('Google 登入無法開啟，請確認連線後再試。','Google sign-in could not start. Check your connection and retry.');render();open();}}
function withDeadline(promise){return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('Sign-out timed out')),15000);Promise.resolve(promise).then(value=>{clearTimeout(timeout);resolve(value);},error=>{clearTimeout(timeout);reject(error);});});}
async function logout(options){
 const startup=options===true;
 if(busy||sending||navigating||pageClosing||writerUnavailable||(!startup&&(!session||authLocked||!writerHeld)))return;
 busy=true;render();
 try{
  if((pending||request)&&!authLocked){
   if(errorKind!=='conflict'&&errorKind!=='remote'){blocked=false;await flush();}
   syncPaused=true;clearTimeout(timer);
   if(pending||request){
    if(!await confirmRecovery('logout'))return;
    preserveRecovery('sign-out');
   }
  }
  // Freeze account writes before awaiting the auth SDK so later autosaves cannot
  // appear after the preserved snapshot but before navigation.
  navigating=true;clearTimeout(timer);
  message=text('正在登出帳號…','Signing out…');render();
  if(!$('accountDialog').open)$('accountDialog').showModal();
  if(client){
   if(!startup){const current=await withDeadline(client.auth.getSession());if(current.error)throw current.error;if(authLocked||current.data?.session?.user?.id!==session.user.id){lockAccount();throw accountChanged();}}
   intentionalSignOut=true;
   const {error}=await withDeadline(client.auth.signOut({scope:'local'}));if(error)throw error;
  }
  if(authLocked&&!startup)throw accountChanged();
  localStorage.removeItem(marker);
  const clean=new globalThis.URL(location.href);for(const key of ['code','error','error_code','error_description'])clean.searchParams.delete(key);clean.hash='';location.replace(clean.href);
 }catch(error){
  navigating=false;
  if(authLocked||error?.code==='ACCOUNT_CHANGED'){lockAccount();return;}
  if(error?.name==='QuotaExceededError'||error?.code==='DEVICE_RECOVERY_UNAVAILABLE')failure(error);
  else message=text('登出尚未完成，此裝置的帳號紀錄仍已保留。請確認網路後重試。','Sign-out did not finish. This device’s account progress is still preserved. Check your connection and retry.');
 }finally{intentionalSignOut=false;resumeScheduledSync();busy=false;render();}
}
function download(){const backupRecords=session?records:{...safeGuestSnapshot(),...guestUnsaved};const blob=new Blob([JSON.stringify({version:1,records:backupRecords,revision,unsynced:true},null,2)],{type:'application/json'});const url=globalThis.URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='pokemon-slot-unsynced-backup.json';a.click();setTimeout(()=>globalThis.URL.revokeObjectURL(url),1000);}
function downloadRecovery(){if(!session||!recoveryAvailable)return;try{const value=readRecovery(),blob=new Blob([JSON.stringify(value,null,2)],{type:'application/json'}),url=globalThis.URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='pokemon-slot-device-backups.json';a.click();setTimeout(()=>globalThis.URL.revokeObjectURL(url),1000);}catch{message=text('無法開啟此裝置的備份，原有備份仍已保留。請重試。','The device backups could not be opened. Existing backups are still preserved. Retry.');render();}}
async function importGuest(){if(busy||authLocked||writerUnavailable||!writerHeld||!session||revision!==0||Object.keys(records).length)return;busy=true;render();try{for(const key of keys){const value=localStorage.getItem(key);if(value!==null)records[key]=value;}pending=true;persist();if(await flush())location.reload();}catch(e){failure(e);}finally{busy=false;render();}}
function safeGuestSnapshot(){const snapshot={};for(const key of keys)try{const value=localStorage.getItem(key);if(value!==null)snapshot[key]=value;}catch{}return snapshot;}
function guestSnapshot(){
 const snapshot={};for(const key of keys){const value=localStorage.getItem(key);if(value!==null)snapshot[key]=value;}return snapshot;
}
async function chooseGuestInheritance(){
 if(!session||revision!==0||Object.keys(records).length||pending||request)return;
 const guest=guestSnapshot();if(!Object.keys(guest).length)return;
 const dialog=document.createElement('dialog');dialog.id='accountInheritance';dialog.setAttribute('aria-labelledby','accountInheritanceTitle');
 const title=document.createElement('h2');title.id='accountInheritanceTitle';title.textContent=text('是否繼承這個網站的現有紀錄？','Keep this website’s existing progress?');
 const description=document.createElement('p');description.textContent=text('此 Google 帳號尚無雲端進度。你可以繼承這個瀏覽器的圖鑑、金幣、扭蛋、設定與存檔，或建立全新進度。無論選哪一項，原本的訪客紀錄都會保留。','This Google account has no cloud progress yet. Import this browser’s Pokédex, coins, eggs, settings and saves, or start fresh. Your original guest progress stays on this device either way.');
 const status=document.createElement('p');status.setAttribute('role','status');
 const actions=document.createElement('div');actions.className='account-actions';
 const yes=document.createElement('button'),no=document.createElement('button'),reload=document.createElement('button');
 for(const button of [yes,no,reload])button.type='button';
 yes.textContent=text('繼承現有紀錄','Keep existing progress');no.textContent=text('不繼承，建立新進度','Start fresh');reload.textContent=text('重新讀取雲端','Reload cloud progress');reload.hidden=true;
 actions.append(yes,no,reload);dialog.append(title,description,status,actions);document.body.append(dialog);dialog.oncancel=event=>event.preventDefault();
 try{await new Promise(resolve=>{
   let chosen=null,working=false;
   const choose=async inherit=>{
    if(working||chosen!==null&&chosen!==inherit)return;working=true;yes.disabled=no.disabled=true;reload.hidden=true;
    status.textContent=text('正在建立帳號進度…','Preparing account progress…');
    try{
     if(chosen===null){chosen=inherit;records=inherit?{...guest}:{};pending=true;persist();}
     if(authLocked||errorKind==='conflict'){reload.hidden=false;status.textContent=message;return;}
     blocked=false;
     if(await flush()){resolve();return;}
     status.textContent=message;reload.hidden=errorKind!=='conflict';
    }catch(error){failure(error);status.textContent=message;}
    finally{working=false;yes.disabled=chosen!==true;no.disabled=chosen!==false;}
   };
   yes.onclick=()=>choose(true);no.onclick=()=>choose(false);
   reload.onclick=reloadCloud;
   dialog.showModal();yes.focus();
  });
 }finally{dialog.close();dialog.remove();}
}
async function boot(){if(booted)return;const script=document.createElement('script');const source=$('slotGameSource');script.textContent=source.textContent;document.body.append(script);source.remove();script.remove();if(guestReadFailed){guestStorageFailure(guestStorageError,true);return;}if(document.documentElement.dataset.uiStartup==='pending'&&!globalThis.ui091Ready)throw Object.assign(new Error('Interface startup incomplete'),{code:'UI_STARTUP'});booted=true;const btn=document.createElement('button');btn.id='accountOpen';btn.type='button';btn.onclick=()=>session?open():login();btn.append($('accountGoogle').querySelector('svg').cloneNode(true));const label=document.createElement('span');label.id='accountOpenLabel';label.setAttribute('translate','no');btn.append(label);const controls=document.createElement('div');controls.id='accountControls';controls.append($('changelogOpen'),btn);const language=document.createElement('button');language.id='accountLanguage';language.type='button';language.textContent='LANGUAGE';language.setAttribute('aria-haspopup','dialog');language.onclick=()=>globalThis.gameLocales?.openPicker();controls.append(language);const signout=document.createElement('button');signout.id='accountQuickLogout';signout.type='button';signout.onclick=logout;controls.append(signout);$('menu').append(controls);$('accountStartup').hidden=true;render();if(document.documentElement.dataset.uiStartup==='pending')document.documentElement.dataset.uiStartup='ready';await loadScript('./assets/ui-language.js?v=20261209-english-4');if(session&&nameReady&&!nickname()&&!blocked){open();$('accountNameInput').focus();}if(pending&&!blocked)timer=setTimeout(flush,150);}
const adapter=globalThis.slotAccount={
 getSyncState(){
  const account=Boolean(session),unsavedKeys=Object.freeze(Object.keys(guestUnsaved));
  const unavailable=authLocked||writerUnavailable||pageClosing||navigating||account&&!writerHeld;
  return Object.freeze({mode:account?'account':'guest',accountId:session?.user?.id??null,revision:account?revision:null,remoteRevision:account?remoteRevision:null,pending:account?Boolean(pending||request||sending):unsavedKeys.length>0,blocked:account?Boolean(blocked||unavailable):guestReadFailed,errorKind,unsavedKeys,recoveryAvailable:Boolean(account&&recoveryAvailable),transitioning:navigating,canWrite:Boolean(booted&&!unavailable&&(account?!blocked:!guestReadFailed))});
 },
 getItem(key){if(session)return records[key]??null;try{return Object.hasOwn(guestUnsaved,key)?guestUnsaved[key]:localStorage.getItem(key);}catch(error){guestStorageFailure(error,true);throw error;}},
 setItem(key,value){if(authLocked)throw accountChanged();if(!keys.includes(key))throw new Error('Unknown save key');if(!session){if(guestReadFailed)throw guestStorageError;try{localStorage.setItem(key,value);delete guestUnsaved[key];if(!Object.keys(guestUnsaved).length&&guestStorageError){guestStorageError=null;errorKind='';message='';render();}return;}catch(error){guestUnsaved[key]=String(value);guestStorageFailure(error);throw error;}}requireWriter();if(records[key]===String(value))return;records[key]=String(value);pending=true;try{persist();}catch(e){failure(e);throw e;}render();if(!blocked&&!syncPaused){clearTimeout(timer);timer=setTimeout(flush,350);}},
 flush,
};
addEventListener('beforeunload',e=>{if(!navigating&&(session&&(pending||request)||!session&&Object.keys(guestUnsaved).length)){e.preventDefault();e.returnValue='';}});
addEventListener('pagehide',releaseWriter);
addEventListener('pageshow',event=>{if(event.persisted&&pageClosing)location.reload();else checkCloudUpdate();});
addEventListener('focus',checkCloudUpdate);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkCloudUpdate();});
addEventListener('online',async()=>{if(!authLocked&&writerHeld&&!pageClosing&&!navigating&&errorKind==='network'){blocked=false;await flush();}checkCloudUpdate();});
async function start(){ui();render();try{
 const query=new globalThis.URL(location.href).searchParams;
 const authError=query.has('error')||location.hash.includes('error=');
 const hasSession=!!localStorage.getItem('sb-giptktculfrnawpbodqw-auth-token');const wasSignedIn=!!localStorage.getItem(marker);
 if(!query.has('code')&&!hasSession&&!localStorage.getItem(marker)&&!authError){checkGuestReadable();await boot();return;}
 const c=await sdk();const result=await c.auth.getSession();if(result.error)throw result.error;session=result.data.session;
 if(authError||query.has('code')){const clean=new globalThis.URL(location.href);for(const key of ['code','error','error_code','error_description'])clean.searchParams.delete(key);if(clean.hash.includes('error='))clean.hash='';history.replaceState(null,'',clean.pathname+clean.search+clean.hash);}
 if(!session){localStorage.removeItem(marker);message=authError?text('Google 登入未完成，請再試一次。','Google sign-in did not finish. Please retry.'):wasSignedIn?text('登入已過期，目前使用訪客紀錄。請重新登入讀取帳號進度。','Your session expired. Guest progress is active. Sign in again to load account progress.'):'';checkGuestReadable();await boot();if(message)open();return;}
 if(!await acquireWriter())return;
 localStorage.setItem(marker,'1');
 c.auth.onAuthStateChange((event,next)=>{if(intentionalSignOut&&event==='SIGNED_OUT'&&!next)return;if((next?.user?.id??null)!==session.user.id)lockAccount();});
 recoveryAvailable=Boolean(localStorage.getItem(recoveryKey()));
 let cached;try{cached=JSON.parse(localStorage.getItem(cacheKey())||'null');}catch{}
 const {data,error}=await accountRpc('get_player_save');if(error)throw error;if(!validCloud(data))throw new Error('response');
 records=data.records;revision=data.revision;remoteRevision=revision;
 if(cached&&(cached.pending||cached.request)&&valid(cached.records)&&Number.isSafeInteger(cached.revision)){
 records=cached.records;revision=cached.revision;pending=true;request=cached.request;
 if(request&&(!Number.isSafeInteger(request.expected_revision)||!valid(request.new_records)))throw new Error('cache');
 if(revision!==remoteRevision||request&&request.expected_revision!==revision){failure({code:'PT409'});}
 else await flush();
 }
 const named=await accountRpc('get_player_nickname');if(!named.error&&(named.data?.nickname===null||typeof named.data?.nickname==='string')){registeredName=named.data.nickname||'';nameReady=true;}else{message=text('暱稱功能暫時無法使用，請稍後重新載入。','Nicknames are temporarily unavailable. Reload later.');}
 await chooseGuestInheritance();
 if(authLocked)return;persist();initialized=true;await boot();

 }catch(error){if(error?.code==='UI_STARTUP'){errorKind='startup';message=text('遊戲介面尚未載入完成，請按重新連線載入。原有進度已保留。','The game interface did not finish loading. Select Reconnect to reload. Existing progress is preserved.');render();return;}if(guestReadFailed||!session&&['SecurityError','QuotaExceededError'].includes(error?.name)){guestStorageFailure(error,true);return;}if(writerUnavailable)return;if(authLocked){lockAccount();return;}errorKind='startup';message=text('無法安全讀取帳號進度。遊戲尚未啟動，訪客紀錄沒有被覆蓋。請重新連線，或登出後玩訪客模式。','Account progress could not be loaded safely. The game has not started and guest progress is unchanged. Reconnect or sign out to play as a guest.');render();}}
start();
})();

