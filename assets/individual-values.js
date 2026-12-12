/* Five IVs: HP, Attack, Sp. Atk, Defense, Sp. Def. Speed is unchanged.
   Existing stat numbers are centered on 16. No backend schema changes. */
(()=>{
'use strict';
const baseline=()=>[16,16,16,16,16],nativeOrder=[0,1,3,2,4,-1];
const valid=v=>Array.isArray(v)&&v.length===5&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=31);
const normalize=v=>valid(v)?v.slice():baseline();
function bounded(n){
 if(globalThis.crypto?.getRandomValues){const a=new Uint32Array(1),limit=0x100000000-0x100000000%n;do{crypto.getRandomValues(a);}while(a[0]>=limit);return a[0]%n;}
 return Math.floor(Math.random()*n);
}
function rollOne(random=bounded){const band=random(200);return band===0?0:band<91?1+random(15):band<163?16+random(8):band<199?24+random(7):31;}
function roll(random=bounded){return Array.from({length:5},()=>rollOne(random));}
function offsets(v){const values=normalize(v);return nativeOrder.map(i=>i<0?0:values[i]-16);}
function merge(previous,incoming){const next=normalize(incoming);return valid(previous)?previous.map((n,i)=>Math.max(n,next[i])):next;}
const api=globalThis.individualValues={version:1,baseline,valid,normalize,rollOne,roll,offsets,merge};
globalThis.installIndividualValues=function(){
 if(api.installed)return;api.installed=true;
 const family=id=>baseSpeciesId(Number(id));
 function migrate(target){
  const best={};
  if(target.ivVersion===1&&target.ivBest&&typeof target.ivBest==='object'&&!Array.isArray(target.ivBest)){
   for(const [key,values]of Object.entries(target.ivBest)){const id=Number(key);if(!Number.isInteger(id)||!speciesById(id)||!valid(values))continue;const root=family(id);best[root]=merge(best[root],values);}
  }
  for(const id of target.unlocked??[]){if(speciesById(id))best[family(id)]??=baseline();}
  target.ivVersion=1;target.ivBest=best;return target;
 }
 api.migrate=migrate;migrate(profile);
 api.best=id=>normalize(profile.ivBest?.[family(id)]);
 api.comparison=mon=>{
  const id=family(mon.id),before=valid(profile.ivBest?.[id])?profile.ivBest[id].slice():null,values=normalize(mon.ivs),after=merge(before,values);
  return{before,values,after:after.slice(),gains:after.map((v,i)=>before?v-before[i]:null)};
 };
 api.record=mon=>{const result=api.comparison(mon);profile.ivBest??={};profile.ivBest[family(mon.id)]=result.after.slice();return result;};
 const oldSave=saveProfile;saveProfile=function(){migrate(profile);return oldSave.apply(this,arguments);};
 const oldUnlockTraits=unlockTraits;unlockTraits=function(baseId,mon){api.record(mon);return oldUnlockTraits.apply(this,arguments);};
 // Saved individuals without IV metadata are legacy individuals, never re-rolled.
 const oldNormalize=migrateRun;migrateRun=function(run){
  for(const mon of [...(run.team??[]),...(run.foes??[]),...(run.enemy?[run.enemy]:[])])mon.ivs=normalize(mon.ivs);
  api.restoring=true;try{return oldNormalize.apply(this,arguments);}finally{api.restoring=false;}
 };
 // The actual battle details show the individual's IVs, not the family record.
 const oldSummary=renderCombatSummary;renderCombatSummary=function(mon,page){
  const result=oldSummary.apply(this,arguments);
  if(page==='skills'){
   const values=normalize(mon.ivs);
   $('combatSummaryContent').querySelectorAll('.summary-stats>div').forEach((cell,row)=>{
    const index=nativeOrder[[0,5,1,3,2,4,6,7][row]];if(!(index>=0))return;
    const note=document.createElement('small');note.className='iv-combat-value';note.textContent=' IV '+values[index];cell.firstElementChild.append(note);
   });
  }
  return result;
 };
 api.panel=function(values){
  const v=normalize(values),en=settings.language==='en',labels=en?['HP','Attack','Sp. Atk','Defense','Sp. Def']:['血量','攻擊','特攻','防禦','特防'],cx=235,cy=178,r=124;
  const points=scale=>v.map((n,i)=>{const a=-Math.PI/2+i*2*Math.PI/5,d=r*(scale??n/31);return[cx+Math.cos(a)*d,cy+Math.sin(a)*d];}),shape=p=>p.map(x=>x.map(n=>n.toFixed(2)).join(',')).join(' ');
  let svg='<svg viewBox="0 0 470 365" role="img" aria-label="'+musicLabel('五項個體值五邊形雷達圖','Five-stat IV radar')+'">';
  for(const n of [8,16,24,31])svg+='<polygon class="radar-ring" points="'+shape(points(n/31))+'"/>';
  for(const p of points(1))svg+='<path class="radar-axis" d="M'+cx+','+cy+' L'+p.join(',')+'"/>';
  svg+='<polygon class="radar-shape" points="'+shape(points())+'"/>';
  for(const p of points())svg+='<circle class="radar-point" cx="'+p[0]+'" cy="'+p[1]+'" r="3"/>';
  v.forEach((n,i)=>{const a=-Math.PI/2+i*2*Math.PI/5,x=cx+Math.cos(a)*173,y=cy+Math.sin(a)*166;svg+='<text class="radar-label" x="'+x+'" y="'+(y-2)+'" text-anchor="middle">'+labels[i]+'</text><text class="radar-number" x="'+x+'" y="'+(y+23)+'" text-anchor="middle">'+n+'</text>';});
  svg+='</svg>';
  return '<section class="iv-detail-page"><header class="iv-title"><span>'+musicLabel('進化鏈最佳個體值','Best family IVs')+'</span><small>0 – 31</small></header><div class="iv-main"><div class="iv-radar">'+svg+'</div><div class="iv-values">'+v.map((n,i)=>'<div class="iv-row"><span>'+labels[i]+'</span><strong>'+n+' <small>/ 31</small></strong><div class="iv-track"><span style="width:'+n/31*100+'%"></span></div></div>').join('')+'</div></div><p class="iv-note">'+musicLabel('同一進化鏈逐項保留最高值；新捕獲的數值較低時，不會覆蓋原有記錄。','Each stat keeps its highest recorded value across the evolution family. Lower values never replace it.')+'</p></section>';
 };
 // Defaults are available immediately in memory. Persist on the next real
 // profile change, avoiding a cloud write merely because an old account opens.
};
})();
