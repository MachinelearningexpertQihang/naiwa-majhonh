/* ===================== 奶蛙麻将 · 界面 ===================== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const IMG=k=>"img/"+k+".webp";
const VER="0.1";
let SEL=new Set(),BUSY=false;
const M=Object.assign({best:0,runs:0,wins:0,bestFan:0,tutDone:0},(()=>{try{return JSON.parse(localStorage.getItem("nm-meta")||"{}")}catch(e){return{}}})());
const saveMeta=()=>{try{localStorage.setItem("nm-meta",JSON.stringify(M))}catch(e){}};

/* ---------- 屏幕适配：1280×720 的舞台等比缩放；竖着拿手机就转过来 ---------- */
function fit(){const st=$("#stage");const W=innerWidth,H=innerHeight;const rot=H>W*1.05;const w=rot?H:W,h=rot?W:H;const s=Math.min(w/1280,h/720);
 st.style.transform=rot?`translate(${W/2}px,${H/2}px) rotate(90deg) scale(${s}) translate(-640px,-360px)`:`translate(${(W-1280*s)/2}px,${(H-720*s)/2}px) scale(${s})`;st.dataset.rot=rot?1:0}
addEventListener("resize",fit);

function show(id){$$(".scr").forEach(e=>e.classList.toggle("on",e.id===id))}
function ov(html,cls=""){const o=$("#ov");o.className="on "+cls;o.innerHTML=html}
function closeOv(){const o=$("#ov");o.className="";o.innerHTML=""}
function toast(t,ms=1800){const d=$("#toast");d.innerHTML=t;d.classList.remove("on");void d.offsetWidth;d.classList.add("on");clearTimeout(d._t);d._t=setTimeout(()=>d.classList.remove("on"),ms)}
function stageXY(el){const st=$("#stage").getBoundingClientRect(),r=el.getBoundingClientRect();const s=st.width/1280;
 if($("#stage").dataset.rot==="1"){const sr=st.height/1280;return{x:(r.top-st.top+r.height/2)/sr,y:(st.right-r.right+r.width/2)/sr}}return{x:(r.left-st.left+r.width/2)/s,y:(r.top-st.top)/s}}
function popOn(el,t,cls="chip"){if(!el)return;const p=stageXY(el);const d=document.createElement("div");d.className="pop "+cls;d.textContent=t;d.style.left=p.x+"px";d.style.top=p.y+"px";$("#fx").appendChild(d);setTimeout(()=>d.remove(),1000)}
function bigPop(t,cls=""){const d=document.createElement("div");d.className="bigPop "+cls;d.innerHTML=t;$("#fx").appendChild(d);setTimeout(()=>d.remove(),1300)}
function shake(){const s=$("#stage");s.classList.remove("shake");void s.offsetWidth;s.classList.add("shake")}
function playMus(k){}

/* ---------- 标题 ---------- */
function titleScreen(){show("title");try{bgScene("title")}catch(e){}playMus("title");
 $("#title").innerHTML=`<div class="tLogo"><b>奶蛙麻将</b><small>推倒胡 · 肉鸽</small></div>
 <div class="tTiles">${[{s:"z",n:5},{s:"s",n:1},{s:"p",n:1},{s:"m",n:8},{s:"z",n:6}].map((t,i)=>tileHTML({...t,id:"t"+i},{cls:"big"})).join("")}</div>
 <div class="tBtns"><button class="btn gold" id="tGo">开始打牌</button><button class="btn dark" id="tRule">怎么玩</button></div>
 <div class="tBest">${M.best?`最痛一胡 <b>${M.best.toLocaleString()}</b>　通关 <b>${M.wins}</b> 次`:"第一次来？先看看「怎么玩」"}</div><div class="tVer">v${VER} · 奶蛙工作室</div>`;
 $("#tGo").onclick=()=>{au();SFX.click();if(!M.tutDone){rules(()=>{M.tutDone=1;saveMeta();startRun()})}else startRun()};$("#tRule").onclick=()=>{au();SFX.click();rules()}}
function rules(after){ov(`<div class="box rules"><h2>怎么玩</h2>
 <p>手里 13 张麻将牌。每回合<b>摸 2 张、打 2 张</b>。</p>
 <p><b>胡牌</b>：凑齐 4 组面子（顺子 / 刻子 / 杠）+ 1 对将，或者七对。胡一次，对手掉一大口血：<b>伤害 = 筹码 × 倍率</b>。番越大，倍率越高（清一色、碰碰胡、大三元……）。</p>
 <p><b>亮牌</b>：手里凑好的刻子或顺子可以先亮出来，马上打一点伤害（每回合一次）。四张一样的可以<b>杠</b>，再补一张。亮过牌就不算门清了。</p>
 <p><b>吃 / 碰 / 胡</b>：对手每回合打一张牌，你能吃、能碰、能直接胡。</p>
 <p><b>对手听牌</b>：它头上的倒计时走完就自摸，你少摸 2 次牌。</p>
 <p>摸牌次数用完还没把对手打倒就输了。打赢了去商店买<b>奶蛙伙伴</b>和<b>强化牌</b>，一共四个风圈。</p>
 <button class="btn gold" id="rOk">知道了</button></div>`);$("#rOk").onclick=()=>{SFX.click();closeOv();if(after)after()}}

/* ---------- 开局 / 选关 ---------- */
function startRun(){newRun();M.runs++;saveMeta();blindIntro()}
function blindIntro(){const R=ROUNDS[G.round],B=BLINDS[G.blind];show("intro");try{bgScene("lv",G.round*3+G.blind)}catch(e){}playMus("play");
 $("#intro").innerHTML=`<div class="inBox ${G.boss?"boss":""}"><small>${R.n} · ${B.n}</small><img src="${IMG(G.foe.img)}"><h2>${G.foe.n}</h2>${G.boss?`<p class="inRule">${G.boss.d}</p>`:`<p class="inRule dim">${R.d}</p>`}
 <div class="inStats"><span>血量 <b>${G.hp.toLocaleString()}</b></span><span>摸牌 <b>${G.drawsLeft}</b> 次</span><span>对手 <b>${G.foeTmax}</b> 回合后听牌自摸</span></div>
 <button class="btn gold" id="inGo">上桌</button></div>`;$("#inGo").onclick=()=>{SFX.click();show("play");render();turnStart()}}

/* ---------- 牌桌 ---------- */
function render(){renderSide();renderPartners();renderTable();renderHand();renderBtns()}
function renderSide(){const left=Math.max(0,G.hp-G.dmg);
 $("#side").innerHTML=`<div class="sdFoe ${G.boss?"boss":""}"><img src="${IMG(G.foe.img)}"><div><small>${ROUNDS[G.round].n} · ${BLINDS[G.blind].n}</small><b>${G.foe.n}</b></div></div>
 <div class="hp"><i style="width:${left/G.hp*100}%"></i><span>${left.toLocaleString()}</span></div>
 ${G.boss?`<p class="sdRule">${G.boss.d}</p>`:""}
 <div class="sdTin ${G.foeT<=2?"hot":""}"><small>对手听牌</small><b>${G.foeT}</b><small>回合后自摸</small></div>
 <div class="sdRow"><div><small>摸牌</small><b class="${G.drawsLeft<=4?"low":""}">${G.drawsLeft}</b></div><div><small>换牌</small><b>${G.swapsLeft}</b></div><div><small>金币</small><b class="gd">${G.gold}</b></div></div>
 <div class="sdBtns"><button class="btn sm dark" id="bFan">番种</button><button class="btn sm dark" id="bRule">规则</button></div>`;
 $("#bFan").onclick=fanList;$("#bRule").onclick=()=>rules()}
function renderPartners(){const n=Math.max(G.pmax,G.partners.length);$("#partners").innerHTML=[...Array(n).keys()].map(i=>{const id=G.partners[i];if(!id)return`<div class="pSlot"></div>`;const P=PARTNERS[id];
  return`<div class="pCard r${P.r}" data-id="${id}"><img src="${IMG(P.img)}"><b>${P.n}</b></div>`}).join("");
 $$("#partners .pCard").forEach(e=>e.onclick=()=>{const P=PARTNERS[e.dataset.id];toast(`<b>${P.n}</b>　${P.d}`,2600)})}
function renderTable(){$("#pond").innerHTML=`<small>对手打过的牌</small><div class="pdRow">${G.pond.slice(-14).map((t,i,a)=>tileHTML(t,{cls:"sm"+(i===a.length-1?" last":"")})).join("")}</div>`;
 $("#melds").innerHTML=G.melds.length?G.melds.map(m=>`<div class="meld">${m.tiles.map(t=>tileHTML(t,{cls:"sm"})).join("")}<small>${{peng:"碰",chi:m.self?"亮":"吃",mgang:"杠",agang:"暗杠"}[m.k]||""}</small></div>`).join(""):`<span class="mdEmpty">亮出来的牌放这里</span>`;
 $("#score").innerHTML=`<div><small>已经打掉</small><b>${G.dmg.toLocaleString()}</b><small>/ ${G.hp.toLocaleString()}</small></div>`}
function waitsIfDiscard(t){const h=G.hand.filter(x=>x!==t);if(h.length%3!==1)return[];return waits(h,G.melds)}
function renderHand(){const drew=new Set(G.justDrew||[]);const need=toDiscard();
 const tin=new Map();if(G.phase==="act"&&need===1&&G.hand.length<=14){const seen={};for(const t of G.hand){const k=tIdx(t);if(seen[k]===undefined)seen[k]=waitsIfDiscard(t).length;if(seen[k])tin.set(t.id,seen[k])}}
 $("#hand").innerHTML=G.hand.map(t=>tileHTML(t,{cls:(SEL.has(t.id)?"sel ":"")+(drew.has(t.id)?"new ":"")+(tin.has(t.id)?"ting":"")})).join("");
 $$("#hand .tile").forEach(e=>{e.onclick=()=>{if(BUSY||G.phase!=="act")return;const id=+e.dataset.id;
  if(SEL.has(id)&&SEL.size===1&&canDiscard()){return discard(id)}
  if(SEL.has(id))SEL.delete(id);else{SEL.add(id);if(SEL.size>4)SEL.delete([...SEL][0])}SFX.pick();renderHand();renderBtns()}})}
function renderBtns(){const ids=[...SEL];const need=toDiscard();const hu=G.phase==="act"&&canHu();const s=ids.length?setOf(ids):null;
 let hint="";if(G.phase==="act"){if(hu)hint="<b class='hu'>能胡了！</b>";else if(need)hint=`还要打 <b>${need}</b> 张${need===1?"（亮着「听」的牌，打掉就听牌）":""}`;
  if(ids.length===1&&need===1){const t=G.hand.find(x=>x.id===ids[0]);const w=t?waitsIfDiscard(t):[];if(w.length)hint=`打掉它就听：<b>${w.map(i=>tileName(idxTile(i))).join(" ")}</b>`}}
 else if(G.phase==="foe")hint="对手出牌中……";else if(G.phase==="draw")hint="摸牌……";
 $("#acts").innerHTML=`<div class="hint">${hint}</div>
 <button class="btn hu ${hu?"glow":""}" id="aHu" ${hu?"":"disabled"}>胡</button>
 <button class="btn blue" id="aLiang" ${canLiang(ids)?"":"disabled"}>${s&&s.k==="agang"?"杠":"亮牌"}</button>
 <button class="btn dark" id="aSwap" ${canSwap(ids)?"":"disabled"}>换牌 ${G.swapsLeft}</button>
 <button class="btn" id="aDisc" ${canDiscard()&&ids.length===1?"":"disabled"}>打出</button>`;
 $("#aHu").onclick=()=>hu(null,true);$("#aLiang").onclick=liang;$("#aSwap").onclick=swap;$("#aDisc").onclick=()=>{if(SEL.size===1)discard([...SEL][0])}}

/* ---------- 回合 ---------- */
async function turnStart(){if(G.phase==="over")return endCheck();if(G.phase!=="draw")return render();BUSY=true;await sleep(260);
 const got=playerDraw();if(!got){BUSY=false;return endCheck()}SFX.deal(0);SFX.deal(1);SEL.clear();render();BUSY=false}
async function discard(id){if(BUSY)return;const el=$(`#hand .tile[data-id="${id}"]`);const t=doDiscard(id);if(!t)return;SEL.delete(id);SFX.slam();G.justDrew=[];
 if(G.phase==="act"){render();return}
 render();BUSY=true;await sleep(380);await foeStep();BUSY=false}
async function foeStep(){const ev=foeTurn();render();
 if(ev.steal){toast(`大魔王偷走了你的 <b>${tileName(ev.steal.from)}</b>，塞给你一张 <b>${tileName(ev.steal.to)}</b>`,2400);SFX.bad()}
 if(ev.zimo){shake();SFX.bad();bigPop(`对手自摸！<small>你少摸 ${ev.zimo} 次</small>`,"bad");foeSay(1);await sleep(1300);render();return turnStart()}
 SFX.flip();const last=$("#pond .tile.last");if(last)last.classList.add("drop");await sleep(320);
 if(G.phase==="claim")return claimPrompt(ev);return turnStart()}
function claimPrompt(ev){const t=ev.tile;const L={ron:"胡",peng:"碰",mgang:"杠",chi:"吃"};
 ov(`<div class="box claim"><small>对手打出</small>${tileHTML(t,{cls:"big"})}<div class="clBtns">${ev.opts.map((o,i)=>{const show=o.k==="chi"?[o.i,o.i+1,o.i+2].map(v=>tileName(idxTile(v)).slice(0,1)).join(""):"";return`<button class="btn ${o.k==="ron"?"hu glow":"blue"}" data-i="${i}">${L[o.k]}${show?`<small>${show}</small>`:""}</button>`}).join("")}<button class="btn dark" id="clPass">过</button></div></div>`,"soft");
 $$(".clBtns [data-i]").forEach(b=>b.onclick=async()=>{const o=ev.opts[+b.dataset.i];closeOv();
  if(o.k==="ron"){return hu(t,false)}const r=doClaim(o);SFX.slam();bigPop(L[o.k]+"！","claim");foeSay(0);SEL.clear();render();if(r&&r.draw){G.justDrew=[r.draw.id];render()}});
 $("#clPass").onclick=()=>{closeOv();passClaim();SFX.click();turnStart()}}
function foeSay(i){const s=G.foe.say&&G.foe.say[i];if(!s)return;const d=$("#foeSay");if(!d)return;d.textContent=s;d.classList.remove("on");void d.offsetWidth;d.classList.add("on")}

/* ---------- 亮牌 / 换牌 ---------- */
async function liang(){const ids=[...SEL];if(!canLiang(ids)||BUSY)return;BUSY=true;const x=doLiang(ids);SEL.clear();SFX.slam();render();
 const el=$("#melds .meld:last-child");popOn(el,"-"+x.dmg,"dmg");for(const p of x.pops){popOn(el,p[0]+" "+p[1],"mult");await sleep(200)}
 hitFoe(x.dmg);if(x.k==="agang"){bigPop("杠！","claim");SFX.mult(3)}await sleep(350);BUSY=false;render();if(G.phase==="over")endCheck()}
async function swap(){const ids=[...SEL];if(!canSwap(ids)||BUSY)return;const got=doSwap(ids);SEL.clear();G.justDrew=got.map(t=>t.id);SFX.shuffle();render()}
function hitFoe(d){const im=$(".sdFoe img");if(im){im.classList.remove("hit");void im.offsetWidth;im.classList.add("hit")}SFX.beat&&SFX.beat()}

/* ---------- 胡！ ---------- */
async function hu(extra,zimo){if(BUSY&&extra==null)return;BUSY=true;const hand=extra?G.hand.concat([extra]):G.hand.slice();const melds=G.melds.map(m=>m.tiles);
 const x=doHu(extra,zimo);if(!x){BUSY=false;return}SEL.clear();
 if(x.total>M.best){M.best=x.total;saveMeta()}if(x.fan>(M.bestFan||0)){M.bestFan=x.fan;saveMeta()}
 SFX.win();shake();
 ov(`<div class="box huBox"><h2>${zimo?"自摸":"胡"}！</h2><div class="huTiles">${hand.map(t=>tileHTML(t,{cls:"md"})).join("")}${melds.map(ts=>`<span class="huMeld">${ts.map(t=>tileHTML(t,{cls:"md"})).join("")}</span>`).join("")}</div>
  <div class="huFans" id="huFans"></div><div class="huCalc"><span class="ch" id="huCh">0</span><i>×</i><span class="mu" id="huMu">0</span></div><div class="huTot" id="huTot"></div><button class="btn gold" id="huOk" style="visibility:hidden">继续</button></div>`,"hu");
 const fansEl=$("#huFans");let mu=0;
 for(const k of x.fans){mu+=FAN_LIST[k].f;fansEl.insertAdjacentHTML("beforeend",`<span class="fan f${Math.min(13,FAN_LIST[k].f)}">${FAN_LIST[k].n}<b>${FAN_LIST[k].f} 番</b></span>`);$("#huMu").textContent=mu;SFX.mult(Math.min(6,FAN_LIST[k].f));await sleep(260)}
 $("#huCh").textContent=x.chips.toLocaleString();SFX.chip(3);
 for(const p of x.pops){fansEl.insertAdjacentHTML("beforeend",`<span class="fan pp">${p[0]}<b>${p[1]}</b></span>`);SFX.chain(fansEl.children.length);await sleep(240)}
 $("#huMu").textContent=Math.round(x.mult*10)/10;await sleep(200);
 const tot=$("#huTot");const N=24;for(let i=1;i<=N;i++){tot.textContent=Math.round(x.total*(1-Math.pow(1-i/N,3))).toLocaleString();await sleep(24)}SFX.score();
 if(x.fan>=8)bigPop(`${x.fan} 番！`,"huge");
 const ok=$("#huOk");ok.style.visibility="visible";ok.onclick=()=>{closeOv();hitFoe(x.total);BUSY=false;render();if(G.phase==="over")return endCheck();turnStart()}}

/* ---------- 打赢 / 输了 ---------- */
function endCheck(){if(G.won)return blindWin();if(G.lost||G.drawsLeft<=0)return gameOver()}
function blindWin(){SFX.win();const r=blindReward();G.gold+=r.total;
 ov(`<div class="box"><h2>${G.foe.n} · 打倒了</h2><img class="winPic" src="${IMG(G.foe.img)}"><div class="wRows"><p><span>过关</span><b>+${r.base}</b></p>${r.left?`<p><span>剩下的摸牌</span><b>+${r.left}</b></p>`:""}${r.interest?`<p><span>利息（每 5 金币 +1，最多 3）</span><b>+${r.interest}</b></p>`:""}</div><div class="wTot">金币 +${r.total}</div><button class="btn gold" id="wGo">去商店</button></div>`);
 $("#wGo").onclick=()=>{SFX.click();closeOv();if(!nextBlind())return runWin();shopRoll();shopScreen()}}
function gameOver(){SFX.bad();runEnd();ov(`<div class="box lose"><h2>摸牌用完了</h2><p>${G.foe.n} 还剩 <b>${(G.hp-G.dmg).toLocaleString()}</b> 血</p>${statsHTML()}<button class="btn gold" id="goAgain">再来一局</button><button class="btn dark" id="goHome">回主页</button></div>`);
 $("#goAgain").onclick=()=>{closeOv();startRun()};$("#goHome").onclick=()=>{closeOv();titleScreen()}}
function runWin(){M.wins++;saveMeta();runEnd();ov(`<div class="box win"><h2>四圈打完，你赢了！</h2>${statsHTML()}<button class="btn gold" id="goHome">回主页</button></div>`);$("#goHome").onclick=()=>{closeOv();titleScreen()}}
function runEnd(){try{if(typeof LB!=="undefined")LB.onRunEnd()}catch(e){}}
function statsHTML(){const S=G.stats;return`<div class="stG"><div><small>打到</small><b>${ROUNDS[Math.min(G.round,3)].n}</b></div><div><small>胡牌</small><b>${S.hu} 次</b></div><div><small>最痛一胡</small><b>${S.best.toLocaleString()}</b></div><div><small>最大番</small><b>${S.bestFan?S.bestFan.fan+" 番":"—"}</b></div></div>`}
function fanList(){ov(`<div class="box fanBox"><h2>番种</h2><div class="fanGrid">${Object.values(FAN_LIST).map(f=>`<span>${f.n}<b>${f.f} 番</b></span>`).join("")}</div><p class="dim">伤害 = 筹码 × 倍率。倍率从番数起算，伙伴和玉牌还能再加。</p><button class="btn" onclick="closeOv()">关上</button></div>`)}

/* ---------- 商店 ---------- */
function shopScreen(){show("shop");try{bgScene("shop")}catch(e){}playMus("shop");renderShop()}
function renderShop(){const S=G.shop;
 $("#shop").innerHTML=`<div class="shHead"><h2>奶茶铺</h2><span>金币 <b>${G.gold}</b></span><span>伙伴 ${G.partners.length}/${G.pmax}</span></div>
 <div class="shRow">${S.items.map((it,i)=>{if(it.k==="partner"){const P=PARTNERS[it.id];return`<div class="shIt pt r${P.r} ${it.sold?"sold":""}" data-i="${i}"><img src="${IMG(P.img)}"><b>${P.n}</b><p>${P.d}</p><span class="pr">${it.sold?"已买":it.p}</span></div>`}
  const t=G.deck.find(x=>x.id===it.tid);return`<div class="shIt tl ${it.sold?"sold":""}" data-i="${i}">${tileHTML({...t,ed:it.ed},{cls:"big"})}<b>${EDS[it.ed].n} · ${tileName(t)}</b><p>${EDS[it.ed].d}</p><span class="pr">${it.sold?"已买":it.p}</span></div>`}).join("")}</div>
 <div class="shMine">${G.partners.map(id=>`<div class="pCard sm" data-id="${id}"><img src="${IMG(PARTNERS[id].img)}"><b>${PARTNERS[id].n}</b></div>`).join("")||"<span class='dim'>还没有伙伴</span>"}</div>
 <div class="shBtns"><button class="btn dark" id="shRe">换一批 · ${S.reroll}</button><button class="btn gold" id="shGo">下一关</button></div>`;
 $$("#shop .shIt").forEach(e=>e.onclick=()=>{const r=shopBuy(+e.dataset.i);if(r===true){SFX.coins();renderShop()}else if(r==="full")toast("伙伴满了，先点下面的伙伴卖掉一个");else SFX.bad()});
 $$("#shop .shMine .pCard").forEach(e=>e.onclick=()=>{const id=e.dataset.id;ov(`<div class="box"><h2>${PARTNERS[id].n}</h2><p>${PARTNERS[id].d}</p><button class="btn" id="sell">卖掉 +${Math.max(1,Math.floor(PARTNERS[id].p/2))}</button><button class="btn dark" onclick="closeOv()">留着</button></div>`);$("#sell").onclick=()=>{sellPartner(id);SFX.coin();closeOv();renderShop()}});
 $("#shRe").onclick=()=>{if(shopReroll()){SFX.shuffle();renderShop()}else SFX.bad()};
 $("#shGo").onclick=()=>{SFX.click();startBlind();blindIntro()}}

addEventListener("load",()=>{fit();try{bgInit()}catch(e){}titleScreen()});
