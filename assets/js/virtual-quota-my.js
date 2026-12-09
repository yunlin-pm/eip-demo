/* 我的虛擬卡（額度版）：列表頁 my-list.html 與內容頁 my-card.html 共用
   列表：Tab「虛擬卡管理」（系統編號、卡片暱稱、虛擬卡號、目前額度、已使用額度、剩餘可用、卡號有效期間；
         查看完整卡號資訊（彈窗）、查看詳情）、「虛擬卡調整申請」（自己提出的額度申請）。
   內容：卡面＋查看完整卡片資料、剩餘可用額度、已使用額度／目前額度、卡號有效期間、卡片暱稱（可修改）、申請異動紀錄、刷卡紀錄。
   查看完整卡號：按下時才即時向銀行查詢（EIP 不保存），取得後 60 秒自動遮蔽，切換視窗也會遮蔽。 */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const isList=!!$('#cRows');
let db=vqLoad();
const SCN=[['示範員工A (D001)','一般使用中（兩張卡，其一已到期）'],['示範員工D (D004)','臨時調高中；另一張暫停使用'],['示範員工E (D005)','尚未有卡（申請已核准，等待執行）'],['示範員工C (D003)','卡片已註銷']];
const K='vqDemoMe';
let ME=(()=>{try{return sessionStorage.getItem(K)||SCN[0][0]}catch(e){return SCN[0][0]}})();
document.body.dataset.eipUser=ME;
const flash=(t,h)=>{$('#flash').innerHTML=h?`<p class="vc-msg ${t}">${h}</p>`:''};
const FORM='../virtual-quota-apply/detail.html?mode=new';
const order={active:0,paused:1,applying:2,expired:3,stopped:4};
const mine=()=>db.cards.filter(c=>c.user===ME).sort((a,b)=>order[vqState(a)]-order[vqState(b)]||b.issued.localeCompare(a.issued));
const nick=c=>c.nick?vqEsc(c.nick):'<span class="vc-dim">未命名</span>';
const period=c=>`${c.issued}～${c.validTo}`;

/* ---------- 卡面與「查看完整卡片資料」 ---------- */
const ICON={eye:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',eyeOff:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1"/></svg>',shield:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/></svg>',cal:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',tag:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>',pen:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',bolt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>'};
const groups=s=>s.replace(/(.{4})/g,'$1 ').trim();
function visual(c,show,off){
  const no=show?groups(c.card):groups(c.card.slice(0,6)+'••••••'+c.card.slice(-4));
  const exp=c.validTo.slice(5,7)+'/'+c.validTo.slice(2,4),cvv=String((Number(c.card.slice(-3))*7)%900+100);
  return`<div class="vc-card-visual vq-visual${off?' is-off':''}"><div class="vc-card-top"><span>公司虛擬信用卡</span><span class="vq-pill">網家跨境</span></div><div class="vc-card-no">${no}</div><div class="vc-card-bottom vq-cb"><span>有效期限<b>${show?exp:'••/••'}</b></span><span>安全碼 CVV<b>${show?cvv:'•••'}</b></span></div></div>`;
}
/* 查看流程：idle → loading（向銀行取得）→ show（60 秒）→ idle */
let phase='idle',left=0,timer=null,wait=null,viewCard=null,onChange=()=>{};
function stopView(){if(timer){clearInterval(timer);timer=null}if(wait){clearTimeout(wait);wait=null}phase='idle'}
function startView(c,cb){stopView();viewCard=c;onChange=cb;phase='loading';cb();
  wait=setTimeout(()=>{wait=null;phase='show';left=60;cb();timer=setInterval(()=>{left--;const el=$('#count');if(el)el.textContent=left;if(left<=0){stopView();cb()}},1000)},1400)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase!=='idle'){stopView();onChange()}});
function viewBlock(c){
  const on=vqState(c)==='active';
  let btn,hint;
  if(!on){btn=`<button class="btn vq-view-btn" type="button" disabled>${ICON.eye}無法查看卡片資料</button>`;hint=`${{expired:'卡片已到期',stopped:'卡片已註銷',applying:'卡片開卡中',paused:'卡片暫停使用中'}[vqState(c)]}，無法查看完整卡片資料。`}
  else if(phase==='loading'&&viewCard===c){btn=`<button class="btn vq-view-btn" type="button" disabled><span class="vq-spin"></span>正在向銀行取得卡片資料…</button>`;hint='卡號與安全碼由銀行即時提供，EIP 不保存。'}
  else if(phase==='show'&&viewCard===c){btn=`<button class="btn vq-view-btn is-hide" type="button" data-hide>${ICON.eyeOff}立即遮蔽</button>`;hint=`剩餘 <b id="count">${left}</b> 秒後自動遮蔽；切換到其他視窗也會遮蔽。`}
  else{btn=`<button class="btn primary vq-view-btn" type="button" data-view="${c.id}">${ICON.eye}查看完整卡片資料</button>`;hint='按下後即時向銀行取得卡片資料，每次查看 60 秒後自動遮蔽。'}
  return`${visual(c,phase==='show'&&viewCard===c,!on)}${btn}<p class="vq-view-hint">${ICON.shield}<span>${hint}</span></p>`;
}
function bindView(c,re){$$('[data-view]').forEach(b=>b.onclick=()=>startView(c,re));$$('[data-hide]').forEach(b=>b.onclick=()=>{stopView();re()})}

/* ---------- 畫面情境 ---------- */
$('#mode').innerHTML=SCN.map(s=>`<option value="${s[0]}">${s[0].split(' ')[0]}：${s[1]}</option>`).join('');
$('#mode').value=ME;
$('#mode').onchange=e=>{try{sessionStorage.setItem(K,e.target.value)}catch(_){}location.href='my-list.html'};
$$('[data-close]').forEach(b=>b.onclick=()=>{stopView();b.closest('.decision-modal').hidden=true});

if(isList){
  /* ---------- 列表頁 ---------- */
  const apps=()=>db.apps.filter(a=>a.applicant===ME).sort((a,b)=>b.submitted.localeCompare(a.submitted));
  function renderCards(){
    const cs=mine();$('#cCount').textContent=cs.length;
    $('#cRows').innerHTML=cs.map(c=>{const on=vqState(c)==='active';return`<tr><td class="nowrap">${vqBadge(c)}</td><td class="nowrap">${c.id}</td><td class="wrap">${nick(c)}</td><td class="nowrap vc-mono">${vqLast4(c.card)}</td><td class="nowrap"><a class="row-action" href="my-card.html?id=${c.id}">查看</a></td><td class="vc-num"><b>${vqMoney(c.limit)}</b></td><td class="nowrap">${c.validTo}</td><td class="vc-num">${vqTempOn(c)?`<b>${vqMoney(c.temp.amount)}</b>`:'—'}</td><td class="nowrap">${vqTempOn(c)?`${c.temp.start}～${c.temp.end}`:'—'}</td><td class="vc-num">${on?vqMoney(vqEff(c)):'—'}</td><td class="vc-num">${on?vqMoney(c.spent):'—'}</td><td class="vc-num">${on?vqMoney(vqAvail(c)):'—'}</td></tr>`}).join('');
    $('#cMobile').innerHTML=cs.map(c=>{const on=vqState(c)==='active';return`<div class="mobile-claim-card"><div class="mobile-claim-head">${vqBadge(c)}<span>${c.id}</span></div><strong class="mobile-claim-no">${nick(c)}</strong><div class="mobile-claim-meta"><span class="full">卡號末 4 碼：${vqLast4(c.card)}</span><span>目前額度：${vqMoney(vqEff(c))}</span><span>剩餘可用：${on?vqMoney(vqAvail(c)):'—'}</span><span class="full">有效期限：${c.validTo}</span></div><div class="mobile-claim-foot"><a class="btn primary compact" href="my-card.html?id=${c.id}">查看詳情</a></div></div>`}).join('');
    $('#cEmpty').textContent='您目前沒有虛擬卡。如已申請，完成後會寄信通知您。';
    $('#cEmpty').hidden=!!cs.length;
  }
  $$('[data-reset]').forEach(b=>b.onclick=()=>{vqReset();location.reload()});
  renderCards();
}else{
  /* ---------- 內容頁 ---------- */
  const cs=mine(),c=cs.find(x=>x.id===new URLSearchParams(location.search).get('id'))||cs[0];
  if(!c){$('#body').innerHTML='<section class="panel vq-empty"><h2>您目前沒有虛擬卡</h2><p class="vc-dim">請回到列表查看申請狀態。</p></section>';$('#crumbLast').textContent='—'}
  else{
    $('#crumbLast').textContent=c.nick||c.id;
    const apps=db.apps.filter(a=>a.card===c.id).sort((a,b)=>b.submitted.localeCompare(a.submitted));
    const tx=db.tx.filter(t=>t.card===c.id).sort((a,b)=>b.at.localeCompare(a.at));
    /* 消費入帳明細（入帳後）：勾選未請款的明細前往請款 */
    const posts=vqPosts(db).filter(p=>p.card===c.id).sort((a,b)=>b.posted.localeCompare(a.posted)||a.kind.localeCompare(b.kind));
    let pfSel=[];const sel=new Set();
    let curTab='tx';
    /* 查詢日期區間：預設近 3 個月（今天往前 3 個月～今天） */
    const iso=s=>s.replace(/\//g,'-'),ymd=s=>s.slice(0,10).replace(/\//g,'-');
    const m3=()=>{const d=new Date();d.setMonth(d.getMonth()-3);return iso(vqFmt(d))};
    let qFrom=m3(),qTo=iso(vqToday());
    function render(){
      const inR=d=>(!qFrom||ymd(d)>=qFrom)&&(!qTo||ymd(d)<=qTo);
      const postF=posts.filter(p=>inR(p.posted)&&vqClaimMatch(p,pfSel));[...sel].forEach(id=>{if(!postF.some(p=>p.id===id&&vqClaimSt(p)==='none'))sel.delete(id)});
      const selSum=posts.filter(p=>sel.has(p.id)).reduce((s,p)=>s+p.twd,0);
      const txF=tx.filter(t=>inR(t.at)),appsF=apps.filter(a=>inR(a.submitted)),logF=(c.log||[]).filter(l=>inR(l[0])).slice().sort((x,y)=>y[0].localeCompare(x[0]));
      const on=vqState(c)==='active',eff=vqEff(c),p=eff?Math.min(100,Math.round(c.spent/eff*100)):0;
      $('#body').innerHTML=`<section class="panel"><h2><span>${nick(c)}<span class="vc-title-id">（${c.id}）</span></span>${vqBadge(c)}</h2>
      ${vqState(c)==='paused'&&c.pause?`<div class="vq-info-pause vq-my-stop">暫停使用：${c.pause.at}　原因：${vqEsc(c.pause.reason)}${c.pause.note?`（${vqEsc(c.pause.note)}）`:''}<br>暫停期間所有交易（含定期扣款）都會被拒絕；恢復使用後會寄信通知您。</div>`:''}${c.stop?`<div class="vq-info-stop vq-my-stop">註銷：${c.stop.at}　${vqEsc(c.stop.by)}：${vqEsc(c.stop.reason)}${c.stop.note?`（${vqEsc(c.stop.note)}）`:''}</div>`:''}<div class="vq-detail"><div class="vq-left">${viewBlock(c)}</div>
      <div class="vq-right">
        ${on?`        <div class="vq-avail-head"><span>剩餘可用額度</span></div>
        <div class="vq-avail-row"><b class="vq-big">${on?vqMoney(vqAvail(c)):'—'}</b>${on?`<span class="vq-used">已使用 ${p}%</span>`:''}</div>
        ${on?`<div class="vq-meter"><i class="${p>=80?'hi':''}" style="width:${p}%"></i></div>`:''}
        <div class="vq-split"><span>已使用額度：${on?vqMoney(c.spent):'—'}</span><span>目前額度：${vqMoney(eff)}${on?(vqTempOn(c)?' <em class="vq-temp-tag">臨時額度</em>':' <em class="vq-type">一般額度</em>'):''}</span></div>`:''}
        <div class="vq-line">${ICON.shield}<span class="vq-l">一般額度</span><span class="vq-r"><b>${vqMoney(c.limit)}</b></span></div>
        <div class="vq-line">${ICON.bolt}<span class="vq-l">臨時額度</span><span class="vq-r vq-r-stack">${c.temp?`<b>${vqMoney(c.temp.amount)}</b><small>${c.temp.start}～${c.temp.end}</small>`:'—'}</span></div>
        <div class="vq-line">${ICON.tag}<span class="vq-l">卡片暱稱</span><span class="vq-r">${nick(c)}<button class="vq-icon-btn" type="button" id="nickBtn" aria-label="修改卡片暱稱">${ICON.pen}修改</button></span></div>
        <div class="vq-line">${ICON.cal}<span class="vq-l">卡號有效期間</span><span class="vq-r"><b>${c.issued} ～ ${c.validTo}</b></span></div>
      </div></div></section>
      <section class="panel vq-tabpanel"><div class="tabs vc-tabs vq-subtabs" role="tablist"><button class="tab${curTab==='tx'?' active':''}" data-sub="tx" type="button" role="tab" aria-selected="${curTab==='tx'}">刷卡紀錄</button><button class="tab${curTab==='post'?' active':''}" data-sub="post" type="button" role="tab" aria-selected="${curTab==='post'}">消費入帳明細</button><button class="tab${curTab==='apps'?' active':''}" data-sub="apps" type="button" role="tab" aria-selected="${curTab==='apps'}">申請異動紀錄</button><button class="tab${curTab==='log'?' active':''}" data-sub="log" type="button" role="tab" aria-selected="${curTab==='log'}">實際異動紀錄</button></div><div class="vq-range"><label for="rFrom">${curTab==='tx'?'交易日期':curTab==='post'?'入帳日期':curTab==='apps'?'送出日期':'異動日期'}</label><div class="vq-range-in"><input class="control" type="date" id="rFrom" value="${qFrom}"><span>～</span><input class="control" type="date" id="rTo" value="${qTo}"></div>${curTab==='post'?`<label>單據狀態</label>${vqClaimMS('pfMs',pfSel)}`:''}<button class="btn primary" type="button" id="rSearch">查詢</button></div><div ${curTab==='tx'?'':'hidden'}><p class="vq-post-note">${VQ_TX_NOTE}</p><p class="vq-count">共 <b>${txF.length}</b> 筆</p><div class="vc-table-wrap"><table class="vc-table"><thead><tr><th>交易時間</th><th>結果</th><th>授權碼</th><th>商店</th><th>交易國別</th><th>原始金額</th><th>台幣金額</th></tr></thead><tbody>${txF.map(t=>`<tr><td class="nowrap">${t.at}</td><td class="nowrap">${vqTxResult(t)}</td><td class="nowrap vc-mono">${t.code||'—'}</td><td>${vqEsc(t.merchant)}</td><td class="nowrap">${vqCtry(t.ctry)}</td><td class="vc-num">${t.cur} ${vqNum(t.orig)}</td><td class="vc-num">${vqMoney(t.twd)}</td></tr>`).join('')||'<tr><td colspan="7" class="vc-dim">查詢區間內沒有刷卡紀錄</td></tr>'}</tbody></table></div></div><div ${curTab==='post'?'':'hidden'}><p class="vq-post-note">刷卡紀錄為刷卡當下的即時授權；消費入帳明細為銀行<b>已入帳</b>的金額（國外交易約 2～5 天入帳），請款時依此勾選。國外交易手續費、刷退請與原交易一起請款。</p><div class="vq-postbar"><span class="vq-count" style="margin:0">共 <b>${postF.length}</b> 筆</span><div class="vc-inline"><span class="vq-postsum">已勾選 ${sel.size} 筆，合計 <b>${vqTwd(selSum)}</b></span><button class="btn primary" id="goClaim" type="button"${sel.size?'':' disabled'}>勾選明細前往請款</button></div></div><div class="vc-table-wrap"><table class="vc-table"><thead><tr><th style="width:36px"><input type="checkbox" id="pAll" aria-label="全選未請款"${postF.some(p=>vqClaimSt(p)==='none')&&postF.filter(p=>vqClaimSt(p)==='none').every(p=>sel.has(p.id))?' checked':''}></th><th>入帳日</th><th>交易日</th><th>商店</th><th>類型</th><th class="vc-num">消費地金額</th><th class="vc-num">台幣金額</th><th>單據狀態</th><th>請款單號</th></tr></thead><tbody>${postF.map(p=>{const st=vqClaimSt(p);return`<tr><td>${st==='none'?`<input type="checkbox" data-post="${p.id}"${sel.has(p.id)?' checked':''} aria-label="勾選">`:''}</td><td class="nowrap">${p.posted}</td><td class="nowrap">${p.txDate}</td><td>${vqEsc(p.merchant)}</td><td class="nowrap">${vqKindTag(p)}</td><td class="vc-num nowrap">${vqOrig(p)}</td><td class="vc-num nowrap${p.twd<0?' vq-neg':''}">${vqTwd(p.twd)}</td><td class="nowrap">${vqClaimStCell(p)}</td><td class="nowrap">${vqClaimCell(p)}</td></tr>`}).join('')||'<tr><td colspan="9" class="vc-dim">查詢區間內沒有消費入帳明細</td></tr>'}</tbody></table></div></div><div ${curTab==='apps'?'':'hidden'}><p class="vq-count">共 <b>${appsF.length}</b> 筆</p><div class="vc-table-wrap"><table class="vc-table"><thead><tr><th>申請單號</th><th>送出日</th><th>申請類型</th><th>申請內容</th><th>實際設定</th><th>執行狀態</th></tr></thead><tbody>${appsF.map(a=>`<tr><td class="nowrap"><a class="row-action" href="../virtual-quota-apply/detail.html?mode=view&no=${a.no}">${a.no}</a></td><td class="nowrap">${a.submitted}</td><td>${vqTypes(a)}</td><td class="wrap">${vqReqText(a)}</td><td class="wrap">${a.exec==='done'||a.exec==='reject'?vqResultText(a):'—'}</td><td>${vqExecBadge(a)}</td></tr>`).join('')||'<tr><td colspan="6" class="vc-dim">查詢區間內沒有申請紀錄</td></tr>'}</tbody></table></div></div><div ${curTab==='log'?'':'hidden'}><p class="vq-count">共 <b>${logF.length}</b> 筆</p><div class="vc-table-wrap"><table class="vc-table"><thead><tr><th>時間</th><th>異動</th><th>內容</th><th>調整依據</th><th>處理人</th></tr></thead><tbody>${logF.map(l=>`<tr><td class="nowrap">${l[0]}</td><td class="nowrap">${vqEsc(l[1])}</td><td class="wrap">${vqEsc(l[3])}</td><td class="nowrap">${vqLogBasis(l,n=>`../virtual-quota-apply/detail.html?mode=view&no=${n}`)}</td><td class="nowrap">${vqEsc(l[2])}</td></tr>`).join('')||'<tr><td colspan="5" class="vc-dim">查詢區間內沒有實際異動紀錄</td></tr>'}</tbody></table></div></div></section>`;
      bindView(c,render);vqClaimMSBind('pfMs');
      $$('[data-post]').forEach(x=>x.onchange=()=>{x.checked?sel.add(x.dataset.post):sel.delete(x.dataset.post);render()});
      $('#pAll').onchange=e=>{postF.filter(p=>vqClaimSt(p)==='none').forEach(p=>e.target.checked?sel.add(p.id):sel.delete(p.id));render()};
      $('#goClaim').onclick=()=>{if(!sel.size)return;location.href=`../forms/claim-detail.html?mode=new&vqCard=${c.id}&vqPosts=${[...sel].join(',')}`};
      $$('[data-sub]').forEach(b=>b.onclick=()=>{curTab=b.dataset.sub;render()});
      $('#rSearch').onclick=()=>{const f=$('#rFrom').value,t=$('#rTo').value;if(f&&t&&f>t){flash('err','起日不可晚於迄日');return}flash('','');qFrom=f;qTo=t;if($('#pfMs'))pfSel=vqClaimMSVal('pfMs');render()};
      $('#nickBtn').onclick=()=>{$('#nickInput').value=c.nick||'';$('#nickErr').innerHTML='';$('#nickModal').hidden=false;$('#nickInput').focus()};
    }
    $('#nickOk').onclick=()=>{const v=$('#nickInput').value.trim();if(!v){$('#nickErr').innerHTML='<p class="vc-msg err">請輸入卡片暱稱</p>';return}
      c.nick=v;vqSave(db);$('#nickModal').hidden=true;$('#crumbLast').textContent=v;render();flash('ok','已更新卡片暱稱。')};
    render();
  }
}
}
