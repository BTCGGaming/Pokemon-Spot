globalThis.installPaldea=function(){
'use strict';
if(globalThis.paldeaRules)return;
const data=paldeaData, A=n=>10000+n,has=(p,n)=>activeAbility(p)===A(n), other=side=>side==='player'?'enemy':'player';
const team=(s,side)=>side==='player'?s.team:s.foes, current=(s,side)=>side==='player'?s.team[s.active]:s.enemy;
const wind=new Set(data.wind),slice=new Set(data.slice),hits={860:10,865:3,888:2,911:2};
const owners=new WeakMap(), muted=new WeakSet(), baseAbility=activeAbility;
activeAbility=function(m){return muted.has(m)?0:p9Sig.resolveId(m?.id,baseAbility(m))};
const descriptions=`
851 5 太晶化後依太晶屬性攻擊，選較高的攻擊或特攻。|Uses the Tera type and higher attacking stat when Terastallized.
852 2 保護自己，擋下接觸招式時降低對手速度。|Protects and lowers a contact attacker's Speed.
853 4 有 30% 機率使對手混亂，落空時自己受傷。|30% chance to confuse. Crashes on failure.
854 4 每有一名氣絕隊友，威力增加 50。|Adds 50 power per currently fainted ally.
855 3 降低對手特防 2 階。|Lowers Sp. Def by two stages.
856 4 依發號施令的米立龍姿勢提升一項能力。|Boosts a stat based on the commanding ally’s form.
857 3 先制攻擊，命中時對手滿血則威力增加 30。|Priority attack. Adds 30 power against a full-HP target.
858 3 對手攻擊升 2 階，防禦降 2 階。|Raises the target’s Attack and lowers Defense by two stages.
859 4 自身速度降低 2 階。|Lowers Speed by two stages.
860 5 最多攻擊 10 次，未命中即停止。|Up to ten hits. Stops on a miss.
861 4 施放時立即清除場地。|Ends terrain as soon as the move is used.
862 3 直到對手下次行動或反擊結束，受到的攻擊必中且傷害加倍。|Incoming attacks cannot miss and deal double damage through the foe’s next action.
863 6 復活一名氣絕隊友並回復一半 HP。每隻每關限成功一次。|Revives one ally at half HP. One success per user per stage.
864 4 每次拉霸扣除對手最大 HP 的 1/16，水或鋼屬性扣 1/8。|Deals 1/16 max HP per spin, or 1/8 against Water or Steel.
865 4 連續攻擊 3 次。|Hits three times.
866 3 使對手中毒，清除己方場上的入場陷阱。|Poisons the foe and clears entry hazards on your side.
867 4 複製對手的特性。|Copies the foe’s Ability.
868 4 消耗一半最大 HP，攻擊、特攻和速度各升 2 階。|Costs half max HP. Raises both attacks and Speed by two stages.
869 3 必定命中。|Never misses.
870 4 必定命中並擊中要害。|Always lands a critical hit.
871 3 自身特攻提升 1 階。|Raises Sp. Atk.
872 3 自身速度提升 1 階。|Raises Speed.
873 3 依型態改變屬性並破壞對方的牆。|Changes type with form and breaks opposing screens.
874 4 自身特攻降低 2 階。我方每次命中獲得 5 金幣，每關最多 20。|Lowers Sp. Atk by two stages. Earn 5 gold per hit, up to 20 per stage.
875 3 接地且處於電氣場地時，威力提高 50%。|50% stronger on Electric Terrain while grounded.
876 3 晴天時威力提高 50%。|50% stronger in sunlight.
877 4 使對方損失目前 HP 的一半。|Halves the foe’s current HP.
878 4 效果絕佳時威力額外提升 1/3。|An extra 1/3 power when super effective.
879 4 效果絕佳時威力額外提升 1/3。|An extra 1/3 power when super effective.
880 4 消耗一半最大 HP 並換人，替身擋下下一次反擊。|Costs half max HP and switches out. The substitute blocks the next counter.
881 4 使天氣下雪並替換隊員。|Starts snow and switches out.
882 4 清除雙方入場陷阱與替身，自身攻擊和速度各升 1 階。|Clears hazards and substitutes on both sides. Raises Attack and Speed.
883 3 使天氣下雪。|Starts snow.
884 2 降低對手速度 1 階。|Lowers Speed.
885 2 自身速度提升 1 階。|Raises Speed.
886 2 降低對手攻擊 1 階。|Lowers Attack.
887 4 穿透守住類防護。|Pierces protection.
888 3 連續攻擊 2 次。|Hits twice.
889 4 每受到一次攻擊，威力增加 50，最高 350。|Adds 50 power for every hit taken, up to 350.
890 4 自身防禦和特防各降低 1 階。|Lowers both defenses.
891 3 回復造成傷害的一半 HP。|Restores half the damage dealt.
892 4 需要電屬性，使用後失去電屬性。|Requires and removes the user's Electric type.
893 5 本次與下次拉霸不可再用。對手按反擊或行動計。|Cannot repeat this spin or the next. Foes count each action or counter.
894 4 以 1.5 倍返還對手上次行動最後一招造成的傷害，每份傷害限一次。|Returns 1.5× the last damaging move of the foe’s previous action, once.
895 2 容易擊中要害。|High critical hit ratio.
896 3 有 30% 機率使對手灼傷。|30% chance to burn.
897 3 有 10% 機率使對手睡眠。|10% chance to put the foe to sleep.
898 4 有 30% 機率使對手中毒。|30% chance to poison.
899 4 有 30% 機率使對手麻痺。|30% chance to paralyze.
900 4 有 30% 機率使對手混亂。|30% chance to confuse.
901 5 本次與下次拉霸不可再用。對手按反擊或行動計。|Cannot repeat this spin or the next. Foes count each action or counter.
902 3 回復造成傷害的一半 HP，可解凍並有 20% 機率使對手灼傷。|Drains half the damage, thaws and may burn (20%).
903 3 連續 3 次拉霸降低對手速度。|Lowers Speed for three spins.
904 4 依面具決定屬性，容易擊中要害。|Type depends on mask. High critical hit ratio.
906 4 太樂巴戈斯太晶化後以星晶屬性攻擊。|Becomes Stellar when used by Terastallized Terapagos.
907 3 有 30% 機率使威力加倍。|30% chance to double power.
908 2 保護自己，擋下接觸攻擊時使對手灼傷。|Protects and burns a contact attacker.
909 3 限對手上次使用攻擊招式時發動。|Requires the foe’s last move to be an attack.
910 4 穿透守住類防護。|Pierces protection.
911 4 連續攻擊 2 次，必定命中。|Two hits that never miss.
913 3 提高自身擊中要害率，龍屬性效果更強。|Raises the user's critical hit ratio, more for Dragon types.
914 3 對手剛提升能力時使其中混亂。|Confuses a foe that just raised its stats.
915 3 上一招失敗時威力加倍。|Double power if the previous move failed.
916 4 攻擊落空時自己受傷。|Crashes on failure.
917 3 封鎖對手回復 HP 兩回合。|Prevents healing for two turns.
918 3 對手上次使用先制攻擊時才成功，使對手畏縮。|Flinches the foe if its last move was a priority attack.
919 4 有 50% 機率使對手陷入劇毒。|50% chance to badly poison.
`;
function desc(obj,zh,en){Object.defineProperty(obj,'description',{enumerable:true,configurable:true,get:()=>musicLabel(zh,en)});}
for(const line of descriptions.trim().split('\n')){
 const [,raw,lines,zh,en]=line.match(/^(\d+) (\d+) (.*)\|(.*)$/),id=+raw,m=data.moves[id],name=m.name;
 if(skillDetails[name]&&+skillDetails[name].id!==id)throw Error('Move name collision '+name);
 const effect=id===877?'SUPER_FANG':id===870?'GEN5_STORM_THROW':m.accuracy===0&&m.power?'ALWAYS_HIT':'PALDEA';
 const self=[852,863,868,880,881,882,883,908,913].includes(id);
 emeraldData.ms[id]={...m,effect};englishNames.moves[id]=m.en;
 const detail=skillDetails[name]={...m,id,effect,self,highCrit:id===895||id===904,secondaryChance:m.chance,chance:0,delta:0};
 const rule=moveRules[name]={shapes:'HVD',min:+lines,lineType:m.type,explicitLines:true};
 desc(detail,zh,en);desc(rule,zh,en);
 if(m.contact)kalosContactMoves.add(id);
}
for(const [id,[zh,en]]of Object.entries(data.abilities)){abilityNames[id]=zh;englishNames.abilities[id]=en;}

const abText={
278:'本關退場後再上場，變為全能形態。',279:'有存活的吃吼霸時無法登場。吃吼霸獲得一次五項能力提升，依首隻存活指揮者決定上菜效果。',
268:'受到接觸攻擊時，讓對手也獲得甩不掉的氣味。',269:'受到攻擊時展開青草場地。',270:'不會灼傷，受到火屬性攻擊時攻擊升 1 階。',271:'HP 降至一半以下時，雙防降 2 階，雙攻升 2 階。',272:'免疫主要異常狀態，幽靈屬性傷害減半。',273:'免疫火屬性攻擊並提升防禦 2 階。',274:'免疫風類攻擊，受風或己方吹起順風時提升攻擊。',275:'受到威嚇時提升攻擊，無法被強制替換。',276:'岩石屬性招式威力提高 50%。',277:'受風或己方吹起順風後，下一次電屬性攻擊威力加倍。',280:'受到攻擊後，下一次電屬性攻擊威力加倍。',281:'晴天或驅勁能量生效時，最高的攻防能力提高 30%。',282:'電氣場地或驅勁能量生效時，最高的攻防能力提高 30%。',283:'免疫對手以自己為目標的變化招式。',290:'對手提升能力時，自身也提升相同能力。',291:'自動食用樹果時不消耗持有數量。',292:'切割招式威力提高 50%。',293:'登場時，每名氣絕隊友使雙攻各提升 1 階。',294:'登場時，複製前一名隊友的正能力階級。',295:'受到物理攻擊時在對方場地撒下毒菱，最多兩層。',296:'每關抵擋一次反擊傷害。對手持有時抵擋第一招造成的傷害，包含多段。',297:'免疫地面屬性攻擊並回復最大 HP 的 1/4。',298:'我方拉霸次數減 1，敵方持有則加 1。變化招式無視目標特性。',299:'一般、格鬥能命中幽靈，忽略對手閃避且命中不會降低。',300:'每關首次登場時使對手閃避降 1 階。',301:'出場時回滿前一名尚存活隊友的 HP。',302:'攻擊命中時有 30% 機率造成劇毒。'};
for(const [n,t]of Object.entries(abText))if(!Object.getOwnPropertyDescriptor(abilityDescriptions,A(+n))?.get)abilityDescriptions[A(+n)]=t;
const tick=(s,side)=>side==='player'?s.spins??0:s.enemyTurns??0;
const record=(s,p)=>{if(p.p9?.stage!==s.stage)p.p9={stage:s.stage};return p.p9};
function validLast(s,p,side){
 const log=p.p9?.last;return p.p9?.stage===s.stage&&log?.turn===tick(s,side)?log:null;
}
function allowed(s,p,t,id,side){
 const mem=p.p9?.stage===s.stage?p.p9:{};
 if(id===893||id===901)return tick(s,side)>(mem.locks?.[id]??-1);
 if(id===909||id===918){const last=validLast(s,t,other(side));return !!last?.attack&&(id!==918||last.priority);}
 if(id===894){const h=mem.received;return h?.turn===tick(s,other(side))&&h.damage>0&&h.foe===t.instanceId&&!h.spent;}
 if(id===892)return p.type.includes('電');
 if(id===863)return !mem.revived&&team(s,side).some(x=>canRevive(x,side));
 if(id===868||id===880)return p.left>Math.ceil(p.hp/2)&&(id===868||!blocksSwitch(p,t)&&team(s,side).some(x=>x!==p&&x.left));
 return true;
}
function started(s,p,t,m,side){
 const id=+m.id,mem=record(s,p),turn=tick(s,side);
 // A miss, block or non-damaging last move must replace the earlier damage record.
 delete record(s,t).received;
 if(id===861){delete s.terrain;delete s.alolaTerrainUntil}
 mem.last={turn,attack:!!m.power,priority:!!m.power&&(movePriority(m.name)>0||data.priority[id]>0)};
 if(id===893||id===901)(mem.locks??={})[id]=turn+1;
 
 
 if(id===366&&[10274,10277].includes(activeAbility(p)))windBoost(s,p);
 
}
function prepare(s,p,t,m,side){
 const id=+m.id,out={...m},mem=record(s,p);
 if(m.power&&p.p9Tera==='星晶'&&!(p.p9Stars??[]).includes(m.type))out.p9Star=true;
 if(id===854)out.power=50+50*team(s,side).filter(x=>x!==p&&!x.left).length;
 if(id===857&&t.left===t.hp)out.power+=30;
 if(id===875&&s.terrain?.kind==='electric'&&(s.gravity||p.grounded||!p.type.includes('飛行')&&activeAbility(p)!==26))out.power*=1.5;
 if(id===876&&battleWeatherKind(s,p)==='sun')out.power*=1.5;
 if(id===889)out.power=50+50*Math.min(6,mem.hits??0);
 if(id===894)out.fixedDamage=Math.floor(1.5*(mem.received?.damage??0));
 if(id===907&&Math.random()<.3||id===915&&mem.failed)out.power*=2;
 if(id===870)out.forceCrit=true;
 if([851,906].includes(id)&&p.p9Tera&&(id===851||p.p9Tera==='星晶'))out.category=effectiveBattleStat(p,1)>effectiveBattleStat(p,3)?2:3;
 if(id===851&&p.p9Tera==='星晶')out.power=100;
 
 if(has(p,276)&&m.type==='岩石'||has(p,292)&&slice.has(id))out.power*=1.5;
 return out;
}
function vulnerable(s,t,side){
 const v=t.p9?.rush;
 return !!v&&v.stage===s.stage&&v.side===side&&tick(s,side)<=v.until;
}
function windBoost(s,p){if(has(p,274))changeStage(p,1,1);else p.electricCharge=1;abilityNotice(s,p);}
function prevent(s,p,t,m,side){
 const id=+m.id,guard=t.protected||t.counterGuard;
 if(id===873&&!guard){for(const key of ['physicalScreen','specialScreen'])delete s.fieldEffects?.[key+':'+other(side)];delete t.alolaAuroraUntil}
 if(guard&&m.power&&!pierces(m)&&t.p9Guard&&kalosContactMoves.has(id)&&activeAbility(p)!==10203){
  if(t.p9Guard===852)changeOpposingStage(t,p,5,-1);else giveStatus(s,p,'burn');
 }
 if(guard&&m.power&&!pierces(m))return false;
 if(activeAbility(p)===104)return false;
 if(m.power&&has(t,274)&&wind.has(id)){windBoost(s,t);return true}
 if(m.power&&has(t,273)&&m.type==='火'){abilityNotice(s,t);changeStage(t,2,2);return true}
 if(m.power&&has(t,297)&&m.type==='地面'){abilityNotice(s,t);healMon(s,t,other(side),Math.max(1,Math.floor(t.hp/4)));return true}
 if(!m.power&&!m.self&&has(t,283)&&!['sun','rain','hail','sand','tailwind','spikes25'].includes(moveRules[m.name]?.effect)){abilityNotice(s,t);return true}
 return false;
}
const pierces=m=>[887,910].includes(+m.id);
function modify(s,p,t,m,side,value,hitNo){
 if(value<=0)return value;
 const mem=record(s,t);
 if(t.p9Sub&&(s.galarCounter||side==='player')){delete t.p9Sub;mem.subTurn=tick(s,side);}
 if(mem.subTurn===tick(s,side)&&(side==='player'||s.galarCounter))return 0;
 if(has(t,296)&&activeAbility(p)!==104&&(side==='player'||s.galarCounter)){
  if(!mem.tail){mem.tail={turn:tick(s,side),serial:p.actionSerial};abilityNotice(s,t)}
  if(mem.tail.turn===tick(s,side)&&(side==='enemy'||mem.tail.serial===p.actionSerial))return 0;
 }
 if(has(t,272)&&m.type==='幽靈'&&activeAbility(p)!==104)value*=.5;
 if([878,879].includes(+m.id)&&m.effectiveness>=2)value*=4/3;
 if(vulnerable(s,t,side))value*=2;
 return value;
}
function hit(s,p,t,m,side,damage,total){
 const mem=record(s,t),a=activeAbility(t);
 mem.hits=(mem.hits??0)+1;
 mem.received={turn:tick(s,side),foe:p.instanceId,damage:total};
 if(a===A(268)&&kalosContactMoves.has(+m.id)&&activeAbility(p)!==10203&&activeAbility(p)<20000&&!signatureAbilities.has(p.id)){
  p.copiedAbility=a;abilityNotice(s,t);
 }
 if(a===A(269)){s.terrain={kind:'grass',until:(s.enemyTurns??0)+5};delete s.alolaTerrainUntil;abilityNotice(s,t)}
 if(!t.left)return;
 if(damage>0&&has(p,302)&&Math.random()<.3&&giveStatus(s,t,'toxic',true))abilityNotice(s,p);
 if(a===A(270)&&m.type==='火'){changeStage(t,1,1);abilityNotice(s,t)}
 if(a===A(271)&&t.left*2<t.hp&&(t.left+damage)*2>=t.hp){for(const n of [1,2,3,4])changeStage(t,n,n%2?2:-2);abilityNotice(s,t)}
 if(a===A(280)||a===A(277)&&wind.has(+m.id)){t.electricCharge=1;abilityNotice(s,t)}
}
function hazards(s,side){
 for(const key of ['entryHazards','spikes','stickyWeb','alolaToxicSpikes','stealthRock','toxicSpikes','stoneAxe'])if(s[key])delete s[key][side];
}
function after(s,p,t,m,side,damage,potency=1){
 const id=+m.id,mem=record(s,p),roll=()=>Math.random()*100<m.secondaryChance*potency;
 if(id===874){
  changeStage(p,3,-2);
  if(side==='player'){
   if(s.p9RainStage!==s.stage){s.p9RainStage=s.stage;s.p9RainGold=0}
   const gold=Math.min(5,20-s.p9RainGold);
   if(gold>0){s.p9RainGold+=gold;s.coins=(s.coins??0)+gold;s.log.unshift(musicLabel('淘金潮獲得 5 金幣。','Make It Rain earned 5 gold.'))}
  }
 }
 if(m.p9Star)(p.p9Stars??=[]).push(m.type);
 if(id===894&&mem.received)mem.received.spent=true;
 if(id===851&&p.p9Tera==='星晶'){changeStage(p,1,-1);changeStage(p,3,-1)}
 if(id===856&&p.id===977){
  const cmd=commander(s,side);
  if(cmd){p.p9Order=orderStat(cmd);p.p9Commanded=cmd.instanceId;changeStage(p,p.p9Order,1)}
 }
 if(id===859)changeStage(p,5,-2);
 if(id===862)mem.rush={stage:s.stage,side:other(side),until:tick(s,other(side))+1};

 if(id===866)hazards(s,side);
 if(id===871)changeStage(p,3,1);
 if(id===872||id===885)changeStage(p,5,1);
 if(id===890){changeStage(p,2,-1);changeStage(p,4,-1)}
 if(id===891||id===902)healMon(s,p,side,Math.max(1,Math.floor(damage/2)));
 if(id===892&&!p.p9Tera){p.p9Type??=p.type.slice();p.type=p.type.filter(x=>x!=='電');}
 if(!t.left)return;
 if(id===864)t.p9Salt=true;
 if(id===903)t.p9Syrup=3;
 if(id===917){t.p9Noise??={old:t.healBlocked};t.p9Noise.until=s.spins+1;t.healBlocked=true;}
 if(id===918)alterSpinDelay(s,side,1);
 if(id===855)changeOpposingStage(p,t,4,-2);
 if(id===884)changeOpposingStage(p,t,5,-1);
 if(id===886)changeOpposingStage(p,t,1,-1);
 if(id===902&&t.status==='freeze')cureBattleStatus(s,t);
 const ailment={866:'poison',896:'burn',897:'sleep',898:'poison',899:'paralysis',902:'burn',919:'toxic'}[id];
 if(ailment&&roll())giveStatus(s,t,ailment,true);
 if((id===853||id===900)&&roll()||id===914&&t.galarRaised)confuseTarget(s,t,1,true);

}
function clearNoise(m){if(m.p9Noise){m.healBlocked=m.p9Noise.old;delete m.p9Noise}}
async function endSpin(s,m,side){
 if(m.p9Noise?.until<=s.spins)clearNoise(m);
 if(m.p9Syrup>0){changeStage(m,5,-1);m.p9Syrup--}
 if(m.p9Salt&&activeAbility(m)!==98)await abilityDamage(s,m,side,m.type.some(x=>x==='鋼'||x==='水')?1/8:1/16,'鹽醃');
}

const canRevive=(m,side)=>!m.left&&(side==='player'||!(m.bossShieldLayers||m.boss||m.isBoss));
const oldStatus=performKalosStatus;
performKalosStatus=async function(s,p,t,m,side){
 const id=+m.id,mem=record(s,p);
 switch(id){
 case 852:case 908:p.p9Guard=id;p.protected=p.counterGuard=true;return true;
 case 858:changeOpposingStage(p,t,1,2);changeOpposingStage(p,t,2,-2);return true;
 case 863:{
  const choices=team(s,side).filter(x=>canRevive(x,side));
  if(!choices.length||mem.revived)return false;
  const x=side==='player'?s.team[await choosePartyMember(s,musicLabel('選擇復活的隊友','Choose an ally to revive'),m=>choices.includes(m),musicLabel('取消','Cancel'))]:pick(choices);
  if(!x||!choices.includes(x)||x.left)return false;
  clearMonStatus(x);x.stages=neutralStages();
  if(x.p9){delete x.p9.entered;delete x.p9.received}
  for(const k of ['p9Order','p9Commanded','p9Salt','p9Syrup','p9Guard','p9Cheer','p9Sub','p9LegacySub'])delete x[k];
  x.left=Math.max(1,Math.floor(x.hp/2));mem.revived=true;
  s.log.unshift(displayPokemon(x)+musicLabel('恢復了戰鬥能力！',' was revived!'));return true;
 }
 case 867:{
  const a=activeAbility(t);if(!a||a===activeAbility(p)||a>=20000||signatureAbilities.get(t.id)===a||[121,150,161,176,10208,10210,10211,10278,10279].includes(a))return false;
  p.copiedAbility=a;abilityNotice(s,p,a);return true;
 }
 case 868:p.left-=Math.ceil(p.hp/2);updateHp(side+'Hp',p);for(const k of [1,3,5])changeStage(p,k,2);return true;
 case 880:case 881:case 883:{
  if(id!==880){s.weather={kind:'snow',until:(s.enemyTurns??0)+5,potency:1};updateWeatherAbilities(s);if(id===883)return true}
  if(id===880&&side==='enemy'&&s.actionFlags?.interruptingPlayerMoves)return false;
  const cost=Math.ceil(p.hp/2);
  if(id===880)p.left-=cost;
  const ok=await applyCustomMove(s,p,t,{name:paldeaPivot},side,{potency:1});
  if(id===880){if(!ok)p.left+=cost;else current(s,side).p9Sub=true;}
  return id===881||ok;
 }
 case 882:for(const k of ['player','enemy']){hazards(s,k);const x=current(s,k);delete x.p9Sub;if(x.p9LegacySub){delete x.counterGuard;delete x.p9LegacySub;}}changeStage(p,1,1);changeStage(p,5,1);return true;
 case 913:if(p.p9Cheer)return false;p.p9Cheer=p.type.includes('龍')?2:1;return true;
 }
 return oldStatus(s,p,t,m,side);
};
const paldeaPivot=Object.keys(moveRules).find(n=>moveRules[n].effect==='pivot');
if(!paldeaPivot)throw Error('Missing switch rule');
const oldProtect=isCounterProtectionMove;isCounterProtectionMove=name=>[852,908].includes(+skillDetails[name]?.id)||oldProtect(name);
const oldPriority=movePriority;movePriority=name=>data.moves[skillDetails[name]?.id]?.priority??oldPriority(name);
const oldCan=enemyMoveCanAffect;enemyMoveCanAffect=function(s,p,t,name){
 const m=skillDetails[name];if(!m||!allowed(s,p,t,+m.id,'enemy'))return false;
 if(m.power&&((has(t,273)&&m.type==='火')||(has(t,297)&&m.type==='地面')||(has(t,274)&&wind.has(+m.id)))&&activeAbility(p)!==104)return false;
 const ignore=has(p,298)&&!m.power&&!muted.has(t);
 if(ignore)muted.add(t);
 try{return oldCan(s,p,t,name)}finally{if(ignore)muted.delete(t)}
};
const oldCore=executeMoveCore;
executeMoveCore=async function(s,p,t,name,side,...args){
 const m=skillDetails[name],id=+m?.id;
 if(!m||!p?.left||!t?.left)return false;
 if(![852,908].includes(id)&&isCounterProtectionMove(name))delete p.p9Guard;
 owners.set(p,s);owners.set(t,s);
 if(!allowed(s,p,t,id,side))return moveFailure(s,displayMove(name)+musicLabel('目前無法使用。',' cannot be used now.'));
 const ignore=has(p,298)&&!m.power&&!muted.has(t),serial=p.actionSerial??0;
 if(ignore)muted.add(t);
 try{
  const used=await oldCore(s,p,t,name,side,...args);
  if((p.actionSerial??0)>serial){
   record(s,p).failed=!used;
   if(!used&&[853,916].includes(id)&&p.left&&activeAbility(p)!==98)await abilityDamage(s,p,side,.5,'反作用力');
   if(used&&moveRules[name]?.effect==='substitute')p.p9LegacySub=true;
  }
  return used;
 }finally{if(ignore)muted.delete(t);syncTera(p);syncTera(t)}
};
const oldStatusImmune=abilityImmuneToStatus;abilityImmuneToStatus=(m,status)=>has(m,272)&&status!=='confusion'||has(m,270)&&status==='burn'||oldStatusImmune(m,status);
const oldForce=forcePlayerSwitch;
forcePlayerSwitch=function(s,...args){const p=s.team[s.active];if(has(p,275)){abilityNotice(s,p);return false}return oldForce(s,...args)};
const oldChange=changeStage;
changeStage=function(p,index,amount){if(index===6&&amount<0&&has(p,299))return false;return oldChange(p,index,amount)};
let mirroring=false;
function stat(p,i,n){
 const s=owners.get(p);if(!s||n<=0||mirroring)return;
 const t=s.enemy===p?s.team[s.active]:s.team[s.active]===p?s.enemy:null;
 if(t?.left&&has(t,290)){mirroring=true;try{if(changeStage(t,i,n))abilityNotice(s,t)}finally{mirroring=false}}
}
const baseStat=effectiveBattleStat;
effectiveBattleStat=function(p,index,...rest){
 let val=baseStat(p,index,...rest);const s=owners.get(p);if(p9Sig.lower(s,p,index))val=Math.max(1,Math.floor(val*.75));
 if(!s||index>4||index<1||!(has(p,281)||has(p,282)))return val;
 if(!(p.p9Booster||(has(p,281)?battleWeatherKind(s,p)==='sun':s.terrain?.kind==='electric')))return val;
 const stat=[1,2,3,4].reduce((a,b)=>baseStat(p,a)>=baseStat(p,b)?a:b);
 return index===stat?Math.floor(val*1.3):val;
};
const oldEntry=activateAbility,oldLeave=leaveAbility;
function bind(s){
 s.p9TeamMaskType??=s.team.find(m=>maskTarget(m)&&m.p9MaskType&&m.p9MaskType!=='草')?.p9MaskType??'草';
 for(const mon of [...s.team,...s.foes]){
  owners.set(mon,s);
  if(maskTarget(mon))wear(mon,s.team.includes(mon)?s.p9TeamMaskType:mon.p9MaskType??'草');
  syncTera(mon)
 }
 return s
}
activateAbility=function(s,p,t){
 if(!p?.left)return oldEntry(s,p,t);
 bind(s);
 const side=s.team.includes(p)?'player':'enemy',mem=record(s,p),last=s.p9Previous?.[side],previous=last?.stage===s.stage?team(s,side).find(x=>x.instanceId===last.uid&&x!==p):null;
 const out=oldEntry(s,p,t);
 if(!mem.entered){
   p9Sig.enter(s,p);aspect(s,p);
  specialEntry(s,p,mem,side);
  mem.entered=true;
  if(has(p,293)&&previous){const k=team(s,side).filter(x=>!x.left).length;if(k){changeStage(p,1,k);changeStage(p,3,k);abilityNotice(s,p)}}
  if(has(p,294)&&previous){last.stages.forEach((v,i)=>{if(i&&v>0)changeStage(p,i,v)});abilityNotice(s,p)}
  if(has(p,301)&&previous?.left&&previous.left<previous.hp){previous.left=previous.hp;abilityNotice(s,p)}
  if(has(p,300)&&!mem.syrup&&t?.left){mem.syrup=true;changeOpposingStage(p,t,7,-1);abilityNotice(s,p)}
 }
 syncTera(p);return out;
};
leaveAbility=function(p,...args){
 const s=owners.get(p);
 if(s){
  const side=s.team.includes(p)?'player':'enemy';
  (s.p9Previous??={})[side]={stage:s.stage,uid:p.instanceId,stages:p.p9OutgoingStages??p.stages.slice()};
  const mem=record(s,p);delete mem.aspect;mem.departed=true;delete mem.entered;delete mem.rush;delete mem.received;
 }
 clearNoise(p);if(p.p9Type)p.type=p.p9Type;
 for(const k of ['p9Salt','p9Syrup','p9Guard','p9Cheer','p9Type','p9Sub','p9LegacySub','p9Order','p9OutgoingStages','p9Commanded'])delete p[k];
 const out=oldLeave(p,...args);syncTera(p);return out;
};
const oldFresh=fresh;fresh=function(...args){const s=oldFresh(...args);for(const p of s.team){if(p.p9StarStage!==s.stage&&p.p9Tera){p.p9StarStage=s.stage;p.p9Stars=[]}
 if(p.p9?.stage!==s.stage){if(p.p9Zero){p.base=p.p9Zero;delete p.p9Zero;setBattleLevel(p,p.level,s)}delete p.p9Order;delete p.p9;delete p.p9Salt;delete p.p9Syrup;delete p.p9Cheer;delete p.p9Sub;clearNoise(p)}}if(!deploy(s.foes,s.enemy)){s.foeIndex=s.foes.findIndex(x=>x.left&&deploy(s.foes,x));s.enemy=s.foes[s.foeIndex]}if(args[3]?.p9TeamMaskType)s.p9TeamMaskType=args[3].p9TeamMaskType;return bind(s)};
const oldMigrate=migrateRun;
migrateRun=function(s,...args){
 const prev=s?.active,foe=s?.foeIndex;
 const result=oldMigrate(s,...args);
 if(!s?.team||!s.foes)return result;
 bind(s);
 if(s.result||s.won)return result;
 function eligible(group,index){
  const ok=x=>x?.left>0&&deploy(group,x);
  return ok(group[index])?index:group.findIndex(ok);
 }
 const player=eligible(s.team,s.active),enemy=eligible(s.foes,s.foeIndex);
 if(player>=0)s.active=player;
 if(enemy>=0){s.foeIndex=enemy;s.enemy=s.foes[enemy]}
 if(player>=0&&enemy>=0){
  if(player!==prev)activateAbility(s,s.team[player],s.enemy);
  if(enemy!==foe)activateAbility(s,s.enemy,s.team[player]);
 }
 return result;
};

function deploy(group,x){
 return !x||x.id!==978||!has(x,279)||!group.some(m=>m.id===977&&m.left>0);
}
const commander=(s,side)=>team(s,side).find(x=>x.id===978&&has(x,279)&&x.left>0);
const orderStat=cmd=>({curly:1,droopy:2,stretchy:5,0:1,1:2,2:5})[cmd.p9Form??cmd.formKey]??1;
function specialEntry(s,p,mem,side){
 if(p.id===964&&has(p,278)&&mem.departed&&!mem.hero){
  mem.hero=true;p.p9Zero=p.base.slice();p.base=[100,160,97,106,87,100];setBattleLevel(p,p.level,side==='player'?s:null);abilityNotice(s,p);
 }
 if(p.id!==977)return;
 const cmd=commander(s,side);
 if(cmd&&!p.p9Order){
  p.p9Order=orderStat(cmd);
  p.p9Commanded=cmd.instanceId;
  for(const k of [1,2,3,4,5])changeStage(p,k,2);
  abilityNotice(s,cmd,A(279));
 }
}
const masks={
 草:['碧草','Teal',128,10303,5,'teal-mask','#72cd83'],
 水:['水井','Wellspring',11,10304,4,'wellspring-mask','#55bfff'],
 火:['火灶','Hearthflame',104,10305,1,'hearthflame-mask','#ff7755'],
 岩石:['礎石','Cornerstone',5,10306,2,'cornerstone-mask','#d4b17b']
};
const orb='p9-tera-orb',maskId=t=>'p9-mask:'+t;
const maskTarget=x=>x?.id===1017&&[10303,10304,10305,10306].includes(x.abilityId)&&!x.p9Tera;
function wear(x,t){
 const d=masks[t];x.p9MaskType=t;x.p9Form=d[5];x.abilityId=d[3];
 if(!x.temporaryMoveType&&!x.transformOriginal)x.type=t==='草'?['草']:['草',t]
}
function aspect(s,x){
 const t=x.p9MaskType,def=masks[t];if(!def||x.id!==1017||activeAbility(x)!==def[3])return;
 const mem=record(s,x);if(mem.aspect)return;mem.aspect=true;
 if(t!=='草')changeStage(x,def[4],1);abilityNotice(s,x,def[3]);
}




















for(const [t,def]of Object.entries(masks)){
 const stat=statNames[def[4]],en=['','Attack','Defense','Sp. Atk','Sp. Def','Speed'][def[4]];
 abilityNames[def[3]]='面影輝映（'+def[0]+'）';englishNames.abilities[def[3]]='Embody Aspect ('+def[1]+')';
 Object.defineProperty(abilityDescriptions,def[3],{configurable:true,get:()=>musicLabel((t==='草'?'在場時可拉霸次數 +1':'登場時'+stat+'提升 1 階')+'，'+t+'系招式必定命中。',(t==='草'?'One extra spin':'Raises '+en+' on entry')+'. '+teraLabel(t)+' moves never miss.')});
 if(t==='草')continue;
 const id=maskId(t);
 itemCatalog[id]=rewards[id]={tier:2,sprite:id,usable:true,get name(){return musicLabel(def[0]+'面具',def[1]+' Mask')},get description(){return musicLabel('全隊持有面影輝映的厄鬼椪共用此面具。棘藤棒改為'+t+'屬性。'+abilityDescriptions[def[3]],'All Ogerpon with Embody Aspect share this mask. Ivy Cudgel becomes '+teraLabel(t)+'. '+abilityDescriptions[def[3]])}};
}

const booster='p9-booster',canBoost=m=>!!m&&!m.p9Booster&&[10281,10282].includes(m.abilityId);
itemCatalog[booster]=rewards[booster]={tier:2,usable:true,sprite:booster,
 get name(){return musicLabel('驅勁能量','Booster Energy')},
 get description(){return musicLabel('指定一名擁有古代活性或夸克充能的隊員，本局持續強化最高的攻防能力。','Activate one ally’s Protosynthesis or Quark Drive for this run.')}};
const teraTypes='普通 格鬥 飛行 毒 地面 岩石 蟲 幽靈 鋼 火 水 草 電 超能力 冰 龍 惡 妖精 星晶'.split(' ');
const teraLabel=t=>t==='星晶'?musicLabel('星晶','Stellar'):dexTypeName(t);
const canTera=(m,t)=>!!m&&!m.megaKey&&!m.gmaxKey&&![292,1017,1024].includes(m.id)&&m.p9Tera!==t;
const options=s=>teraTypes.filter(t=>s.team.some(m=>canTera(m,t)));
function syncTera(m){
 if(!m?.p9Tera||!m.p9Original)return;
 const types=m.p9Tera==='星晶'?m.p9Original:[m.p9Tera];
 if(m.type.join()!==types.join())m.type=types.slice();
}
function tera(s,p,t){
 if(!teraTypes.includes(t)||!s.team.includes(p)||!canTera(p,t))return false;
 p.p9Original??=(p.galarOriginalType??p.alolaOriginalType??p.abilityBaseType??p.p9Type??p.type).slice();
 p.p9Tera=t;p.p9Stars??=[];p.p9StarStage=s.stage;syncTera(p);owners.set(p,s);
 s.log.unshift(displayPokemon(p)+musicLabel('太晶化為',' Terastallized into ')+teraLabel(t)+'！');return true;
}
function stab(p,m,type){
 const same=(p.p9Original??p.type).includes(type),adapt=activeAbility(p)===91;
 if(!p.p9Tera)return same?(adapt?2:1.5):1;
 const bonus=p.p9Tera==='星晶'?(m.p9Star||p.id===1024?same?.5:.2:0):p.p9Tera===type?.5:0;
 return Math.min(2.25,(same?adapt?2:1.5:1)+bonus);
}
const oldFull=kalosFullPower;kalosFullPower=function(name,matched,p){
 if([851,873,904,906].includes(+skillDetails[name]?.id)){
  const type=moveRules[name].lineType;
  return type==='普通'||matched.filter(l=>lineMatchesMoveType(l,type,activeAbility(p))).length>=moveLineMinimum(name,p);
 }
 return oldFull(name,matched,p)
};
const oldMoveType=kalosMoveType;
kalosMoveType=function(s,p,m,t){
 if(p.p9Tera&&(+m.id===851||+m.id===906&&p.id===1024))return p.p9Tera;
 if(+m.id===904&&p.id===1017)return p.p9MaskType??'草';
 if(+m.id===873)return p.p9BreedType??(p.type.includes('格鬥')?p.type.find(x=>x==='火'||x==='水')??'格鬥':'普通');
 return oldMoveType(s,p,m,t);
};
const oldImpact=moveTypeImpact;
moveTypeImpact=function(type,t,p,s,custom){
 if(p9Sig.resist(t))return {effectiveness:.5,defenseAbility:activeAbility(t),immune:false};
 if(type==='星晶')return {effectiveness:t.p9Tera?2:1,defenseAbility:activeAbility(t),immune:false};
 return oldImpact(type,t,p,s,custom);
};
const shard='p9-shard';
const itemPictures=new Map([[orb,'tera_orb'],[booster,'booster_energy']]);
for(const t of ['水','火','岩石'])itemPictures.set(maskId(t),masks[t][5].replaceAll('-','_'));
const shardTypes={普通:'normal',格鬥:'fighting',飛行:'flying',毒:'poison',地面:'ground',岩石:'rock',蟲:'bug',幽靈:'ghost',鋼:'steel',火:'fire',水:'water',草:'grass',電:'electric',超能力:'psychic',冰:'ice',龍:'dragon',惡:'dark',妖精:'fairy',星晶:'stellar'};
for(const t of teraTypes)itemPictures.set(shard+':'+t,shardTypes[t]+'_tera_shard');
globalThis.paldeaItemKeys=itemPictures;
for(const t of [null,...teraTypes]){
 const key=t?shard+':'+t:shard;
 const item={tier:2,poolOnly:t===null,sprite:key+(!t?':星晶':''),usable:true,get name(){return (t?teraLabel(t):'')+musicLabel('太晶碎塊',' Tera Shard')},get description(){return musicLabel('指定一名隊員太晶化為'+(t??'對應')+'屬性，維持至本局結束。可用其他碎塊改變屬性。','Terastallize a teammate'+(t?' into the '+teraLabel(t)+' type':'')+' for this run. A different shard can change its Tera type.')}};
 itemCatalog[key]=rewards[key]=item;
}
const oldCanApply=canApplyItem;
canApplyItem=function(s,id){if(id===orb)return false;if(id.startsWith("p9-mask:"))return !s.tutorial&&s.team.some(maskTarget)&&id!==maskId(s.p9TeamMaskType)&&!!masks[id.slice(8)];if(id===booster)return !s.tutorial&&s.team.some(canBoost);if(id===shard)return !s.tutorial&&options(s).length>0;if(id.startsWith(shard+':'))return options(s).includes(id.slice(9));return oldCanApply(s,id)};
const oldUse=applyUsableItem;
applyUsableItem=async function(s,id,reward=false){
 if(id===orb||id.startsWith('p9-mask:')){
  if(!reward||!canApplyItem(s,id))return false;
  const t=id.slice(8),old=s.p9TeamMaskType??'草';
  if(old!=='草'){
   const prompt=musicLabel('換上'+masks[t][0]+'面具後，全隊會丟棄原本的'+masks[old][0]+'面具。確定要更換嗎？',
     'Discard the '+masks[old][1]+' Mask and equip the '+masks[t][1]+' Mask for the whole team?');
   const choice=await itemPrompt(prompt,'<button value="yes">'+musicLabel('確定更換','Replace Mask')+'</button>');
   if(choice!=='yes'||s!==state||!canApplyItem(s,id))return false;
  }
  s.p9TeamMaskType=t;bind(s);
  s.log.unshift(musicLabel('全隊換上了'+itemCatalog[id].name+'。','The team equipped the '+itemCatalog[id].name+'.'));
  if(s===state){render(false);autoSave(s)}
  return true;



 }
 if(id===booster){
  if(!canApplyItem(s,id)||!reward&&!itemCount(s,id))return false;
  const x=s.team[await chooseItemTargetDialog(s,id,canBoost)];if(!canBoost(x))return false;
  x.p9Booster=true;owners.set(x,s);
  if(!reward)consumeItem(s,id);s.log.unshift(displayPokemon(x)+musicLabel('使用了驅勁能量。',' used Booster Energy.'));
  if(s===state){render(false);autoSave(s)}return true;
 }
 if(!id.startsWith(shard+':'))return oldUse(s,id,reward);
 const t=id.slice(9);if(!canApplyItem(s,id)||!reward&&!itemCount(s,id))return false;
 const i=await chooseItemTargetDialog(s,id,m=>canTera(m,t));
 if(i<0||!tera(s,s.team[i],t))return false;
 if(!reward)consumeItem(s,id);
 if(s===state){render(false);autoSave(s)}return true;
};
function draw(s,results){return results.map(x=>x===shard?shard+':'+pick(options(s)):x)}
const oldEvolve=evolvePartyMember;
evolvePartyMember=async function(p,...rest){const before=p.id;const result=await oldEvolve(p,...rest);if(p.p9Tera&&p.id!==before){p.p9Original=speciesById(p.id).type.slice();syncTera(p)}return result};
globalThis.paldeaRules={deploy,prepare,allowed,started,prevent,modify,hit,after,hits,pierces,endSpin,stat,vulnerable,options,tera,syncTera,draw,stab,bind};
};
