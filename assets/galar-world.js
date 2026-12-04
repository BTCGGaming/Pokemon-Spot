globalThis.installGalarWorld=function(){
if(globalThis.galarWorldInstalled)return;globalThis.galarWorldInstalled=true;
const legends=[888,889,894,895,896,897,898,4144,4145,4146],mythicals=[893];
regionalDex.galar={first:810,last:898,legends};if(!nationalRegions.includes('galar'))nationalRegions.push('galar');regionalStarters.galar=[810,813,816];
for(let i=0;i<3;i++)if(!starterTypes[i].includes(regionalStarters.galar[i]))starterTypes[i].push(regionalStarters.galar[i]);
for(let i=futureDexSpecies.length-1;i>=0;i--)if(speciesById(futureDexSpecies[i].id))futureDexSpecies.splice(i,1);
const chosenDex=$('dexSpecies').value;$('dexSpecies').innerHTML=species.slice().sort((a,b)=>a.id-b.id).map(mon=>'<option value="'+mon.id+'">'+String(mon.id).padStart(3,'0')+' '+mon.name+'</option>').join('');if(speciesById(+chosenDex))$('dexSpecies').value=chosenDex;
for(const id of [...legends,...mythicals]){legendarySpeciesIds.add(id);if(!gachaLegendary.includes(id))gachaLegendary.push(id);}
for(const id of mythicals)if(!mythicalEggSpecies.includes(id))mythicalEggSpecies.push(id);if(!pseudoLegendaryFamilies.includes(885))pseudoLegendaryFamilies.push(885);
legendarySpeciesIds.add(890);
rareEggPool.splice(0,rareEggPool.length,...new Set([...mythicalEggSpecies,...pseudoLegendaryFamilies]));
rareEggSpecies.clear();for(const id of rareEggPool)rareEggSpecies.add(id);
legendaryEggPool.splice(0,legendaryEggPool.length,...new Set(gachaLegendary.filter(id=>![800,890,2658].includes(id)&&!rareEggSpecies.has(id)&&![773,790,791,792,804,809,892].includes(id))));
nonFeaturedLegends.splice(0,nonFeaturedLegends.length,...legendaryEggPool.filter(id=>id!==featuredLegendaryId));
regularEggPool=species.filter(mon=>!mon.previewOnly&&![800,890,2658].includes(mon.id)&&!legendarySpeciesIds.has(mon.id)&&!rareEggSpecies.has(mon.id)&&baseSpeciesId(mon.id)===mon.id).map(mon=>mon.id);
for(const list of [gachaLegendary,mythicalEggSpecies,rareEggPool,legendaryEggPool,regularEggPool])for(let i=list.length-1;i>=0;i--)if(list[i]===890)list.splice(i,1);
for(const form of galarData.gmax)if(!alolaData.gmax.some(f=>f.id===form.id&&f.key===form.key))alolaData.gmax.push(structuredClone(form));
const oldWild=wildPool;wildPool=function(stage,region){if(region&&region!=='galar')return oldWild(stage,region);
 const level=Math.min(100,stage+enemyStartingLevel-1),extra=species.filter(mon=>mon.galar&&!legendarySpeciesIds.has(mon.id)&&!mon.previewOnly&&mon.id!==890&&(stage>10||mon.id>=810&&mon.id<=838||mon.id>=4000&&baseSpeciesId(mon.id)===mon.id&&mon.base.reduce((a,b)=>a+b,0)<=350)).map(mon=>wildForm(mon.id,level)).filter(mon=>mon.galar&&!legendarySpeciesIds.has(mon.id));
 return [...new Map([...(region==='galar'?[]:oldWild(stage,region)),...extra].map(mon=>[mon.id,mon])).values()];};
const oldLegend=legendaryPool;legendaryPool=adventure=>adventure?.region==='galar'?[...legends,...mythicals]:[...new Set([...oldLegend(adventure),...(adventure?.region==='national'?[...legends,...mythicals]:[])])].filter(id=>id!==890&&id!==800);
};
