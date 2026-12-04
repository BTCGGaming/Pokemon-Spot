/* Approved party view; battle resolution and non-switch party selectors are unchanged. */
globalThis.installPartySwitch=function(){
'use strict';
if(globalThis.partySwitchRules)return;
const dialog=$('partyPicker'),form=$('partyPickerChoices'),heading=$('partyPickerTitle');
let currentPicker=null,legacyPicker=null;
const pickerPending=()=>Boolean(currentPicker||legacyPicker);
const text=(zh,en)=>musicLabel(zh,en);
function fitPartyDialog(){
 if(!dialog.classList.contains('pr-party'))return;
 const field=$('battleScreen').querySelector('.desktop').getBoundingClientRect();
 const fieldWidth=field.width||Math.min(innerWidth,innerHeight*16/9),fieldHeight=field.height||fieldWidth*9/16;
 const width=Math.min(fieldWidth*.9,1120),height=width*9/16;
 const left=(field.width?field.left:(innerWidth-fieldWidth)/2)+(fieldWidth-width)/2;
 const top=(field.height?field.top:(innerHeight-fieldHeight)/2)+(fieldHeight-height)/2;
 for(const [key,value]of Object.entries({left,top,width,height}))dialog.style.setProperty('--party-'+key,value+'px');
}
function slot(run,index,position,eligible){
 const mon=run.team[index],main=position===0,element=document.createElement('button');
 element.type='button';element.className='pr-slot '+(main?'pr-main':'pr-bench');
 element.dataset.memberChoice=index;element.disabled=!eligible(mon,index);element.setAttribute('aria-pressed','false');
 const name=displayPokemon(mon),condition=!mon.left?text('氣竭','Fainted'):index===run.active?text('目前上場','Active'):element.disabled?text('目前無法換上場','Unavailable'):'';
 element.setAttribute('aria-label',name+' · Lv. '+mon.level+' · HP '+mon.left+'/'+mon.hp+(condition?' · '+condition:''));element.title=element.getAttribute('aria-label');
 if(!mon.left)element.dataset.fainted='true';
 if(!main)element.style.setProperty('--top',(6.6666667+(position-1)*15.5555556)+'%');
 const portrait=document.createElement('img');portrait.className='pr-portrait';portrait.src=sprite(mon);portrait.alt='';element.append(portrait);
 const label=document.createElement('span');label.className='pr-name';label.textContent=name;element.append(label);
 const level=document.createElement('span');level.className='pr-level';level.textContent='Lv. '+mon.level;element.append(level);
 const statuses=document.createElement('span');statuses.className='pr-condition';statuses.innerHTML=fighterStatus(mon);element.append(statuses);
 const bar=document.createElement('span');bar.className='pr-hp-bar';bar.setAttribute('role','meter');bar.setAttribute('aria-label','HP');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',mon.hp);bar.setAttribute('aria-valuenow',Math.max(0,mon.left));
 const hpLabel=document.createElement('span');hpLabel.className='pr-hp-label';hpLabel.textContent='HP';
 const fill=document.createElement('span');fill.className='pr-hp-fill';const fraction=Math.max(0,Math.min(1,mon.left/Math.max(1,mon.hp)));fill.style.width=82*fraction+'%';fill.style.background=fraction>.5?'#31d49a':fraction>.25?'#f0c64d':'#ee6565';bar.append(hpLabel,fill);element.append(bar);
 const hp=document.createElement('span');hp.className='pr-hp-number';hp.textContent=Math.max(0,mon.left)+'/'+mon.hp;element.append(hp);
 return element;
}
function chooseSwitchMember(run,eligible,{cancelable=false,confirm=false}={}){
 if(dialog.open||pickerPending())return Promise.resolve(-1);
 const previous=document.activeElement,priorHeadingHidden=heading.hidden;
 let selected=null;
 const order=[run.active,...run.team.map((_,index)=>index).filter(index=>index!==run.active)];
 const title=text('選擇要上場的寶可夢。','Choose a Pokémon to send out.');
 heading.textContent=title;heading.hidden=true;dialog.classList.add('pr-party');dialog.returnValue='cancel';
 form.replaceChildren(...order.map((index,position)=>slot(run,index,position,eligible)));
 const message=document.createElement('p');message.className='pr-message'+(cancelable?'':' pr-required');message.setAttribute('role','status');message.setAttribute('aria-live','polite');message.textContent=title;form.append(message);
 const cancel=document.createElement('button');cancel.type='button';cancel.className='pr-cancel';cancel.dataset.prCancel='true';cancel.value='cancel';cancel.textContent=text('取消','Cancel');cancel.hidden=!cancelable;form.append(cancel);
 const menu=document.createElement('div');menu.className='pr-actions';menu.hidden=true;
 const commit=document.createElement('button');commit.type='button';commit.dataset.commit='true';commit.disabled=true;commit.textContent=text('換上場','Send out');
 const undo=document.createElement('button');undo.type='button';undo.dataset.prUndo='true';undo.textContent=text('取消','Cancel');menu.append(commit,undo);form.append(menu);
 function closeSelection(){
  const before=selected;selected=null;menu.hidden=true;commit.disabled=true;
  form.querySelectorAll('[data-member-choice]').forEach(button=>button.setAttribute('aria-pressed','false'));message.textContent=title;
  if(before!==null)form.querySelector('[data-member-choice="'+before+'"]')?.focus({preventScroll:true});
 }
 function select(index){
  if(!Number.isInteger(index)||!run.team[index]||!eligible(run.team[index],index))return;
  if(!confirm){dialog.close(String(index));return;}
  selected=index;form.querySelectorAll('[data-member-choice]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.memberChoice)===index)));
  const name=displayPokemon(run.team[index]);
  const counter=!(run.quickGuard?.player||itemCount(run,'eject-pack'));
  message.textContent=text('要換上'+name+'嗎？'+(counter?'對手最多使用一招。':''),'Send out '+name+'?'+(counter?' The opponent may use one move.':''));
  menu.hidden=false;commit.disabled=false;commit.value=String(index);commit.focus({preventScroll:true});
 }
 const click=event=>{
  const button=event.target.closest('button');if(!button||button.disabled)return;
  if(button.dataset.memberChoice!==undefined){select(Number(button.dataset.memberChoice));return;}
  if(button===cancel&&cancelable){dialog.close('cancel');return;}
  if(button===undo){closeSelection();return;}
  if(button===commit&&selected!==null){if(eligible(run.team[selected],selected))dialog.close(String(selected));else closeSelection();}
 };form.onclick=click;
 function keydown(event){
  if(event.ctrlKey||event.altKey||event.metaKey||event.isComposing)return;
  const key=event.code||event.key;
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','Escape'].includes(key))return;
  event.preventDefault();event.stopPropagation();
  if(key==='Escape'){if(!menu.hidden)closeSelection();else if(cancelable)dialog.close('cancel');return;}
  if(key==='Space'||key==='Enter'){if(!event.repeat&&document.activeElement?.matches('#partyPicker button:not(:disabled)'))document.activeElement.click();return;}
  if(!menu.hidden){
   if(key==='ArrowLeft'||key==='ArrowRight'){closeSelection();return;}
   (document.activeElement===commit?undo:commit).focus({preventScroll:true});return;
  }
  const choices=[...form.querySelectorAll('[data-member-choice]:not(:disabled)'),...(cancelable?[cancel]:[])];if(!choices.length)return;
  const direction=key==='ArrowUp'||key==='ArrowLeft'?-1:1,index=choices.indexOf(document.activeElement);
  choices[index<0?(direction<0?choices.length-1:0):(index+direction+choices.length)%choices.length].focus({preventScroll:true});
 }
 const cancelEvent=event=>{event.preventDefault();if(cancelable)dialog.close('cancel');};
 dialog.addEventListener('keydown',keydown);dialog.oncancel=cancelEvent;
 fitPartyDialog();
 return new Promise((resolve,reject)=>{
  const picker={run,fit:fitPartyDialog};
  const cleanup=()=>{
   dialog.removeEventListener('keydown',keydown);
   if(currentPicker!==picker)return;
   if(form.onclick===click)form.onclick=null;
   if(dialog.oncancel===cancelEvent)dialog.oncancel=null;
   dialog.classList.remove('pr-party');heading.hidden=priorHeadingHidden;currentPicker=null;
   if(previous?.isConnected&&!previous.disabled)previous.focus({preventScroll:true});
  };
  const close=()=>{const value=dialog.returnValue,index=/^\d+$/.test(value)?Number(value):-1;cleanup();resolve(index>=0&&index<run.team.length?index:-1);};
  dialog.addEventListener('close',close,{once:true});currentPicker=picker;
  try{dialog.showModal();fitPartyDialog();(form.querySelector('[data-member-choice]:not(:disabled)')??(cancelable?cancel:null))?.focus({preventScroll:true});}
  catch(error){dialog.removeEventListener('close',close);cleanup();reject(error);}
 });
}
openPartySwitch=async function(preselected=null){
 if(rolling||state.result||dialog.open||pickerPending())return;
 const selection=chooseSwitchMember(state,(_,index)=>canSwap(index),{cancelable:true,confirm:true});
 if(preselected!==null)form.querySelector('[data-member-choice="'+preselected+'"]')?.click();
 const index=await selection;
 if(index<0||!canSwap(index)){if(preselected!==null)$('playerParty').querySelector('[data-slot="'+preselected+'"]')?.focus({preventScroll:true});return;}
 await switchPartyMember(index);
};
chooseReplacement=function(run,candidates){return chooseSwitchMember(run,(_,index)=>candidates.includes(index));};
// Shared item/capture/opponent selectors keep their original layout. Their native
// close event is asynchronous too, so hold ownership until its promise settles.
const priorPartyMember=choosePartyMember;choosePartyMember=function(...args){
 if(dialog.open||pickerPending())return Promise.resolve(-1);
 const picker={};legacyPicker=picker;
 try{return Promise.resolve(priorPartyMember.apply(this,args)).finally(()=>{if(legacyPicker===picker)legacyPicker=null;});}
 catch(error){if(legacyPicker===picker)legacyPicker=null;throw error;}
};
window.addEventListener('resize',fitPartyDialog);
window.visualViewport?.addEventListener('resize',fitPartyDialog);
globalThis.partySwitchRules={chooseSwitchMember,fit:fitPartyDialog,isOpen:()=>Boolean(currentPicker),isPending:pickerPending,version:'20261202-party-window-2'};
};
