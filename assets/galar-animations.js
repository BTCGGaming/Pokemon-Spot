/* Approved Galar signature visuals. Presentation only: game mechanics own all HP, counters and reel state. */
(() => {
  'use strict';
  if(globalThis.GalarAnimations)return;
  const masks={
    sword:[Array.from({length:5},(_,c)=>15+c),Array.from({length:5},(_,r)=>r*5+2)],
    shield:[Array.from({length:5},(_,c)=>c),Array.from({length:5},(_,r)=>r*5+2)]
  };
  const labels={
    zacian:['蒼響','王者之劍'],'zacian-crowned':['蒼響（劍之王）','王者聖劍'],
    zamazenta:['藏瑪然特','王者之盾'],'zamazenta-crowned':['藏瑪然特（盾之王）','王者堅盾'],
    calyrex:['蕾冠王','王者征途'],glastrier:['雪暴馬','寒冬步伐'],spectrier:['靈幽馬','幽影步伐'],
    'calyrex-ice':['蕾冠王（騎白馬）','寒冬征途'],'calyrex-shadow':['蕾冠王（騎黑馬）','幽影征途'],
    regieleki:['雷吉艾勒奇','雷霆之命'],regidrago:['雷吉鐸拉戈','龍之威嚴'],
    zarude:['薩戮德','密林苗圃'],eternatus:['無極汰那','終焉之徵'],
    'galar-articuno':['伽勒爾 急凍鳥','野蠻適性'],'galar-zapdos':['伽勒爾 閃電鳥','野蠻適性'],'galar-moltres':['伽勒爾 火焰鳥','野蠻適性']
  };
  const enLabels={
    zacian:['Zacian','King’s Sword'],'zacian-crowned':['Zacian (Crowned Sword)','Sovereign Sword'],
    zamazenta:['Zamazenta','King’s Shield'],'zamazenta-crowned':['Zamazenta (Crowned Shield)','Sovereign Shield'],
    calyrex:['Calyrex','Royal Journey'],glastrier:['Glastrier','Winter Stride'],spectrier:['Spectrier','Phantom Stride'],
    'calyrex-ice':['Calyrex (Ice Rider)','Winter Journey'],'calyrex-shadow':['Calyrex (Shadow Rider)','Phantom Journey'],
    regieleki:['Regieleki','Thunderous Life'],regidrago:['Regidrago','Dragon’s Majesty'],zarude:['Zarude','Jungle Nursery'],
    eternatus:['Eternatus','Omen of the End'],'galar-articuno':['Galarian Articuno','Savage Adaptation'],
    'galar-zapdos':['Galarian Zapdos','Savage Adaptation'],'galar-moltres':['Galarian Moltres','Savage Adaptation']
  };
  const styles=document.createElement('style');styles.dataset.galarAnimations='20261202-1';styles.textContent=`
    .galar-fx-node{position:absolute;pointer-events:none;box-sizing:border-box;z-index:22}
    .galar-fx-emblem{display:grid;place-items:center;will-change:transform,opacity}
    .galar-fx-emblem svg{display:block;width:100%;height:100%;overflow:visible}
    .galar-fx-ring{border:3px solid var(--galar-color,#a6eaff);border-radius:50%;box-shadow:0 0 13px var(--galar-color,#a6eaff);will-change:transform,opacity}
    .galar-fx-spark{background:var(--galar-color,#fff2ac);box-shadow:0 0 7px var(--galar-color,#fff2ac);will-change:transform,opacity}
    .galar-fx-cell{border:3px solid var(--galar-color,#a8e7ff);box-shadow:inset 0 0 13px var(--galar-color,#a8e7ff),0 0 8px var(--galar-color,#a8e7ff);background:#ffffff24;will-change:transform,opacity}
    .galar-fx-flight{display:grid;place-items:center;will-change:transform,opacity;filter:drop-shadow(0 0 6px var(--galar-color,#fff5ae))}
    .galar-fx-flight>*{display:block!important;width:100%!important;height:100%!important;object-fit:contain}
    .galar-fx-arc{overflow:visible;will-change:opacity}
    .galar-fx-arc polyline{fill:none;stroke-linecap:round;stroke-linejoin:round}
    .galar-fx-echo{border:4px solid #cc3b96;border-radius:45% 55% 42% 58%;box-shadow:inset 0 0 20px #8f246eaa,0 0 15px #b73599;background:radial-gradient(ellipse,#241a4740,#6d1a4850 55%,transparent 72%);will-change:transform,opacity}
  `;document.head.append(styles);
  const wild=value=>['萬能','Wild','wild','全能','*'].includes(value);
  const signature=values=>values.slice().sort((a,b)=>a-b).join(',');
  function hasRequiredLines(matched,required){const keys=new Set((matched??[]).map(line=>signature(line.cells??line)));return required.every(line=>keys.has(signature(line)));}
  function compatibleBirdLines(matched,symbols){return (matched??[]).filter(line=>{const cells=line.cells??line,values=cells.map(i=>symbols[i]),partners=[...new Set(values.filter(t=>t!=='飛行'))];return values.includes('飛行')&&!values.some(wild)&&partners.length===1&&['超能力','格鬥','惡'].includes(partners[0]);});}
  let sequence=0,noticeSeen=new WeakMap();
  const activeEffects=new Set();
  function notify(ctx,key){
    const callback=ctx.abilityNotice;if(typeof callback!=='function')return;
    if(ctx.run&&ctx.mon&&typeof ctx.run==='object'&&typeof ctx.mon==='object'&&!ctx.forceNotice){
      let holders=noticeSeen.get(ctx.run);if(!holders){holders=new WeakMap();noticeSeen.set(ctx.run,holders);}
      const ability=ctx.abilityId??ctx.mon.abilityId??key;
      const token=String(ctx.noticeToken??((ctx.run.stage??'')+':'+(ctx.run.spins??'')+':'+ability));
      let tokens=holders.get(ctx.mon);if(!tokens){tokens=new Set();holders.set(ctx.mon,tokens);}if(tokens.has(token))return;
      tokens.add(token);if(tokens.size>48){const latest=[...tokens].slice(-24);tokens.clear();for(const item of latest)tokens.add(item);}
    }
    return callback(ctx.abilityLabel??(ctx.language==='en'?enLabels:labels)[key][1]);
  }
  const swordSvg=id=>`<svg viewBox="0 0 140 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="1"><stop stop-color="#5fe5ff"/><stop offset=".43" stop-color="#eaffff"/><stop offset=".56" stop-color="#fff"/><stop offset="1" stop-color="#53a5dd"/></linearGradient></defs><path d="M70 5 85 24 79 101 70 115 61 101 55 24Z" fill="url(#${id})" stroke="#174f80" stroke-width="4"/><path d="M70 14V104" stroke="#eaffff" stroke-width="3"/><path d="m36 100 12-10 22 12 22-12 12 10-18 14-16-5-16 5Z" fill="#f7ce56" stroke="#76502a" stroke-width="4"/><path d="M63 111h14v27l-7 10-7-10Z" fill="#d63769" stroke="#6e2845" stroke-width="3"/><path d="m70 130 9 11-9 13-9-13Z" fill="#ffc84f" stroke="#76502a" stroke-width="3"/></svg>`;
  const shieldSvg=id=>`<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#82e6fb"/><stop offset="1" stop-color="#447bc0"/></linearGradient></defs><path d="M80 9 139 34l-7 65c-5 23-29 43-52 53-23-10-47-30-52-53l-7-65Z" fill="#f5ce62" stroke="#795029" stroke-width="5"/><path d="m80 25 44 19-5 50c-4 18-20 34-39 44-19-10-35-26-39-44l-5-50Z" fill="url(#${id})" stroke="#ffefa2" stroke-width="4"/><path d="m80 34 13 29 25 4-20 18 4 34-22-14-22 14 4-34-20-18 25-4Z" fill="#c94470" stroke="#71374c" stroke-width="3"/><path d="M80 51v55m-19-31h38" stroke="#ffe27d" stroke-width="5"/></svg>`;
  async function play(key,ctx){
    if(!labels[key])throw new RangeError('Unknown Galar effect '+key);
    if(ctx.cells?.length!==25||!ctx.overlay)throw new TypeError('A 5×5 board and effect overlay are required');
    const weapon=key.startsWith('zacian')||key.startsWith('zamazenta');
    const scale=Math.max(.001,Number(ctx.timeScale??1)),pace=weapon?Math.max(.42,.58*scale):.58*scale,run=++sequence;
    const symbols=ctx.symbols.slice(),nodes=new Set(),animations=new Set();let cleaned=false;
    const result={key,triggered:true,affected:[],libraryDelta:{},phases:[],cleanup};
    const required=key.startsWith('zacian')?masks.sword:key.startsWith('zamazenta')?masks.shield:null;
    const birdLines=key.startsWith('galar-')&&ctx.matchedLines?compatibleBirdLines(ctx.matchedLines,symbols):null;
    if(birdLines&&!birdLines.length){result.triggered=false;result.mixedCells=[];result.symbolsUnchanged=true;return result;}
    if(required){result.requiredLines=required.map(a=>a.slice());result.maskSatisfied=ctx.matchedLines?hasRequiredLines(ctx.matchedLines,required):null;if(result.maskSatisfied===false){result.triggered=false;return result;}}
    const overlayWidth=ctx.overlaySize?.width??ctx.overlay.clientWidth,overlayHeight=ctx.overlaySize?.height??ctx.overlay.clientHeight;
    const origin=ctx.cellBoxes&&ctx.destinationBoxes?null:ctx.overlay.getBoundingClientRect(),sx=origin?.width?overlayWidth/origin.width:1,sy=origin?.height?overlayHeight/origin.height:1;
    const boxes=ctx.cellBoxes??ctx.cells.map(cell=>{const b=cell.getBoundingClientRect();return{x:(b.x-origin.x)*sx,y:(b.y-origin.y)*sy,w:b.width*sx,h:b.height*sy,cx:(b.x-origin.x+b.width/2)*sx,cy:(b.y-origin.y+b.height/2)*sy};});
    const targets=ctx.destinationBoxes??new Map();
    if(!ctx.destinationBoxes)for(const target of [ctx.actorEl,ctx.enemyEl,ctx.libraryEl,ctx.actionEl])if(target){const b=target.getBoundingClientRect();targets.set(target,{x:(b.x-origin.x)*sx,y:(b.y-origin.y)*sy,w:b.width*sx,h:b.height*sy,cx:(b.x-origin.x+b.width/2)*sx,cy:(b.y-origin.y+b.height/2)*sy});}
    const all=Array.from({length:25},(_,i)=>i),chosen=[...new Set(ctx.matchedIndices??ctx.matchedLines?.flatMap(line=>line.cells??line)??[])];
    function abort(){return new DOMException('Galar animation cancelled','AbortError');}
    function check(){if(cleaned||ctx.signal?.aborted)throw abort();}
    function cleanup(){if(cleaned)return;cleaned=true;for(const a of animations)a.cancel();animations.clear();for(const n of nodes)n.remove();nodes.clear();ctx.signal?.removeEventListener('abort',cleanup);}
    function element(cls){const node=document.createElement('div');node.className='galar-fx-node '+cls;ctx.overlay.append(node);nodes.add(node);return node;}
    function remove(node){node.remove();nodes.delete(node);}
    function motion(node,frames,ms,options={}){const promise=(async()=>{check();const a=node.animate(frames,{duration:ms*pace,easing:'ease-out',...options});animations.add(a);try{await a.finished;}catch(e){if(!cleaned)throw e;}finally{animations.delete(a);a.cancel();}check();})();promise.catch(()=>{});return promise;}
    async function wait(ms){check();let timer;await new Promise((resolve,reject)=>{const done=()=>{clearTimeout(timer);ctx.signal?.removeEventListener('abort',cancel);resolve();},cancel=()=>{clearTimeout(timer);ctx.signal?.removeEventListener('abort',cancel);reject(abort());};timer=setTimeout(done,ms*pace);ctx.signal?.addEventListener('abort',cancel,{once:true});});check();}
    function tint(node,color){node.style.setProperty('--galar-color',color);return node;}
    function rect(node,b){Object.assign(node.style,{left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px'});return node;}
    function phase(name){result.phases.push({name,at:performance.now()});ctx.onPhase?.({key,name});}
    function set(index,type){symbols[index]=type;ctx.replace?.(index,type);if(!result.affected.includes(index))result.affected.push(index);}
    async function cellGlow(indices,color,ms=520){await Promise.all(indices.map(async i=>{const n=rect(tint(element('galar-fx-cell'),color),boxes[i]);try{await motion(n,[{opacity:0,scale:'.72'},{opacity:1,scale:'1',offset:.25},{opacity:.65,offset:.7},{opacity:0,scale:'1.1'}],ms);}finally{remove(n);}}));}
    function boardCenter(){const a=boxes[0],z=boxes[24];return{cx:(a.x+z.x+z.w)/2,cy:(a.y+z.y+z.h)/2,w:z.x+z.w-a.x,h:z.y+z.h-a.y};}
    async function ring(center,color,ms=650){const size=Math.min(center.w,center.h),n=rect(tint(element('galar-fx-ring'),color),{x:center.cx-size/2,y:center.cy-size/2,w:size,h:size});try{await motion(n,[{opacity:0,scale:'.4'},{opacity:.95,scale:'.9',offset:.25},{opacity:.4,scale:'1.12',offset:.7},{opacity:0,scale:'1.3'}],ms);}finally{remove(n);}}
    async function sparks(center,color,amount=12,ms=650){await Promise.all(Array.from({length:amount},async(_,i)=>{const a=i*Math.PI*2/amount,r=Math.min(center.w,center.h)*.47,n=tint(element('galar-fx-spark'),color);Object.assign(n.style,{left:center.cx+'px',top:center.cy+'px',width:'4px',height:'9px'});try{await motion(n,[{opacity:0,transform:'translate(0,0) scale(.3)'},{opacity:1,offset:.2},{opacity:0,transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) rotate('+(a*180/Math.PI)+'deg) scale(.1)'}],ms);}finally{remove(n);}}));}
    async function emblem(shield,crowned){const center=boardCenter(),h=Math.min(center.h*.92,center.w*.54),w=h*(shield?1:.875),n=rect(element('galar-fx-emblem'),{x:center.cx-w/2,y:center.cy-h/2,w,h});n.innerHTML=shield?shieldSvg('galar-shield-'+run):swordSvg('galar-sword-'+run);n.style.filter='drop-shadow(0 0 10px '+(shield?'#ffafcc':'#b7f2ff')+')';phase('emblem-and-notice');const frames=ctx.reducedMotion?[{opacity:0,transform:'scale(1)'},{opacity:1,transform:'scale(1)',offset:.12},{opacity:1,transform:'scale(1)',offset:.8},{opacity:0,transform:'scale(1)'}]:[{opacity:0,transform:'scale(.08)'},{opacity:1,transform:'scale(1)',offset:.28},{opacity:1,transform:'scale(1.05)',offset:.78},{opacity:0,transform:'scale(1.18)'}];const jobs=[motion(n,frames,850)];if(!ctx.reducedMotion){jobs.push(sparks(center,crowned?'#ffe78e':shield?'#ff9fb9':'#adf3ff',crowned?16:10,800));if(crowned)jobs.push(ring(center,'#ffe184',780));}try{await Promise.all(jobs);}finally{remove(n);}}
    async function fly(type,order=0){if(typeof ctx.symbolMarkup!=='function')throw new TypeError('Real symbol markup is required');const from=targets.get(ctx.actorEl)??boxes[12],to=targets.get(ctx.libraryEl)??targets.get(ctx.actionEl)??boxes[24],size=Math.min(boxes[12].w,boxes[12].h)*.82,n=rect(tint(element('galar-fx-flight'),type==='冰'?'#b4efff':type==='幽靈'?'#ac72e8':'#ffe6a5'),{x:from.cx-size/2,y:from.cy-size/2,w:size,h:size});n.innerHTML=ctx.symbolMarkup(type);const dx=to.cx-from.cx,dy=to.cy-from.cy;if(order)await wait(order*70);try{await motion(n,[{opacity:0,transform:'translate(0,0) scale(.6)'},{opacity:1,transform:'translate(0,-12px) scale(1.2)',offset:.22},{opacity:1,transform:'translate('+dx*.6+'px,'+(dy*.6-25)+'px) scale(.92)',offset:.65},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(.35)'}],740,{easing:'cubic-bezier(.2,.4,.6,1)'});}finally{remove(n);}}
    async function arc(from,to,color,ms=500){const dx=to.cx-from.cx,dy=to.cy-from.cy,len=Math.hypot(dx,dy)||1,normal={x:-dy/len,y:dx/len},points=Array.from({length:8},(_,i)=>{const t=i/7,j=i===0||i===7?0:(i%2?1:-1)*Math.min(10,len*.06);return(from.cx+dx*t+normal.x*j)+','+(from.cy+dy*t+normal.y*j);}).join(' '),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','galar-fx-node galar-fx-arc');svg.setAttribute('viewBox','0 0 '+(ctx.overlaySize?.width??ctx.overlay.clientWidth)+' '+(ctx.overlaySize?.height??ctx.overlay.clientHeight));Object.assign(svg.style,{inset:'0',width:'100%',height:'100%'});svg.innerHTML='<polyline points="'+points+'" stroke="'+color+'" stroke-width="6" opacity=".75"/><polyline points="'+points+'" stroke="#faffff" stroke-width="2"/>';ctx.overlay.append(svg);nodes.add(svg);try{await motion(svg,[{opacity:0},{opacity:1,offset:.1},{opacity:.15,offset:.24},{opacity:1,offset:.38},{opacity:.25,offset:.55},{opacity:1,offset:.7},{opacity:0}],ms);}finally{remove(svg);}}
    ctx.signal?.addEventListener('abort',cleanup,{once:true});
    try{
      check();const notice=notify(ctx,key);if(notice&&typeof notice.then==='function')await notice;check();
      if(required){const shield=key.startsWith('zamazenta'),crowned=key.endsWith('crowned');await Promise.all([emblem(shield,crowned),cellGlow([...new Set(required.flat())],shield?'#e995b1':'#a8eaff',630)]);if(shield){result.counterDamageFactor=.5;result.reflectActualHpLoss=crowned?1:.5;}else{result.alwaysHit=true;result.alwaysCritical=true;result.extraCarriedMove=crowned;}}
      else if(['calyrex','glastrier','spectrier','calyrex-ice','calyrex-shadow'].includes(key)){
        const added=key==='calyrex'?['萬能']:key==='glastrier'?['冰']:key==='spectrier'?['幽靈']:key==='calyrex-ice'?['萬能','冰']:['萬能','幽靈'];
        phase('fifth-knockout');const center=targets.get(ctx.actorEl)??boxes[12];await Promise.all([ring(center,key.includes('shadow')||key==='spectrier'?'#b08ae8':key.includes('ice')||key==='glastrier'?'#c3f4ff':'#b3e899',650),...added.map((type,i)=>fly(type,i))]);for(const type of added)result.libraryDelta[type]=(result.libraryDelta[type]??0)+1;phase('library-arrival');ctx.setStatus?.(ctx.language==='en'?'The fifth knockout adds permanent symbols to the pool.':'第五次擊倒：對應圖案永久加入圖庫。');
      }else if(key==='regieleki'||key==='regidrago'){
        const type=key==='regieleki'?'電':'龍',color=type==='電'?'#ffe665':'#db586a',indices=chosen.filter(i=>Number.isInteger(i)&&i>=0&&i<25&&!wild(symbols[i]));result.selectedMatchedNonWild=indices.slice();phase('matched-cells-charge');const center=targets.get(ctx.actorEl)??boxes[12];await Promise.all([ring(center,color,500),...indices.map(async(i,order)=>{await wait(Math.min(order,8)*16);const job=arc(center,boxes[i],color,430);job.catch(()=>{});await wait(145);set(i,type);await job;}),cellGlow(indices,color,650)]);phase('converted-before-recount');
      }else if(key==='zarude'){
        const center=targets.get(ctx.actorEl)??boxes[12];phase('berry-consumed');await Promise.all([ring(center,'#94de82',700),sparks(center,'#bce89b',10,650),ctx.stageEffect?.('player',1)]);result.raisedStats=['attack','defense','specialAttack','specialDefense','speed'];phase('five-stats-raised');
      }else if(key==='eternatus'){
        const mode=ctx.phase??'activation',center=boardCenter(),counterTarget=targets.get(ctx.actorEl)??boxes[22],target=targets.get(ctx.enemyEl)??boxes[7];
        if(mode==='after-counters'){
          phase('two-counters-complete');await Promise.all([arc(targets.get(ctx.actorEl)??boxes[22],target,'#e975bc',480),ring(target,'#c67eea',480)]);phase('enemy-loses-thirty-percent-max-hp');
        }else{
          phase('terminal-omen');const n=rect(element('galar-fx-echo'),{x:center.cx-center.w*.42,y:center.cy-center.h*.38,w:center.w*.84,h:center.h*.76});
          if(mode==='full'){
            const backdrop=motion(n,[{opacity:0,transform:'scale(.75) rotate(-9deg)'},{opacity:.75,transform:'scale(1.02) rotate(3deg)',offset:.45},{opacity:0,transform:'scale(1.1) rotate(9deg)'}],1100);phase('first-counter-echo');const first=ring(counterTarget,'#b85bdd',700);first.catch(()=>{});await wait(190);phase('second-counter-echo');const second=ring(counterTarget,'#ee4b91',700);await Promise.all([backdrop,first,second]);remove(n);phase('two-counters-complete');await Promise.all([arc(targets.get(ctx.actorEl)??boxes[22],target,'#e975bc',480),ring(target,'#c67eea',480)]);phase('enemy-loses-thirty-percent-max-hp');
          }else{
            await motion(n,[{opacity:0,transform:'scale(.75) rotate(-9deg)'},{opacity:.75,transform:'scale(1.02) rotate(3deg)',offset:.45},{opacity:0,transform:'scale(1.1) rotate(9deg)'}],680);remove(n);
          }
        }
        result.counterCount=2;result.incomingDamageFactor=.5;result.enemyMaxHpDamage=.3;result.damageAfterBothCounters=true;result.phase=mode;
      }else if(key.startsWith('galar-')){
        const color=key==='galar-articuno'?'#c892f0':key==='galar-zapdos'?'#edaa67':'#c35c9c',indices=birdLines?[...new Set(birdLines.flatMap(line=>line.cells??line))]:chosen.filter(i=>!wild(symbols[i]));phase('eligible-mixed-line');await Promise.all([cellGlow(indices,color,750),ring(targets.get(ctx.actorEl)??boxes[12],color,650)]);result.mixedCells=indices;result.symbolsUnchanged=true;
      }
      result.symbols=symbols.slice();cleanup();return result;
    }catch(error){cleanup();throw error;}
  }
  function cellsFromBoard(boardEl){
    const strips=[...boardEl.querySelectorAll('.reel-strip')];
    if(strips.length===5){const columns=strips.map(strip=>[...strip.children].filter(node=>node.classList.contains('tile')));if(columns.every(column=>column.length===5))return Array.from({length:25},(_,i)=>columns[i%5][Math.floor(i/5)]);}
    const nodes=[...boardEl.querySelectorAll('[data-galar-cell]')];if(nodes.length===25)return nodes.sort((a,b)=>Number(a.dataset.galarCell)-Number(b.dataset.galarCell));
    throw new TypeError('Provide 25 settled row-major cells, or a grid with five settled reel strips.');
  }
  function start(key,event){
    if(!event||!event.boardEl)throw new TypeError('A real board element is required');
    const cells=event.cells??cellsFromBoard(event.boardEl),root=event.overlayRoot??event.boardEl.closest('.desktop')??event.boardEl.parentElement;
    if(!root)throw new TypeError('An effect root is required');
    const ownOverlay=!event.overlay,overlay=event.overlay??document.createElement('div');
    if(ownOverlay){overlay.className='galar-live-fx';overlay.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:18;overflow:hidden;contain:strict';root.append(overlay);}
    const controller=new AbortController(),relay=()=>controller.abort();
    if(event.signal?.aborted)controller.abort();else event.signal?.addEventListener('abort',relay,{once:true});
    const handle={cancel:()=>controller.abort(),signal:controller.signal,done:null};activeEffects.add(handle);
    handle.done=Promise.resolve().then(()=>play(key,{...event,cells,overlay,symbols:event.symbols??event.board,timeScale:event.timeScale??(event.reducedMotion?.05:1/Math.min(3,Math.max(1,Number(event.speed??1)))),signal:controller.signal})).finally(()=>{activeEffects.delete(handle);event.signal?.removeEventListener('abort',relay);if(ownOverlay)overlay.remove();});
    handle.done.catch(error=>{if(error.name!=='AbortError')event.onError?.(error);}).catch(()=>{});
    return handle;
  }
  function cancelAll(){for(const handle of [...activeEffects])handle.cancel();}
  function clearNotices(run){if(run)noticeSeen.delete(run);else noticeSeen=new WeakMap();}
  globalThis.GalarAnimations={version:'20261202-1',play,start,cancelAll,clearNotices,cellsFromBoard,labels,enLabels,masks,hasRequiredLines,compatibleBirdLines};
})();
