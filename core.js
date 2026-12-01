/* ===================== 奶蛙麻将 · 核心流程（不碰界面，node 里也能跑） =====================
   一关：手里 13 张，摸一张打一张。凑出胡牌 = 一次大伤害；亮出面子 = 小伤害。
   对手每回合打一张牌（可以吃 / 碰 / 杠 / 胡），它头上的听牌倒计时走完就自摸，你少摸 3 次牌。
   摸牌次数用完还没把对手打倒，就输了。 */
let G=null;
let RND=Math.random;
const rnd=()=>RND();const ri=n=>Math.floor(rnd()*n);const pick=a=>a[ri(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
let UID=1;const nid=()=>UID++;

function mkDeck(){const d=[];for(let i=0;i<34;i++)for(let k=0;k<4;k++){const t=idxTile(i);d.push({id:nid(),s:t.s,n:t.n,ed:null})}return d}

function newRun(){UID=1;G={drawN:2,round:0,blind:0,gold:4,partners:[],pmax:5,pst:{},deck:mkDeck(),stats:{hu:0,best:0,dmg:0,bestFan:null,liang:0},log:[]};startBlind();return G}

function hpOf(round,blind){return Math.round(HP_BASE[Math.min(round,HP_BASE.length-1)]*BLINDS[blind].m/10)*10}
function startBlind(){const B=BLINDS[G.blind];G.hp=hpOf(G.round,G.blind);G.dmg=0;G.boss=G.blind===2?BOSSES[Math.min(G.round,BOSSES.length-1)]:null;
 G.foe=G.boss?{n:G.boss.n,img:G.boss.img,say:G.boss.say,boss:1}:pick(FOES);
 G.drawsLeft=B.draws;G.swapsLeft=3;G.foeTmax=B.tin-(G.boss&&G.boss.k==="fast"?3:0);G.foeT=G.foeTmax;
 G.wall=shuffle(G.deck.map(t=>t));G.hand=[];G.melds=[];G.pond=[];G.myPond=[];G.liangUsed=false;G.gangFlower=false;G.won=false;G.lost=false;G.foeTurns=0;
 for(let i=0;i<13;i++)G.hand.push(G.wall.pop());sortHand();G.phase="draw";
 for(const id of G.partners){const P=PARTNERS[id];if(P.start)P.start(G)}}

function sortHand(){G.hand.sort((a,b)=>tIdx(a)-tIdx(b)||a.id-b.id)}
function wallTake(){if(!G.wall.length){const used=new Set(G.hand.concat(...G.melds.map(m=>m.tiles)).map(t=>t.id));G.wall=shuffle(G.deck.filter(t=>!used.has(t.id)))}return G.wall.pop()}
const menqing=()=>G.melds.every(m=>m.k==="agang");

/* ---------- 摸牌 ---------- */
function playerDraw(){if(G.phase!=="draw")return null;if(G.drawsLeft<=0){G.lost=true;G.phase="over";return null}
 G.drawsLeft--;const got=[];for(let k=0;k<(G.drawN||1);k++){const t=wallTake();G.hand.push(t);got.push(t)}G.justDrew=got.map(t=>t.id);G.phase="act";G.liangUsed=false;G.gangFlower=false;return got}

/* ---------- 胡 ---------- */
function canHu(extra){const h=extra?G.hand.concat([extra]):G.hand;return h.length%3===2&&!!winShape(h,G.melds)}
function huCalc(extra,zimo){const hand=extra?G.hand.concat([extra]):G.hand;const shape=winShape(hand,G.melds);if(!shape)return null;
 const ctx={zimo,menqing:menqing(),last:zimo&&G.drawsLeft===0,gangflower:zimo&&G.gangFlower};
 const best=fanOf(shape,hand,G.melds,ctx);const ch=chipsOf(best,hand,G.melds);
 const tiles=hand.concat(...G.melds.map(m=>m.tiles));
 const x={fans:best.list.slice(),fan:best.fan,chips:ch.chips,mult:best.fan,sets:best.dec?allSets(best.dec,G.melds):[],tiles,zimo,pops:[]};
 // 首领：字牌冻住了
 if(G.boss&&G.boss.k==="zi0"){const z=tiles.filter(t=>t.s==="z").length;if(z){x.chips-=10*z;x.pops.push(["冻住的字牌",`-${10*z} 筹码`])}}
 // 牌的强化
 for(const t of tiles){if(t.ed==="gold"){x.chips+=20;x.pops.push(["金牌","+20 筹码"])}else if(t.ed==="jade"){x.mult+=2;x.pops.push(["玉牌","+2 倍率"])}else if(t.ed==="bao"){x.fan+=1;x.mult+=1;x.pops.push(["宝牌","+1 番"])}}
 for(const id of G.partners){const P=PARTNERS[id];if(P.hu){const r=P.hu(x,G);if(r)x.pops.push([P.n,r,id])}}
 x.total=Math.max(1,Math.floor(x.chips*x.mult));return x}
function doHu(extra,zimo){const x=huCalc(extra,zimo);if(!x)return null;G.dmg+=x.total;
 const S=G.stats;S.hu++;S.dmg+=x.total;if(x.total>S.best)S.best=x.total;if(!S.bestFan||x.fan>S.bestFan.fan)S.bestFan={fan:x.fan,fans:x.fans};
 if(G.dmg>=G.hp){G.won=true;G.phase="over"}else newHand();return x}
/* 胡完重新起一手：手里和亮出的牌都收走，再抓 13 张（不算摸牌次数） */
function newHand(){G.hand=[];G.melds=[];for(let i=0;i<13;i++)G.hand.push(wallTake());sortHand();G.phase="draw";G.liangUsed=false;G.gangFlower=false}

/* ---------- 亮牌：从手里亮一组面子（刻子 / 顺子 / 暗杠），打一点伤害 ---------- */
function setOf(ids){const ts=ids.map(id=>G.hand.find(t=>t.id===id)).filter(Boolean);if(ts.length!==ids.length)return null;const ix=ts.map(tIdx).sort((a,b)=>a-b);
 if(ts.length===4&&ix.every(v=>v===ix[0]))return{k:"agang",i:ix[0],tiles:ts};
 if(ts.length===3&&ix.every(v=>v===ix[0]))return{k:"ke",i:ix[0],tiles:ts};
 if(ts.length===3&&ix[0]<27&&ix[1]===ix[0]+1&&ix[2]===ix[0]+2&&Math.floor(ix[0]/9)===Math.floor(ix[2]/9))return{k:"chi",i:ix[0],tiles:ts,self:1};
 return null}
function canLiang(ids){if(G.phase!=="act")return false;const s=setOf(ids);if(!s)return false;if(s.k!=="agang"&&G.liangUsed)return false;return G.melds.length<4}
function doLiang(ids){if(!canLiang(ids))return null;const s=setOf(ids);G.hand=G.hand.filter(t=>!ids.includes(t.id));
 const meld={k:s.k==="ke"?"peng":s.k,i:s.i,tiles:s.tiles,self:1};G.melds.push(meld);
 const x={dmg:setChips(s.k==="agang"?"gang":s.k==="chi"?"shun":"ke",s.i),k:s.k,pops:[]};
 if(G.boss&&G.boss.k==="zi0"&&s.i>=27){x.dmg=Math.max(1,x.dmg-10*s.tiles.length)}
 for(const id of G.partners){const P=PARTNERS[id];if(P.liang){const r=P.liang(x,G);if(r)x.pops.push([P.n,r,id])}}
 x.dmg=Math.floor(x.dmg);G.dmg+=x.dmg;G.stats.liang++;G.stats.dmg+=x.dmg;
 if(s.k==="agang"){const t=wallTake();G.hand.push(t);G.justDrew=[t.id];G.gangFlower=true;x.draw=t}else G.liangUsed=true;
 if(G.dmg>=G.hp){G.won=true;G.phase="over"}return x}

/* ---------- 换牌：选 1~3 张塞回牌堆底，再摸同样多张（不算摸牌次数） ---------- */
function canSwap(ids){return G.phase==="act"&&G.swapsLeft>0&&ids.length>=1&&ids.length<=3}
function doSwap(ids){if(!canSwap(ids))return null;G.swapsLeft--;const out=G.hand.filter(t=>ids.includes(t.id));G.hand=G.hand.filter(t=>!ids.includes(t.id));G.wall.unshift(...out);const got=[];for(let i=0;i<out.length;i++){const t=wallTake();G.hand.push(t);got.push(t)}return got}

/* ---------- 打出一张，轮到对手 ---------- */
function canDiscard(){return G.phase==="act"&&G.hand.length%3!==1}
const toDiscard=()=>{const r=G.hand.length%3;return r===1?0:r===2?1:2};
function doDiscard(id){if(!canDiscard())return null;const t=G.hand.find(x=>x.id===id);if(!t)return null;G.hand=G.hand.filter(x=>x.id!==id);G.myPond.push(t);sortHand();G.phase=G.hand.length%3===1?"foe":"act";return t}

/* 对手的回合：倒计时 -1；走完就自摸；不然打出一张牌，看你能不能吃碰杠胡 */
function foeTurn(){const ev={};G.foeT--;
 G.foeTurns=(G.foeTurns||0)+1;if(G.boss&&G.boss.k==="steal"&&G.hand.length&&G.foeTurns%3===0){const t=pick(G.hand);const nt=wallTake();G.hand=G.hand.filter(x=>x!==t);G.hand.push(nt);sortHand();ev.steal={from:t,to:nt}}
 if(G.foeT<=0){const pen=G.partners.some(id=>PARTNERS[id].penalty)?1:2;ev.zimo=pen;G.drawsLeft=Math.max(0,G.drawsLeft-pen);G.foeT=G.foeTmax;G.phase="draw";return ev}
 const t=wallTake();G.pond.push(t);ev.tile=t;const opts=[];
 if(canHu(t))opts.push({k:"ron"});
 for(const o of claimOpts(G.hand,t)){if(G.boss&&G.boss.k==="nopeng"&&(o.k==="peng"||o.k==="mgang"))continue;if(G.melds.length>=4)continue;opts.push(o)}
 ev.opts=opts;G.claimTile=t;G.phase=opts.length?"claim":"draw";return ev}

function doClaim(o){if(G.phase!=="claim")return null;const t=G.claimTile;G.claimTile=null;
 if(o.k==="ron"){G.pond.pop();const x=doHu(t,false);return{hu:x}}
 G.pond.pop();const i=tIdx(t);let need;
 if(o.k==="peng")need=[i,i];else if(o.k==="mgang")need=[i,i,i];else need=[o.i,o.i+1,o.i+2].filter(v=>v!==i);
 const used=[];for(const v of need){const h=G.hand.find(x=>tIdx(x)===v&&!used.includes(x));used.push(h)}
 G.hand=G.hand.filter(x=>!used.includes(x));const tiles=used.concat([t]).sort((a,b)=>tIdx(a)-tIdx(b));
 G.melds.push({k:o.k==="mgang"?"mgang":o.k,i:o.k==="chi"?o.i:i,tiles});
 for(const id of G.partners){const P=PARTNERS[id];if(P.claim)P.claim(G)}
 G.phase="act";G.liangUsed=false;const r={meld:o.k};
 if(o.k==="mgang"){const nt=wallTake();G.hand.push(nt);G.justDrew=[nt.id];G.gangFlower=true;r.draw=nt}
 return r}
function passClaim(){if(G.phase==="claim"){G.claimTile=null;G.phase="draw"}}

/* ---------- 过关 / 商店 ---------- */
function blindReward(){const B=BLINDS[G.blind];const left=Math.min(5,Math.floor(G.drawsLeft/2));const interest=Math.min(3,Math.floor(G.gold/5));return{base:B.gold,left,interest,total:B.gold+left+interest}}
function nextBlind(){G.blind++;if(G.blind>2){G.blind=0;G.round++;if(G.round>=ROUNDS.length){G.runWon=true;return false}}return true}
function shopRoll(){const own=new Set(G.partners);const pool=Object.keys(PARTNERS).filter(k=>!own.has(k));const items=[];
 const w={C:10,R:5,E:2,L:.6};const pickP=()=>{const tot=pool.reduce((a,k)=>a+w[PARTNERS[k].r],0);let r=rnd()*tot;for(const k of pool){r-=w[PARTNERS[k].r];if(r<=0)return k}return pool[0]};
 for(let i=0;i<3&&pool.length;i++){const k=pickP();pool.splice(pool.indexOf(k),1);items.push({k:"partner",id:k,p:PARTNERS[k].p})}
 for(let i=0;i<2;i++){const ed=pick(["gold","gold","jade","bao"]);const base=pick(G.deck.filter(t=>!t.ed));items.push({k:"tile",ed,tid:base.id,p:ed==="bao"?6:ed==="jade"?5:4})}
 G.shop={items,reroll:2};return G.shop}
function shopBuy(i){const it=G.shop.items[i];if(!it||it.sold||G.gold<it.p)return false;
 if(it.k==="partner"){if(G.partners.length>=G.pmax)return"full";G.partners.push(it.id)}
 else{const t=G.deck.find(x=>x.id===it.tid);if(t)t.ed=it.ed}
 G.gold-=it.p;it.sold=1;return true}
function shopReroll(){if(G.gold<G.shop.reroll)return false;G.gold-=G.shop.reroll;const r=G.shop.reroll+1;shopRoll();G.shop.reroll=r;return true}
function sellPartner(id){const i=G.partners.indexOf(id);if(i<0)return 0;G.partners.splice(i,1);const v=Math.max(1,Math.floor(PARTNERS[id].p/2));G.gold+=v;return v}

if(typeof module!=="undefined")module.exports={get G(){return G},setRnd:f=>RND=f};
