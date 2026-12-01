/* ===================== 奶蛙麻将 · 牌面 =====================
   全部用 SVG 画：万子写字、筒子画圆、条子画竹子（一条是只奶鸡）、字牌写大字
   牌面 60×80，外面一圈牌身 */
const DOT_POS={1:[[30,40]],2:[[30,22],[30,58]],3:[[16,18],[30,40],[44,62]],4:[[18,22],[42,22],[18,58],[42,58]],
 5:[[18,20],[42,20],[30,40],[18,60],[42,60]],6:[[19,16],[41,16],[19,40],[41,40],[19,64],[41,64]],
 7:[[14,14],[30,20],[46,26],[19,46],[41,46],[19,66],[41,66]],8:[[19,12],[41,12],[19,30],[41,30],[19,50],[41,50],[19,68],[41,68]],
 9:[[14,16],[30,16],[46,16],[14,40],[30,40],[46,40],[14,64],[30,64],[46,64]]};
const DOT_COL=n=>["#1d6fd6","#c8263a","#1f8a3e"][[0,1,2,0,1,2,0,1,2][n-1]];
const BAM_POS={2:[[30,14],[30,46]],3:[[30,14],[18,46],[42,46]],4:[[18,14],[42,14],[18,46],[42,46]],5:[[16,14],[44,14],[30,30],[16,46],[44,46]],
 6:[[14,14],[30,14],[46,14],[14,46],[30,46],[46,46]],7:[[30,6],[14,30],[30,30],[46,30],[14,54],[30,54],[46,54]],
 8:[[12,14],[24,10],[36,10],[48,14],[12,46],[24,50],[36,50],[48,46]],9:[[14,6],[30,6],[46,6],[14,30],[30,30],[46,30],[14,54],[30,54],[46,54]]};
function faceSVG(t){let g="";
 if(t.s==="m"){g=`<text x="30" y="36" font-size="30" text-anchor="middle" fill="#14203a" font-weight="700">${NUMCN[t.n]}</text><text x="30" y="72" font-size="30" text-anchor="middle" fill="#c8263a" font-weight="700">萬</text>`}
 else if(t.s==="p"){const r=t.n===1?17:t.n<=2?11:t.n<=6?9:7;for(const [x,y] of DOT_POS[t.n]){const c=t.n===1?"#c8263a":DOT_COL(t.n);g+=`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${r>10?4:3}"/><circle cx="${x}" cy="${y}" r="${r*.42}" fill="${t.n===1?"#1d6fd6":c}"/>`}}
 else if(t.s==="s"){if(t.n===1)g=`<image href="img/ck.webp" x="6" y="8" width="48" height="64"/>`;
  else for(const [x,y] of BAM_POS[t.n]){const c=(t.n===5||t.n===7||t.n===9)&&x===30&&y===30?"#c8263a":"#1f8a3e";g+=`<rect x="${x-4}" y="${y+1}" width="8" height="20" rx="3" fill="${c}"/><rect x="${x-5}" y="${y+9}" width="10" height="2.4" fill="#fff" opacity=".8"/>`}}
 else{const ch=ZI[t.n];const col=t.n===5?"#c8263a":t.n===6?"#1f8a3e":"#14203a";
  if(t.n===7)g=`<rect x="12" y="14" width="36" height="52" rx="4" fill="none" stroke="#1d6fd6" stroke-width="4"/><rect x="19" y="21" width="22" height="38" rx="2" fill="none" stroke="#1d6fd6" stroke-width="2"/>`;
  else g=`<text x="30" y="56" font-size="44" text-anchor="middle" fill="${col}" font-weight="900">${ch}</text>`}
 return g}
/* 一张牌：cls 可以是 sm（小牌）、sel、new、back；ed 是强化 */
function tileHTML(t,opt={}){if(opt.back)return`<div class="tile back ${opt.cls||""}"><i class="tBody"></i><i class="tFace"></i></div>`;
 return`<div class="tile ${t.ed?"ed-"+t.ed:""} ${opt.cls||""}" data-id="${t.id}" title="${tileName(t)}"><i class="tBody"></i><svg class="tFace" viewBox="0 0 60 80">${faceSVG(t)}</svg>${t.ed?`<b class="tEd">${{gold:"金",jade:"玉",bao:"宝"}[t.ed]}</b>`:""}</div>`}
