/* ===================== 奶蛙麻将 · 数据 ===================== */

/* 四个风圈，每圈 3 关（小关 / 大关 / 首领关） */
const ROUNDS=[
 {n:"东风圈",k:"swamp",d:"奶茶泉边的第一张麻将桌"},
 {n:"南风圈",k:"forest",d:"迷雾森林里，有人在搓牌"},
 {n:"西风圈",k:"castle",d:"月夜古堡，牌声比心跳还响"},
 {n:"北风圈",k:"final",d:"终焉之地，大魔王等着你上桌"}];
const BLINDS=[{n:"小关",m:1,gold:3,draws:28,tin:10},{n:"大关",m:1.6,gold:4,draws:28,tin:9},{n:"首领关",m:2.4,gold:6,draws:30,tin:9}];
const HP_BASE=[300,800,1800,4000];     // 每圈小关的血量；大关 ×1.6、首领 ×2.4

/* 小关 / 大关的对手 */
const FOES=[
 {n:"打牌的奶鼠",img:"e_v_ms",say:["吱，胡了吗？","这张不要了","吱……输了"]},
 {n:"偷吃奶鸡",img:"e_v_ck",say:["咯咯，碰！","我快听了哦","我的米……"]},
 {n:"泥巴奶蛇",img:"e_sne",say:["嘶——","你打的牌我都记着","嘶……"]},
 {n:"斗牌奶狗",img:"e_dga",say:["汪！杠！","你手里有万吧","呜……"]},
 {n:"奶马大叔",img:"e_hrl",say:["年轻人，慢慢打","听牌了","老了老了"]},
 {n:"乌鸡",img:"e_ckb",say:["黑吃黑","你点炮了吧","羽毛掉光了"]},
 {n:"尖叫奶蛙",img:"e_hs",say:["啊啊啊！","我要自摸了！","啊……"]},
 {n:"斑点奶蛋",img:"e_egs",say:["咕噜","蛋也会打麻将","碎了……"]}];

/* 首领：每个都有一条怪规则 */
const BOSSES=[
 {k:"nopeng",n:"吃货奶狗",img:"dgcc",d:"不许碰：对手打的牌只能吃、不能碰",say:["吃！吃！吃！","你碰不了我","肚子饱了……"]},
 {k:"zi0",n:"冰封奶蛇",img:"snt",d:"字牌冻住了：东南西北中发白不算点数",say:["冷吗？","字牌都冻上了","化……了"]},
 {k:"fast",n:"倒立奶蛙",img:"n3",d:"手速奇快：听牌倒计时少 3 回合",say:["我倒着都比你快","听了！","头晕……"]},
 {k:"steal",n:"奶蛙大魔王",img:"bx",d:"每 3 回合偷走你手里一张牌，换一张随机的",say:["这张归我了","你的牌我都要","……打得不错"]}];

/* 伙伴：hu(x,G) 在胡牌算分时；liang(x,G) 亮牌时；start(G) 每关开始；claim(G) 吃碰杠时 */
const PARTNERS={
 qys:{n:"清一色奶猫",img:"ct",r:"R",p:7,d:"胡清一色时，倍率 ×2",hu:x=>{if(x.fans.includes("qingyise")){x.mult*=2;return"清一色 ×2"}}},
 gang:{n:"杠精奶鸡",img:"ckr",r:"C",p:5,d:"胡牌时每有一个杠，倍率 +4",hu:x=>{const n=x.sets.filter(s=>s.k==="gang").length;if(n){x.mult+=4*n;return`+${4*n} 倍率`}}},
 haidi:{n:"海底奶蛙",img:"v_seakeeper",r:"R",p:6,d:"最后 3 次摸牌里胡，伤害 ×2",hu:(x,G)=>{if(G.drawsLeft<=2){x.mult*=2;return"压哨 ×2"}}},
 pengma:{n:"碰碰奶马",img:"hr",r:"C",p:5,d:"胡牌时每个刻子 / 杠，筹码 +30",hu:x=>{const n=x.sets.filter(s=>s.k!=="shun").length;if(n){x.chips+=30*n;return`+${30*n} 筹码`}}},
 shungou:{n:"顺风奶狗",img:"dg",r:"C",p:4,d:"胡牌时每个顺子，筹码 +20",hu:x=>{const n=x.sets.filter(s=>s.k==="shun").length;if(n){x.chips+=20*n;return`+${20*n} 筹码`}}},
 zishu:{n:"认字的奶鼠",img:"msj",r:"C",p:4,d:"胡牌时每张字牌，筹码 +12",hu:x=>{const n=x.tiles.filter(t=>t.s==="z").length;if(n){x.chips+=12*n;return`+${12*n} 筹码`}}},
 menqing:{n:"门清长老",img:"m6",r:"C",p:5,d:"门清胡牌（没吃没碰），倍率 +3",hu:x=>{if(x.fans.includes("menqing")){x.mult+=3;return"+3 倍率"}}},
 qidui:{n:"成双的奶蛋",img:"egh",r:"R",p:6,d:"胡七对时，倍率 ×1.5，筹码 +60",hu:x=>{if(x.fans.includes("qidui")){x.mult*=1.5;x.chips+=60;return"七对 ×1.5"}}},
 zimo:{n:"自摸奶蛇",img:"sn",r:"C",p:5,d:"自摸胡牌，倍率 +4",hu:x=>{if(x.zimo){x.mult+=4;return"+4 倍率"}}},
 slow:{n:"慢吞吞奶蛋",img:"eg",r:"C",p:4,d:"每关开始，对手的听牌倒计时 +2",start:G=>{G.foeT+=2;G.foeTmax+=2}},
 cat:{n:"招财奶猫",img:"ctcc",r:"C",p:4,d:"每胡一次 +2 金币",hu:(x,G)=>{G.gold+=2;return"+2 金币"}},
 liang:{n:"亮牌达人",img:"kn",r:"C",p:5,d:"亮牌的伤害 ×3",liang:x=>{x.dmg*=3;return"亮牌 ×3"}},
 duan:{n:"断幺奶蛋",img:"egj",r:"C",p:4,d:"胡断幺九时，倍率 +4",hu:x=>{if(x.fans.includes("duanyao")){x.mult+=4;return"+4 倍率"}}},
 bigfan:{n:"番王",img:"v_sage",r:"E",p:9,d:"胡牌的番数每有 1 番，倍率再 +1",hu:x=>{x.mult+=x.fan;return`+${x.fan} 倍率`}},
 eater:{n:"吃货奶鸡",img:"ck",r:"C",p:4,d:"每吃 / 碰一次，下次胡牌筹码 +25",claim:G=>{G.pst.eater=(G.pst.eater||0)+25},hu:(x,G)=>{const v=G.pst.eater||0;if(v){x.chips+=v;G.pst.eater=0;return`+${v} 筹码`}}},
 extra:{n:"多摸一张",img:"ckg",r:"R",p:6,d:"每关多摸 3 次牌",start:G=>{G.drawsLeft+=3}},
 swap:{n:"换牌高手",img:"xs",r:"C",p:4,d:"每关多 2 次换牌",start:G=>{G.swapsLeft+=2}},
 dragon:{n:"三元奶龙",img:"v_bdragon",r:"E",p:9,d:"中、发、白的刻子，每个倍率 ×1.5",hu:x=>{const n=x.sets.filter(s=>s.k!=="shun"&&s.i>=31).length;if(n){x.mult*=Math.pow(1.5,n);return`三元 ×${Math.pow(1.5,n).toFixed(2).replace(/\.?0+$/,"")}`}}},
 vamp:{n:"吸血奶蛙",img:"v_vamp",r:"R",p:7,d:"对手自摸时，你只少摸 1 次（原来 2 次）",penalty:1},
 champ:{n:"雀圣",img:"v_champ",r:"L",p:12,d:"胡牌时，倍率 ×1.5",hu:x=>{x.mult*=1.5;return"雀圣 ×1.5"}}};

/* 牌的强化：金牌筹码多、玉牌倍率多、宝牌多算 1 番 */
const EDS={gold:{n:"金牌",d:"胡牌时这张牌筹码 +20"},jade:{n:"玉牌",d:"胡牌时倍率 +2"},bao:{n:"宝牌",d:"胡牌时多算 1 番"}};
