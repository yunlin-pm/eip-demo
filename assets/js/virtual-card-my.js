/* 我的虛擬卡（Demo）：申請人端（VCM-020）。清單只列出登入者為使用人的卡；卡片頁可由通知信連結直接開啟。
   卡片頁：查看期限內可多次查看完整卡號、效期、CVV（60 秒自動遮回、切換視窗立即遮回）；期限過後只顯示遮罩卡號；
   顯示這張卡的刷卡紀錄；已發卡時提示「如需停卡請直接聯絡設定者」（不提供線上申請停卡）。完整卡號與 CVV 不寫入任何紀錄。 */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ME=document.body.dataset.eipUser||'示範員工A (D001)';
let cards=vcLoad();
const esc=s=>String(s??'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
/* 只列出已發卡（含之後的停卡處理中、已停卡、已到期）的卡；申請中、申請失敗不列出。依發卡日期由新到舊。 */
const LISTED=['issued','stopping','stopped','expired'];
/* 列表公司超過 6 字、用途超過 20 字截斷加「…」，滑鼠移上顯示全文（MVC-014） */
const short=(s,n=10)=>{const a=[...String(s||'')];return a.length>n?a.slice(0,n).join('')+'…':a.join('')};
const issueDate=c=>(c.issued||'').slice(0,10);
const mine=cards.filter(c=>c.user===ME&&LISTED.includes(vcState(c))).sort((a,b)=>(b.issued||'').localeCompare(a.issued||''));
const myStatus=c=>{const st=vcState(c);return['cvv','deliverError'].includes(st)?'申請中':VC_STATE_TEXT[st]};
const myStatusKey=c=>{const st=vcState(c);return['cvv','deliverError'].includes(st)?'applying':st};

/* ---------- 清單 ---------- */
if($('#rows')){
  $('#fCompany').innerHTML='<option value="">全部</option>'+VC_COMPANIES.map(c=>`<option>${c.name}</option>`).join('');
  const match=(c,st)=>!st||myStatusKey(c)===st;
  function render(){
    const co=$('#fCompany').value,st=$('#fState').value,kw=$('#fKeyword').value.trim().toLowerCase(),kt=$('#fKeyType').value,list=mine.filter(c=>(!co||c.company===co)&&match(c,st)&&(!kw||String(c[kt]||'').toLowerCase().includes(kw)));
    $('#count').textContent=list.length;
    $('#rows').innerHTML=list.map(c=>`<tr><td><span class="vc-status s-${myStatusKey(c)}">${myStatus(c)}</span></td><td><a class="row-action" href="my-card.html?id=${c.id}">查看</a></td><td class="nowrap">${c.id}</td><td class="nowrap">${c.claimNo||'—'}</td><td class="vc-co" title="${esc(c.company)}">${esc(short(c.company,6))}</td><td class="vc-purpose" title="${esc(c.purpose)}">${esc(short(c.purpose,20))}</td><td class="vc-mono">${c.card||'—'}</td><td class="vc-num">${vcMoney(c.amount)}</td><td class="vc-period"><span>${c.start}～</span><span>${c.end}</span></td><td class="nowrap">${issueDate(c)||'—'}</td></tr>`).join('');
    $('#mobileCards').innerHTML=list.map(c=>`<a class="mobile-claim-card" href="my-card.html?id=${c.id}"><div class="mobile-claim-head"><span class="mobile-status s-${myStatusKey(c)}">${myStatus(c)}</span><span>${c.card?'末 4 碼 '+c.card.slice(-4):''}</span></div><strong class="mobile-claim-no">${esc(c.purpose)}</strong><div class="mobile-claim-meta"><span class="full">虛擬卡編號：${c.id}</span><span class="full">請款單號：${c.claimNo||'—'}</span><span class="full">公司：${esc(c.company)}</span><span>額度：${vcMoney(c.amount)}</span><span class="full">期間：${c.start}～${c.end}</span><span class="full">發卡日期：${issueDate(c)||'—'}</span></div><div class="mobile-claim-foot"><strong></strong><span>查看 <b aria-hidden="true">›</b></span></div></a>`).join('');
    const empty=(co||st||kw)?'查無符合條件的虛擬卡':'目前沒有您使用中的虛擬卡';
    $('#empty').textContent=empty;$('#mobileEmpty').textContent=empty;
    $('#empty').hidden=!!list.length;$('#mobileEmpty').hidden=!!list.length;
  }
  $('#search').onclick=render;$('#fState').onchange=render;$('#fCompany').onchange=render;
  $('#fKeyword').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();render()}});
  $('#clear').onclick=()=>{$('#fCompany').value='';$('#fState').value='';$('#fKeyType').value='claimNo';$('#fKeyword').value='';render()};
  render();
}

/* ---------- 卡片頁 ---------- */
if($('#reveal')){
  const params=new URLSearchParams(location.search);
  let card=cards.find(c=>c.id===params.get('id'))||mine[0];
  const other=card.user!==ME?card:cards.find(c=>c.user!==ME);
  /* 畫面情境：依狀態各列一種（不列單號、用途）；同一情境取列表上第一張 */
  const scene=c=>{const st=vcState(c);if(st!=='issued')return myStatus(c);return vcCanView(c)?'已發卡（可查看）':'已發卡（已清除）'};
  const scenes=[];mine.forEach(c=>{if(!scenes.some(x=>scene(x)===scene(c)))scenes.push(c)});
  const ORDER=['已發卡（可查看）','已發卡（已清除）','停卡處理中','已停卡','已到期'];scenes.sort((x,y)=>ORDER.indexOf(scene(x))-ORDER.indexOf(scene(y)));
  const cur=card.user===ME&&!scenes.some(x=>scene(x)===scene(card));
  $('#mode').innerHTML=scenes.map(c=>`<option value="${c.id}">${scene(c)}</option>`).join('')+(cur?`<option value="${card.id}">${scene(card)}</option>`:'')+(other?`<option value="${other.id}">他人的卡（無權限）</option>`:'');
  const opt=id=>[...$('#mode').options].some(o=>o.value===id);
  $('#mode').value=opt(card.id)?card.id:(scenes.find(x=>scene(x)===scene(card))||{}).id||'';
$('#mode').onchange=e=>{location.href=`my-card.html?id=${e.target.value}`};
  const row=(l,v)=>`<div class="field"><span class="label">${l}</span><div class="vc-val">${v}</div></div>`;
  const msg=(t,h)=>`<p class="vc-msg ${t}">${h}</p>`;
  let timer=null,left=0;
  const exp=c=>c.expiry?`${c.expiry.slice(5,7)}/${c.expiry.slice(2,4)}`:'—';
  const groups=s=>s.replace(/(.{4})/g,'$1 ').trim();
  function visual(show,off){
    const no=show?groups(vcFakeFull(card)):groups((card.card||'****************').replace(/\*/g,'•'));
    return`<div class="vc-card-visual${off?' is-off':''}"><div class="vc-card-top"><span>公司虛擬信用卡</span><span>${esc(card.company.slice(0,4))}</span></div><div class="vc-card-no">${no}</div><div class="vc-card-bottom"><span>有效期限<b>${show?exp(card):'••/••'}</b></span><span>安全碼 CVV<b>${show?vcFakeCvv(card):'•••'}</b></span></div></div>`}
  function mask(){if(timer){clearInterval(timer);timer=null}renderReveal()}
  function reveal(){
    if(!card.firstView){card.firstView=vcNow();const d3=vcAddDays(vcToday(),VC_SETTINGS.afterViewDays);if(!card.viewUntil||d3<card.viewUntil)card.viewUntil=d3;(card.log=card.log||[]).push([vcNow(),'使用人首次查看',ME,`查看期限改為 ${card.viewUntil}（首次查看後 3 天）`]);vcSave(cards)}
    left=60;renderReveal(true);
    timer=setInterval(()=>{left--;const el=$('#count');if(el)el.textContent=left+' 秒';if(left<=0)mask()},1000);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)mask()});
  const ICON={
    shield:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
    eye:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
    clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    alert:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>',
    lock:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'};
  const head=(icon,title,text,tone='')=>`<div class="vc-side-head ${tone}">${ICON[icon]}<b>${title}</b></div>${text?`<p class="vc-side-text">${text}</p>`:''}`;
  const deadline=(note,past)=>`<div class="vc-deadline"><span class="vc-deadline-label">卡片資料查看期限</span><strong class="vc-deadline-date${past?' is-past':''}">${card.viewUntil||'—'}${past?'（已屆滿）':''}</strong><small>${note}</small></div>`;
  const CLEAR_NOTE='期限屆滿後，系統將自動清除完整卡片資料。';
  function renderReveal(show){
    const st=vcState(card),v=vcView(card);let side='',off=false;
    if(['applying','cvv','deliverError'].includes(st)){off=true;side=head('clock','卡片準備中','銀行開卡並取得安全碼後，系統會寄信通知您。')}
    else if(st==='failed'){off=true;side=head('alert','申請未成功','此卡申請未成功，虛擬卡設定者會再與您聯繫。','is-err')}
    else if(st==='expired'){off=true;side=head('clock','卡片已到期',`已超過終止日 ${card.end}，銀行端已自動失效，不需停卡。`)}
    else if(st==='stopping'){off=true;side=head('clock','停卡處理中','虛擬卡設定者已送出停卡，正在等待銀行確認，請勿再使用此卡。','is-warn')}
    else if(st==='stopped'){off=true;side=head('lock','此卡已停卡','銀行已刪除此卡，無法再使用。')}
    else if(v.key==='cleared'){side=head('lock','完整卡片資料已清除','如需再次查看，請聯絡虛擬卡設定者重新交付。','is-warn')+deadline('查看期限已屆滿，系統已清除完整卡片資料。',true)}
    else if(show){side=head('eye','卡片資料顯示中','時間到或切換到其他視窗時，會自動遮蔽。')+`<button class="btn vc-side-btn" id="hideBtn" type="button">${ICON.eyeOff}立即遮蔽</button><p class="vc-side-help">剩餘 <b class="vc-count" id="count">${left} 秒</b>後自動遮蔽。</p>`+deadline('期限內可重複查看，重看不延長期限。'+CLEAR_NOTE)}
    else{side=head('shield','卡片資料安全保護','請於需要綁定付款時再查看完整卡片資料。')+`<button class="btn primary vc-side-btn" id="showBtn" type="button">${ICON.eye}查看完整卡片資料</button><p class="vc-side-help">每次查看後，將於 60 秒後自動遮蔽。</p>`+deadline((card.firstView?'期限內可重複查看，重看不延長期限。':'首次查看後，查看期限將縮短為 3 天。')+CLEAR_NOTE)}
    $('#reveal').innerHTML=`<div class="vc-reveal">${visual(!!show,off)}<div class="vc-reveal-side">${side}</div></div>`;
    if($('#showBtn'))$('#showBtn').onclick=reveal;
    if($('#hideBtn'))$('#hideBtn').onclick=mask;
  }
  function render(){
    if(card.user!==ME){$('#cardArea').hidden=true;$('#denyArea').hidden=false;$('#crumbLast').textContent='無法查看';$('#actions').innerHTML='';return}
    const st=vcState(card);
    $('#crumbLast').textContent=card.id;$('#title').innerHTML=`虛擬卡資訊<span class="vc-title-id">（${card.id}）</span>`;$('#badge').innerHTML=`<span class="vc-status s-${myStatusKey(card)}">${myStatus(card)}</span>`;
    renderReveal(false);
    $('#infoRows').innerHTML=row('卡號',`<span class="vc-mono">${card.card||'—'}</span>`)+row('額度',vcMoney(card.amount))+row('使用期間',`${card.start}～${card.end}<small class="vc-sub">到期後自動失效，不需停卡</small>`)+row('發卡日期',issueDate(card)||'—')+row('公司',esc(card.company))+row('對應請款單',card.claimNo||'—')+row('用途',esc(card.purpose));
    const tx=VC_TX.filter(t=>t.card===card.id);
    $('#txRows').innerHTML=tx.length?tx.map(t=>`<tr><td class="nowrap">${t.at}</td><td class="nowrap">${t.ok?'<span class="vc-ok">成功</span>':'<span class="vc-error">被拒絕</span>'}</td><td>${esc(t.merchant)}${t.note?`<small class="vc-sub">${esc(t.note)}</small>`:''}</td><td class="nowrap">${t.cur} ${vcNum(t.orig)}</td><td class="nowrap vc-num">${vcMoney(t.twd)}</td></tr>`).join(''):'<tr><td colspan="5" class="vc-dim">尚無刷卡紀錄</td></tr>';
    $('#flash').innerHTML='';
    $('#actions').innerHTML=st==='issued'?'<span class="vc-dim">如需停卡，請直接聯絡虛擬卡設定者。</span>':'';
  }
  render();
}
