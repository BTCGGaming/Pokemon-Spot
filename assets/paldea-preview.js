/* Paldea display data only: no acquisition paths or game-state schema additions. */
globalThis.installPaldeaPreview=function(){
'use strict';
if(globalThis.paldeaPreviewRules)return;
const data=globalThis.paldeaPreviewData;if(!data)throw Error('Paldea display data was not loaded.');
if(!regions.includes('帕底亞地區'))regions.push('帕底亞地區');
if(!englishRegions.includes('Paldea'))englishRegions.push('Paldea');
if(!adventureChoices.includes('paldea'))adventureChoices.push('paldea');
if(dexRegionEnds.length===8)dexRegionEnds.push(1025);
for(let i=futureDexSpecies.length-1;i>=0;i--)if(futureDexSpecies[i].id>=906&&futureDexSpecies[i].id<=1025)futureDexSpecies.splice(i,1);
for(const mon of data.entries)if(!speciesById(mon.id))futureDexSpecies.push(structuredClone(mon));
for(const mon of data.entries)if(!englishNames.pokemon[mon.id]&&globalThis.galarData?.englishSpecies?.[mon.id])englishNames.pokemon[mon.id]=galarData.englishSpecies[mon.id];
function unique(entries){const ids=new Set();return entries.filter(mon=>{if(ids.has(mon.id))return false;ids.add(mon.id);return true;});}
function dexEntries(index,owned){const entries=owned||index<7?species:unique([...species,...futureDexSpecies]);return index===8?entries.filter(m=>inRegion(m,8)).sort((a,b)=>a.id-b.id):entries;}
function inRegion(mon,index){if(index===6)return Boolean(mon.alola)&&mon.id!==2658;if(index===7)return Boolean(mon.galar)||(mon.id>=810&&mon.id<=898);if(index===8)return !!mon.paldea||mon.id>=906&&mon.id<=1025;return mon.id>(dexRegionEnds[index-1]??0)&&mon.id<=dexRegionEnds[index];}
function regionOpen(index){return nationalRegions.includes(adventureChoices[index+1]);}
function collectionEntries(owned){return owned?species:unique([...species,...futureDexSpecies]);}
// Keep the original seven-wide tab sizes: the ninth region uses the second existing row.
const style=document.createElement('style');style.id='paldea-preview-style';style.textContent='#partyHelp .dex-regions{grid-template-columns:repeat(7,minmax(0,1fr));grid-auto-rows:2.7cqw}';document.head.append(style);
// Registered regions also reuse the map shown in the preview.
adventureMaps.paldea='./assets/regions/paldea-map.jpg';
globalThis.paldeaPreviewRules={version:data.version,dexEntries,inRegion,regionOpen,collectionEntries};
const help=$('partyHelp');if(help)delete help.dataset.language;
if(musicScreen==='setup')renderSetup();
};
