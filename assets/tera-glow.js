/* Persistent Tera visuals. Shader adaptation and asset credits in tera-glow-CREDITS.md. */
(()=>{
 const cfg=globalThis.teraGlowConfig,colors={普通:'#A8A878',格鬥:'#C03028',飛行:'#A890F0',毒:'#A040A0',地面:'#E0C068',岩石:'#B8A038',蟲:'#A8B820',幽靈:'#705898',鋼:'#B8B8D0',火:'#F08030',水:'#6890F0',草:'#78C850',電:'#F8D030',超能力:'#F85888',冰:'#98D8D8',龍:'#7038F8',惡:'#705848',妖精:'#EE99AC',星晶:'#F2F2FF'};
 const base=new URL('.',document.currentScript.src),effects=new Map();let pendingLocal,raf=0,clock=0,last=0;
 function localImage(src){
  if(!src.startsWith('file:'))return Promise.resolve(src);
  pendingLocal??=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('tera-glow-local.js',base);script.onload=resolve;script.onerror=reject;document.head.append(script)});
  return pendingLocal.then(()=>{const key=decodeURIComponent(new URL(src).pathname).match(/\/assets\/.+$/)?.[0]?.slice(1);return globalThis.teraGlowLocal[key]??src});
 }
 const pattern=new Image();pattern.src=cfg.pattern;
 const style=document.createElement('style');style.textContent='.tera-glow-source{visibility:hidden!important}.tera-glow-canvas{position:absolute;pointer-events:none;image-rendering:pixelated;z-index:2}.tera-glow-stars{position:absolute;pointer-events:none;z-index:3}.tera-glow-canvas,.tera-glow-stars{animation:none!important}.tera-glow-stars img{position:absolute!important;bottom:auto!important;width:1.1cqw!important;height:1.1cqw!important;object-fit:contain;image-rendering:pixelated;animation:tera-glow-star 2.4s infinite steps(5)!important}@keyframes tera-glow-star{0%,70%,100%{opacity:0;scale:.35}35%{opacity:.95;scale:1.25}}@media(prefers-reduced-motion:reduce){.tera-glow-stars img{animation:none!important;opacity:.5}}';document.head.append(style);
 function build(side){
  const canvas=document.createElement('canvas');canvas.className='tera-glow-canvas';
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});if(!gl)return null;
  const vertex='attribute vec2 a;varying vec2 uv;void main(){uv=(a+1.0)*0.5;gl_Position=vec4(a,0.,1.);}';
  function shader(kind,text){const s=gl.createShader(kind);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
  const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,cfg.fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const uniforms=Object.fromEntries(['imageSize','boxSize','teraColor','elapsed','spriteTex','teraTex'].map(n=>[n,gl.getUniformLocation(program,n)])),textures=[gl.createTexture(),gl.createTexture()];
  function texture(img,i){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.uniform1i(uniforms[i?'teraTex':'spriteTex'],i)}
  const stars=document.createElement('div');stars.className='tera-glow-stars';
  for(let i=0;i<4;i++){const star=new Image();star.src=cfg.sparkle;star.style.cssText='left:'+([24,68,39,78][i])+'%;top:'+([28,42,68,73][i])+'%;animation-delay:'+(-i*.6)+'s';stars.append(star)}
  const e={side,canvas,stars,active:false,ready:false,source:'',original:null};
  e.detach=()=>{e.active=false;e.original?.classList.remove('tera-glow-source');canvas.remove();stars.remove()};
  e.bind=(img,type)=>{
   if(e.original!==img){e.original?.classList.remove('tera-glow-source');e.original=img}
   e.type=type;e.active=true;
   if(e.source!==img.src){e.source=img.src;e.ready=false;img.classList.remove('tera-glow-source');canvas.hidden=true;stars.hidden=true;
    const expected=e.source;
    Promise.all([localImage(expected),pattern.decode()]).then(async([src])=>{
     const decoded=new Image();decoded.src=src;await decoded.decode();if(e.source!==expected)return;
     gl.useProgram(program);texture(decoded,0);texture(pattern,1);e.image=decoded;e.ready=true;start();
    }).catch(error=>{e.ready=false;e.original?.classList.remove('tera-glow-source');console.warn('Tera texture unavailable',error)});
   }
   if(e.active){img.parentElement.append(canvas,stars);if(e.ready)img.classList.add('tera-glow-source')}
  };
  e.paint=()=>{
   const img=e.original;if(!e.active||!img?.isConnected||!e.ready)return;
   const cs=getComputedStyle(img),w=parseFloat(cs.width),h=parseFloat(cs.height);
   const hidden=img.hidden||cs.display==='none'||!w||!h;
   canvas.hidden=stars.hidden=hidden;if(hidden)return;
   img.classList.add('tera-glow-source');
   const pixelWidth=Math.max(1,Math.round(w)),pixelHeight=Math.max(1,Math.round(h));
   if(canvas.width!==pixelWidth||canvas.height!==pixelHeight){canvas.width=pixelWidth;canvas.height=pixelHeight}
   // offsetLeft/clientWidth omit CSS translate and round fractional layout pixels.
   // Follow the live sprite's full box and transform, including attack animations.
   const placement={left:cs.left,top:cs.top,width:cs.width,height:cs.height,translate:cs.translate,rotate:cs.rotate,scale:cs.scale,transform:cs.transform,transformOrigin:cs.transformOrigin,opacity:cs.opacity,filter:cs.filter};
   Object.assign(canvas.style,placement);Object.assign(stars.style,placement);
   const speed=Number(battleSpeed)||1;
   for(const star of stars.children)star.style.setProperty('animation-duration',2.4/speed+'s','important');
   const rgb=[1,3,5].map(i=>parseInt((colors[e.type]??colors.星晶).slice(i,i+2),16)/255);
   gl.viewport(0,0,pixelWidth,pixelHeight);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(program);gl.uniform2f(uniforms.imageSize,e.image.naturalWidth,e.image.naturalHeight);gl.uniform2f(uniforms.boxSize,w,h);gl.uniform3f(uniforms.teraColor,...rgb);gl.uniform1f(uniforms.elapsed,reducedMotion.matches?0:clock);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  };
  return e;
 }
 function frame(n){raf=0;clock+=(n-last)/1000*(Number(battleSpeed)||1);last=n;for(const e of effects.values())e.paint();if([...effects.values()].some(e=>e.active)&&!document.hidden)raf=requestAnimationFrame(frame)}
 function start(){if(!raf&&[...effects.values()].some(e=>e.active)){last=performance.now();raf=requestAnimationFrame(frame)}}
 function sync(){
  const visible=typeof state!=='undefined'&&state?.team&&!$('battleScreen').hidden;
  for(const side of ['player','enemy']){
   const mon=visible?(side==='player'?state.team[state.active]:state.enemy):null;
   const img=visible?$(side).querySelector('.portrait img[data-mon-id]'):null;
   if(!img||!mon?.p9Tera||mon.megaKey||mon.gmaxKey){effects.get(side)?.detach();continue}
   let e=effects.get(side);if(!e){try{e=build(side)}catch(error){console.warn('Tera shader unavailable',error)}if(!e)continue;effects.set(side,e)}
   e.bind(img,mon.p9Tera);
  }
  start();
 }
 function install(){
  if(!globalThis.ui091Ready){setTimeout(install,20);return}
  const oldRender=render;render=function(...args){const result=oldRender.apply(this,args);sync();return result};
  const oldScreen=screen;screen=function(...args){const result=oldScreen.apply(this,args);sync();return result};
  addEventListener('visibilitychange',()=>{if(!document.hidden){sync();start()}});
  globalThis.teraGlow={sync,effects};sync();
 }
 install();
})();

