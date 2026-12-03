/* 公司虛擬信用卡管理（Demo）：列表，分兩個 Tab（VCM-026）。
   待建卡：已核准、付款方式＝公司虛擬信用卡、尚未建過卡的請款單（建過任一張卡即離開，申請失敗也不回來）；可「建卡」或標記「不需建卡」（必填原因，可恢復）。
   所有虛擬卡：一列＝一張虛擬子卡。
   額度：公司＋部門單位一張表，統計查詢區間內的已設定額度與實際消費累積（VCM-021、VCM-030，查詢權限即可看）。一律預設開「待建卡」；只有查詢權限者只看得到「所有虛擬卡」，且沒有建卡、停卡等操作。 */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const cards=vcLoad();let skip=vcLoadSkip();
const rd=v=>(v||'').replace(/\D/g,'').slice(0,8);
const ROLE_KEY='vcDemoRole';
let role=(()=>{try{return sessionStorage.getItem(ROLE_KEY)||'setter'}catch(e){return'setter'}})();
const isSetter=()=>role==='setter';
const coName=()=>VC_COMPANIES[0].name;
const coOpts='<option value="">全部</option>'+VC_COMPANIES.map(c=>`<option>${c.name}</option>`).join('');
$('#fCompany').innerHTML=coOpts;$('#pCompany').innerHTML=coOpts;

/* ---------- 待建卡 ---------- */
const CUR={TWD:'台幣',USD:'美金',JPY:'日幣'};
const curText=c=>c.currency==='OTHER'?(c.otherName||'其他外幣'):(CUR[c.currency]||c.currency);
const typeText=c=>`${c.type==='recurring'?'週期性':'一次性'}・${curText(c)}`+(c.type==='recurring'?`<small class="vc-cell-sub">每期 ${c.currency==='TWD'?'NT$ ':''}${vcNum(c.per)}${c.currency!=='TWD'?' '+c.currency:''}，${c.periods} 期</small>`:'');
const periodText=c=>c.type==='recurring'&&c.start?`<span>${c.start}～</span><span>${c.end}</span>`:'設定日起 14 天';
const waitDays=c=>Math.max(0,vcDiffDays(c.approved,vcToday()));
const notBuilt=c=>!vcClaimHasCard(c.no,cards);
function pendingList(st){return VC_CLAIMS.filter(c=>notBuilt(c)&&(st==='skip'?!!skip[c.no]:!skip[c.no]))}
function pFiltered(){
  const st=$('#pState').value,co=$('#pCompany').value,q=$('#pKeyword').value.trim().toLowerCase(),kt=$('#pKeyType').value,f=rd($('#pFrom').value),t=rd($('#pTo').value);
  return pendingList(st).filter(c=>{
    if(co&&co!==coName())return false;
    if(q){const v={no:c.no,applicant:c.applicant,summary:c.summary};const val=kt==='all'?Object.values(v).join(' '):v[kt];if(!String(val||'').toLowerCase().includes(q))return false}
    const a=rd(c.approved);if(f&&a<f)return false;if(t&&a>t)return false;return true})
   .sort((a,b)=>a.approved.localeCompare(b.approved));
}
function renderPending(){
  const st=$('#pState').value,list=pFiltered();
  $('#pCount').textContent=list.length;
  $('#pHead').innerHTML='<tr><th>操作</th><th>請款單號</th><th>使用者</th><th>公司</th><th>摘要</th><th>請款金額</th><th>預計使用期間</th><th>核准日</th><th>不需建卡</th></tr>';
  $('#pRows').innerHTML=list.map(c=>{
    const k=skip[c.no],w=waitDays(c);
    const act=k?`<button class="row-action" data-restore="${c.no}" type="button">恢復待建卡</button>`:`<a class="row-action primary" href="detail.html?mode=new&claim=${c.no}">建卡</a>`;
    const last=k?`<td class="vc-wrap">${esc(k.reason)}${k.note?`<small class="vc-cell-sub">${esc(k.note)}</small>`:''}<small class="vc-cell-sub">${esc(k.by)}　${k.at}</small></td>`:`<td class="nowrap"><button class="row-action" data-skip="${c.no}" type="button">不需建卡</button></td>`;
    return`<tr><td class="nowrap">${act}</td><td class="nowrap">${c.no}</td><td class="nowrap">${esc(c.applicant)}<small class="vc-cell-sub">${esc(c.dept)}</small></td><td class="nowrap" title="${coName()}">${coName().slice(0,6)}…</td><td class="vc-wrap">${esc(c.summary)}</td><td class="nowrap vc-num">${vcMoney(c.amount)}</td><td class="vc-period">${periodText(c)}</td><td class="nowrap">${c.approved}${k?'':`<small class="vc-cell-sub${w>=3?' vc-wait-long':''}">已等待 ${w} 天</small>`}</td>${last}</tr>`}).join('');
  $('#pMobile').innerHTML=list.map(c=>{const k=skip[c.no];
    const meta=`<span>使用者：${esc(c.applicant)}</span><span>請款金額：${vcMoney(c.amount)}</span><span>核准日：${c.approved}</span>`+(k?`<span class="full">不需建卡：${esc(k.reason)}${k.note?`（${esc(k.note)}）`:''}　${esc(k.by)}　${k.at}</span>`:`<span class="full">已等待：${waitDays(c)} 天</span>`);
    return`<div class="mobile-claim-card"><div class="mobile-claim-head"><span class="mobile-status ${k?'s-stopped':'s-applying'}">${k?'不需建卡':'待建卡'}</span><span>${c.no}</span></div><strong class="mobile-claim-no">${esc(c.summary)}</strong><div class="mobile-claim-meta">${meta}</div><div class="mobile-claim-foot">${k?`<strong></strong><button class="row-action" data-restore="${c.no}" type="button">恢復待建卡</button>`:`<button class="row-action" data-skip="${c.no}" type="button">不需建卡</button><a class="btn primary compact" href="detail.html?mode=new&claim=${c.no}">建卡</a>`}</div></div>`}).join('');
  const empty=st==='skip'?'沒有標記為不需建卡的請款單':'目前沒有待建卡的請款單';
  $('#pEmpty').textContent=empty;$('#pMobileEmpty').textContent=empty;
  $('#pEmpty').hidden=!!list.length;$('#pMobileEmpty').hidden=!!list.length;
  $$('[data-skip]').forEach(b=>b.onclick=()=>openSkip(b.dataset.skip));
  $$('[data-restore]').forEach(b=>b.onclick=()=>openRestore(b.dataset.restore));
}
/* 不需建卡（必填原因） */
let skipNo=null;
$('#skipReason').innerHTML='<option value="">請選擇</option>'+VC_SKIP_REASONS.map(r=>`<option>${r}</option>`).join('');
$('#skipReason').onchange=()=>{const other=$('#skipReason').value==='其他';$('#skipNoteLabel').classList.toggle('req',other)};
function openSkip(no){const c=vcClaimOf(no);skipNo=no;
  $('#skipSummary').innerHTML=`<dl><dt>請款單號</dt><dd>${c.no}</dd><dt>使用者</dt><dd>${esc(c.applicant)}</dd><dt>摘要</dt><dd>${esc(c.summary)}</dd><dt>請款金額</dt><dd>${vcMoney(c.amount)}</dd></dl>`;
  $('#skipReason').value='';$('#skipNote').value='';$('#skipReason').onchange();$('#skipErr').innerHTML='';$('#skipModal').hidden=false}
$('#skipOk').onclick=()=>{const r=$('#skipReason').value,n=$('#skipNote').value.trim();
  const err=!r?'請選擇原因':(r==='其他'&&!n?'原因為「其他」時請填寫說明':'');
  if(err){$('#skipErr').innerHTML=`<p class="vc-msg err">${err}</p>`;return}
  skip[skipNo]={reason:r,note:n,by:document.body.dataset.eipUser||'示範員工甲 (D001)',at:vcNow()};vcSaveSkip(skip);$('#skipModal').hidden=true;renderAll()};
/* 恢復待建卡（需確認） */
let restoreNo=null;
function openRestore(no){const c=vcClaimOf(no),k=skip[no];restoreNo=no;
  $('#restoreSummary').innerHTML=`<dl><dt>請款單號</dt><dd>${c.no}</dd><dt>使用者</dt><dd>${esc(c.applicant)}</dd><dt>摘要</dt><dd>${esc(c.summary)}</dd><dt>請款金額</dt><dd>${vcMoney(c.amount)}</dd><dt>不需建卡原因</dt><dd>${esc(k.reason)}${k.note?`（${esc(k.note)}）`:''}</dd></dl>`;
  $('#restoreModal').hidden=false}
$('#restoreOk').onclick=()=>{delete skip[restoreNo];vcSaveSkip(skip);$('#restoreModal').hidden=true;renderAll()};
$$('#restoreModal [data-close]').forEach(b=>b.onclick=()=>{$('#restoreModal').hidden=true});
$$('#skipModal [data-close]').forEach(b=>b.onclick=()=>{$('#skipModal').hidden=true});
$('#pSearch').onclick=renderPending;$('#pState').onchange=renderPending;$('#pCompany').onchange=renderPending;
$('#pKeyword').addEventListener('keydown',e=>{if(e.key==='Enter')renderPending()});
$('#pClear').onclick=()=>{$('#pCompany').value='';$('#pState').value='todo';$('#pKeyType').value='all';$('#pKeyword').value='';$('#pFrom').value='';$('#pTo').value='';renderPending()};

/* ---------- 所有虛擬卡 ---------- */
/* 實際消費累積：該卡授權成功的台幣金額加總（VCM-030） */
const spent=c=>VC_TX.filter(x=>x.card===c.id&&x.ok).reduce((a,x)=>a+x.twd,0);
const canStop=c=>['issued','deliverError'].includes(vcState(c));
function keywordMatch(c,q){if(!q)return true;const t=$('#keywordType').value;const v={id:c.id,claim:c.claimNo,user:c.user,purpose:c.purpose,last4:(c.card||'').slice(-4)};const val=t==='all'?Object.values(v).join(' '):v[t];return String(val||'').toLowerCase().includes(q.toLowerCase())}
function stateMatch(c,st){if(!st)return true;return vcState(c)===st}
function filtered(){const q=$('#keyword').value.trim(),co=$('#fCompany').value,st=$('#fState').value,ef=rd($('#endFrom').value),et=rd($('#endTo').value);
  return cards.filter(c=>(!co||c.company===co)&&stateMatch(c,st)&&keywordMatch(c,q)&&(!ef||rd(c.end)>=ef)&&(!et||rd(c.end)<=et))}
const badge=c=>`<span class="vc-status s-${vcState(c)}">${VC_STATE_TEXT[vcState(c)]}</span>`;
const stopCell=c=>isSetter()&&canStop(c)?`<a class="row-action danger" href="detail.html?id=${c.id}&stop=1">停卡</a>`:'';
function render(){const view=filtered();$('#count').textContent=view.length;
  $('#stopTh').hidden=!isSetter();
  $('#rows').innerHTML=view.map(c=>`<tr><td class="vc-badges">${badge(c)}</td><td class="nowrap"><a class="row-action" href="detail.html?id=${c.id}">查看</a></td><td class="nowrap">${c.id}</td><td class="nowrap">${c.claimNo||'—'}</td><td class="nowrap">${c.user}<small class="vc-cell-sub">${c.dept||''}</small></td><td>${c.purpose}</td><td class="nowrap vc-mono">${c.card||'—'}</td><td class="nowrap vc-num">${vcMoney(c.amount)}</td><td class="nowrap vc-num">${vcMoney(spent(c))}</td><td class="nowrap">${c.start}～${c.end}</td>${isSetter()?`<td class="nowrap">${stopCell(c)}</td>`:''}</tr>`).join('');
  $('#mobileCards').innerHTML=view.map(c=>`<a class="mobile-claim-card" href="detail.html?id=${c.id}"><div class="mobile-claim-head"><span class="mobile-status s-${vcState(c)}">${VC_STATE_TEXT[vcState(c)]}</span><span>${c.id}</span></div><strong class="mobile-claim-no">${c.purpose}</strong><div class="mobile-company">${c.claimNo||''}</div><div class="mobile-claim-meta"><span>使用人：${c.user}</span><span>卡號：${c.card||'—'}</span><span class="full">期間：${c.start}～${c.end}</span><span class="full">已設定額度：${vcMoney(c.amount)}／實際消費累積：${vcMoney(spent(c))}</span></div><div class="mobile-claim-foot"><strong>${vcMoney(c.amount)}</strong><span>查看 <b aria-hidden="true">›</b></span></div></a>`).join('');
  $('#empty').hidden=!!view.length;$('#mobileEmpty').hidden=!!view.length}
$('#search').onclick=render;$('#keyword').addEventListener('keydown',e=>{if(e.key==='Enter')render()});
$('#clear').onclick=()=>{$$('#paneCards .filters input').forEach(x=>x.value='');$('#fCompany').value='';$('#fState').value='';$('#keywordType').value='all';render()};


/* ---------- 額度（VCM-021、VCM-030）：公司＋部門一張表，不分檢視角度 ---------- */
$('#qCompany').innerHTML='<option value="">全部</option>'+VC_COMPANIES.map(c=>`<option>${c.name}</option>`).join('');
const Q_DEF={from:'20260101',to:rd(vcToday())};
$('#qFrom').value=Q_DEF.from;$('#qTo').value=Q_DEF.to;
const fmtD=d=>d?`${d.slice(0,4)}/${d.slice(4,6)}/${d.slice(6,8)}`:'';
const pct=(a,b)=>b?Math.round(a/b*1000)/10:0;
const bar=(u,s)=>{const p=pct(u,s);return`<div class="vc-bar" title="${p}%"><span style="width:${Math.min(p,100)}%"${p>100?' class="over"':''}></span></div><small class="vc-bar-txt">${p}%</small>`};
function quotaData(){
  const co=$('#qCompany').value,f=rd($('#qFrom').value)||'00000000',t=rd($('#qTo').value)||'99999999';
  const inCards=cards.filter(c=>(!co||c.company===co)&&!['applying','failed'].includes(vcState(c))&&rd(c.start)<=t&&rd(c.end)>=f);
  const used=id=>VC_TX.filter(x=>x.card===id&&x.ok&&rd(x.at)>=f&&rd(x.at)<=t).reduce((a,x)=>a+x.twd,0);
  return{f,t,rows:inCards.map(c=>({c,set:c.amount,used:used(c.id)}))};
}
const groupBy=(rows,key)=>{const m=new Map();rows.forEach(r=>{const k=key(r.c);if(!m.has(k))m.set(k,[]);m.get(k).push(r)});return[...m].map(([k,rs])=>({k,rs,set:rs.reduce((a,r)=>a+r.set,0),used:rs.reduce((a,r)=>a+r.used,0)})).sort((a,b)=>b.set-a.set)};
function renderQuota(){
  const {f,t,rows}=quotaData();
  const S=rows.reduce((a,r)=>a+r.set,0),U=rows.reduce((a,r)=>a+r.used,0);
  $('#qSum').innerHTML=`<div><span>查詢區間</span><b>${fmtD(f)}～${fmtD(t)}</b></div><div><span>卡片數</span><b>${rows.length} 張</b></div><div><span>已設定額度</span><b>${vcMoney(S)}</b></div><div><span>實際消費累積</span><b>${vcMoney(U)}</b></div><div><span>使用率</span><b>${pct(U,S)}%</b></div>`;
  $('#qHead').innerHTML='<tr><th>公司／部門單位</th><th class="r">卡片數</th><th class="r">已設定額度</th><th class="r">實際消費累積</th><th>使用率</th></tr>';
  let body='',mob='';
  groupBy(rows,c=>c.company).forEach(g=>{
    body+=`<tr class="vc-subtotal"><td>${esc(g.k)}（小計）</td><td class="vc-num">${g.rs.length}</td><td class="vc-num">${vcMoney(g.set)}</td><td class="vc-num">${vcMoney(g.used)}</td><td class="nowrap">${bar(g.used,g.set)}</td></tr>`;
    const ds=groupBy(g.rs,c=>c.dept);
    ds.forEach(d=>{body+=`<tr><td class="vc-dept">${esc(d.k)}</td><td class="vc-num">${d.rs.length}</td><td class="vc-num">${vcMoney(d.set)}</td><td class="vc-num">${vcMoney(d.used)}</td><td class="nowrap">${bar(d.used,d.set)}</td></tr>`});
    mob+=`<div class="mobile-claim-card"><div class="mobile-claim-head"><strong>${esc(g.k)}</strong><span>${g.rs.length} 張</span></div><div class="mobile-claim-meta"><span>已設定：${vcMoney(g.set)}</span><span>已消費：${vcMoney(g.used)}</span>${ds.map(d=>`<span class="full">${esc(d.k)}：${vcMoney(d.used)}／${vcMoney(d.set)}（${pct(d.used,d.set)}%）</span>`).join('')}</div></div>`});
  $('#qRows').innerHTML=body;$('#qMobile').innerHTML=mob;$('#qEmpty').hidden=!!rows.length;
}
$('#qSearch').onclick=renderQuota;$('#qCompany').onchange=renderQuota;
$('#qClear').onclick=()=>{$('#qCompany').value='';$('#qFrom').value=Q_DEF.from;$('#qTo').value=Q_DEF.to;renderQuota()};

/* ---------- Tab 與權限 ---------- */
let tab='pending';
function setTab(t){tab=(!isSetter()&&t==='pending')?'cards':t;
  $('#tabPending').hidden=!isSetter();
  ['pending','cards','quota'].forEach(k=>{const b=$('#tab'+k[0].toUpperCase()+k.slice(1));b.classList.toggle('active',tab===k);b.setAttribute('aria-selected',tab===k)});

  $('#panePending').hidden=tab!=='pending';$('#paneCards').hidden=tab!=='cards';$('#paneQuota').hidden=tab!=='quota';$('#newBtn').hidden=!isSetter()||tab==='quota'}
function renderAll(){$('#cntPending').textContent=pendingList('todo').length;$('#cntCards').textContent=cards.length;renderPending();render();renderQuota()}
$$('.vc-tabs .tab').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
$('#role').value=role;
$('#role').onchange=e=>{role=e.target.value;try{sessionStorage.setItem(ROLE_KEY,role)}catch(_){}setTab('pending');renderAll()};
$$('[data-reset]').forEach(b=>b.onclick=()=>{vcReset();location.reload()});
setTab('pending');renderAll();
