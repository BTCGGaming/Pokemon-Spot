/* Galar battle rules. New state is stored on individuals; existing saved traits are untouched. */
globalThis.installGalar=function(){
if(globalThis.galarRules)return;
'use strict';
const data=globalThis.galarData,A=n=>n>=192?10000+n:n,S=n=>40000+n,C=n=>50000+n;
if(globalThis.galarAnimationAssets)globalThis.pokerogueArt?.registerAssets(galarAnimationAssets);
const nativeText={
161:['HP 低於一半時變為達摩模式，成為冰／火系並減少 25% 承受傷害；整招結束後才變化。','Below half HP, becomes Ice/Fire and takes 25% less damage. Changes after the entire move.'],
234:['登場時，攻擊提高 1 階。','Raises Attack by one stage on entry.'],235:['登場時，防禦提高 1 階。','Raises Defense by one stage on entry.'],236:['使用招式前，變為該招式屬性。','Changes its type to its move’s type before using it.'],237:['丟球不消耗背包數量，大師球除外。','Throwing a ball does not consume it, except a Master Ball.'],238:['在場時，我方可拉霸次數增加 1 次。','Gives its side one additional spin while active.'],239:['招式必定命中。','Its moves always hit.'],240:['將對手造成的能力下降反彈給對手。','Reflects opposing stat reductions back at their source.'],241:['每次拉霸後，所有連線中的每個水系圖案先各造成 1 點傷害。','Before moves, each matched Water symbol deals one point of damage.'],242:['招式必定命中。','Its moves always hit.'],243:['受到火或水招式傷害時，速度提高 6 階。','A damaging Fire or Water hit raises Speed by six stages.'],244:['聲音招式傷害提高 30%；受到聲音招式傷害減半。','Boosts sound move damage by 30% and halves incoming sound damage.'],245:['受到招式傷害時，揚起沙暴。','Starts a sandstorm when hit by a damaging move.'],246:['受到特殊招式傷害減半。','Halves damage from special moves.'],247:['樹果效果加倍。','Doubles Berry effects.'],248:['每關擋住第一次傷害；防禦、特防各降 1 階，攻擊、特攻各升 1 階，多段只擋第一下。','Blocks the first hit each stage, lowers both defenses by one and raises both offenses by one. Only the first hit of a multi-hit move is blocked.'],249:['換下場並讓其他隊友登場後，該隊友首次拉霸全盤為萬能。','After switching out for a teammate, that teammate’s first spin is all Wild.'],250:['依場地變更自身屬性。','Changes its type to match the terrain.'],251:['登場時，清除雙方的反射壁與光牆。','Removes both sides’ Reflect and Light Screen on entry.'],252:['每次拉霸首次使用鋼系招式，額外隨機使用另一個鋼系招式。','The first Steel move each spin triggers one other random Steel move.'],253:['與對手維持同命；被對手招式擊倒時，對手也氣竭。','Always shares a Destiny Bond: a foe that knocks it out with a move also faints.'],254:['受到接觸招式時，交換雙方可交換的特性。','Swaps eligible abilities after a contact hit.'],255:['只使用第一個招式，次數等同本次原應觸發的招式數量。','Uses only its first move, once for every move that would have triggered.'],256:['在場時，所有非專屬特性暫時失效。','Suppresses all non-signature abilities while active.'],257:['免疫中毒。','Prevents poisoning.'],258:['本關未吃過樹果時氣場輪為電系，吃過後為惡系。','Aura Wheel is Electric before eating a Berry this stage, then Dark.'],259:['每次拉霸先造成對手 1 點傷害，並解除所有守護效果。','Before moves, deals one damage and removes all opposing protection.'],261:['登場時，清除對手目前的能力提升。','Removes all opposing positive stat stages on entry.'],262:['電系招式威力提高 50%。','Boosts Electric move power by 50%.'],263:['龍系招式威力提高 50%。','Boosts Dragon move power by 50%.'],264:['擊倒對手後，攻擊提高 1 階。','A knockout raises Attack by one stage.'],265:['擊倒對手後，特攻提高 1 階。','A knockout raises Sp. Atk by one stage.'],266:['使對手不能吃樹果，擊倒對手後攻擊提高 1 階。','Prevents opposing Berries and raises Attack after a knockout.'],267:['使對手不能吃樹果，擊倒對手後特攻提高 1 階。','Prevents opposing Berries and raises Sp. Atk after a knockout.']};
for(const [id,[zh,en]]of Object.entries(nativeText)){const key=+id===161?10161:A(+id);Object.defineProperty(abilityDescriptions,key,{configurable:true,enumerable:true,get:()=>musicLabel(zh,en)});}
const signatures={
 [S(888)]:['王者之劍','King’s Sword','第 4 橫排與第 3 直欄同時連線時，本輪招式必定命中且命中要害。','Completing row 4 and column 3 guarantees hits and critical hits this spin.','zacian'],
 [C(888)]:['王者聖劍','Sovereign Sword','第 4 橫排與第 3 直欄同時連線時，必定命中與要害，並額外使用一個攜帶招式。','Completing row 4 and column 3 guarantees hits and critical hits, and adds one carried move.','zacian-crowned'],
 [S(889)]:['王者之盾','King’s Shield','第 1 橫排與第 3 直欄同時連線時，本次反擊傷害減半，反彈實際承受傷害的 50%。','Completing row 1 and column 3 halves counter damage and reflects 50% of HP actually lost.','zamazenta'],
 [C(889)]:['王者堅盾','Sovereign Shield','第 1 橫排與第 3 直欄同時連線時，本次反擊傷害減半，反彈實際承受傷害的 100%。','Completing row 1 and column 3 halves counter damage and reflects 100% of HP actually lost.','zamazenta-crowned'],
 [S(898)]:['王者征途','Royal Journey','此個體每擊倒 5 隻對手，永久加入 1 個萬能圖案。','Every 5 knockouts by this individual permanently add one Wild symbol.','calyrex'],
 [S(896)]:['寒冬步伐','Winter Stride','此個體每擊倒 5 隻對手，永久加入 1 個冰系圖案。','Every 5 knockouts by this individual permanently add one Ice symbol.','glastrier'],
 [S(897)]:['幽影步伐','Phantom Stride','此個體每擊倒 5 隻對手，永久加入 1 個幽靈系圖案。','Every 5 knockouts by this individual permanently add one Ghost symbol.','spectrier'],
 [C(898)]:['寒冬征途','Winter Journey','此個體每擊倒 5 隻對手，永久加入 1 個萬能及 1 個冰系圖案。','Every 5 knockouts by this individual permanently add one Wild and one Ice symbol.','calyrex-ice'],
 [60000+898]:['幽影征途','Phantom Journey','此個體每擊倒 5 隻對手，永久加入 1 個萬能及 1 個幽靈系圖案。','Every 5 knockouts by this individual permanently add one Wild and one Ghost symbol.','calyrex-shadow'],
 [S(893)]:['密林苗圃','Jungle Nursery','任何情況下均可食用樹果；每次食用後，攻擊、防禦、特攻、特防、速度各升 1 階至本關結束。','Can eat any Berry in any condition. Each Berry raises Attack, Defense, Sp. Atk, Sp. Def and Speed until the stage ends.','zarude'],
 [S(894)]:['雷霆之命','Thunderous Life','停輪後，所有已連線的非萬能圖案變為電系，再重新判定。','After stopping, matched non-Wild symbols become Electric, then lines are evaluated again.','regieleki'],
 [S(895)]:['龍之威嚴','Dragon’s Majesty','停輪後，所有已連線的非萬能圖案變為龍系，再重新判定。','After stopping, matched non-Wild symbols become Dragon, then lines are evaluated again.','regidrago'],
 [S(890)]:['終焉之徵','Omen of the End','每次拉霸對手反擊兩次，再失去 30% 最大 HP；自身承受招式傷害減半。','Each spin causes two counters, then the opponent loses 30% max HP. Incoming move damage is halved.','eternatus']
};
for(const id of [4144,4145,4146])signatures[S(id)]=['野蠻適性','Savage Adaptation','飛行可與超能力、格鬥或惡其中一種混合連線；三者不能彼此混合，此混合線不能含萬能。','Flying mixes with one of Psychic, Fighting or Dark. Those three cannot mix with each other, and these lines cannot contain Wild.',({4144:'galar-articuno',4145:'galar-zapdos',4146:'galar-moltres'})[id]];
for(const [id,[zh,en,desc,eng]]of Object.entries(signatures)){abilityNames[id]=zh;englishNames.abilities[id]=en;Object.defineProperty(abilityDescriptions,id,{configurable:true,enumerable:true,get:()=>musicLabel(desc,eng)});}
for(const id of [888,889,890,893,894,895,896,897,898,4144,4145,4146]){signatureAbilities.set(id,S(id));if(speciesAbilities[id])speciesAbilities[id].signature=S(id);}
const bird=a=>[S(4144),S(4145),S(4146)].includes(a),active=(run,mon)=>mon?.left>0&&(run.team[run.active]===mon||run.enemy===mon),sideOf=(run,mon)=>run.team.includes(mon)?'player':'enemy';
const raw=mon=>mon?.geneAbility??mon?.alolaInheritedAbility??mon?.copiedAbility??mon?.abilityId??0;
const owners=new WeakMap(),oldAbility=activeAbility;
activeAbility=function(mon){const value=oldAbility(mon);if(!value)return value;const run=owners.get(mon)??(typeof state==='undefined'?null:state);if(run&&active(run,mon)&&[run.team[run.active],run.enemy].some(m=>active(run,m)&&oldAbility(m)===A(256))&&!([...signatureAbilities.values()].includes(value)||signatures[value])&&value!==A(256))return 0;return value;};
const oldSprite=sprite;sprite=function(mon,...args){const key=mon?.gmaxKey?mon.id+'-'+mon.gmaxKey:mon?.galarFormKey??String(mon?.displayId??mon?.id),prefix=(args[1]?'back/':'')+(mon?.shiny?'shiny/':'');return galarAssets?.species[prefix+key]??galarAssets?.species[(args[1]?'back/':'')+key]??oldSprite(mon,...args);};
const oldSize=pokerogueArt.size;pokerogueArt.size=src=>galarAssets?.dimensions[decodeURIComponent(src).split('/').at(-1)]??oldSize(src);
const oldCry=playSpeciesCry;playSpeciesCry=function(mon,...args){const url=galarAssets?.cries[mon.displayId??mon.id];if(!url)return oldCry(mon,...args);const audio=readyEffectAudio(url);if(audio){audio.volume=Math.min(1,(args[0]??.161)*settings.effectsVolume/100);audio.playbackRate=args[1]??1;audio.play().catch(()=>{});}};
const oldDisplay=displayPokemon;displayPokemon=mon=>!mon?.gmaxKey&&mon?.galarName?musicLabel(mon.galarName,mon.galarEnglishName):oldDisplay(mon);
function form(mon,key,run,options={}){
 const entry=data.forms[mon.id]?.find(f=>f.key===key);if(!entry)return false;
 const hp=mon.hp,left=mon.left,suffix=entry.spriteKey==='null'?'':entry.spriteKey;mon.galarForm=key;mon.galarFormKey=suffix!=null?(String(suffix).startsWith(String(mon.id))?suffix:mon.id+(suffix?'-'+suffix:'')):mon.id+(key?'-'+key:'');mon.base=entry.base.slice();mon.type=entry.type.slice();
 const names=({888:{crowned:['蒼響（劍之王）','Zacian (Crowned Sword)']},889:{crowned:['藏瑪然特（盾之王）','Zamazenta (Crowned Shield)']},898:{ice:['蕾冠王（騎白馬）','Calyrex (Ice Rider)'],shadow:['蕾冠王（騎黑馬）','Calyrex (Shadow Rider)']},854:{antique:['來悲茶（真品）','Sinistea (Antique)'],phony:['來悲茶（贗品）','Sinistea (Phony)']},855:{antique:['怖思壺（真品）','Polteageist (Antique)'],phony:['怖思壺（贗品）','Polteageist (Phony)']},4555:{zen:['伽勒爾 達摩狒狒（達摩模式）','Galarian Darmanitan (Zen Mode)']},849:{lowkey:['顫弦蠑螈（低調）','Toxtricity (Low Key)']},875:{'no-ice':['冰砌鵝（解凍頭）','Eiscue (Noice Face)']},877:{hangry:['莫魯貝可（空腹）','Morpeko (Hangry Mode)']}})[mon.id]?.[key];
 if(names){[mon.galarName,mon.galarEnglishName]=names;mon.name=names[0];}else{delete mon.galarName;delete mon.galarEnglishName;mon.name=speciesById(mon.id).name;}
 if(options.ability)mon.abilityId=entry.abilities.common[0];if(options.permanent)mon.galarPermanentForm=key;
 setBattleLevel(mon,mon.level,run?.foes?.includes(mon)?undefined:run);if(run?.foes?.includes(mon)&&run.enemyItems)applyEnemyBoosters(mon,run.stage,run.enemyItems);
 mon.left=left<=0?0:Math.max(1,Math.min(mon.hp,Math.round(mon.hp*left/hp)));return true;
}
function refresh(run,mon){if(!mon||mon.gmaxKey||mon.megaKey)return;const a=activeAbility(mon);
 if(a===A(250)){if(run?.terrain){mon.galarOriginalType??=mon.type.slice();mon.type=[({electric:'電',grass:'草',psychic:'超能力',mist:'妖精'})[run.terrain.kind]??mon.type[0]];}else if(mon.galarOriginalType){mon.type=mon.galarOriginalType;delete mon.galarOriginalType;}}
 if(mon.id===4555){const key=a===10161&&mon.left*2<mon.hp?'zen':'';if(mon.galarForm!==key)form(mon,key,run);}
 if(mon.id===877){const key=a===A(258)&&mon.galarBerryStage===run?.stage?'hangry':'';if(mon.galarForm!==key)form(mon,key,run);}
}
const oldBattle=battleMon;battleMon=function(...args){const mon=oldBattle(...args);if(mon.id===890)mon.galarDeveloperOnly=true;if(signatures[S(mon.id)]&&args[2]?.abilitySlot==null&&!args[2]?.abilityCustomized)mon.abilityId=S(mon.id);return mon;};
const ALL=Array.from({length:25},(_,i)=>i),sword=[[15,16,17,18,19],[2,7,12,17,22]],shield=[[0,1,2,3,4],[2,7,12,17,22]],lineKey=line=>(line.cells??line).slice().sort((a,b)=>a-b).join(',');
function hasMask(matched,masks){const set=new Set(matched.filter(m=>!m.totalOnly&&!m.alolaVirtual).map(lineKey));return masks.every(line=>set.has(lineKey(line)));}
function linesFor(run,board,matched,mon){if(!bird(activeAbility(mon)))return matched;
 const out=matched.filter(line=>!line.cells.some(i=>board[i]==='飛行')||!line.cells.some(i=>board[i]===wildReelType));
 for(const cells of lines){const values=cells.map(i=>board[i]);const partners=[...new Set(values.filter(v=>v!=='飛行'))];if(values.includes('飛行')&&partners.length===1&&['超能力','格鬥','惡'].includes(partners[0])&&!out.some(l=>lineKey(l)===lineKey(cells)))out.push({cells:cells.slice(),type:'飛行',types:['飛行',partners[0]],galarMixed:true});}return out.slice(0,12);
}
const oldLine=lineMatchesMoveType;lineMatchesMoveType=(line,type,a)=>line.galarMixed?line.types.includes(type):oldLine(line,type,a);
function permanent(run,type){const board=run.board,reels=run.reels.map(r=>r.slice());reels[run.galarLibraryColumn??0].push(type);run.galarLibraryColumn=((run.galarLibraryColumn??0)+1)%reels.length;commitReels(run,reels);run.board=board;}
const geometry=new WeakMap();
function prepareReelHandoff(run,tracks){const mon=run.team[run.active];if(!signatures[activeAbility(mon)]||!mon.left)return;const root=document.querySelector('.desktop').getBoundingClientRect(),grid=$('grid').getBoundingClientRect(),columns=[...tracks].map(t=>t.getBoundingClientRect()),height=grid.height/5,boxes=ALL.map(i=>{const b=columns[i%5],x=b.left-root.left,y=grid.top-root.top+Math.floor(i/5)*height;return {x,y,w:b.width,h:height,cx:x+b.width/2,cy:y+height/2};}),destinations=new Map();for(const el of [$('player').querySelector('.portrait'),$('enemy').querySelector('.portrait'),$('reelInfo'),$('playerMoves')]){if(!el)continue;const b=el.getBoundingClientRect(),x=b.left-root.left,y=b.top-root.top;destinations.set(el,{x,y,w:b.width,h:b.height,cx:x+b.width/2,cy:y+b.height/2});}geometry.set(run,{mon,spin:run.spins,width:innerWidth,height:innerHeight,boxes,destinations,size:{width:root.width,height:root.height}});}
function visual(run,mon,key,options={}){
 const a=activeAbility(mon);if(!active(run,mon))return Promise.resolve();
 const notice=()=>globalThis.pokemonAbilityFeedback?.showNow?.(run,mon,a)??abilityNotice(run,mon,a);
 if(run!==state||$('battleScreen').hidden||!globalThis.GalarAnimations){notice();return Promise.resolve();}
 const tracks=[...$('grid').querySelectorAll('.reel-strip')],cells=ALL.map(i=>tracks[i%5]?.children[Math.floor(i/5)]);if(cells.some(c=>!c)){notice();return Promise.resolve();}
 const overlay=document.createElement('div');overlay.className='galar-live-fx';overlay.style.setProperty('--type-atlas','url("./assets/type-icons-atlas.png")');document.querySelector('.desktop').append(overlay);
 const icon=type=>type===wildReelType?symbol(wildReelType):typeIcon(type),actor=$(sideOf(run,mon)),enemy=$(sideOf(run,mon)==='player'?'enemy':'player');
 const cached=geometry.get(run),layout=cached?.mon===mon&&[cached.spin,cached.spin+1].includes(run.spins)&&cached.width===innerWidth&&cached.height===innerHeight?cached:null;
 const handle=GalarAnimations.start(key,{run,mon,abilityId:a,boardEl:$('grid'),cells,overlay,symbols:run.board.slice(),actorEl:actor.querySelector('.portrait'),enemyEl:enemy.querySelector('.portrait'),libraryEl:$('reelInfo'),actionEl:$('playerMoves'),symbolMarkup:icon,replace:(index,type)=>{const current=cells[index].querySelector('.type-icon');if(current)current.outerHTML=icon(type);},language:settings.language,cellBoxes:layout?.boxes,destinationBoxes:layout?.destinations,overlaySize:layout?.size,reducedMotion:reducedMotion.matches,timeScale:reducedMotion.matches?.05:1/Math.min(3,battleSpeed),abilityNotice:notice,...options});
 return handle.done.catch(e=>{if(e.name!=='AbortError')console.error(e);}).finally(()=>overlay.remove());
}
async function beforeBoard(run,input){const mon=run.team[run.active],a=activeAbility(mon);let board=input.slice();if(!mon?.left)return board;
 if(run.enemy?.left>0)delete run.enemy.galarKOCountedStage;
 run.galarSpinActor=mon;delete mon.galarSwordSpin;delete mon.galarShieldSpin;
 if(run.galarPowerSpot?.stage===run.stage&&run.galarPowerSpot.target===mon.instanceId){board.fill(wildReelType);delete run.galarPowerSpot;abilityNotice(run,mon,A(249));}
 if([S(894),S(895)].includes(a)){const matches=matchingLines(board),used=[...new Set(matches.flatMap(l=>l.cells))].filter(i=>board[i]!==wildReelType);if(used.length){run.board=board;await visual(run,mon,signatures[a][4],{matchedLines:matches,matchedIndices:used});for(const i of used)board[i]=a===S(894)?'電':'龍';}}
 return board;
}
async function afterLines(run,mon,matched){const a=activeAbility(mon);if(!active(run,mon))return;const used=[...new Set(matched.flatMap(l=>l.cells))];
 if([S(888),C(888)].includes(a)&&hasMask(matched,sword)){mon.galarSwordSpin=run.spins;await visual(run,mon,signatures[a][4],{matchedLines:matched});}
 if([S(889),C(889)].includes(a)&&hasMask(matched,shield)){mon.galarShieldSpin=run.spins;await visual(run,mon,signatures[a][4],{matchedLines:matched});}
 if(bird(a)&&matched.some(l=>l.galarMixed))await visual(run,mon,signatures[a][4],{matchedLines:matched});
 if(a===S(890))void visual(run,mon,'eternatus',{phase:'activation'});
 for(const actor of [mon,run.enemy]){if(!active(run,actor))continue;const ability=activeAbility(actor),side=sideOf(run,actor),other=side==='player'?'enemy':'player',target=side==='player'?run.enemy:mon;if(!target.left)continue;
 if(ability===A(241)){const count=used.filter(i=>run.board[i]==='水').length;if(count){abilityNotice(run,actor,ability);await animateAttack(side,other,skillDetails[emeraldData.ms[55].name]);await directDamage(run,target,other,count);}}
 if(ability===A(259)){abilityNotice(run,actor,ability);for(const key of ['protected','counterGuard','kingsShield','spikyShield','craftyShield','alolaBaneful'])delete target[key];if(run.craftyShield)delete run.craftyShield[other];await directDamage(run,target,other,1);}
 }
 for(const target of [mon,run.enemy])if(target.galarOctolock&&target.left){const owner=target===mon?run.enemy:mon;if(owner.instanceId===target.galarOctolock.owner&&owner.left){changeOpposingStage(owner,target,2,-1);changeOpposingStage(owner,target,4,-1);}else delete target.galarOctolock;}
}
function attacks(run,mon,list,matched){if(activeAbility(mon)===A(255)&&list.length){abilityNotice(run,mon,A(255));const first=mon.moves[0],half=needsMatchingPowerLines(first,mon)&&!kalosFullPower(first,matched,mon);list=list.map(attack=>({...attack,name:first,half}));}
 if(activeAbility(mon)===C(888)&&mon.galarSwordSpin===run.spins&&mon.moves.length)list.push({name:pick(mon.moves),supports:matched,minimum:0,half:false});return list;
}
async function directDamage(run,target,side,amount,respectShields=true){if(!target?.left)return 0;const loss=respectShields?shieldHit(run,target,Math.max(0,Math.floor(amount))).damage:Math.min(target.left,Math.max(0,Math.floor(amount)));target.left-=loss;if(run===state){updateHp(side+'Hp',target);if(loss)await damagePopup(side,loss);}return loss;}
function damage(run,source,target,skill,side,amount,predict=false){const a=activeAbility(source),d=activeAbility(target),physical=moveDamageCategory(skill)==='物理';if(!(amount>0))return amount;
 if(d===S(890))amount*=.5;if([S(889),C(889)].includes(d)&&target.galarShieldSpin===run.spins&&run.galarCounter){amount*=.5;if(!predict)abilityNotice(run,target,d);}
 if(d===10161&&target.id===4555&&target.galarForm==='zen')amount*=.75;
 if(d===A(248)&&target.galarIceFaceStage!==run.stage){if(!predict){target.galarIceFaceStage=run.stage;abilityNotice(run,target,d);changeStage(target,2,-1);changeStage(target,4,-1);changeStage(target,1,1);changeStage(target,3,1);form(target,'no-ice',run);return 0;}const hits=+skill.id===818?3:+skill.id===813?6:['DOUBLE_HIT','TWINEEDLE'].includes(skill.effect)?2:skill.effect==='MULTI_HIT'?3:1;return amount*(hits-1)/hits;}
 const fixed=skill.fixedDamage!==undefined||fixedDamageEffects.has(skill.effect);
 if(!fixed&&d===A(246)&&!physical)amount*=.5;
 if(!fixed&&data.flags[skill.id]?.includes(9)){if(a===A(244))amount*=1.3;if(d===A(244))amount*=.5;}
 if(a===A(263)&&skill.type==='龍')amount*=1.5;if(a===A(262)&&skill.type==='電')amount*=1.5;
 if(d===A(247)){const berry=resistanceBerryByType[skill.type],count=berry?Math.min(5,(side==='enemy'?itemCount:enemyItemCount)(run,berry)):0;if(count){amount*=Math.max(0,1-.2*count)/(1-.1*count);if(!predict)abilityNotice(run,target,d);}}
 if(target.galarTarShot&&skill.type==='火')amount*=2;
 return amount;
}
const oldDamageAfter=kalosAfterDamage;kalosAfterDamage=async function(run,source,target,skill,side,amount){await oldDamageAfter(run,source,target,skill,side,amount);const d=activeAbility(target),a=activeAbility(source),other=side==='player'?'enemy':'player';
 if(amount&&run.galarCounter&&[S(889),C(889)].includes(d)&&target.galarShieldSpin===run.spins&&source.left){await directDamage(run,source,side,Math.floor(amount*(d===C(889)?1:.5)));}
 if(amount&&d===A(253)&&source.left){abilityNotice(run,target,d);source.left=0;updateHp(side+'Hp',source);}
 if(amount&&d===A(245)){run.weather={kind:'sand',until:(run.enemyTurns??0)+5};abilityNotice(run,target,d);}
 if(amount&&d===A(243)&&['火','水'].includes(skill.type)&&target.left){abilityNotice(run,target,d);changeStage(target,5,6);}
 if(amount&&d===A(254)&&kalosContactMoves.has(+skill.id)&&activeAbility(source)!==A(203)&&a<20000&&!signatures[a]&&!signatures[d]&&![A(254),A(256)].includes(a)){const sourceAbility=source.abilityId;source.copiedAbility=d;target.copiedAbility=sourceAbility;source.galarTemporaryAbility=target.galarTemporaryAbility=true;abilityNotice(run,target,d);}
 if(!target.left&&[A(264),A(266)].includes(a)){abilityNotice(run,source,a);changeStage(source,1,1);}if(!target.left&&[A(265),A(267)].includes(a)){abilityNotice(run,source,a);changeStage(source,3,1);}
 if(!target.left)countKO(run,source,target);
};
function countKO(run,mon,target){if(run.team[run.active]!==mon||!mon.left||target.galarKOCountedStage===run.stage)return;target.galarKOCountedStage=run.stage;const a=activeAbility(mon),added=({[S(898)]:[wildReelType],[S(896)]:['冰'],[S(897)]:['幽靈'],[C(898)]:[wildReelType,'冰'],[60898]:[wildReelType,'幽靈']})[a];if(!added)return;mon.galarKOCount=(mon.galarKOCount??0)+1;if(mon.galarKOCount%5)return;for(const type of added)permanent(run,type);void visual(run,mon,signatures[a][4],{libraryDelta:Object.fromEntries(added.map(t=>[t,1]))});}
const oldWin=winBattle;winBattle=async function(run,mon){if(!run.enemy.left)countKO(run,mon,run.enemy);return oldWin(run,mon);};
const oldCounter=counterTarget;counterTarget=run=>Math.max(1,oldCounter(run)+(activeAbility(run.team[run.active])===A(238)?1:0)-(activeAbility(run.enemy)===A(238)?1:0));
const oldEntry=activateAbility;activateAbility=function(run,mon,target){owners.set(mon,run);if(target)owners.set(target,run);const out=oldEntry(run,mon,target);if(!active(run,mon))return out;const a=activeAbility(mon);mon.galarEntryStage=run.stage;delete mon.galarActedStage;
 if(a===A(261)){for(let i=1;i<target.stages.length;i++)if(target.stages[i]>0)changeStage(target,i,-target.stages[i]);abilityNotice(run,mon,a);}
 if(a===A(234)){changeStage(mon,1,1);abilityNotice(run,mon,a);}if(a===A(235)){changeStage(mon,2,1);abilityNotice(run,mon,a);}
 if(a===A(251)){for(const key of Object.keys(run.fieldEffects??{}))if(/^(physicalScreen|specialScreen):/.test(key))delete run.fieldEffects[key];abilityNotice(run,mon,a);}
 if(a===A(250)&&run.terrain){mon.galarOriginalType??=mon.type.slice();mon.type=[({electric:'電',grass:'草',psychic:'超能力',mist:'妖精'})[run.terrain.kind]??mon.type[0]];abilityNotice(run,mon,a);}
 if(a===A(253))mon.destinyBond=true;refresh(run,mon);
 if(mon.id===875&&a===A(248)&&mon.galarIceFaceStage!==run.stage)form(mon,'',run);
 if(sideOf(run,mon)==='player'&&run.galarPowerSpot?.stage===run.stage&&!run.galarPowerSpot.target)run.galarPowerSpot.target=mon.instanceId;
 return out;};
const oldLeave=leaveAbility;leaveAbility=function(mon,...args){if(activeAbility(mon)===A(249)&&state?.team?.[state.active]===mon)state.galarPowerSpot={stage:state.stage,target:null};const out=oldLeave(mon,...args);for(const key of ['galarSwordSpin','galarShieldSpin','galarOctolock','galarJawLock','galarMoveSeal','galarNoRetreat'])delete mon[key];if(mon.galarOriginalType){mon.type=mon.galarOriginalType;delete mon.galarOriginalType;}if(mon.galarTemporaryAbility){delete mon.copiedAbility;delete mon.galarTemporaryAbility;}return out;};
const oldBerry=eatBattleBerry;eatBattleBerry=function(run,mon,...args){const result=oldBerry(run,mon,...args);mon.galarBerryStage=run.stage;refresh(run,mon);if(activeAbility(mon)===A(247)&&healingBerries[args[1]]){healMon(run,mon,args[0],Math.max(1,Math.floor(mon.hp*healingBerries[args[1]][2])));abilityNotice(run,mon,A(247));}if(activeAbility(mon)===S(893)){for(let i=1;i<=5;i++)changeStage(mon,i,1);void visual(run,mon,'zarude');}return result;};
const oldTarget=usableTarget;usableTarget=(id,mon)=>activeAbility(mon)===S(893)&&mon.left>0&&(healingBerries[id]||statusBerries[id]||resistanceBerries[id])?true:oldTarget(id,mon);
const oldItem=useItem;useItem=function(run,id,index,fromReward=false){const mon=run.team[index];if(mon&&activeAbility(mon)===S(893)&&resistanceBerries[id]&&mon.left&&itemCount(run,id)>0&&!fromReward){eatBattleBerry(run,mon,'player',id);return true;}return oldItem(run,id,index,fromReward);};
const oldEnemyMoves=enemyUsableMoves;enemyUsableMoves=function(run,mon=run.enemy,...args){let out=oldEnemyMoves(run,mon,...args).filter(name=>!(mon.galarMoveSeal?.stage===run.stage&&mon.galarMoveSeal.name===name));if(activeAbility(mon)===A(255)&&out.length)out=out.includes(mon.moves[0])?[mon.moves[0]]:[];return out.length?out:[emeraldData.ms[165].name];};
const oldQueue=moveQueue;moveQueue=function(names,matched,mon,...args){return oldQueue(names.filter(name=>!(mon.galarMoveSeal?.stage===state?.stage&&mon.galarMoveSeal.name===name)),matched,mon,...args);};
const oldOpposing=changeOpposingStage;changeOpposingStage=function(source,target,index,amount){if(amount<0&&activeAbility(target)===A(240)&&source!==target)return oldOpposing(target,source,index,amount);return oldOpposing(source,target,index,amount);};
const oldBlocks=blocksSwitch;blocksSwitch=(mon,opponent)=>Boolean(mon.galarNoRetreat||mon.galarJawLock&&opponent?.left&&mon.galarJawLock===opponent.instanceId||mon.galarOctolock&&opponent?.left&&mon.galarOctolock.owner===opponent.instanceId)||oldBlocks(mon,opponent);
const oldAIDefense=enemyDamageAfterDefense;enemyDamageAfterDefense=(run,mon,target,skill,raw)=>oldAIDefense(run,mon,target,skill,damage(run,mon,target,skill,'enemy',raw,true));
const oldAccuracy=enemyMoveAccuracy;enemyMoveAccuracy=(run,mon,target,skill)=>[A(239),A(242)].includes(activeAbility(mon))&&skill.effect!=='OHKO'?1:oldAccuracy(run,mon,target,skill);
const oldPredict=enemyPredictedDamage;enemyPredictedDamage=function(run,mon,target,name,...args){const original=skillDetails[name];if(!original)return 0;const id=+original.id,next={...original},stats=mon.stats,stages=mon.stages;try{
 if(id===801)next.category=effectiveBattleStat(mon,1)>=effectiveBattleStat(mon,3)?2:3;
 if([754,755].includes(id)&&target.galarActedStage!==run.stage)next.power*=1.25;
 if(id===803&&run.terrain?.kind==='grass'&&target.galarActedStage!==run.stage)next.power*=1.5;
 if(id===808&&mon.galarWasLowered)next.power*=2;
 if(id===820)next.power=Math.max(1,Math.floor(150*mon.left/mon.hp));if(id===912)next.power=Math.max(1,Math.floor(100*target.left/target.hp));
 if(id===818)next.effect='MULTI_HIT';if(id===813)next.power=120;
 if(id===776){mon.stats=stats.slice();mon.stats[1]=effectiveBattleStat(mon,2);mon.stages=stages.map((v,i)=>i===1?0:v);}
 skillDetails[name]=next;return oldPredict(run,mon,target,name,...args);
 }finally{skillDetails[name]=original;mon.stats=stats;mon.stages=stages;}};
const oldExec=executeMove;executeMove=async function(run,source,target,name,side,...extra){
 if(activeAbility(source)===A(255)&&source.moves[0])name=source.moves[0];
 const original=skillDetails[name];if(!original||!source?.left||!target?.left)return false;const id=Number(original.id),a=activeAbility(source),counter=run.galarCounter;
 delete target.galarKOCountedStage;
 if(source.galarMoveSeal?.stage===run.stage&&source.galarMoveSeal.name===name)return moveFailure(run,musicLabel(displayMove(name)+'被封鎖了。',displayMove(name)+' is sealed.'));
 let skill={...original};const swordActive=[S(888),C(888)].includes(a)&&source.galarSwordSpin===run.spins;
 if(swordActive)skill.forceCrit=true;
 if(id===801)skill.category=effectiveBattleStat(source,1)>=effectiveBattleStat(source,3)?2:3;
 if([754,755].includes(id)&&target.galarActedStage!==run.stage)skill.power*=1.25;
 if(id===803&&run.terrain?.kind==='grass'&&target.galarActedStage!==run.stage)skill.power*=1.5;
 if(id===808&&source.galarWasLowered)skill.power*=2;
 if(id===744){const cap=mode==='formal'?100:trialLevelCap;if(target.level>cap)skill.power*=1+Math.min(1,(target.level-cap)/(cap*.05));}
 if([800,905].includes(id))skill.effect='GALAR_CHARGE';
 skillDetails[name]=skill;
 const accurate=run.actionFlags?.[side+'Accurate'];if(swordActive||[A(239),A(242)].includes(a)){run.actionFlags??={};run.actionFlags[side+'Accurate']=true;abilityNotice(run,source,a);}
 const previousCounter=run.galarCounter;run.galarCounter=side==='enemy'&&Boolean(extra[0]);const beforeStages=source.stages.slice(),targetBefore=target.stages.slice();let used=false;
 try{used=await oldExec(run,source,target,name,side,...extra);}finally{skillDetails[name]=original;run.galarCounter=previousCounter;if(run.actionFlags){if(accurate===undefined)delete run.actionFlags[side+'Accurate'];else run.actionFlags[side+'Accurate']=accurate;}if(!source.left||!target.left){delete source.galarJawLock;delete target.galarJawLock;}refresh(run,source);refresh(run,target);}
 if(used){source.galarActedStage=run.stage;source.galarRaised=source.stages.some((v,i)=>i>0&&v>beforeStages[i]);target.galarWasLowered=target.stages.some((v,i)=>i>0&&v<targetBefore[i]);
 if(id===807&&target.left&&target.galarRaised)giveStatus(run,target,'burn');
 if(id===746&&target.left){source.galarJawLock=target.instanceId;target.galarJawLock=source.instanceId;}
 if(id===753&&target.left)target.galarOctolock={owner:source.instanceId};
 if(id===826&&target.left){const options=target.moves.filter(m=>m!==target.galarMoveSeal?.name);if(options.length)target.galarMoveSeal={name:pick(options),stage:run.stage,appliedSpin:run.spins};}
 if(a===A(252)&&skill.type==='鋼'&&source.galarSteelRelaySpin!==run.spins&&!extra[4]&&source.left&&target.left){source.galarSteelRelaySpin=run.spins;const pool=Object.values(skillDetails).filter(s=>s.type==='鋼'&&s.power&&s.name!==name);if(pool.length){abilityNotice(run,source,a);await executeMove(run,source,target,pick(pool).name,side,false,'',1,[],1,1);}}
 }
 return used;
};
const oldEnemyAct=enemyAct;enemyAct=async function(run,...args){const owner=run.team[run.active],enemy=run.enemy,full=Boolean(run.enemyWarning)||!args[0]&&!args[1];const double=activeAbility(owner)===S(890)&&!run.galarDoubleCounter;
 const act=async(...params)=>{const prior=run.galarCounter;run.galarCounter=Boolean(params[0])&&!run.enemyWarning;try{return await oldEnemyAct(run,...params);}finally{run.galarCounter=prior;}};
 const before=enemy.actionSerial??0;if(double){if(run.counterSpins>=counterTarget(run))run.counterSpins=0;await act(true,false);}else await act(...args);
 if((enemy.actionSerial??0)>before)enemy.galarActedStage=run.stage;
 if(full&&!double)delete enemy.galarMoveSeal;
 if(double&&!run.won&&!run.result&&enemy===run.enemy&&enemy.left&&owner.left&&run.team[run.active]===owner){run.galarDoubleCounter=true;try{await act(true,false);}finally{delete run.galarDoubleCounter;}if(enemy===run.enemy&&enemy.left&&owner.left){await visual(run,owner,'eternatus',{phase:'after-counters'});await directDamage(run,enemy,'enemy',Math.floor(enemy.hp*.3));}}
};
const oldFinish=finishStage;finishStage=async function(run,...args){for(const mon of [...run.team,...run.foes]){if(mon.galarOriginalType){mon.type=mon.galarOriginalType;delete mon.galarOriginalType;}if(mon.id===872&&run.team.includes(mon))mon.galarPartyClears=(mon.galarPartyClears??0)+1;delete mon.galarBerryStage;delete mon.galarMoveSeal;delete mon.galarRaised;delete mon.galarWasLowered;delete mon.galarNoRetreat;delete mon.galarJawLock;delete mon.galarOctolock;}return oldFinish(run,...args);};
const oldMigrate=migrateRun;migrateRun=function(run){oldMigrate(run);for(const mon of [...run.team,...run.foes])owners.set(mon,run);};
const style=document.createElement('style');style.textContent='.galar-live-fx{position:absolute;inset:0;pointer-events:none;z-index:19;overflow:hidden}.galar-live-fx .type-icon{display:block;width:3.65cqw;height:3.65cqw;background:var(--type-atlas) var(--icon-x) var(--icon-y)/300% 600% no-repeat}';document.head.append(style);
const oldPanel=movePanel;movePanel=function(mon,target){const html=oldPanel(mon,target);if(!mon.galarMoveSeal)return html;const template=document.createElement('template');template.innerHTML=html;for(const button of template.content.querySelectorAll('[data-move]'))if(mon.moves[+button.dataset.move]===mon.galarMoveSeal.name)button.classList.add('alola-sealed');return template.innerHTML;};
globalThis.galarRules={A,S,C,signatures,form,refresh,prepareReelHandoff,lines:linesFor,beforeBoard,afterLines,afterPlayerAction(run,mon){if(mon.galarMoveSeal?.appliedSpin<run.spins)delete mon.galarMoveSeal;},attacks,damage,hasMask,permanent,visual,countKO,directDamage};
};
