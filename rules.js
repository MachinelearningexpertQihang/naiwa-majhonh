/* ===================== 奶蛙麻将 · 规则 =====================
   牌：{id, s:"m"|"p"|"s"|"z", n}   m 万 · p 筒 · s 条 · z 字（1东 2南 3西 4北 5中 6发 7白）
   34 种牌的编号：万 0-8，筒 9-17，条 18-26，字 27-33
   胡牌：4 组面子（顺子 / 刻子 / 杠）+ 1 对将；或者七对；或者十三幺 */
const SUITS={m:"万",p:"筒",s:"条",z:"字"};
const ZI=["","东","南","西","北","中","发","白"];
const NUMCN=["","一","二","三","四","五","六","七","八","九"];
const tIdx=t=>({m:0,p:9,s:18,z:27})[t.s]+t.n-1;
const idxTile=i=>i<27?{s:"mps"[Math.floor(i/9)],n:i%9+1}:{s:"z",n:i-26};
const isZi=i=>i>=27,isDragon=i=>i>=31,isWind=i=>i>=27&&i<=30;
const isTerm=i=>i<27&&(i%9===0||i%9===8);           // 幺九数牌
const isYao=i=>isZi(i)||isTerm(i);                   // 幺九牌（含字）
const tileName=t=>t.s==="z"?ZI[t.n]:NUMCN[t.n]+SUITS[t.s];
const tileKey=t=>t.s+t.n;

function counts(tiles){const c=new Array(34).fill(0);for(const t of tiles)c[tIdx(t)]++;return c}

/* 拆成面子：返回所有拆法 [{pair, sets:[{k:"shun"|"ke", i}]}]（i 是顺子第一张 / 刻子那张） */
function decomp(c,need){const out=[];
 for(let p=0;p<34;p++){if(c[p]<2)continue;c[p]-=2;const acc=[];walk(c,0,acc,need,sets=>out.push({pair:p,sets:sets.slice()}));c[p]+=2}
 return out}
function walk(c,from,acc,need,done){let i=from;while(i<34&&!c[i])i++;
 if(i>=34){if(acc.length===need)done(acc);return}
 if(acc.length>=need)return;
 if(c[i]>=3){c[i]-=3;acc.push({k:"ke",i});walk(c,i,acc,need,done);acc.pop();c[i]+=3}
 if(i<27&&i%9<=6&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;acc.push({k:"shun",i});walk(c,i,acc,need,done);acc.pop();c[i]++;c[i+1]++;c[i+2]++}}

const THIRTEEN=[0,8,9,17,18,26,27,28,29,30,31,32,33];
/* 判断能不能胡：hand 是手里的牌（含刚摸 / 别人打的那张），melds 是亮出来的面子
   返回 null 或 {kind:"std"|"qidui"|"shisan", decs:[...]} */
function winShape(hand,melds){const c=counts(hand);const need=4-melds.length;if(hand.length!==need*3+2)return null;
 const r={decs:[]};
 if(!melds.length&&hand.length===14){
  if(c.every(v=>v===0||v===2))r.qidui=1;
  if(THIRTEEN.every(i=>c[i]>=1)&&THIRTEEN.some(i=>c[i]===2)&&c.reduce((a,v,i)=>a+(THIRTEEN.includes(i)?0:v),0)===0)r.shisan=1}
 r.decs=decomp(c.slice(),need);
 return (r.decs.length||r.qidui||r.shisan)?r:null}

/* 听牌：再来哪几种牌就能胡（手里 3n+1 张） */
function waits(hand,melds){const out=[];for(let i=0;i<34;i++){const t=idxTile(i);if(counts(hand)[i]>=4)continue;if(winShape(hand.concat([t]),melds))out.push(i)}return out}

/* 手里能亮出来的面子（刻子 / 顺子 / 暗杠） */
function findSets(hand){const c=counts(hand),out=[];
 for(let i=0;i<34;i++){if(c[i]>=4)out.push({k:"gang",i});if(c[i]>=3)out.push({k:"ke",i});if(i<27&&i%9<=6&&c[i]&&c[i+1]&&c[i+2])out.push({k:"shun",i})}return out}
/* 别人打的牌：能不能碰 / 杠 / 吃（吃：只能吃上家，奶蛙麻将里对手就是你的上家） */
function claimOpts(hand,t){const c=counts(hand),i=tIdx(t),o=[];
 if(c[i]>=2)o.push({k:"peng",i});if(c[i]>=3)o.push({k:"mgang",i});
 if(i<27){const r=i%9;for(const st of [i-2,i-1,i]){if(st<0||st%9>6||Math.floor(st/9)!==Math.floor(i/9))continue;const need=[st,st+1,st+2].filter(x=>x!==i);if(need.every(x=>c[x]>0))o.push({k:"chi",i:st})}}
 return o}

/* ---------- 番 ----------
   ctx：{zimo, menqing（没吃碰明杠）, last（最后一次摸牌）, gangflower（杠上开花）, ronOnly}
   每种拆法都算一遍，取番最大的 */
const FAN_LIST={
 jihu:{n:"鸡胡",f:1},pinghu:{n:"平胡",f:1},menqing:{n:"门清",f:1},zimo:{n:"自摸",f:1},duanyao:{n:"断幺九",f:1},
 yibangao:{n:"一般高",f:1},jianke:{n:"箭刻",f:1},
 pengpeng:{n:"碰碰胡",f:2},hunyise:{n:"混一色",f:2},qidui:{n:"七对",f:2},yitiao:{n:"一气通贯",f:2},sananke:{n:"三暗刻",f:2},
 quandai:{n:"全带幺",f:2},gangflower:{n:"杠上开花",f:2},haidi:{n:"海底捞月",f:2},
 qingyise:{n:"清一色",f:4},xiaosanyuan:{n:"小三元",f:4},hunlaotou:{n:"混老头",f:4},
 dasanyuan:{n:"大三元",f:8},ziyise:{n:"字一色",f:8},xiaosixi:{n:"小四喜",f:8},sianke:{n:"四暗刻",f:8},qinglaotou:{n:"清老头",f:8},
 dasixi:{n:"大四喜",f:13},shisanyao:{n:"十三幺",f:13},jiulian:{n:"九莲宝灯",f:13}};

/* 把一种拆法 + 亮出的面子展开成统一的面子列表 */
function allSets(dec,melds){const s=dec.sets.map(x=>({k:x.k,i:x.i,an:1}));for(const m of melds)s.push({k:m.k==="chi"?"shun":(m.k==="peng"?"ke":"gang"),i:m.i,an:m.k==="agang"?1:0});return s}

function fanOf(shape,hand,melds,ctx){let best=null;
 const tiles=hand.concat(...melds.map(m=>m.tiles||[]));const c=counts(tiles);
 const suitsUsed=new Set();for(let i=0;i<27;i++)if(c[i])suitsUsed.add(Math.floor(i/9));const hasZi=c.slice(27).some(v=>v);
 const common=list=>{if(ctx.menqing)list.push("menqing");if(ctx.zimo)list.push("zimo");if(ctx.gangflower)list.push("gangflower");if(ctx.last)list.push("haidi");
  if(c.every((v,i)=>!v||!isYao(i)))list.push("duanyao");
  if(suitsUsed.size===1&&!hasZi)list.push("qingyise");else if(suitsUsed.size===1&&hasZi)list.push("hunyise");else if(suitsUsed.size===0&&hasZi)list.push("ziyise");
  if(c.every((v,i)=>!v||isYao(i))){if(hasZi&&suitsUsed.size)list.push("hunlaotou");else if(!hasZi)list.push("qinglaotou")}
  return list};
 const consider=(list,dec)=>{list=list.filter((x,i)=>x==="jianke"||list.indexOf(x)===i);
  // 大的番盖掉小的
  const drop=(a,b)=>{if(list.includes(a))list=list.filter(x=>x!==b)};
  drop("qingyise","hunyise");drop("dasanyuan","xiaosanyuan");drop("dasixi","xiaosixi");drop("sianke","sananke");drop("pengpeng","pinghu");
  drop("qinglaotou","hunlaotou");drop("ziyise","hunyise");drop("ziyise","hunlaotou");drop("hunlaotou","quandai");drop("qinglaotou","quandai");drop("sianke","pengpeng");drop("jiulian","qingyise");
  if(!list.length)list.push("jihu");
  const f=list.reduce((a,k)=>a+FAN_LIST[k].f,0);if(!best||f>best.fan)best={fan:f,list,dec}};
 if(shape.shisan)consider(common([]).filter(k=>!["duanyao","qingyise","hunyise","ziyise","hunlaotou","qinglaotou"].includes(k)).concat(["shisanyao"]),null);
 if(shape.qidui)consider(common(["qidui"]),null);
 for(const dec of shape.decs){const S=allSets(dec,melds),L=common([]);
  const ke=S.filter(x=>x.k!=="shun"),sh=S.filter(x=>x.k==="shun");
  if(!ke.length&&!isZi(dec.pair))L.push("pinghu");
  if(!sh.length)L.push("pengpeng");
  const anke=ke.filter(x=>x.an).length;if(anke>=4)L.push("sianke");else if(anke===3)L.push("sananke");
  const shc={};sh.forEach(x=>shc[x.i]=(shc[x.i]||0)+1);if(Object.values(shc).some(v=>v>=2)&&ctx.menqing)L.push("yibangao");
  for(let s=0;s<3;s++)if([0,3,6].every(o=>sh.some(x=>x.i===s*9+o)))L.push("yitiao");
  const dk=ke.filter(x=>isDragon(x.i)).length;ke.filter(x=>isDragon(x.i)).forEach(()=>L.push("jianke"));
  if(dk===3)L.push("dasanyuan");else if(dk===2&&isDragon(dec.pair))L.push("xiaosanyuan");
  const wk=ke.filter(x=>isWind(x.i)).length;if(wk===4)L.push("dasixi");else if(wk===3&&isWind(dec.pair))L.push("xiaosixi");
  if(S.every(x=>x.k==="shun"?(isTerm(x.i)||isTerm(x.i+2)):isYao(x.i))&&isYao(dec.pair))L.push("quandai");
  // 九莲宝灯：门清清一色 1112345678999 + 任意一张
  if(ctx.menqing&&!melds.length&&suitsUsed.size===1&&!hasZi){const s=[...suitsUsed][0]*9,base=[3,1,1,1,1,1,1,1,3];if(base.every((v,k)=>c[s+k]>=v))L.push("jiulian")}
  // 箭刻在大小三元里已经算了，只留「三元」本身
  let LL=L;if(LL.includes("dasanyuan")||LL.includes("xiaosanyuan"))LL=LL.filter(x=>x!=="jianke");
  consider(LL,dec)}
 return best}

/* ---------- 筹码：面子越大越值钱，再加上每张牌的点数 ---------- */
const tilePts=i=>isZi(i)?10:(i%9)+1;
function chipsOf(best,hand,melds){let ch=0;const parts=[];
 if(best.dec){const S=allSets(best.dec,melds);
  for(const x of S){const v=x.k==="shun"?10:x.k==="ke"?(isYao(x.i)?30:20):(isYao(x.i)?60:45);ch+=v}
  ch+=isZi(best.dec.pair)?10:5;parts.push(["面子",ch])}
 else{ch+=best.list.includes("shisanyao")?200:70;parts.push(["牌型",ch])}
 const tiles=hand.concat(...melds.map(m=>m.tiles||[]));const pts=tiles.reduce((a,t)=>a+tilePts(tIdx(t)),0);ch+=pts;parts.push(["点数",pts]);
 return{chips:ch,parts}}

/* 亮一组面子的伤害：这组牌的筹码 */
function setChips(k,i){const base=k==="shun"?10:k==="ke"?(isYao(i)?30:20):(isYao(i)?60:45);const pts=k==="shun"?tilePts(i)+tilePts(i+1)+tilePts(i+2):tilePts(i)*(k==="ke"?3:4);return base+pts}

if(typeof module!=="undefined")module.exports={tIdx,idxTile,counts,decomp,winShape,waits,findSets,claimOpts,fanOf,chipsOf,setChips,FAN_LIST,tileName,isYao,tilePts};
