// Pure helpers shared by the interactive review and the isolated battle tests.
globalThis.paradox=(()=>{
 const kind=id=>id===1007?'格鬥':id===1008?'電':null;
 const stripe=(id,n)=>Array.from({length:5},(_,i)=>id===1007?n*5+i:n+i*5);
 function turn(board,id,n){
  if(!kind(id)||!Number.isInteger(n)||n<0||n>=5)return null;
  const cells=stripe(id,n),cross=new Set(cells),result=board.slice();
  cells.forEach(i=>result[i]=kind(id));
  return {id,n,cells,cross,result};
 }
 // A changed square can stand for Dragon, never an untouched Fighting/Electric square.
 function extend(chosen,lines,matches,wild){
  if(!chosen)return matches;
  const occupied=new Set(matches.map(m=>m.cells.join(',')));
  const added=[];
  for(const cells of lines){
   if(occupied.has(cells.join(','))||!cells.some(i=>chosen.cross.has(i))) continue;
   if(cells.some(i=>chosen.result[i]==='龍')&&cells.every(i=>chosen.cross.has(i)||['龍',wild].includes(chosen.result[i])))added.push({cells,type:'龍'});
  }
  return matches.concat(added);
 }
 return {kind,stripe,turn,extend};
})();
globalThis.p9Sig=(()=>{
const ruin={10286:1,10285:2,10284:3,10287:4},pending=new WeakMap();
// Alias the two non-functional preview IDs without rewriting stored player records.
function resolveId(id,a){
 return id===1007&&a===10288?21007:id===1008&&a===10289?21008:a
}
function init(){
 for(const [n,id,zh,en,desc,txt]of [
 [1007,21007,'悖論之道','Paradox Road','停輪後可選一橫排暫時轉為格鬥，可與龍混連。','After spinning, turn one row into Fighting symbols that can also link with Dragon.'],
 [1008,21008,'悖論之徑','Paradox Path','停輪後可選一直欄暫時轉為電，可與龍混連。','After spinning, turn one column into Electric symbols that can also link with Dragon.'],
 [1017,10303],[1024,10307,null,null,'每關首次上場自動太晶化，變為太晶甲殼。','Terastallizes on first entry each stage.'],
 [0,10308,null,null,'滿血時受到的招式效果不好。被招式扣血後進入星晶型態。','Resists hits at full HP. Upon taking move damage, enters Stellar Form.'],
 [0,10309,null,null,'變形時清除天氣及場地，抵抗所有招式傷害。','Clears weather and terrain on transformation and resists incoming attacks.'],
 [1025,10310,null,null,'以招式使對手中毒或劇毒時，也使其混亂。','Poisoning a target with a move also confuses it.'],
 ...[1,2,3,4].map((i)=>[1000+i,[0,10286,10285,10284,10287][i],null,null,'在場時降低對手'+statNames[i]+' 25%，相同特性除外。','Reduces the opposing '+['','Attack','Defense','Sp. Atk','Sp. Def'][i]+' by 25% except against the same ability.']),
 ...[1014,1015,1016].map(i=>[i,10302])]){
 if(n){
  signatureAbilities.set(n,id);
  const pool=speciesAbilities[n];
  if(pool&&[1007,1008].includes(n))pool.common=[...new Set(pool.common.map(a=>resolveId(n,a)))];
  if(pool&&!pool.common.includes(id)&&pool.hidden!==id)pool.common=[...pool.common,id];
 }
 if(zh){abilityNames[id]=zh;englishNames.abilities[id]=en}
 if(desc)Object.defineProperty(abilityDescriptions,id,{configurable:true,get:()=>musicLabel(desc,txt)});
 }
}
function shape(s,p,key,ab){
 const ratio=p.left/p.hp;
 p.p9Form=key;p.abilityId=ab;delete p.p9Tera;delete p.p9Original;
 paldeaRegion.restoreForm(p,s);
 if(key){p.p9Original=p.type.slice();p.p9Tera=key==='stellar'?'星晶':'普通';p.p9ShellStage=s.stage}
 else {delete p.p9ShellStage;delete p.p9Stars}
 if(s.team.includes(p))setBattleLevel(p,p.level,s);
 else applyEnemyBoosters(p,s.stage,s.enemyItems);
 p.left=ratio>0?Math.max(1,Math.round(p.hp*ratio)):0;
}
// Keep the state change at entry, but wait for the actual send-out before
// drawing over the portrait. A bench member never has a visible transformation.
const arrivals=new WeakSet();
function reveal(s){
 if(s!==state||$('battleScreen').hidden)return;
 for(const [side,p] of [['player',s.team[s.active]],['enemy',s.enemy]]){
  if(!arrivals.has(p)||$(side).classList.contains('pre-intro')||side==='player'&&s.playerSending)continue;
  arrivals.delete(p);
  if(!p.left||p.abilityId!==10308)continue;
  globalThis.pokemonAbilityFeedback?.showNow(s,p,10307);
  flash(s,p,false);
 }
}
function enter(s,p){
 const a=activeAbility(p);
 if(ruin[a])abilityNotice(s,p,a);
 if(p.id!==1024||a!==10307||!p.left||s.won||s.result)return;
 shape(s,p,'terastal',10308);arrivals.add(p);
}
function hit(s,p){
 if(p.id!==1024||activeAbility(p)!==10308||!p.left)return;
 shape(s,p,'stellar',10309);delete s.weather;delete s.terrain;delete s.alolaTerrainUntil;
 updateWeatherAbilities(s);
 arrivals.delete(p);
 if(s===state){
  // Update the portrait, HP and move effectiveness before the next strike.
  render(false);
  globalThis.pokemonAbilityFeedback?.showNow(s,p,10309);
  flash(s,p,true);
 }
}
function reset(s){
 for(const p of [...s.team,...(s.foes??[s.enemy])]){
  if(p?.id!==1024||p.p9ShellStage==null)continue;
  arrivals.delete(p);shape(s,p,'',10307);
  if(p.left&&(p===s.team[s.active]||p===s.enemy))flash(s,p,false);
 }
}
function resist(t){const a=activeAbility(t);return a===10309||a===10308&&t.hp===t.left}
function sure(p,type){return p.id===1017&&activeAbility(p)===({草:10303,水:10304,火:10305,岩石:10306})[type]&&type===(p.p9MaskType??'草')}
function poison(s,t){
 const f=moveFailureActors.get(s);
 if(f?.target===t&&activeAbility(f.source)===10310&&t===(f.side==='player'?s.enemy:s.team[s.active])&&!t.confusion){
 confuseTarget(s,t,1);if(t.confusion)abilityNotice(s,f.source,10310)
 }
}
function lower(s,p,index){
 const t=s?.enemy===p?s.team[s.active]:s?.team?.[s.active]===p?s.enemy:null;
 return t?.left&&ruin[activeAbility(t)]===index&&activeAbility(p)!==activeAbility(t)
}
const cx=i=>383+128*(i%5),cy=i=>437+58*Math.floor(i/5),clamp=x=>Math.max(0,Math.min(1,x)),D=Math.PI*2,noise=i=>Math.abs(Math.sin(i*73.452)*1547.37)%1;
function drawingTools(ctx){
function line(X,Y,c,width=2){ctx.beginPath();X.forEach((x,i)=>ctx.lineTo(x,Y[i]));ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()}
function shine(x,y,r,c,alpha=1){ctx.save();ctx.globalAlpha*=clamp(alpha);ctx.translate(x,y);ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<8;i++){const a=i*D/8,k=i%2?.21:1;ctx.lineTo(r*k*Math.cos(a),r*k*Math.sin(a))}ctx.fill();ctx.restore()}
function halo(x,y,r,color,opacity){if(r<=0)return;ctx.save();ctx.globalAlpha*=clamp(opacity);const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'white');g.addColorStop(.3,color);g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
 return {line,shine,halo};
}
function flash(s,p,star){
 if(s!==state||!$('arena').offsetWidth||reducedMotion.matches||p!==s.enemy&&p!==s.team[s.active])return;
 requestAnimationFrame(()=>{if(s!==state||p!==s.enemy&&p!==s.team[s.active])return;
 renderBattleProgress(s);
 const side=s.enemy===p?'enemy':'player';
 runFx($('arena'),740,(ctx,t,tools)=>{
   if(side==='enemy'){ctx.translate(1280,345);ctx.rotate(Math.PI)}
   crystals(t,star,ctx,tools)
 });
 })
}
function runFx(node,duration,paint){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 canvas.width=1280;canvas.height=720;
 canvas.style.cssText='position:fixed;pointer-events:none;z-index:9900';
 document.body.append(canvas);
 const arena=node===$('arena'),start=performance.now(),tools=drawingTools(ctx);
 return new Promise(resolve=>{
 function loop(n){
 const r=node.getBoundingClientRect(),sx=r.width/(arena?674:632),sy=r.height/(arena?303:283);
 Object.assign(canvas.style,{left:r.left-(arena?303:323)*sx+'px',top:r.top-(arena?20:408)*sy+'px',width:1280*sx+'px',height:720*sy+'px'});
 const t=Math.min(duration,(n-start)*battleSpeed);
 try{ctx.clearRect(0,0,1280,720);ctx.save();paint(ctx,t,tools);ctx.restore()}catch(e){console.error(e);canvas.remove();resolve();return}
 if(t>=duration||!r.width){canvas.remove();resolve()}else requestAnimationFrame(loop)
 }loop(start)
 })
}
async function choose(s,board){
 const p=s.team[s.active],id=p.id,h=id===1007;
 if(!p.left||s.tutorial||(!h&&id!==1008)||activeAbility(p)!==20000+id||s!==state||!$('grid').offsetWidth)return null;
 const root=document.createElement('div'),grid=$('grid');
 root.id='paradoxChoice';root.setAttribute('role','group');root.setAttribute('aria-label',displayAbility(activeAbility(p)));
 root.style.cssText='position:fixed;z-index:9899;pointer-events:none';
 document.body.append(root);
 function align(){const r=grid.getBoundingClientRect();Object.assign(root.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})}
 align();window.addEventListener('resize',align);
 const n=await new Promise(resolve=>{
 const finish=i=>{removeEventListener('keydown',key,true);removeEventListener('resize',align);root.remove();resolve(i)};
 const key=e=>{if(document.querySelector('dialog[open]'))return;if(e.key==='Escape'||/^[1-5]$/.test(e.key)){e.preventDefault();e.stopPropagation();finish(e.key==='Escape'?-1:+e.key-1)}};
 addEventListener('keydown',key,true);
 for(let i=0;i<6;i++){
 const b=document.createElement('button'),color=h?'#ff9033':'#26ccff';
 b.style.cssText='position:absolute;pointer-events:auto;padding:0;min-width:0;min-height:0;cursor:pointer;'+(i===5?'bottom:103%;right:0;background:#252538;color:white;font-size:clamp(12px,1.45vw,23px);padding:2px 8px;':'background:'+color+'22;border:2px solid '+color+';box-shadow:inset 0 0 8px '+color+';'+(h?'width:100%;height:20%;left:0;top:':'height:100%;width:20%;top:0;left:')+i*20+'%');
 if(i===5){b.dataset.skip='true';b.textContent=musicLabel('跳過','Skip');}else{b.setAttribute('aria-label',musicLabel('第 '+(i+1)+(h?' 橫排':' 直欄'),(h?'Row ':'Column ')+(i+1)));b.dataset.stripe=i;if(!reducedMotion.matches)b.animate([{opacity:1},{opacity:.48}],{duration:430,iterations:Infinity,direction:'alternate'})}
 b.onclick=()=>finish(i===5?-1:i);root.append(b);
 }
 $('notice').textContent=h?musicLabel('請選一橫排轉為格鬥系','Choose a row for Fighting'):musicLabel('請選一直欄轉為電系','Choose a column for Electric');
 });
 if(s===state)$('notice').textContent='';
 const chosen=paradox.turn(board,id,n);
 if(!chosen||s!==state)return null;
 pending.set(s,{board:board.slice(),chosen,p});globalThis.pokemonAbilityFeedback?.showNow(s,p);
 if(!reducedMotion.matches){let last=board.join();
 const redraw=v=>{const str=v.join();if(str!==last){renderBoard(v);last=str}};
 await runFx(grid,710,(ctx,t,tools)=>tire(chosen,t,ctx,board,redraw,tools));
 }
 renderBoard(chosen.result);return chosen.result
}
function extend(s,p,m){const a=pending.get(s);return a?.p===p?paradox.extend(a.chosen,lines,m,wildReelType):m}
function snapshot(s){
 const a=pending.get(s);return a?{...s,board:a.board,matches:[]}:s
}
function clear(s){const a=pending.get(s);pending.delete(s);if(a){s.board=a.board;s.matches=[];if(s===state)renderBoard(a.board)}}
function tire(chosen,t,ctx,track,board,tools){
 const {line,shine,halo}=tools;

 const h=chosen.id===1007,c=h?'#ff7624':'#34bbff',b=h?'#ffc658':'#9ffbff',len=h?630:289,w=h?45:69;
 const p=clamp(t/490),head=(len+105)*p-35,tail=head-198;
 ctx.save();ctx.translate(h?324:cx(chosen.n),h?cy(chosen.n*5):407);if(!h)ctx.rotate(Math.PI/2);
 ctx.beginPath();ctx.rect(-25,-w*.98,len+50,w*1.96);ctx.clip();
 ctx.globalAlpha=clamp((710-t)/250);
 for(let i=0;i<30;i++){
  const y=(noise(i)-.5)*w*1.65,x=head-180*noise(i+30);
  line([x-23-noise(i)*55,x],[y,y],i%2?c:b,i%3+1);
 }
 for(let i=0;i<len;i+=16){
  if(i>head||i<tail-120)continue;
  ctx.save();ctx.globalAlpha*=clamp((i-tail+120)/260);ctx.translate(i,0);
  for(const side of [-1,1]){
   ctx.save();ctx.scale(1,side);
   ctx.fillStyle='#2d2631';ctx.beginPath();ctx.moveTo(0,2);ctx.lineTo(-10,w*.45);ctx.lineTo(2,w*.45);ctx.lineTo(11,2);ctx.closePath();ctx.fill();
   line([-9,-4],[w*.44,w*.24],c,3);ctx.fillStyle='#0e1727';ctx.fillRect(-6,w*.48,10,4);ctx.restore();
  }
  ctx.restore();
 }
 halo(head,0,w*1.4,c,.9);ctx.translate(head,0);
 for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(0,0,11+i*7,w*.72+i*5,0,0,D);ctx.strokeStyle=i?c:'#fff5d9';ctx.lineWidth=i?4:6;ctx.stroke()}
 for(let i=0;i<16;i++){let a=noise(i+15)*D;shine(Math.cos(a)*(10+noise(i)*33),Math.sin(a)*w*.83,i%3*3+3,i%2?'#fff':b)}
 ctx.restore();
 const boardNow=track.slice();chosen.cells.forEach((idx,i)=>{if(head>=len*(i+.5)/5)boardNow[idx]=chosen.result[idx]});board(boardNow);
}
function crystals(t,star,ctx,tools){
 const {line,shine,halo}=tools;

 const p=clamp(t/740),x=477,y=246,r=155-Math.sin(p*Math.PI)*103,C=['#85ffff','#539aff','#f4faff','#fd94ee','#fff693','#8cffb9'];
 ctx.save();ctx.beginPath();ctx.rect(303,22,674,301);ctx.clip();
 const flash=Math.sin(p*Math.PI);halo(x,y,155,C[star?3:0],flash*.72);
 for(let i=0;i<18;i++){
 const a=i*D/18+p*2.7,rad=r*(.82+noise(i)*.41),X=x+Math.cos(a)*rad,Y=y+Math.sin(a)*rad*.76;
 ctx.save();ctx.globalAlpha=flash;ctx.translate(X,Y);ctx.rotate(a-1.57);
 const w=7+noise(i)*10,h=24+noise(i)*19;
 ctx.fillStyle=C[i%(star?6:3)];ctx.strokeStyle='#314472';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(w,-4);ctx.lineTo(0,9);ctx.lineTo(-w,-4);ctx.closePath();ctx.fill();ctx.stroke();
 line([0,0,w],[9,-h,-4],'#fff',1.6);ctx.restore();
 shine(X+26,Y,14*flash,'#fff',flash);
 }
 if(star){
 for(let i=0;i<3;i++){let q=clamp((p-.35-i*.08)*2);ctx.strokeStyle=C[i];ctx.lineWidth=6*(1-q);ctx.globalAlpha=1-q;ctx.beginPath();ctx.ellipse(x,y,550*q,214*q,0,0,D);ctx.stroke()}
 }
 ctx.restore();
}

return {init,resolveId,snapshot,reveal,enter,hit,reset,resist,lower,poison,sure,choose,extend,clear};
})();
