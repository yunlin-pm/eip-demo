/* 請款單 × 公司虛擬信用卡（額度版）消費入帳明細
   付款方式選「公司虛擬信用卡」時：選卡號 → 勾選要請款的「消費入帳明細」（銀行已入帳） → 請款明細合計須等於勾選合計。
   送出後明細綁定請款單號，狀態改為「請款中」；核准後為「已請款」。
   Demo 資料與「我的虛擬卡（額度版）」共用（sessionStorage）。 */
(function(){
  if(typeof vqLoad!=='function')return;
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  const ME='示範員工A (D001)',NEW_NO='CBS-FRE-2026-00140';
  const Q=new URLSearchParams(location.search);
  let db=vqLoad();const posts=vqPosts(db);
  const pay=$('#payMethod'),cardSel=$('#vcCard'),role=$('#roleSelect'),total=$('#claimTotal'),rows=$('#detailRows');
  if(!pay||!cardSel||!total||!rows)return;
  const viewNo=Q.get('vqClaim');           /* 從消費入帳明細的請款單號進入：唯讀顯示該單綁定的明細 */
  const myNo=viewNo||NEW_NO;
  const editable=()=>!viewNo&&['new','edit','returned-finance','returned-full'].includes(role.value);
  const sel=new Set();

  /* 樣式（請款單頁未載入虛擬卡 CSS） */
  document.head.insertAdjacentHTML('beforeend',`<style>
  .vqc-box{margin:0}
  .vqc-note{margin:0 0 8px;color:#667085;font-size:13px;line-height:1.6}
  .vqc-table{width:100%;border-collapse:collapse;font-size:14px}.vqc-table th,.vqc-table td{padding:7px 8px;border-bottom:1px solid #e4e7ec;text-align:left;white-space:nowrap}
  .vqc-table th{background:#f8f9fb;font-weight:600;color:#344054}.vqc-table td.r,.vqc-table th.r{text-align:right}.vqc-table td.m{white-space:normal}
  .vqc-wrap{overflow-x:auto;border:1px solid #e4e7ec;border-radius:8px}
  .vqc-kind{display:inline-block;padding:0 6px;border-radius:4px;font-size:12px;background:#f2f4f7;color:#475467}.vqc-kind.refund{background:#fdecee;color:#9b1c2c}
  .vqc-neg{color:#b42318}
  .vqc-foot{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:8px}
  .vqc-sum{font-size:14px;color:#344054}.vqc-sum b{color:#b42318;font-size:18px;margin:0 2px}
  .vqc-msg{margin-top:8px;padding:8px 12px;border-radius:6px;font-size:14px}.vqc-msg.ok{background:#e7f6ec;color:#1b6e3a}.vqc-msg.err{background:#fdecee;color:#9b1c2c}.vqc-msg.warn{background:#fff4e5;color:#8a4b00}
  .vqc-empty{padding:14px;color:#667085;text-align:center}
  .vqc-none{padding:12px 14px;border:1px dashed #d0d5dd;border-radius:8px;color:#667085;background:#fafbfc}
  .vqc-actions{display:flex;align-items:center;gap:10px;margin-top:10px}.vqc-hint{color:#98a2b3;font-size:13px}
  .vqc-table td.c,.vqc-table th.c{text-align:center;width:56px}
  .vqc-pick{max-width:860px;width:calc(100vw - 40px)}.vqc-pick-sub{padding:0 20px 8px;color:#667085;font-size:13px}.vqc-pick-body{max-height:60vh;overflow:auto}
  .vqc-red{color:#b42318}
  </style>`);

  /* 卡號：申請人（使用人）的所有卡，含已到期、已註銷、暫停使用（發票可能較晚收到） */
  /* 使用人：預設申請人；可選同部門人員代為請款。卡號只列此使用人的卡（含已到期、已註銷、暫停使用，發票可能較晚收到） */
  const sameUnit=Object.keys(VQ_EMP).filter(u=>VQ_EMP[u]===VQ_EMP[ME]);
  const userSel=document.createElement('select');userSel.className='control';userSel.id='vcUser';
  const userBox=document.createElement('div');userBox.innerHTML='<label class="label req" for="vcUser">使用人</label>';userBox.appendChild(userSel);
  userBox.insertAdjacentHTML('beforeend','<div class="help">預設為申請人；可選擇與申請人同部門的人員，代為請款。</div>');
  cardSel.parentElement.before(userBox);
  let uid=ME;
  const cards=()=>db.cards.filter(c=>c.user===uid);
  const fillCards=()=>{const C=cards();cardSel.innerHTML='<option value="" disabled>請選擇卡號</option>'+C.map(c=>{const st=vqState(c);return`<option value="${c.id}">${vqMask(c.card)}｜${vqEsc(c.nick||c.id)}（${st==='active'?'有效至 '+c.validTo:VQ_CARD_STATE[st]}）</option>`}).join('');cardSel.value=C.length===1?C[0].id:''};
  const fillUsers=extra=>{const U=[...new Set(sameUnit.concat(extra?[extra]:[]))];userSel.innerHTML=U.map(u=>`<option value="${vqEsc(u)}">${vqEsc(u)}${u===ME?'（申請人）':''}</option>`).join('');userSel.value=uid};
  const help=cardSel.parentElement.querySelector('.help');if(help)help.textContent='只列出上方使用人的公司虛擬信用卡，含已到期、已註銷、暫停使用的卡（發票可能較晚收到）；只有一張卡時系統自動帶入。';
  /* 消費入帳明細放在主欄「請款明細」上方（付款資料欄較窄）；僅付款方式為公司虛擬信用卡時顯示 */
  const panel=document.createElement('section');panel.className='panel vcard-only vqc-panel';panel.innerHTML='<h2>虛擬卡消費入帳明細</h2><div class="body"><div class="vqc-box" id="vqcBox"></div></div>';
  const detailPanel=rows.closest('.panel');detailPanel.parentNode.insertBefore(panel,detailPanel);
  const box=panel.querySelector('#vqcBox');

  /* 進入方式：我的虛擬卡「勾選明細前往請款」或請款單號連結 */
  const pre=(Q.get('vqPosts')||'').split(',').filter(Boolean);
  let cid=Q.get('vqCard')||'';
  if(viewNo){const b=posts.filter(p=>p.claimNo===viewNo);if(b.length){cid=b[0].card;b.forEach(p=>sel.add(p.id))}}
  pre.forEach(id=>{const p=posts.find(x=>x.id===id);if(p&&vqClaimSt(p)==='none'){sel.add(id);cid=p.card}});
  if(viewNo||pre.length||cid){pay.value='vcard';pay.dispatchEvent(new Event('change'))}
  { const c0=db.cards.find(c=>c.id===cid);if(c0)uid=c0.user;
    fillUsers(uid);fillCards();if(cid)cardSel.value=cid; }  /* 卡號預設空值；只有一張卡或從我的虛擬卡帶入時才有值 */

  const claimAmt=()=>Number(total.dataset.amount||0);
  const list=()=>posts.filter(p=>p.card===cardSel.value&&(vqClaimSt(p)==='none'||p.claimNo===myNo)).sort((a,b)=>a.posted.localeCompare(b.posted)||a.kind.localeCompare(b.kind));
  const selSum=()=>posts.filter(p=>sel.has(p.id)).reduce((s,p)=>s+p.twd,0);
  let msg='';
  const row=(p,act)=>`<tr><td>${p.posted}</td><td>${p.txDate}</td><td class="m">${vqEsc(p.merchant)}</td><td>${VQ_POST_KIND[p.kind]}</td><td class="r">${vqOrig(p)}</td><td class="r${p.twd<0?' vqc-neg':''}">${vqTwd(p.twd)}</td>${act}</tr>`;
  const HEAD='<th>入帳日</th><th>交易日</th><th>商店</th><th>類型</th><th class="r">消費地金額</th><th class="r">台幣金額</th>';
  function render(){
    userSel.disabled=!editable();
    const ed=editable(),S=selSum(),A=claimAmt(),n=sel.size;
    const P=posts.filter(p=>sel.has(p.id)).sort((a,b)=>a.posted.localeCompare(b.posted)||a.kind.localeCompare(b.kind));
    const diff=n&&S!==A;
    box.innerHTML=`<p class="vqc-note"><b style="color:#c23b3b">*</b> 請選擇本次要請款的消費入帳明細（銀行<b>已入帳</b>的金額；國外交易刷卡後約 2～5 天入帳）。國外交易手續費、刷退請與原交易一起選擇。每筆明細只能對應一張請款單。</p>
    ${n?`<div class="vqc-wrap"><table class="vqc-table"><thead><tr>${HEAD}${ed?'<th class="c">刪除</th>':''}</tr></thead><tbody>${P.map(p=>row(p,ed?`<td class="c"><button class="detail-remove" type="button" data-vqrm="${p.id}" title="移除此明細" aria-label="移除此明細">🗑</button></td>`:'')).join('')}</tbody></table></div>`:'<div class="vqc-none">尚未選擇消費入帳明細</div>'}
    ${ed?`<div class="vqc-actions"><button class="add detail-add" id="vqcPick" type="button"${cardSel.value?'':' disabled'}>＋ 選擇消費入帳明細</button>${cardSel.value?'':'<span class="vqc-hint">請先選擇卡號</span>'}</div>`:''}
    ${n?`<div class="vqc-foot"><div class="vqc-sum">已勾選 ${n} 筆，合計 <b>${vqTwd(S)}</b></div>${ed?`<button class="btn" id="vqcFill" type="button">依勾選明細帶入請款明細</button>`:''}</div>`:''}
    ${diff&&ed?`<div class="vqc-msg err">請款金額 ${vqTwd(A)} 與勾選明細合計不符，送出時會被擋下。請調整請款明細或選擇的消費入帳明細。</div>`:''}
    ${viewNo?`<div class="vqc-msg warn">Demo：此為從消費入帳明細的請款單號進入，顯示 ${vqEsc(viewNo)} 綁定的消費入帳明細（${vqEsc(posts.find(p=>p.claimNo===viewNo)?.claimSt||'')}）。</div>`:''}
    ${msg}`;
    $$('[data-vqrm]').forEach(b=>b.onclick=()=>{sel.delete(b.dataset.vqrm);msg='';render()});
    const pk=$('#vqcPick');if(pk)pk.onclick=openPick;
    const fill=$('#vqcFill');if(fill)fill.onclick=fillRows;
  }
  /* 選擇消費入帳明細（Popup，比照關聯單據的引用視窗）：列出此卡已入帳、尚未請款的明細 */
  function openPick(){
    const L=list(),pick=new Set(sel);
    const ov=document.createElement('div');ov.className='linkpick-ov';
    ov.innerHTML=`<div class="linkpick vqc-pick" role="dialog" aria-modal="true" aria-labelledby="vqpTitle"><div class="linkpick-head"><h3 id="vqpTitle">選擇消費入帳明細</h3><button class="linkpick-x" type="button" aria-label="關閉">×</button></div><div class="vqc-pick-sub">${vqEsc(cardSel.options[cardSel.selectedIndex]?.text||'')}；只列出已入帳、尚未請款的明細。</div><div class="linkpick-body vqc-pick-body"></div><div class="linkpick-foot"><span class="lp-count"></span><span class="lp-spacer"></span><button class="btn lp-cancel" type="button">取消</button><button class="btn primary lp-ok" type="button">確定</button></div></div>`;
    document.body.appendChild(ov);const prev=document.body.style.overflow;document.body.style.overflow='hidden';
    const q=s=>ov.querySelector(s),close=()=>{ov.remove();document.body.style.overflow=prev};
    const draw=()=>{const S=posts.filter(p=>pick.has(p.id)).reduce((s,p)=>s+p.twd,0);
      q('.vqc-pick-body').innerHTML=L.length?`<table class="vqc-table"><thead><tr><th style="width:34px"><input type="checkbox" class="vqp-all" aria-label="全選"${L.every(p=>pick.has(p.id))?' checked':''}></th>${HEAD}</tr></thead><tbody>${L.map(p=>row(p,'').replace('<tr>',`<tr><td><input type="checkbox" data-vqp="${p.id}"${pick.has(p.id)?' checked':''} aria-label="勾選"></td>`)).join('')}</tbody></table>`:'<div class="vqc-none">此卡目前沒有可請款的消費入帳明細</div>';
      q('.lp-count').innerHTML=`已勾選 ${pick.size} 筆，合計 <b class="vqc-red">${vqTwd(S)}</b>`;
      ov.querySelectorAll('[data-vqp]').forEach(x=>x.onchange=()=>{x.checked?pick.add(x.dataset.vqp):pick.delete(x.dataset.vqp);draw()});
      const all=q('.vqp-all');if(all)all.onchange=()=>{L.forEach(p=>all.checked?pick.add(p.id):pick.delete(p.id));draw()}};
    draw();
    q('.linkpick-x').onclick=q('.lp-cancel').onclick=close;ov.addEventListener('click',e=>{if(e.target===ov)close()});
    q('.lp-ok').onclick=()=>{sel.clear();pick.forEach(id=>sel.add(id));msg='';close();render()};
  }
  /* 依勾選明細帶入請款明細：同一商店的消費、手續費、刷退合併成一列（刷退為負數，不能單獨成列） */
  function fillRows(){filling=true;setTimeout(()=>{filling=false},0);
    const P=posts.filter(p=>sel.has(p.id)),g=new Map();
    P.forEach(p=>{const k=p.merchant;if(!g.has(k))g.set(k,{m:k,amt:0,orig:[],fee:false,refund:false,date:p.txDate});const x=g.get(k);x.amt+=p.twd;if(p.kind==='buy'&&p.cur!=='TWD')x.orig.push(vqOrig(p));if(p.kind==='fee')x.fee=true;if(p.kind==='refund')x.refund=true;if(p.txDate<x.date)x.date=p.txDate});
    const G=[...g.values()];
    if(G.some(x=>x.amt<0)){msg='<div class="vqc-msg err">有商店的刷退金額大於消費金額，無法帶入，請一併勾選原消費入帳明細。</div>';render();return}
    const zero=G.filter(x=>x.amt===0);const use=G.filter(x=>x.amt>0);
    while(rows.children.length>1)rows.lastElementChild.remove();
    use.forEach((x,i)=>{if(i>0)$('#addDetail').click();const tr=rows.lastElementChild;
      tr.querySelector('.detail-desc').value=`${x.m}（${x.date}）${x.orig.length?' '+x.orig.join('、'):''}${x.fee?'，含國外交易手續費':''}${x.refund?'，已扣刷退':''}`;
      const a=tr.querySelector('.detail-amount');a.value=x.amt.toLocaleString('en-US');a.dispatchEvent(new Event('input',{bubbles:true}))});
    if(!use.length){const tr=rows.firstElementChild;tr.querySelector('.detail-desc').value='';const a=tr.querySelector('.detail-amount');a.value='';a.dispatchEvent(new Event('input',{bubbles:true}))}
    msg=`<div class="vqc-msg ok">已依勾選明細帶入 ${use.length} 筆請款明細${zero.length?`（${zero.map(x=>vqEsc(x.m)).join('、')} 消費與刷退相抵為 0，未帶入）`:''}。摘要可再修改。</div>`;render()}

  cardSel.addEventListener('change',()=>{sel.clear();msg='';render()});
  userSel.addEventListener('change',()=>{uid=userSel.value;fillCards();sel.clear();msg='';render()});
  let filling=false;
  new MutationObserver(()=>{if(!filling)msg='';render()}).observe(total,{childList:true,characterData:true,subtree:true});
  role.addEventListener('change',()=>{setTimeout(()=>{if(editable())cardSel.disabled=false;render()},0)});
  if(viewNo)setTimeout(()=>{cardSel.disabled=true},0);

  /* 送出簽核：付款方式為虛擬卡時檢核明細，通過後綁定請款單（Demo） */
  $$('.js-submit-claim').forEach(btn=>btn.addEventListener('click',()=>{
    if(pay.value!=='vcard'||!editable())return;
    const S=selSum(),A=claimAmt();
    const err=!cardSel.value?'請選擇卡號。':!sel.size?'請勾選要請款的虛擬卡消費入帳明細。':S!==A?`請款金額 ${vqTwd(A)} 與勾選明細合計 ${vqTwd(S)} 不符。`:'';
    if(err){msg=`<div class="vqc-msg err">無法送出：${err}</div>`;render();box.scrollIntoView({block:'center',behavior:'smooth'});return}
    db=vqLoad();const P=vqPosts(db);P.forEach(p=>{if(sel.has(p.id)){p.claimNo=NEW_NO;p.claimSt='申請中'}});vqSave(db);
    posts.forEach(p=>{if(sel.has(p.id)){p.claimNo=NEW_NO;p.claimSt='申請中'}});
    msg=`<div class="vqc-msg ok">Demo：已送出 ${NEW_NO}。勾選的 ${sel.size} 筆消費入帳明細已綁定此請款單，狀態改為「請款中」；可到「我的虛擬卡」或財務作業「虛擬信用卡帳務明細」查看。</div>`;render();
  }));

  /* 從我的虛擬卡帶入：自動帶入請款明細 */
  render();
  if(pre.length&&sel.size&&!viewNo)fillRows();
  if(viewNo&&sel.size){fillRows();msg='';render()}
})();
