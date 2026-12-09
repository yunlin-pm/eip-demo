/* 公司虛擬信用卡管理（額度版）列表：申請待處理／所有虛擬卡／額度查詢
   - 權限：三個查詢權限決定看得到哪個 Tab；「發卡設定」決定能不能執行、不執行、註銷、主動調降。
   - Demo 以頁首「畫面情境」切換：發卡設定權限（三個 Tab 全看得到並可操作）、僅查詢權限（只看，不能操作）。 */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let db=vqLoad();
const ROLE_KEY='vqDemoRole';
let role=(()=>{try{return sessionStorage.getItem(ROLE_KEY)||'setter'}catch(e){return'setter'}})();
const canOp=()=>role==='setter';
const T=vqToday();
const cardOf=id=>db.cards.find(c=>c.id===id);

/* ---------- 申請待處理 ---------- */
/* 使用人「姓名 (員編)」拆成姓名與員編，供關鍵字查詢 */
const pName=p=>String(p||'').replace(/\s*\(.*\)$/,''),pId=p=>(String(p||'').match(/\(([^)]+)\)/)||[])[1]||'';
function pList(){
  const st=$('#pState').value,q=$('#pKeyword').value.trim().toLowerCase(),kt=$('#pKeyType').value;
  return db.apps.filter(a=>{
    const ex=a.exec==='sending'?'pending':a.exec;
    if(st&&ex!==st)return false;
    const ty=$('#pType').value;if(ty&&!a.types.includes(ty))return false;
    const d8=x=>String(x||'').slice(0,10).replace(/\//g,''),inR=(v,f,t)=>(!f||v&&v>=f)&&(!t||v&&v<=t);
    if(!inR(d8(a.approved),$('#pApFrom').value.trim(),$('#pApTo').value.trim()))return false;
    if(!inR(a.exec==='done'&&a.result?d8(a.result.at):'',$('#pExFrom').value.trim(),$('#pExTo').value.trim()))return false;
    if(q){const v={no:a.no,userName:pName(vqUser(a)),userId:pId(vqUser(a)),purpose:a.purpose};const val=kt==='all'?Object.values(v).join(' '):v[kt];if(!String(val).toLowerCase().includes(q))return false}
    return true}).sort((x,y)=>st==='pending'?x.approved.localeCompare(y.approved):y.approved.localeCompare(x.approved));
}
/* 欄位比照「虛擬卡額度申請管理」列表（不含簽核狀態、待簽核者、申請日期、列印、複製） */
const typeNames=a=>['new','raise','lower','temp','extend'].filter(t=>a.types.includes(t)).map(t=>`<span class="vq-tline">${VQ_TYPE[t]}</span>`).join('');
const briefP=t=>t.length>20?t.slice(0,20)+'…':t;
/* 目前＝申請當時的卡片狀況（效期只顯示到期日）；調整＝申請值。臨時調高的額度前標「臨時」，效期顯示起訖 */
const rng=(a,b)=>`<span class="vq-period"><span>${a}</span><span>～${b}</span></span>`;
function curCells(a){const c=cardOf(a.card),cur=a.cur||{};if(!a.card||cur.limit==null)return'<td class="r">—</td><td>—</td>';return`<td class="r nowrap">${vqMoney(cur.limit)}</td><td class="nowrap">${cur.validTo}</td>`}
function adjCells(a){const r=a.req||{};const amt=r.temp?`<span class="vq-temp-tag">臨時</span>${vqMoney(r.temp.amount)}`:r.limit!=null?vqMoney(r.limit):'—';
  const per=r.temp?rng(r.temp.start,r.temp.end):r.validTo?(a.types.includes('new')?rng('執行日',r.validTo):rng(cardOf(a.card)?cardOf(a.card).issued:'—',r.validTo)):'—';
  return`<td class="r nowrap">${amt}</td><td>${per}</td>`}
/* 欄位順序：目前額度｜調整額度｜目前效期｜調整效期 */
const cells=a=>{const c=curCells(a).match(/<td.*?<\/td>/g),d=adjCells(a).match(/<td.*?<\/td>/g);return c[0]+d[0]+c[1]+d[1]};
const vqReqTags=a=>`<div class="vq-req-lines">${vqReqParts(a).map(([t,x])=>`<div><span class="vq-type">${VQ_TYPE[t]}</span><span>${x}</span></div>`).join('')}</div>`;
function renderPending(){
  const list=pList();$('#pCount').textContent=list.length;
  $('#pRows').innerHTML=list.map(a=>{
    const w=vqDiff(a.approved,T),pend=a.exec==='pending'||a.exec==='sending';
    const act=pend&&canOp()?`<a class="row-action primary" href="exec.html?no=${a.no}">執行</a>`:`<a class="row-action" href="exec.html?no=${a.no}">查看</a>`;
    return`<tr><td class="nowrap">${vqExecBadge(a)}${a.lastFail&&pend?`<span class="vq-fail">上次銀行處理失敗</span>`:''}</td><td class="nowrap">${act}</td><td class="nowrap">${a.no}</td><td class="vq-purpose" title="${vqEsc(a.purpose)}">${vqEsc(briefP(a.purpose))}</td><td class="vq-req-cell">${vqReqTags(a)}</td><td class="vq-person">${vqEsc(vqUser(a))}</td><td class="nowrap">${a.approved}</td><td class="nowrap">${a.exec==='done'&&a.result?a.result.at.slice(0,10):'—'}</td></tr>`}).join('');
  $('#pMobile').innerHTML=list.map(a=>`<a class="mobile-claim-card" href="exec.html?no=${a.no}"><div class="mobile-claim-head">${vqExecBadge(a)}<span>${a.no}</span></div><strong class="mobile-claim-no">${vqEsc(briefP(a.purpose))}</strong><div class="mobile-claim-meta"><span class="full">${vqReqTags(a)}</span><span class="full">使用人：${vqEsc(vqUser(a))}</span><span>核准日期：${a.approved}</span><span>執行日期：${a.exec==='done'&&a.result?a.result.at.slice(0,10):'—'}</span></div><div class="mobile-claim-foot"><strong></strong><span>${(a.exec==='pending'||a.exec==='sending')&&canOp()?'執行':'查看'} <b aria-hidden="true">›</b></span></div></a>`).join('');
  $('#pEmpty').hidden=!!list.length;
}
$('#pSearch').onclick=renderPending;$('#pState').onchange=renderPending;
$('#pKeyword').addEventListener('keydown',e=>{if(e.key==='Enter')renderPending()});
$('#pClear').onclick=()=>{$('#pState').value='pending';$('#pKeyType').value='all';['#pKeyword','#pType','#pApFrom','#pApTo','#pExFrom','#pExTo'].forEach(s=>$(s).value='');renderPending()};
$('#pType').onchange=renderPending;

/* ---------- 所有虛擬卡 ---------- */
function cList(){
  const st=$('#cState').value,q=$('#cKeyword').value.trim().toLowerCase(),kt=$('#cKeyType').value;
  const order={active:0,paused:1,applying:2,expired:3,stopped:4};
  return db.cards.filter(c=>{
    if(st&&vqState(c)!==st)return false;
    const vd=String(c.validTo||'').replace(/\//g,''),vf=$('#cValFrom').value.trim(),vt=$('#cValTo').value.trim();
    if(vf&&vd<vf||vt&&vd>vt)return false;
    if(q){const v={userName:pName(c.user),userId:pId(c.user),last4:(c.card||'').slice(-4)};const val=kt==='all'?Object.values(v).join(' '):v[kt];if(!String(val).toLowerCase().includes(q))return false}
    return true}).sort((a,b)=>order[vqState(a)]-order[vqState(b)]||b.issued.localeCompare(a.issued));
}
const effCell=c=>`${vqMoney(vqEff(c))}${vqTempOn(c)?`<span class="vq-temp">臨時調高至 ${c.temp.end}（一般 ${vqNum(c.limit)}）</span>`:''}`;
const tempCell=c=>vqTempOn(c)?`<b>${vqMoney(c.temp.amount)}</b>`:'—';
const tempPeriod=c=>vqTempOn(c)?`${c.temp.start}～${c.temp.end}`:'—';
/* 到期前 7 天只發通知信，畫面不另外標示 */
const validCell=c=>c.validTo;
function renderCards(){
  const list=cList();$('#cCount').textContent=list.length;
  $('#cRows').innerHTML=list.map(c=>{const on=vqState(c)==='active';return`<tr><td>${vqBadge(c)}</td><td class="nowrap"><a class="row-action" href="card.html?id=${c.id}">${canOp()?'編輯':'查看'}</a></td><td class="nowrap">${c.id}</td><td class="nowrap">${VQ_DEPT[c.user]?VQ_DEPT[c.user].split('／').pop():'—'}</td><td class="nowrap">${vqEsc(c.user)}</td><td>${c.nick?vqEsc(c.nick):'—'}</td><td class="nowrap vc-mono">${vqLast4(c.card)}</td><td class="vc-num"><b>${vqMoney(c.limit)}</b></td><td class="nowrap">${validCell(c)}</td><td class="vc-num">${tempCell(c)}</td><td class="nowrap">${tempPeriod(c)}</td><td class="vc-num">${on?vqMoney(vqEff(c)):'—'}</td><td class="vc-num">${on?vqMoney(c.spent):'—'}</td><td class="vc-num">${on?vqMoney(vqAvail(c)):'—'}</td></tr>`}).join('');
  $('#cMobile').innerHTML=list.map(c=>`<a class="mobile-claim-card" href="card.html?id=${c.id}"><div class="mobile-claim-head">${vqBadge(c)}<span>${vqLast4(c.card)}${c.nick?"｜"+vqEsc(c.nick):""}</span></div><strong class="mobile-claim-no">${vqEsc(c.user)}</strong><div class="mobile-claim-meta"><span>目前額度：${vqMoney(vqEff(c))}</span><span>剩餘可用：${vqMoney(vqAvail(c))}</span><span class="full">有效期限：${c.validTo}</span></div><div class="mobile-claim-foot"><strong></strong><span>${canOp()?'編輯':'查看'} <b aria-hidden="true">›</b></span></div></a>`).join('');
  $('#cEmpty').hidden=!!list.length;
}
$('#cSearch').onclick=renderCards;$('#cState').onchange=renderCards;
$('#cKeyword').addEventListener('keydown',e=>{if(e.key==='Enter')renderCards()});
$('#cClear').onclick=()=>{$('#cState').value='';$('#cKeyType').value='all';['#cKeyword','#cValFrom','#cValTo'].forEach(s=>$(s).value='');renderCards()};

/* ---------- 額度查詢 ---------- */
const pct=(a,b)=>b?Math.round(a/b*1000)/10:0;
const bar=(u,s)=>{const p=pct(u,s);return`<div class="vc-bar" title="${p}%"><span style="width:${Math.min(p,100)}%"${p>100?' class="over"':''}></span></div><small class="vc-bar-txt">${p}%</small>`};
function renderQuota(){
  const act=db.cards.filter(c=>vqState(c)==='active');
  const S=act.reduce((a,c)=>a+vqEff(c),0),U=act.reduce((a,c)=>a+c.spent,0);
  $('#qSum').innerHTML=`<div><span>有效卡數</span><b>${act.length} 張</b></div><div><span>目前額度合計</span><b>${vqMoney(S)}</b></div><div><span>已使用額度</span><b>${vqMoney(U)}</b></div><div><span>使用率</span><b>${pct(U,S)}%</b></div>`;
  const m=new Map();act.forEach(c=>{const d=VQ_EMP[c.user]||'—';if(!m.has(d))m.set(d,[]);m.get(d).push(c)});
  const ds=[...m].map(([k,cs])=>({k,n:cs.length,s:cs.reduce((a,c)=>a+vqEff(c),0),u:cs.reduce((a,c)=>a+c.spent,0)})).sort((a,b)=>b.s-a.s);
  $('#qRows').innerHTML=`<tr class="vc-subtotal"><td>${VQ_COMPANY}（小計）</td><td class="vc-num">${act.length}</td><td class="vc-num">${vqMoney(S)}</td><td class="vc-num">${vqMoney(U)}</td><td class="nowrap">${bar(U,S)}</td></tr>`+ds.map(d=>`<tr><td class="vc-dept">${vqEsc(d.k)}</td><td class="vc-num">${d.n}</td><td class="vc-num">${vqMoney(d.s)}</td><td class="vc-num">${vqMoney(d.u)}</td><td class="nowrap">${bar(d.u,d.s)}</td></tr>`).join('');
  $('#qMobile').innerHTML=`<div class="mobile-claim-card"><div class="mobile-claim-head"><strong>${VQ_COMPANY}</strong><span>${act.length} 張</span></div><div class="mobile-claim-meta">${ds.map(d=>`<span class="full">${vqEsc(d.k)}：${vqMoney(d.u)}／${vqMoney(d.s)}（${pct(d.u,d.s)}%）</span>`).join('')}</div></div>`;
}

/* ---------- Tab 與權限 ---------- */
let tab='pending';
function setTab(t){tab=t;['pending','cards','quota'].forEach(k=>{const b=$('#tab'+k[0].toUpperCase()+k.slice(1));b.classList.toggle('active',tab===k);b.setAttribute('aria-selected',tab===k)});
  $('#panePending').hidden=tab!=='pending';$('#paneCards').hidden=tab!=='cards';$('#paneQuota').hidden=tab!=='quota'}
function renderAll(){$('#cntPending').textContent=db.apps.filter(a=>a.exec==='pending'||a.exec==='sending').length;$('#cntCards').textContent=db.cards.length;renderPending();renderCards();renderQuota()}
$$('.vc-tabs .tab').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
$('#role').innerHTML='<option value="setter">發卡設定權限（可操作）</option><option value="viewer">僅查詢權限（只能看）</option>';
$('#role').value=role;
$('#role').onchange=e=>{role=e.target.value;try{sessionStorage.setItem(ROLE_KEY,role)}catch(_){}renderAll()};
$$('[data-reset]').forEach(b=>b.onclick=()=>{vqReset();location.reload()});
const h=location.hash.slice(1);setTab(['pending','cards','quota'].includes(h)?h:'pending');renderAll();
}
