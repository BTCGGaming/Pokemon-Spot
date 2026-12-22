/* Starting appearances belong to individual party slots. No change to unlocks or wild rolls. */
globalThis.installTeamForms=function(){
 'use strict';
 if(globalThis.teamForms)return;
 const label=(zh,en)=>musicLabel(zh,en);
 const families=new Map();
 const define=(root,target,list,cols)=>{
  if(!speciesById(root)||!speciesById(target))return;
  const spec={root,target,cols,list:list.map(([key,zh,en])=>({key,zh,en}))};
  families.set(root,spec);
  families.set(target,spec);
 };
 const letters=[...'abcdefghijklmnopqrstuvwxyz','exclamation_mark','question_mark'];
 define(201,201,letters.map((key,i)=>[key,'ABCDEFGHIJKLMNOPQRSTUVWXYZ!?'[i],'ABCDEFGHIJKLMNOPQRSTUVWXYZ!?'[i]]),14);
 define(741,741,[['baile','熱辣熱辣','Baile'],['pompom','啪滋啪滋','Pom-Pom'],['pau','呼拉呼拉','Pa’u'],['sensu','輕盈輕盈','Sensu']],4);
 define(774,774,[['red','紅色','Red'],['orange','橙色','Orange'],['yellow','黃色','Yellow'],['green','綠色','Green'],['blue','藍色','Blue'],['indigo','靛色','Indigo'],['violet','紫色','Violet']],7);
 define(868,869,[
  ['vanilla-cream','香草奶油','Vanilla Cream'],['ruby-cream','紅鑽奶油','Ruby Cream'],
  ['matcha-cream','抹茶奶油','Matcha Cream'],['mint-cream','薄荷奶油','Mint Cream'],
  ['lemon-cream','檸檬奶油','Lemon Cream'],['salted-cream','雪鹽奶油','Salted Cream'],
  ['ruby-swirl','紅鑽綜合','Ruby Swirl'],['caramel-swirl','焦糖綜合','Caramel Swirl'],['rainbow-swirl','三色综合','Rainbow Swirl']
 ],5);
 // Gate the whole feature by the actual playable roster, never the preview list.
 if(globalThis.paldeaRegion){
  define(924,925,[['four','四隻家庭','Family of Four'],['three','三隻家庭','Family of Three']],2);
  define(931,931,[['green-plumage','綠羽毛','Green Plumage'],['blue-plumage','藍羽毛','Blue Plumage'],['yellow-plumage','黃羽毛','Yellow Plumage'],['white-plumage','白羽毛','White Plumage']],4);
  define(978,978,[['curly','上弓姿勢','Curly Form'],['droopy','下垂姿勢','Droopy Form'],['stretchy','平挺姿勢','Stretchy Form']],3);
  define(206,982,[['two-segment','二節形態','Two-Segment'],['three-segment','三節形態','Three-Segment']],2);
  define(999,999,[['chest','寶箱形態','Chest Form'],['roaming','徒步形態','Roaming Form']],2);
  define(8128,8128,[['combat','鬥戰種','Combat Breed'],['blaze','火熾種','Blaze Breed'],['aqua','水瀾種','Aqua Breed']],3);
 }
 const valid=(id,key)=>families.get(id)?.list.find(f=>f.key===key)?.key;
 const choice=(id,traits)=>valid(id,traits?.setupForm)??families.get(id)?.list[0].key;
 const startTraits=(id,traits)=>{
  const key=choice(id,traits);
  if(!key)return traits;
  const selected={...traits,setupForm:key};
  if(globalThis.paldeaRoster?.shapes?.[id]?.[key])selected.p9Form=key;
  return selected;
 };
 function creamFields(key){
  const flavor=valid(869,key);
  if(!flavor)return {};
  return {galarForm:flavor,galarPermanentForm:flavor,galarFormKey:flavor==='vanilla-cream'?'869':'869-'+flavor};
 }
 function preview(mon,traits,shiny){
  const m={...mon,shiny},id=m.id,key=choice(id,traits);
  if(!key||families.get(id).target!==id)return m;
  if(id===869)Object.assign(m,creamFields(key));
  else if(id===201)m.unownForm=key;
  else if(id===741||id===774){
   m.alolaFormKey=id+'-'+key;
   const form=alolaData.forms[id]?.find(f=>f.key===key);
   if(form)m.type=form.type;
  }else{
   m.p9Form=key;
   const form=globalThis.paldeaRoster?.shapes?.[id]?.[key];
   if(form)m.type=form.type;
  }
  return m;
 }
 function catalog(mon){
  if(mode!=='formal'||mon.previewOnly||!families.has(mon.id))return mon;
  const spec=families.get(mon.id);
  return preview(mon,profile.teamPreferences[spec.root],mon.shiny);
 }
 const colorName=shiny=>label(shiny?'色違':'普通',shiny?'Shiny':'Normal');
 function display(mon,traits,shiny,{readonly,available}){
  const spec=families.get(mon.id),chosen=choice(mon.id,traits),target=speciesById(spec.target);
  const name=opt=>label(opt.zh,opt.en);
  const selected=name(spec.list.find(opt=>opt.key===chosen));
  const title=spec.target===spec.root?label('型態選擇','Form'):label('進化後的型態','Evolution form')+' · '+displayPokemon(target);
  const rows=Math.ceil(spec.list.length/spec.cols);
  const colorHint=spec.target===869&&available?label('九種口味共用色違造型','All nine creams share one Shiny look'):
   label('可選配色 '+(available?2:1)+' 種',available?'2 available colors':'1 available color');
  const html='<section class="ui091-detail-page choice-panel" data-form-rows="'+rows+'" data-form-total="'+spec.list.length+'">'+
   '<div class="choice-title"><strong>'+title+'</strong><span>'+selected+'</span></div>'+
   '<div class="form-choices" style="--choice-cols:'+spec.cols+'" role="group" aria-label="'+title+'">'+spec.list.map(opt=>{
    const subject=preview(target,{setupForm:opt.key},false);
    return '<button type="button" data-setup-form="'+opt.key+'" aria-pressed="'+(opt.key===chosen)+'" '+(readonly?'disabled':'')+'>'+
     '<img alt="" src="'+sprite(subject)+'"><span>'+name(opt)+'</span></button>';
   }).join('')+'</div>'+
   '<div class="choice-title"><strong>'+label('色違收藏','Shiny collection')+'</strong><span>'+colorHint+'</span></div>'+
   '<div class="form-colors" role="group" aria-label="'+label('配色','Color')+'">'+
   Array.from({length:8},(_,i)=>{
    if(i>1)return '<div class="form-reserved" aria-disabled="true" title="'+label('未開放','Unavailable')+'"><span aria-hidden="true">–</span></div>';
    const variant=i===1,locked=variant&&!available,active=variant===shiny&&!locked;
    const paint=preview(target,{setupForm:chosen},variant&&!locked);
    return '<button type="button" data-shiny-version="'+(variant?'shiny':'normal')+'" aria-pressed="'+active+'" '+(readonly||locked?'disabled':'')+'>'+
     '<img src="'+sprite(paint)+'" alt=""><span>'+colorName(variant)+'</span><small>'+label(locked?'未解鎖':active?'使用中':'可使用',locked?'Locked':active?'In use':'Available')+'</small></button>';
   }).join('')+'</div></section>';
  return {html,help:selected+' · '+colorName(shiny)};
 }
 $('teamMemberDetails').addEventListener('click',event=>{
  const button=event.target.closest('button[data-setup-form]');
  if(!button||button.disabled||mode!=='formal'||musicScreen!=='setup'||memberTab!=='shiny'||(memberEvolutionPath.at(-1)??configuringMember)!==configuringMember)return;
  const id=configuringMember,key=valid(id,button.dataset.setupForm);
  if(!key||!(globalThis.ui091MenuTeam?.canStart(speciesById(id))||promotionDraft))return;
  event.preventDefault();
  selectedTraits.set(id,{...selectedTraits.get(id),setupForm:key});
  rememberMemberSettings(id);
  renderTeamMember();
  $('teamMemberDetails').querySelector('button[data-setup-form][aria-pressed="true"]')?.focus({preventScroll:true});
 });
 const signature=()=>Array.from(families.keys(),id=>valid(id,profile.teamPreferences[id]?.setupForm)||'').join('|');
 globalThis.teamForms={families,valid,choice,preview,catalog,startTraits,creamFields,display,signature};
 // Color the existing vanilla pixels in game, retaining the eyes, decoration and outline.
 // Original front/back artwork, when registered, takes precedence over a palette.
 const colors={
  'matcha-cream':[0xcde09e,0x93b079,0x536445,0x7ca947],
  'mint-cream':[0xc2eee1,0x7abfba,0x486176,0x51c2ab],
  'lemon-cream':[0xffec97,0xe1b75d,0x866046,0xf6aa38],
  'salted-cream':[0xe5effb,0xa6b5d4,0x5a5977,0x81a0cf],
  'ruby-swirl':[0xfce5d6,0xdba6bc,0x965368,0xf595b2,0xf282ad,0xcc6291],
  'caramel-swirl':[0xffe7bf,0xe1b088,0x754634,0xc9853f,0xe8a458,0xb9713f],
  'rainbow-swirl':[0xfce4ca,0xe6a8a0,0x815378,0xf48d98,0x92dbc7,0x75aec0]
 };
 const originals=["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"];
 const sprites=galarAssets.species;
 const sizes=new Map(),oldSize=pokerogueArt.size;
 pokerogueArt.size=src=>sizes.get(src)??oldSize(src);
 function buildPalettes(source,back){
  const prefix=back?'back/':'';
  const cv=document.createElement('canvas');cv.width=source.naturalWidth;cv.height=source.naturalHeight;
  const ctx=cv.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(source,0,0);
  const pixels=ctx.getImageData(0,0,cv.width,cv.height);
  const original=pixels.data.slice();
  for(const [key,palette]of Object.entries(colors)){
   const id=prefix+'869-'+key;
   if(sprites[id])continue;
   const out=pixels.data;
   for(let i=0;i<out.length;i+=4){
    if(!original[i+3])continue;
    const rgb=original[i]<<16|original[i+1]<<8|original[i+2];
    const pos=rgb===0xfde4d0?0:rgb===0xd6a4b0?1:rgb===0x855459?2:rgb===0xf28a95?3:
      [0xfae1cd,0xfbe2ce,0xfce3cf].includes(rgb)?4:[0xd3a1ad,0xd4a2ae].includes(rgb)?5:-1;
    if(pos<0)continue;
    const paint=palette[pos]??palette[pos-4];
    out[i]=paint>>16;out[i+1]=(paint>>8)&255;out[i+2]=paint&255;
   }
   ctx.putImageData(pixels,0,0);
   const url=cv.toDataURL();
   sprites[id]=url;sizes.set(url,[cv.width,cv.height]);
  }
 }
 for(const [index,base]of originals.entries()){
  const back=index===1,prefix=back?'back/':'';
  for(const key of Object.keys(colors))sprites[prefix+'shiny/869-'+key]??=sprites[prefix+'shiny/869'];
  const image=new Image();
  image.onload=()=>{buildPalettes(image,back);if(!back&&$('teamMemberDialog')?.open&&memberTab==='shiny'&&families.get(configuringMember)?.target===869)renderTeamMember();};
  image.src='data:image/png;base64,'+base;
 }
};

