/* Alola signature animations: approved revision 4, 2026-11-30. */
(() => {
  'use strict';
  const SUN=[1,2,3,5,9,10,14,15,19,21,22,23];
  const MOON=[0,1,3,4,5,9,10,14,15,19,20,21,23,24];
  const CROSS=[2,7,10,11,12,13,14,17,22];
  const CORNERS=[0,4,20,24];
  const labels={
    'tapu-koko':['卡璞・鳴鳴','電流竄動'], 'tapu-lele':['卡璞・蝶蝶','島嶼精神'],
    'tapu-bulu':['卡璞・哞哞','豐收氣息'], 'tapu-fini':['卡璞・鰭鰭','潔淨白霧'],
    'type-null':['屬性：空','拘束裝甲'],silvally:['銀伴戰獸','記憶共鳴'],
    cosmog:['科斯莫古','星雲塵埃'],cosmoem:['科斯莫姆','星河凝聚'],
    solgaleo:['索爾迦雷歐','日輪閃耀'],lunala:['露奈雅拉','月輪帷幕'],
    necrozma:['奈克洛茲瑪','吞光稜鏡'],magearna:['瑪機雅娜','靈動齒輪'],
    marshadow:['瑪夏多','影中奪勢'],zeraora:['捷拉奧拉','電流接力'],
    meltan:['美錄坦','廢鐵回收'],melmetal:['美錄梅塔','熔鑄'],
    nihilego:['虛吾伊德','寄生思維'],buzzwole:['爆肌蚊','完美出拳'],
    pheromosa:['費洛美螂','完美主義'],xurkitree:['電束木','串聯電路'],
    celesteela:['鐵火輝夜','竹筒蓄能'],kartana:['紙御劍','折紙刀法'],
    guzzlord:['惡食大王','無底胃袋'],poipole:['毒貝比','塗鴉毒針'],
    naganadel:['四顎針龍','穿刺軌跡'],stakataka:['壘磊石','活體高塔'],
    blacephalon:['砰頭小丑','斷頭煙火']
  };
  const styles=`
  .alola-fx-rune>svg,.alola-fx-seal>svg{width:100%;height:100%;display:block}

.alola-fx-punch-svg{filter:drop-shadow(0 5px 0 #392535aa) drop-shadow(0 0 10px #ff9259);transform-origin:50% 70%}
.alola-fx-punch-svg img,.alola-fx-punch-svg svg,.alola-fx-paint-svg svg,.alola-fx-paint-svg img,.alola-fx-padlock svg,.alola-fx-padlock img{width:100%;height:100%;display:block;overflow:visible;image-rendering:pixelated}
.alola-fx-shockwave{border:5px solid #fff1bd;border-radius:50%;box-shadow:0 0 0 4px #e56c49,0 0 16px #ffe58c,inset 0 0 10px #f9b359}
.alola-fx-dust{background:#f0a06b;box-shadow:2px 2px #6c363d;image-rendering:pixelated}
.alola-fx-paint-svg{will-change:transform,opacity}
.alola-fx-poison-drop{background:#af68f3;border:2px solid #e1b9ff;border-radius:50% 50% 50% 0;box-shadow:0 0 8px #af68f3;transform:rotate(-45deg)}
.alola-fx-padlock{will-change:transform,opacity;z-index:25}
.alola-fx-firework-flare{border-radius:50%;background:radial-gradient(ellipse,#ffffffed 0 8%,#fff4bad0 18%,#ffb9f680 38%,#a5ecff38 58%,transparent 70%);mix-blend-mode:screen}
.alola-fx-confetti{image-rendering:pixelated;box-shadow:0 0 7px var(--fx-color)}


  .alola-live-fx{contain:strict}
  .alola-fx-node{position:absolute;pointer-events:none;box-sizing:border-box;z-index:10}
  .alola-fx-halo{will-change:transform,opacity}
  .alola-fx-halo:before{content:'';position:absolute;inset:-21.43%;background:var(--halo-art) center/100% 100% no-repeat}
  .alola-fx-ray{height:4px;background:var(--fx-color);transform-origin:0 50%;box-shadow:0 0 8px var(--fx-color),0 0 3px white;border-radius:3px}
  .alola-fx-rune{display:grid;place-items:center;font-family:monospace;font-weight:900;text-shadow:0 0 7px var(--fx-color);color:var(--fx-color);font-size:clamp(16px,3.5vw,46px)}
  .alola-fx-paint{background:#7937cbe0;border:2px solid #d8b7ff;border-radius:39% 58% 42% 55%;box-shadow:4px 4px 0 #30114688,0 0 12px #9c56e8}
  .alola-fx-paint:after{content:'';position:absolute;width:11%;height:39%;right:14%;bottom:-17%;background:#7937cb;border-radius:0 0 8px 8px}
  .alola-fx-lock{background:#28262edc;color:#ffdc76;border:2px solid #ffdc76;font-size:clamp(10px,1.2vw,18px);display:grid;place-items:center;line-height:1;border-radius:3px}
  .alola-fx-seal{color:#0b0911;text-shadow:2px 2px #b8a0d1;font:bold 70px/1 sans-serif;display:grid;place-items:center}
  .alola-fx-ghost{position:absolute;pointer-events:none;z-index:20;display:grid;place-items:center;will-change:transform;image-rendering:pixelated}
  .alola-fx-ghost>*{max-width:75%;max-height:75%;object-fit:contain}
  .alola-fx-symbol{filter:drop-shadow(0 0 5px var(--fx-color));will-change:transform,opacity}
  .alola-fx-symbol>*{width:82%!important;height:82%!important;max-width:none!important;max-height:none!important;object-fit:contain}
  .alola-fx-orb{aspect-ratio:1;will-change:transform,opacity}
  .alola-fx-orb>img{width:100%;height:100%;display:block}
  .alola-fx-beam{height:clamp(9px,1.1vw,18px);border-radius:8px;background:linear-gradient(0deg,#498c7b00 0%,#6fcbb8 17%,#d7fff2 35%,white 45% 55%,#d7fff2 65%,#6fcbb8 83%,#498c7b00 100%);box-shadow:0 0 13px #82ecce,0 0 26px #adffe0;transform-origin:0 50%}
  .alola-fx-impact-star{background:#edfff7;clip-path:polygon(50% 0,60% 34%,84% 12%,70% 40%,100% 50%,69% 61%,89% 87%,60% 70%,50% 100%,40% 69%,13% 88%,30% 60%,0 50%,33% 40%,12% 15%,40% 33%);filter:drop-shadow(0 0 8px #87efc7)}
  .alola-fx-halo.alola-fx-sun-aura{border-color:#ffce60;background:radial-gradient(circle,#ffeab766,#ffaf2b66 35%,#f68b1222 60%,transparent 73%);box-shadow:0 0 28px #f6a11c,inset 0 0 18px #ffd67a;border-radius:50%}

  .alola-fx-fist{color:#fff5cf;background:#b13232;border:4px solid #351a29;border-radius:40% 30% 35% 35%;box-shadow:inset -7px -7px #722a38;font:bold clamp(17px,4vw,48px)/1 sans-serif;display:grid;place-items:center;transform:rotate(-15deg)}
  .alola-fx-fist:after{content:'';position:absolute;inset:17% 12% 43%;background:repeating-linear-gradient(90deg,transparent 0 23%,#602836 24% 28%);border-bottom:3px solid #602836}
  .alola-fx-paper{background:#fffee9;border:2px solid #e2a93c;box-shadow:2px 2px #484044;clip-path:polygon(50% 0,100% 33%,73% 100%,50% 78%,27% 100%,0 33%)}
  .alola-fx-shadow{background:radial-gradient(ellipse,#352344 0 35%,#79324f 55%,transparent 72%);filter:drop-shadow(0 0 8px #5a254f);border-radius:50%}
  .alola-fx-spark{border-radius:1px;background:var(--fx-color);box-shadow:0 0 7px var(--fx-color)}
  .alola-fx-mist{background:radial-gradient(ellipse,#f8ffffc9,#c6e8ff77 45%,transparent 72%);border-radius:50%;filter:blur(2px)}
  `;
  const sharedStyle=document.createElement('style');sharedStyle.dataset.alolaEffectStyles='true';sharedStyle.textContent=styles;document.head.append(sharedStyle);
  const effectBase=new URL('.',document.currentScript.src),celestialArt={};
  for(const key of ['sun','moon','poison','lock']){const image=new Image();image.src=new URL('alola-'+key+'-effect.png',effectBase).href;image.decode().catch(()=>{});celestialArt[key]=image;}
  const haloArt=new Map();
  const runeArt=new Map();
  function runeBitmap(tint){
    if(runeArt.has(tint))return runeArt.get(tint);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=100;const g=canvas.getContext('2d');
    g.beginPath();g.moveTo(50,3);for(const [x,y]of [[61,35],[94,50],[61,63],[50,96],[38,63],[5,50],[38,36]])g.lineTo(x,y);g.closePath();g.fillStyle=tint;g.fill();g.strokeStyle='#fff6da';g.lineWidth=3;g.stroke();
    const url='url("'+canvas.toDataURL()+'")';runeArt.set(tint,url);return url;
  }
  function haloBitmap(tint){
    if(haloArt.has(tint))return haloArt.get(tint);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=160;const g=canvas.getContext('2d');
    g.roundRect(24,24,112,112,25);g.shadowColor=tint;g.shadowBlur=12;g.strokeStyle=tint;g.lineWidth=3;g.fillStyle=tint+'38';g.fill();g.stroke();
    const url='url("'+canvas.toDataURL()+'")';haloArt.set(tint,url);return url;
  }
  // Rasterize reusable glows before battle, instead of compiling blur filters on a stopped reel.
  for(const tint of new Set(styles.match(/#[0-9a-f]{6}\b/gi)))haloBitmap(tint);
  function abortError(){return new DOMException('Preview cancelled','AbortError');}
  async function play(key,ctx){
    if(!labels[key])throw new RangeError('Unknown Alola preview: '+key);
    const board=ctx.boardEl,overlay=ctx.overlay,cells=ctx.cells;
    if(!board||!overlay||cells?.length!==25)throw new TypeError('A 5 × 5 board and overlay are required');
    const symbols=ctx.symbols.slice(),original=symbols.slice(),random=ctx.random??Math.random;
    const requestedScale=Math.max(.001,Number(ctx.timeScale??1)),requestedSpeed=1/requestedScale;
    const celestialSpeed=({1:.5,2:1,3:2})[requestedSpeed]??requestedSpeed;
    const pace=.58/(["solgaleo","lunala"].includes(key)?celestialSpeed:requestedSpeed);
    const nodes=new Set(),animations=new Set(),restores=[],persistent=new Set();let cleaned=false;
    const style=sharedStyle;
    const initialOverlay=ctx.cellBoxes&&ctx.destinationBoxes?null:overlay.getBoundingClientRect();
    const cachedBoxes=ctx.cellBoxes??cells.map(cell=>{const r=cell.getBoundingClientRect();return {x:r.left-initialOverlay.left,y:r.top-initialOverlay.top,w:r.width,h:r.height,cx:r.left-initialOverlay.left+r.width/2,cy:r.top-initialOverlay.top+r.height/2};});
    const destinationBoxes=ctx.destinationBoxes??new Map();
    if(!ctx.destinationBoxes)for(const target of [ctx.actorEl,ctx.enemyEl,ctx.libraryEl,ctx.actionEl,...(ctx.moveEls??[])])if(target?.getBoundingClientRect&&!destinationBoxes.has(target)){const r=target.getBoundingClientRect();destinationBoxes.set(target,{x:r.left-initialOverlay.left,y:r.top-initialOverlay.top,w:r.width,h:r.height,cx:r.left-initialOverlay.left+r.width/2,cy:r.top-initialOverlay.top+r.height/2});}
    const result={key,affected:[],moves:[],flights:[],cleanup,original};
    function check(){if(ctx.signal?.aborted)throw abortError();}
    function cleanup(){if(cleaned)return;cleaned=true;for(const a of animations)a.cancel();animations.clear();for(const n of nodes)n.remove();nodes.clear();for(const restore of restores.splice(0))restore();ctx.signal?.removeEventListener('abort',cleanup);}
    ctx.signal?.addEventListener('abort',cleanup,{once:true});
    function box(index){if(cachedBoxes)return cachedBoxes[index];const r=cells[index].getBoundingClientRect(),b=overlay.getBoundingClientRect();return {x:r.left-b.left,y:r.top-b.top,w:r.width,h:r.height,cx:r.left-b.left+r.width/2,cy:r.top-b.top+r.height/2};}
    function el(tag='div',cls='',text=''){const n=document.createElement(tag);n.className='alola-fx-node '+cls;n.textContent=text;overlay.append(n);nodes.add(n);return n;}
    function at(n,index,pad=.08){const r=box(index);Object.assign(n.style,{left:(r.x+r.w*pad)+'px',top:(r.y+r.h*pad)+'px',width:r.w*(1-2*pad)+'px',height:r.h*(1-2*pad)+'px'});return n;}
    function color(n,value){n.style.setProperty('--fx-color',value);if(n.classList.contains('alola-fx-halo'))n.style.setProperty('--halo-art',haloBitmap(value));return n;}
    async function delay(ms){check();let timer;await new Promise((resolve,reject)=>{const done=()=>{clearTimeout(timer);ctx.signal?.removeEventListener('abort',onabort);resolve();};const onabort=()=>{clearTimeout(timer);ctx.signal?.removeEventListener('abort',onabort);reject(abortError());};ctx.signal?.addEventListener('abort',onabort,{once:true});timer=setTimeout(done,ms*pace);});check();while(ctx.paused?.()){check();await new Promise(resolve=>setTimeout(resolve,30));}check();}
    function motion(n,frames,duration=650,extra={}){
      const task=(async()=>{check();const a=n.animate(frames,{duration:duration*pace,easing:'ease-out',...extra});animations.add(a);try{await a.finished;}catch(e){if(!cleaned)throw e;}finally{animations.delete(a);a.cancel();}check();})();
      // Some bursts launch particles before a later hit-stop/await. Observe each task
      // immediately, so cancellation during that gap cannot create dangling rejections.
      // Return the original task: callers still receive and handle genuine errors.
      task.catch(()=>{});
      return task;
    }
    function set(index,type){symbols[index]=type;ctx.replace?.(index,type);if(!result.affected.includes(index))result.affected.push(index);}
    function choose(list,count){const pool=list.slice(),out=[];while(pool.length&&out.length<count)out.push(pool.splice(Math.min(pool.length-1,Math.floor(random()*pool.length)),1)[0]);return out;}
    const all=Array.from({length:25},(_,i)=>i),wild=t=>['萬能','wild','Wild','全能','*'].includes(t);
    function group3(center,clipped=true){const r=Math.floor(center/5),c=center%5,out=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const nr=r+dr,nc=c+dc;if(nr>=0&&nr<5&&nc>=0&&nc<5)out.push(nr*5+nc);}return out;}
    async function glow(indices,tint='#ffe16a',duration=600){await Promise.all(indices.map(index=>{const n=color(at(el('div','alola-fx-halo'),index),tint);return motion(n,[{opacity:0,scale:'.55'},{opacity:1,scale:'1',offset:.28},{opacity:.85,scale:'1.03',offset:.78},{opacity:0,scale:'1.15'}],duration).finally(()=>{n.remove();nodes.delete(n);});}));}
    async function ray(from,to,tint='#ffe85c',duration=400){const a=typeof from==='number'?box(from):from,b=typeof to==='number'?box(to):to;const n=color(el('div','alola-fx-ray'),tint);const dx=b.cx-a.cx,dy=b.cy-a.cy;Object.assign(n.style,{left:a.cx+'px',top:a.cy+'px',width:Math.hypot(dx,dy)+'px',transform:'rotate('+Math.atan2(dy,dx)+'rad)'});await motion(n,[{opacity:0,scale:'.05 1'},{opacity:1,scale:'1 1',offset:.3},{opacity:0,scale:'1 1'}],duration);n.remove();nodes.delete(n);}
    async function electricArc(from,to){
      const a=box(from),b=box(to),pad=Math.min(a.w,a.h)*.24,dx=b.cx-a.cx,dy=b.cy-a.cy;
      const left=Math.min(a.cx,b.cx)-pad,top=Math.min(a.cy,b.cy)-pad,width=Math.abs(dx)+pad*2,height=Math.abs(dy)+pad*2;
      const x=a.cx-left,y=a.cy-top,points=[];
      for(let j=0;j<=8;j++){const t=j/8,offset=j===0||j===8?0:(j%2?1:-1)*(a.h*.10+random()*a.h*.11);points.push([x+dx*t-offset*.55,y+dy*t+offset]);}
      const n=el('canvas','alola-fx-electric');n.width=Math.ceil(width);n.height=Math.ceil(height);
      Object.assign(n.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
      const g=n.getContext('2d');g.lineJoin='bevel';g.lineCap='round';
      for(const [stroke,lineWidth]of [['#ffa71644',12],['#ffca3888',7],['#ffffd4',2.6]]){g.beginPath();points.forEach(([px,py],j)=>j?g.lineTo(px,py):g.moveTo(px,py));g.strokeStyle=stroke;g.lineWidth=lineWidth;g.stroke();}
      g.beginPath();for(const [j,mx,my,nx,ny]of [[3,dx*.16,-Math.abs(dy)*.25,dx*.09,dy*.04],[5,-dx*.09,Math.abs(dy)*.21,dx*.16,dy*.08]]){const [px,py]=points[j];g.moveTo(px,py);g.lineTo(px+mx,py+my);g.lineTo(px+mx+nx,py+my+ny);}g.strokeStyle='#ffe94f';g.lineWidth=1.5;g.stroke();
      const tip=color(el('div','alola-fx-electric-tip alola-fx-halo'),'#fff26e');Object.assign(tip.style,{left:a.cx-4+'px',top:a.cy-4+'px',width:'8px',height:'8px',borderRadius:'50%',background:'#fffde3'});
      const travel=motion(tip,points.map((p,j)=>({transform:'translate('+(p[0]-x)+'px,'+(p[1]-y)+'px)',opacity:j===8?0:1,offset:j/8})),310,{easing:'linear'});
      const jobs=[travel,motion(n,[{opacity:0},{opacity:1,offset:.12},{opacity:.5,offset:.32},{opacity:1,offset:.42},{opacity:.6,offset:.6},{opacity:1,offset:.72},{opacity:0}],400,{easing:'linear'})];
      await Promise.all(jobs);n.remove();tip.remove();nodes.delete(n);nodes.delete(tip);
    }
    async function convert(indices,type,tint='#f8eeff',duration=650){for(const i of indices)set(i,typeof type==='function'?type(i):type);await glow(indices,tint,duration);}
    function status(text){ctx.setStatus?.(text);}
    async function badge(index,text,tint='#ffe16a',duration=650){
      // Numeric and verbal feedback belongs in the status strip, never over the board.
      if(text&&!['✧','✦','✕'].includes(text))status(text);
      const n=color(at(el('div','alola-fx-rune'),index,.15),tint);
      Object.assign(n.style,{backgroundImage:runeBitmap(tint),backgroundSize:'100% 100%',backgroundRepeat:'no-repeat'});
      await motion(n,[{opacity:0,translate:'0 12%',scale:'.6'},{opacity:1,translate:'0 0',scale:'1',offset:.25},{opacity:1,offset:.8},{opacity:0,translate:'0 -20%'}],duration);n.remove();nodes.delete(n);
    }
    function destinationPoint(destination,fallbackIndex=12){
      if(destinationBoxes.has(destination))return destinationBoxes.get(destination);
      if(destination&&Number.isFinite(destination.cx)&&Number.isFinite(destination.cy))return destination;
      return box(fallbackIndex);
    }
    async function flySymbol(index,destination,tint='#e7e8ff',duration=850,delayMs=0,type=null){
      const a=box(index),b=destinationPoint(destination),n=color(el('div','alola-fx-ghost alola-fx-symbol'),tint);
      if(type&&ctx.symbolMarkup)n.innerHTML=ctx.symbolMarkup(type);
      else{
        const icon=cells[index].querySelector('.type-icon,svg,img');
        if(icon){const copy=icon.cloneNode(true),computed=getComputedStyle(icon);if(icon.matches('.type-icon'))Object.assign(copy.style,{backgroundImage:computed.backgroundImage,backgroundPosition:computed.backgroundPosition,backgroundSize:computed.backgroundSize,backgroundRepeat:computed.backgroundRepeat,display:'inline-block',width:'72%',height:'72%'});n.append(copy);}
        else n.innerHTML=cells[index].innerHTML;
      }
      Object.assign(n.style,{left:a.x+'px',top:a.y+'px',width:a.w+'px',height:a.h+'px'});
      await delay(delayMs);
      const dx=b.cx-a.cx,dy=b.cy-a.cy;
      await motion(n,[{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx*.4+'px,'+(dy*.4-25)+'px) scale(.9)',opacity:1,offset:.45},{transform:'translate('+dx+'px,'+dy+'px) scale(.3)',opacity:.2}],duration,{easing:'cubic-bezier(.35,0,.7,.45)'});
      result.flights.push({from:index,destination:destination===ctx.libraryEl?'library':destination===ctx.actionEl?'action':'actor',symbol:type??original[index]});
      n.remove();nodes.delete(n);
    }
    async function flyGroup(indices,destination,tint='#e7e8ff',type=null){
      await Promise.all([glow(indices,tint,430),...indices.map((index,i)=>flySymbol(index,destination,tint,820,i*30,type))]);
    }
    async function steelBeam(index,onImpact){
      const b=box(index),from={cx:b.cx-b.w*.18,cy:-b.h*.75},n=el('div','alola-fx-beam');
      const dx=b.cx-from.cx,dy=b.cy-from.cy;
      Object.assign(n.style,{left:from.cx+'px',top:from.cy+'px',width:Math.hypot(dx,dy)+'px',transform:'rotate('+Math.atan2(dy,dx)+'rad)'});
      await motion(n,[{opacity:0,scale:'.03 .4'},{opacity:1,scale:'1 1.35',offset:.2},{opacity:1,scale:'1 .95',offset:.65},{opacity:0,scale:'1 .1'}],420,{easing:'cubic-bezier(.18,.75,.35,1)'});
      n.remove();nodes.delete(n);
      onImpact?.();
      const impact=at(el('div','alola-fx-impact-star'),index,-.08);
      await motion(impact,[{opacity:1,scale:'.4',rotate:'0deg'},{opacity:1,scale:'1.25',rotate:'12deg',offset:.35},{opacity:0,scale:'1.6',rotate:'22deg'}],330);impact.remove();nodes.delete(impact);
    }
    async function pulseActor(tint='#8cffbb',side='player'){const target=side==='enemy'?ctx.enemyEl:ctx.actorEl;if(!target)return glow([12],tint);const r=destinationPoint(target),n=color(el('div','alola-fx-halo'),tint);Object.assign(n.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px',borderRadius:'50%'});await motion(n,[{opacity:0,scale:'.6'},{opacity:1,scale:'1',offset:.4},{opacity:0,scale:'1.2'}],650);n.remove();nodes.delete(n);}
    async function stars(indices,tint='#ffdf72'){await Promise.all(indices.map((i,j)=>badge(i,j%2?'✧':'✦',tint,650+j*30)));}
    function marker(index,cls,text){const n=at(el('div',cls,text),index,cls==='alola-fx-lock'?.32:.24);persistent.add(n);return n;}
    async function stage(side,direction){await ctx.stageEffect?.(side,direction);}
    const notice=()=>ctx.abilityNotice?.(labels[key][1]);
    try{
      check();if(key!=='zeraora')notice();
      if(key==='solgaleo'||key==='lunala'){
        const sun=key==='solgaleo',mask=sun?SUN:MOON,tint=sun?'#ffbd29':'#a8c8ff';
        const a=box(0),z=box(24),area={x:a.x,y:a.y,w:z.x+z.w-a.x,h:z.y+z.h-a.y};
        const orb=color(el('div','alola-fx-orb alola-fx-celestial'),tint);
        Object.assign(orb.style,{left:area.x+'px',top:area.y+'px',width:area.w+'px',height:area.h+'px',aspectRatio:'auto'});
        if(sun){
          orb.append(celestialArt.sun.cloneNode());
        }else{
          orb.append(celestialArt.moon.cloneNode());
        }
        const emblem=motion(orb,[{opacity:0,scale:'.83'},{opacity:.96,scale:'1',offset:.25},{opacity:.9,scale:'1.015',offset:.65},{opacity:0,scale:'1.045'}],950);
        for(const i of mask)set(i,sun?'超能力':'幽靈');
        await Promise.all([emblem,glow(mask,tint,520)]);orb.remove();nodes.delete(orb);
      }else if(key==='cosmog'||key==='cosmoem'){
        await Promise.all([stars(CORNERS,key==='cosmog'?'#df9aff':'#fff6b0'),convert(CORNERS,key==='cosmog'?'超能力':'萬能',key==='cosmog'?'#c88cff':'#fff5b4',500)]);
      }else if(key==='tapu-koko'){
        const sources=choose(all.filter(i=>symbols[i]==='電'),3),targets=new Set(),rays=[glow(sources,'#fff349',360)];
        for(const source of sources){const r=Math.floor(source/5),c=source%5;for(const [dr,dc]of [[-1,-1],[-1,1],[1,-1],[1,1]]){const nr=r+dr,nc=c+dc;if(nr<0||nr>4||nc<0||nc>4)continue;const index=nr*5+nc;targets.add(index);rays.push(electricArc(source,index));}}
        await Promise.all(rays);for(const i of targets)set(i,'電');await glow([...targets],'#ffe16a',260);
      }else if(key==='kartana'){
        const pivot=box(12),stepX=box(13).cx-pivot.cx,stepY=box(17).cy-pivot.cy;const jobs=[];for(const from of CROSS){if(from===12)continue;const r=Math.floor(from/5)-2,c=from%5-2,to=(c+2)*5+(2-r);const a=box(from),b=box(to),n=el('div','alola-fx-ghost');n.innerHTML=cells[from].innerHTML;Object.assign(n.style,{left:a.x+'px',top:a.y+'px',width:a.w+'px',height:a.h+'px'});const contents=[...cells[from].children];for(const content of contents){const old=content.style.visibility;content.style.visibility='hidden';restores.push(()=>content.style.visibility=old);}result.moves.push({from,to});const radius=Math.max(Math.abs(r),Math.abs(c)),angle=Math.atan2(r,c),frames=Array.from({length:13},(_,j)=>{const phase=angle+j*Math.PI/24;return {offset:j/12,opacity:1,transform:'translate('+(pivot.cx+Math.cos(phase)*radius*stepX-a.cx)+'px,'+(pivot.cy+Math.sin(phase)*radius*stepY-a.cy)+'px)'};});jobs.push(motion(n,frames,1100,{easing:'linear'}));}
        await Promise.all(jobs);for(const {from,to}of result.moves)set(to,original[from]);for(const restore of restores.splice(0))restore();for(const node of [...nodes])if(node.classList.contains('alola-fx-ghost')){node.remove();nodes.delete(node);}
      }else if(key==='buzzwole'){
        const fistArt='<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAUCAYAAACTQC2+AAAACXBIWXMAAAsSAAALEgHS3X78AAAAiElEQVRIie2VQQrAMAgE87c999rH+oNC/9TSnkQ0RDctFCp4cCGOaGJaGzDZ9uNyHWNdbre6jlNmk+oYgT4E01VFSUc1unoKxCbFD8LE1ok3pydmBO9SfB4EC3sNFD1YRkPv8dqDOo40cby8JTyXYE1RWyJKgCrEtpABSeZvys4DFQhTyFRIxk7GFWN4w8Nl9gAAAABJRU5ErkJggg==" alt="">',centers=choose(all,2);
        async function strike(center,punch){
          const b=box(center),n=el('div','alola-fx-punch-svg'),direction=punch?1:-1;n.innerHTML=fistArt;
          n.querySelector('img').style.transform=punch?'scaleX(-1)':'none';
          Object.assign(n.style,{left:b.cx-b.w*.8+'px',top:b.cy-b.h*.95+'px',width:b.w*1.6+'px',height:b.h*1.65+'px'});
          await motion(n,[{opacity:0,transform:'translate('+direction*55+'px,-65px) scale(1.6) rotate('+direction*20+'deg)'},{opacity:1,offset:.35},{opacity:1,transform:'translate(0,4px) scale(.95,1.04) rotate('+direction*6+'deg)'}],250,{easing:'cubic-bezier(.5,.05,.9,.7)'});
          for(const i of group3(center))set(i,'格鬥');
          ctx.onPunchImpact?.({center,punch,time:performance.now(),indices:group3(center)});
          const spark=at(el('div','alola-fx-impact-star'),center,-.2);spark.style.background='#ffd3a1';spark.style.filter='drop-shadow(0 0 5px #ee6f3b)';
          const jobs=[motion(spark,[{opacity:1,scale:'.3'},{opacity:.9,scale:'1.15',offset:.22},{opacity:0,scale:'1.7'}],220),glow(group3(center),'#ff9d70',220),motion(n,[{opacity:1,transform:'translate(0,4px) scale(.95,1.04)'},{opacity:0,transform:'translate('+direction*28+'px,-48px) scale(1.18)'}],270,{easing:'cubic-bezier(.15,.7,.2,1)'})];
          for(let j=0;j<8;j++){const angle=j*Math.PI/4,dust=el('div','alola-fx-dust');Object.assign(dust.style,{left:b.cx+'px',top:b.cy+'px',width:'6px',height:'4px'});jobs.push(motion(dust,[{opacity:1,transform:'scale(.4)'},{opacity:0,transform:'translate('+Math.cos(angle)*b.w+'px,'+Math.sin(angle)*b.h*.7+'px) scale(1)'}],240));}
          await Promise.all(jobs);n.remove();spark.remove();nodes.delete(n);nodes.delete(spark);
        }
        const first=strike(centers[0],0);first.catch(()=>{});await delay(310);const second=strike(centers[1],1);second.catch(()=>{});await Promise.all([first,second]);
      }else if(key==='pheromosa'){
        const indices=all.filter(i=>wild(symbols[i]));await Promise.all([stars(indices,'#fff9d6'),convert(indices,()=>random()<.5?'蟲':'格鬥','#fff3cf',450)]);
      }else if(key==='celesteela'){
        const amount=Math.max(0,Math.min(25,ctx.spinCount??5)),indices=choose(all,amount);await Promise.all(indices.map((i,order)=>(async()=>{await delay(order*60);await steelBeam(i,()=>set(i,'鋼'));})()));
      }else if(key==='blacephalon'){

        const center=choose([6,7,8,11,12,13,16,17,18],1)[0],indices=group3(center),b=box(center),palette=['#ff3675','#2de8ff','#ffd52a','#9c63ff','#33f393'];
        const tidy=(node,task)=>task.finally(()=>{node.remove();nodes.delete(node);});
        const fuse=el('div','alola-fx-firework-flare');Object.assign(fuse.style,{left:b.cx-b.w*.4+'px',top:b.cy-b.h*.4+'px',width:b.w*.8+'px',height:b.h*.8+'px'});
        await tidy(fuse,motion(fuse,[{opacity:0,scale:'.1'},{opacity:1,scale:'1.05',offset:.72},{opacity:1,scale:'.7'}],370));
        const burst=el('div','alola-fx-firework-flare');Object.assign(burst.style,{left:b.cx-b.w*1.7+'px',top:b.cy-b.h*1.7+'px',width:b.w*3.4+'px',height:b.h*3.4+'px'});
        const jobs=[tidy(burst,motion(burst,[{opacity:0,scale:'.05'},{opacity:1,scale:'.8',offset:.15},{opacity:.7,scale:'1.1',offset:.5},{opacity:0,scale:'1.5'}],1000)),motion(board,[{translate:'0 0'},{translate:'3px 4px',offset:.15},{translate:'-4px -2px',offset:.3},{translate:'2px 1px',offset:.5},{translate:'0 0'}],280)];
        for(let wave=0;wave<3;wave++){
          if(wave)await delay(130);
          for(let j=0;j<24;j++){
            const angle=(j/24+wave*.027)*Math.PI*2,tint=palette[(j+wave)%palette.length],n=color(el('div','alola-fx-confetti'),tint),length=wave===0?22:wave===1?14:8;
            const radius=(wave===0?1.6:wave===1?1.25:.85),dx=Math.cos(angle)*b.w*radius,dy=Math.sin(angle)*b.h*radius;
            const ox=b.cx+(wave===1?-b.w*.65:wave===2?b.w*.55:0),oy=b.cy+(wave===1?-b.h*.55:wave===2?b.h*.25:0);Object.assign(n.style,{left:ox+'px',top:oy+'px',width:(wave===1?14:wave===2?8:6)+'px',height:(wave===1?14:length)+'px',background:wave===0?'linear-gradient(0deg,transparent,'+tint+' 45%,#fff 100%)':tint,transformOrigin:'50% 50%',filter:'drop-shadow(0 0 5px '+tint+')'});if(wave===1)n.style.clipPath='polygon(50% 0,62% 35%,100% 50%,62% 65%,50% 100%,38% 65%,0 50%,38% 35%)';
            jobs.push(tidy(n,motion(n,[{opacity:1,transform:'translate(0,0) rotate('+angle+'rad) scale(.3)'},{opacity:1,transform:'translate('+dx*.65+'px,'+dy*.65+'px) rotate('+(angle+Math.PI*.4)+'rad) scale(1)',offset:.42},{opacity:.8,offset:.65},{opacity:0,transform:'translate('+dx+'px,'+(dy+b.h*.8)+'px) rotate('+(angle+Math.PI*1.2)+'rad) scale(.5)'}],900+wave*100)));
          }
        }
        await Promise.all(jobs);for(const i of indices)set(i,'萬能');

      }else if(key==='poipole'||key==='naganadel'){
        const index=ctx.poisonIndex??7,paintArt='<img src="'+celestialArt.poison.src+'" alt="">';
        const splash=(i,pad=-.03)=>{const n=at(el('div','alola-fx-paint-svg'),i,pad);n.innerHTML=paintArt;n.dataset.index=String(i);return n;};
        async function land(n,duration=220){n.dataset.phase='landing';await motion(n,[{opacity:0,transform:'scale(.08) rotate(-12deg)'},{opacity:1,transform:'scale(1.04) rotate(2deg)',offset:.6},{opacity:1,transform:'scale(1) rotate(0deg)'}],duration);}
        async function reveal(n,i){set(i,'毒');n.dataset.phase='fading';await motion(n,[{opacity:1},{opacity:.65,offset:.45},{opacity:0}],450,{easing:'linear'});n.remove();persistent.delete(n);nodes.delete(n);}
        const paint=splash(index);persistent.add(paint);if(key==='poipole')await land(paint,320);
        if(key==='poipole'){
          const row=Math.floor(index/5),line=ctx.poisonLine??[0,1,2,3,4].map(c=>row*5+c);
          const jobs=line.map((i,j)=>(async()=>{await delay(j*55);const n=i===index?paint:splash(i,.03);if(n!==paint)await land(n,180);await reveal(n,i);})());
          for(const task of jobs)task.catch(()=>{});await Promise.all(jobs);
        }else{
          const r=Math.floor(index/5),c=index%5,indices=all.filter(i=>Math.floor(i/5)===r||i%5===c),origin=box(index),jobs=[reveal(paint,index)];
          for(const i of indices){if(i===index)continue;const b=box(i),drop=el('div','alola-fx-poison-drop');Object.assign(drop.style,{left:origin.cx-7+'px',top:origin.cy-7+'px',width:'14px',height:'18px'});
            const task=(async()=>{await motion(drop,[{opacity:1,transform:'translate(0,0) scale(.55)'},{opacity:1,offset:.7},{opacity:0,transform:'translate('+(b.cx-origin.cx)+'px,'+(b.cy-origin.cy)+'px) scale(1.2)'}],340);drop.remove();nodes.delete(drop);const n=splash(i,.04);await land(n,180);await reveal(n,i);})();task.catch(()=>{});jobs.push(task);
          }
          for(const task of jobs)task.catch(()=>{});await Promise.all(jobs);
        }
      }else if(key==='stakataka'){

        const used=new Set(ctx.matchedIndices??[0,1,2,3,4]),indices=all.filter(i=>symbols[i]==='岩石'&&!used.has(i));
        const highlighted=glow(indices,'#ead6a4',550);
        const lockArt='<img src="'+celestialArt.lock.src+'" alt="">';
        await Promise.all(indices.map(async i=>{const b=box(i),n=el('div','alola-fx-padlock');n.innerHTML=lockArt;Object.assign(n.style,{left:b.x+b.w*.65+'px',top:b.y+b.h*.57+'px',width:b.w*.3+'px',height:b.h*.4+'px'});persistent.add(n);await motion(n,[{opacity:0,transform:'translateY(-25%) scale(1.6)'},{opacity:1,transform:'translateY(8%) scale(.9)',offset:.65},{opacity:1,transform:'translateY(0) scale(1)'}],450);}));
        result.affected.push(...indices);await highlighted;

      }else if(key==='xurkitree'){
        const counts={};symbols.filter(t=>!wild(t)).forEach(t=>counts[t]=(counts[t]??0)+1);const groups=Object.entries(counts).filter(([,n])=>n>=5);await Promise.all(groups.map(([type])=>flyGroup(all.filter(i=>symbols[i]===type),ctx.actionEl??ctx.actorEl,'#ffe886')));result.virtualLines=groups.reduce((sum,[,n])=>sum+Math.floor(n/5),0);status('額外形成 '+result.virtualLines+' 條判定連線');
      }else if(key==='necrozma'){
        const used=new Set(ctx.matchedIndices??[]),indices=all.filter(i=>wild(symbols[i])&&!used.has(i));await flyGroup(indices,ctx.actorEl??ctx.actionEl,'#cad1ff');await pulseActor('#cad1ff');status('未連線萬能圖案：傷害增加 '+indices.length*10+'%');result.damageBonus=indices.length*.1;
      }else if(key==='guzzlord'){
        const index=ctx.moveIndex??1;ctx.flashMove?.(index,'#24152c');const target=ctx.moveEls?.[index];if(target){const r=destinationPoint(target),n=el('div','alola-fx-seal');n.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M18 10 50 39 82 10 92 23 61 51 91 81 78 92 49 62 19 91 8 79 39 50 8 21Z" fill="#09080c" stroke="#b29bc9" stroke-width="2"/></svg>';Object.assign(n.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px',fontSize:Math.min(r.w,r.h)*.8+'px'});persistent.add(n);await motion(n,[{opacity:0,scale:'2.3'},{opacity:1,scale:'1'}],650);}else await badge(12,'✕','#24152c',800);
      }else if(key==='nihilego'){
        ctx.flashMove?.(ctx.moveIndex??1,'#c46fff');await Promise.all([stars([2,7,12],'#d2a0ff'),pulseActor('#c47cff')]);
      }else if(key==='marshadow'){
        const r=destinationPoint(ctx.enemyEl,4),a=destinationPoint(ctx.actorEl,20),n=el('div','alola-fx-shadow');
        const width=Math.max(35,r.w*.6),height=Math.max(20,r.h*.25),startX=r.cx-width*.5,startY=r.y+r.h-height*.6;
        const endX=a.cx-width*.5,endY=a.y+a.h-height*.6;
        Object.assign(n.style,{left:startX+'px',top:startY+'px',width:width+'px',height:height+'px'});
        await motion(n,[{opacity:0,transform:'translate(0,0) scale(.5)'},{opacity:1,offset:.2},{opacity:1,offset:.78},{opacity:0,transform:'translate('+(endX-startX)+'px,'+(endY-startY)+'px) scale(.85)'}],1200);
        result.shadowLanding={x:endX+width/2,y:endY+height/2};n.remove();nodes.delete(n);await Promise.all([stage('enemy',-1),stage('player',1)]);
      }else if(key==='zeraora'){
        notice();ctx.flashMove?.(ctx.moveIndex??0,'#ffe35b');const a=destinationPoint(ctx.actorEl,20),b=destinationPoint(ctx.enemyEl,4);await Promise.all([pulseActor('#fff26e'),ray({cx:a.x+a.w*.6,cy:a.y+a.h*.4},{cx:b.cx,cy:b.y+b.h*.45},'#fff47c',650)]);await pulseActor('#fff47c','enemy');
      }else if(key==='tapu-lele'){
        const indices=all.filter(i=>symbols[i]==='超能力');await Promise.all([glow(indices.slice(0,5),'#ffb1ed',650),badge(indices[2]??12,'×2','#ffcaef',800)]);
      }else if(key==='tapu-bulu'){
        const indices=all.filter(i=>symbols[i]==='草');await Promise.all([glow(indices,'#a4ed88',600),pulseActor('#a4ed88'),stage('player',1)]);
      }else if(key==='tapu-fini'){
        const jobs=[pulseActor('#d9f8ff')];for(let i=0;i<5;i++){const n=at(el('div','alola-fx-mist'),10+i,-.4);jobs.push(motion(n,[{opacity:0,translate:'0 22%'},{opacity:1,offset:.4},{opacity:0,translate:'0 -80%'}],1000));}await Promise.all(jobs);
      }else if(key==='type-null'){
        await Promise.all([pulseActor('#bbd6dd'),badge(12,'−50%','#d4e9ef',750)]);
      }else if(key==='silvally'){
        const types=[...new Set(symbols.filter(t=>!wild(t)))],indices=all.filter(i=>symbols[i]===(ctx.dominantType??types[0]));await Promise.all([glow(indices,'#c1ecff',650),pulseActor('#e5f8ff')]);
      }else if(key==='magearna'){
        const indices=all.filter(i=>['鋼','妖精'].includes(symbols[i]));await Promise.all([glow(indices,'#ffd6ec',700),stars(indices.slice(0,7),'#c8e6ec')]);
      }else if(key==='meltan'){
        const source=all.find(i=>symbols[i]==='鋼')??12;await Promise.all([pulseActor('#dbd0ae'),flySymbol(source,ctx.libraryEl??ctx.actorEl,'#e2d1a3',1000,0,'鋼')]);status('永久新增 1 個鋼系圖案至圖庫');result.libraryChange={鋼:1};
      }else if(key==='melmetal'){
        const indices=all.filter(i=>symbols[i]==='鋼').slice(0,6);await flyGroup(indices,ctx.libraryEl??ctx.actorEl,'#f6e0a3');const source=indices[0]??12;await flySymbol(source,ctx.libraryEl??ctx.actorEl,'#fff2b9',850,0,'萬能');status('圖庫新增 1 個萬能圖案，移除 1 個鋼系圖案');result.libraryChange={鋼:-1,萬能:1};
      }

      for(const n of [...nodes])if(n!==style&&!persistent.has(n)){n.remove();nodes.delete(n);}
      if(!persistent.size)cleanup();
      return result;
    }catch(e){cleanup();throw e;}
  }
  globalThis.AlolaPreviewEffects={play,labels,masks:{sun:SUN.slice(),moon:MOON.slice(),cross:CROSS.slice(),corners:CORNERS.slice()}};
})();
