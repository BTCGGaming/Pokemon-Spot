/* Approved capture summary. Resolves before normal stage completion. */
globalThis.installCaptureIvNotice=function(){
if(individualValues.showCapture)return;
individualValues.showCapture=function(mon,result){
 const language=settings.language,first=!result.before;
 const en=language==='en',t=(zh,english)=>en?english:zh;
 const {before,values,after,gains:deltaList}=result,improved=deltaList.filter(n=>n>0).length;
 const labels=en?['HP','Attack','Sp. Atk','Defense','Sp. Def']:['血量','攻擊','特攻','防禦','特防'];
 document.getElementById('captureIvNotice')?.remove();
 const d=document.createElement('dialog');d.id='captureIvNotice';d.setAttribute('aria-labelledby','captureIvNoticeTitle');
 d.innerHTML='<header><span class="iv-caught-label">'+t('捕獲成功','CAUGHT')+'</span><h2 id="captureIvNoticeTitle">'+t('個體值記錄','IV Record')+'</h2><small>0 – 31</small></header><main><aside><div class="iv-caught-art"><img src="'+sprite(mon)+'" alt="'+displayPokemon(mon)+'"></div><strong>'+displayPokemon(mon)+'</strong><span>Lv. '+mon.level+'</span><div class="iv-caught-types">'+mon.type.map(typeIcon).join('')+'</div><p>'+displayPokemon(speciesById(baseSpeciesId(mon.id)))+' '+t('進化鏈','family')+'</p></aside><section></section></main><footer><p>'+t('這隻保留本次捕獲的個體值；下次開局使用進化鏈最佳值。','This Pokémon keeps its own IVs. Future starting parties use the family best.')+'</p><button type="button">'+t('繼續','Continue')+'</button></footer>';
 const section=d.querySelector('main>section');
 const panel=document.createElement('div');panel.innerHTML=individualValues.panel(values);
 const radar=panel.querySelector('.iv-radar');radar.querySelector('svg').setAttribute('viewBox','0 -20 470 400');
 if(before){const svg=radar.querySelector('svg'),polygon=document.createElementNS('http://www.w3.org/2000/svg','polygon');polygon.setAttribute('class','radar-before');polygon.setAttribute('points',before.map((v,i)=>{const a=-Math.PI/2+i*2*Math.PI/5,r=124*v/31;return [235+Math.cos(a)*r,178+Math.sin(a)*r].join(',');}).join(' '));svg.querySelector('.radar-shape').before(polygon);}
 section.innerHTML='<p class="iv-caught-intro">'+t('本次捕獲的個體值','IVs of the captured Pokémon')+'</p><div class="iv-caught-comparison"></div><p class="iv-caught-result">'+t(first?'首次取得此進化鏈，五項個體值將成為初始最佳值。':'本次提升 '+improved+' 項記錄，較低的數值不會覆蓋原最佳值。',first?'First catch in this family. All five IVs become its starting record.':improved+' stats improved. Lower values never replace your best record.')+'</p>';
 const comparison=section.querySelector('.iv-caught-comparison');
 const graph=document.createElement('div');graph.className='iv-caught-graph';graph.append(radar);const legend=document.createElement('p');legend.textContent=first?t('綠色：本次捕獲','Green: this catch'):t('綠色：本次捕獲　虛線：原最佳','Green: this catch · Dashed: previous best');graph.append(legend);comparison.append(graph);
 const gains=document.createElement('div');gains.className='iv-caught-gains';gains.innerHTML='<h3>'+t('進化鏈最佳記錄','Best family record')+'</h3>'+values.map((n,i)=>{const gain=before?after[i]-before[i]:null;return '<div class="iv-gain-row"><span>'+labels[i]+'</span><strong>'+(before?before[i]:'—')+' <small>→</small> '+after[i]+'</strong><b class="'+(!before||gain>0?'iv-gain':'iv-no-gain')+'">'+(!before?t('新記錄','New'):gain>0?'+'+gain:'—')+'</b></div>';}).join('');comparison.append(gains);
 document.body.append(d);const done=new Promise(resolve=>d.addEventListener('close',()=>{removeEventListener('resize',fit);visualViewport?.removeEventListener('resize',fit);d.remove();resolve();},{once:true}));d.querySelector('button').onclick=()=>d.close();d.showModal();
 const fit=()=>{d.style.setProperty('--capture-scale',Math.min(1,(Math.min(innerWidth,visualViewport?.width??innerWidth)-24)/1120,(Math.min(innerHeight,visualViewport?.height??innerHeight)-24)/620));};fit();addEventListener('resize',fit);visualViewport?.addEventListener('resize',fit);
 d.querySelector('button').focus();return done;
};
};
