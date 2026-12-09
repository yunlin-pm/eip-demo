/* 公司虛擬信用卡管理（額度版）：卡片內容頁
   顯示卡片資訊、申請異動紀錄、異動紀錄、刷卡紀錄；具發卡設定權限者可「主動調降」「暫停使用／恢復使用」「註銷」（皆需原因並通知使用人）。
   暫停使用：銀行端實作方式待確認（凍結，或額度調為 0）；EIP 保留暫停前的一般額度與臨時額度，畫面不顯示 0。
   恢復使用：管理人員重新設定一般額度與臨時額度（預設暫停前的值，不可高於暫停前）。 */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let db=vqLoad();
const role=(()=>{try{return sessionStorage.getItem('vqDemoRole')||'setter'}catch(e){return'setter'}})();
const canOp=role==='setter';
const id=new URLSearchParams(location.search).get('id');
const card=db.cards.find(c=>c.id===id)||db.cards[0];
const row=(l,v)=>`<div class="field"><span class="label">${l}</span><div class="vc-val">${v}</div></div>`;
const flash=(t,h)=>{$('#flash').innerHTML=`<p class="vc-msg ${t}">${h}</p>`};
const ME='示範員工C';
const num=v=>Number(String(v||'').replace(/[^\d]/g,''));

$('#mode').innerHTML=db.cards.map(c=>`<option value="${c.id}">${vqEsc(c.user)}｜${vqMask(c.card)}（${VQ_CARD_STATE[vqState(c)]}）</option>`).join('');
$('#mode').value=card.id;$('#mode').onchange=e=>{location.search='?id='+e.target.value};

/* 日期區間（比照我的虛擬卡，預設近 3 個月）；三個 Tab 共用 */
const isoD=s=>String(s||'').slice(0,10).replace(/\//g,'-');
const m3=()=>{const d=new Date();d.setMonth(d.getMonth()-3);return isoD(vqFmt(d))};
let qFrom=m3(),qTo=isoD(vqToday()),pfSel=[];
const inR=d=>{const v=isoD(d);return(!qFrom||v>=qFrom)&&(!qTo||v<=qTo)};
$('#pfMsWrap').innerHTML=vqClaimMS('pfMs',[]);vqClaimMSBind('pfMs');$('#rFrom').value=qFrom;$('#rTo').value=qTo;
$('#rSearch').onclick=()=>{const f=$('#rFrom').value,t=$('#rTo').value;if(f&&t&&f>t){flash('err','起日不可晚於迄日');return}$('#flash').innerHTML='';qFrom=f;qTo=t;pfSel=vqClaimMSVal('pfMs');render()};
function render(){
  const st=vqState(card),on=st==='active',paused=st==='paused';
  $('#crumbLast').textContent=`虛擬卡資訊（${card.id}）`;
  $('#title').innerHTML=`虛擬卡資訊<span class="vc-title-id">（${card.id}）</span>`;$('#badge').innerHTML=vqBadge(card);
  /* 比照「所有虛擬卡」列表欄位：分「卡片」「額度」兩組，標題在上、內容在下 */
  const cell=(l,v,cls)=>`<div class="vq-info-cell${cls?' '+cls:''}"><span>${l}</span><b>${v}</b></div>`;
  const dept=VQ_DEPT[card.user]?VQ_DEPT[card.user].split('／').pop():'—';
  const tOn=vqTempOn(card),tTag=card.temp?(tOn?'<em class="vq-type">進行中</em>':card.temp.end<vqToday()?'<em class="vc-dim">已結束</em>':'<em class="vc-dim">尚未開始</em>'):'';
  $('#infoRows').innerHTML=`<div class="vq-info-group"><h3>卡片</h3><div class="vq-info-row vq-info-card">`
    +cell('使用人部門',dept)+cell('使用人',vqEsc(card.user))+cell('卡片暱稱',card.nick?vqEsc(card.nick):'—')+cell('卡號',`<span class="vc-mono">${vqMask(card.card)}</span>`)+cell('發卡日',card.issued)
    +cell('有效期限',card.validTo)
    +`</div></div><div class="vq-info-group"><h3>額度</h3><div class="vq-info-row vq-info-amt">`
    +cell('一般額度',vqMoney(card.limit),'r')+cell('臨時額度',card.temp?`${vqMoney(card.temp.amount)}<small class="nowrap">${card.temp.start}～${card.temp.end}</small>`:'—','r')
    +cell('目前額度',on?`${vqMoney(vqEff(card))}<small>${tOn?'<em class="vq-temp-tag">臨時額度</em>':'<em class="vq-type">一般額度</em>'}</small>`:'—','r')
    +cell('已使用額度',on||paused?vqMoney(card.spent):'—','r')+cell('剩餘可用',on?vqMoney(vqAvail(card)):'—','r strong')
    +`</div></div>`+(paused&&card.pause?`<div class="vq-info-pause">暫停使用：${card.pause.at}　${vqEsc(card.pause.by)}：${vqEsc(card.pause.reason)}${card.pause.note?`（${vqEsc(card.pause.note)}）`:''}<br>暫停期間所有交易都會被拒絕；上方為暫停前的額度，恢復使用時可重新設定。</div>`:'')+(card.stop?`<div class="vq-info-stop">註銷：${card.stop.at}　${vqEsc(card.stop.by)}：${vqEsc(card.stop.reason)}${card.stop.note?`（${vqEsc(card.stop.note)}）`:''}</div>`:'');
  const apps=db.apps.filter(a=>a.card===card.id&&inR(a.approved)).sort((a,b)=>b.approved.localeCompare(a.approved));
  $('#appRows').innerHTML=apps.length?apps.map(a=>`<tr><td class="nowrap"><a href="exec.html?no=${a.no}">${a.no}</a></td><td class="nowrap">${a.approved}</td><td><div class="vq-req-lines">${vqReqParts(a).map(([t,x])=>`<div><span class="vq-type">${VQ_TYPE[t]}</span><span>${x}</span></div>`).join('')}</div></td><td class="wrap">${vqResultText(a)}</td><td>${vqExecBadge(a)}</td></tr>`).join(''):'<tr><td colspan="5" class="vc-dim">查詢區間內沒有申請紀錄</td></tr>';
  const logs=(card.log||[]).filter(l=>inR(l[0])).slice().sort((x,y)=>y[0].localeCompare(x[0]));
  $('#logRows').innerHTML=logs.map(l=>`<tr><td class="nowrap">${l[0]}</td><td class="nowrap">${vqEsc(l[1])}</td><td class="wrap">${vqEsc(l[3])}</td><td class="nowrap">${vqLogBasis(l,n=>`exec.html?no=${n}`)}</td><td class="nowrap">${vqEsc(l[2])}</td></tr>`).join('')||'<tr><td colspan="5" class="vc-dim">查詢區間內沒有實際異動紀錄</td></tr>';
  $('#appCount').textContent=apps.length;$('#logCount').textContent=logs.length;
  const tx=db.tx.filter(t=>t.card===card.id&&inR(t.at)).sort((a,b)=>b.at.localeCompare(a.at));
  $('#txRows').innerHTML=tx.length?tx.map(t=>`<tr><td class="nowrap">${t.at}</td><td class="nowrap">${vqTxResult(t)}</td><td class="nowrap vc-mono">${t.code||'—'}</td><td>${vqEsc(t.merchant)}</td><td class="nowrap">${vqCtry(t.ctry)}</td><td class="vc-num">${t.cur} ${vqNum(t.orig)}</td><td class="vc-num">${vqMoney(t.twd)}</td></tr>`).join(''):'<tr><td colspan="7" class="vc-dim">查詢區間內沒有刷卡紀錄</td></tr>';
  /* 消費入帳明細（唯讀） */
  const pmark=m=>m?`<span class="vq-mark">✓<small>${vqEsc(String(m.by).replace(/\s*\(.*$/,''))}<br>${m.at.slice(5,16)}</small></span>`:'<span class="vc-dim">—</span>';
  const ps=vqPosts(db).filter(p=>p.card===card.id&&inR(p.posted)&&vqClaimMatch(p,pfSel)).sort((a,b)=>b.posted.localeCompare(a.posted)||a.kind.localeCompare(b.kind));
  $('#postRows').innerHTML=ps.map(p=>`<tr><td class="nowrap">${p.posted}<small class="vc-cell-sub">${p.txDate}</small></td><td>${vqEsc(p.merchant)}</td><td class="nowrap">${vqKindTag(p)}</td><td class="vc-num nowrap">${vqOrig(p)}</td><td class="vc-num nowrap${p.twd<0?' vq-neg':''}">${vqTwd(p.twd)}</td><td class="nowrap">${vqClaimStCell(p)}</td><td class="nowrap">${vqClaimCell(p)}</td><td>${pmark(p.chk)}</td><td>${pmark(p.settle)}</td></tr>`).join('')||'<tr><td colspan="9" class="vc-dim">查詢區間內沒有消費入帳明細</td></tr>';
  $('#postCount').textContent=ps.length;
  $('#txCount').textContent=tx.length;$('#txNote').textContent=VQ_TX_NOTE_ADMIN;
  $('#actions').innerHTML=!canOp?'':on?`<button class="btn" id="lowerBtn" type="button">主動調降</button><button class="btn" id="pauseBtn" type="button">暫停使用</button><button class="btn danger" id="stopBtn" type="button">註銷</button>`:paused?`<button class="btn primary" id="resumeBtn" type="button">恢復使用</button><button class="btn danger" id="stopBtn" type="button">註銷</button>`:'';
  if($('#pauseBtn'))$('#pauseBtn').onclick=()=>{$('#pauseReason').value='';$('#pauseNote').value='';$('#pauseErr').innerHTML='';$('#pauseNoteLabel').classList.remove('req');$('#pauseModal').hidden=false};
  if($('#resumeBtn'))$('#resumeBtn').onclick=openResume;
  if($('#lowerBtn'))$('#lowerBtn').onclick=openLower;
  if($('#stopBtn'))$('#stopBtn').onclick=()=>{$('#stopReason').value='';$('#stopNote').value='';$('#stopErr').innerHTML='';$('#stopModal').hidden=false};
}
/* 刷卡紀錄｜申請異動紀錄｜異動紀錄 Tab（比照我的虛擬卡） */
$$('[data-sub]').forEach(b=>b.onclick=()=>{$('#rLabel').textContent={tx:'交易日期',post:'入帳日期',apps:'核准日期',log:'異動日期'}[b.dataset.sub];$('#pfMsWrap').hidden=$('#pfStLabel').hidden=b.dataset.sub!=='post';$$('[data-sub]').forEach(x=>x.classList.toggle('active',x===b));$$('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==b.dataset.sub)});
function openLower(){$('#lowerInfo').innerHTML=`目前一般額度 <b>${vqMoney(card.limit)}</b>，已使用額度 ${vqMoney(card.spent)}。調降後不可為 0；要停用請改用「註銷」。`;$('#lowerAmt').value='';$('#lowerReason').value='';$('#lowerErr').innerHTML='';$('#lowerModal').hidden=false}
$('#lowerOk').onclick=()=>{const v=num($('#lowerAmt').value),r=$('#lowerReason').value.trim();
  const e=!v?'請輸入調降後額度':v>=card.limit?'調降後額度需低於目前額度':!r?'請填寫原因':'';
  if(e){$('#lowerErr').innerHTML=`<p class="vc-msg err">${e}</p>`;return}
  const from=card.limit;card.limit=v;(card.log=card.log||[]).push([vqNow(),'主動調降',ME,`一般額度 ${vqMoney(from)} → ${vqMoney(v)}（原因：${r}）`,'']);vqSave(db);$('#lowerModal').hidden=true;render();
  flash('ok',`已送出銀行並調降為 ${vqMoney(v)}（Demo 直接完成），已通知使用人。${v<card.spent?'<br>調降後低於已使用額度，繳款前將無法刷卡。':''}`)};
/* ---------- 暫停使用／恢復使用 ---------- */
$('#pauseReason').innerHTML='<option value="">請選擇</option>'+VQ_PAUSE.map(r=>`<option>${r}</option>`).join('');
$('#pauseReason').onchange=()=>$('#pauseNoteLabel').classList.toggle('req',$('#pauseReason').value==='其他');
$('#pauseOk').onclick=()=>{const r=$('#pauseReason').value,n=$('#pauseNote').value.trim();
  const e=!r?'請選擇原因':(r==='其他'&&!n?'原因為「其他」時請填寫說明':'');
  if(e){$('#pauseErr').innerHTML=`<p class="vc-msg err">${e}</p>`;return}
  card.status='paused';card.pause={at:vqNow(),by:ME,reason:r,note:n};(card.log=card.log||[]).push([vqNow(),'暫停使用',ME,`暫停使用（原因：${r}${n?'：'+n:''}）`,'']);vqSave(db);$('#pauseModal').hidden=true;render();
  flash('ok','已送出銀行並暫停使用（Demo 直接完成），已通知使用人。')};
const tempLeft=()=>card.temp&&card.temp.end>=vqToday();
function openResume(){
  const t=card.temp,tl=tempLeft(),ts=tl?(t.start>vqToday()?t.start:vqToday()):'';
  $('#resumeInfo').innerHTML=`暫停時間 ${card.pause?card.pause.at:'—'}（${vqEsc(card.pause?card.pause.reason:'')}）。<br>請依查證結果重新設定額度，預設為暫停前的值，<b>不可高於暫停前</b>。`;
  $('#resumeTbl').innerHTML=`<tbody><tr><th>一般額度</th><td><div class="vc-inline"><span class="vc-unit">NT$</span><input class="control vc-amount" id="rsLimit" inputmode="numeric" value="${vqNum(card.limit)}"></div><small>暫停前 ${vqMoney(card.limit)}</small></td></tr>`
    +`<tr><th>臨時額度</th><td>${tl?`<div class="vc-inline"><span class="vc-unit">NT$</span><input class="control vc-amount" id="rsTemp" inputmode="numeric" value="${vqNum(t.amount)}"></div><small>暫停前 ${vqMoney(t.amount)}（${t.start}～${t.end}）</small><small>恢復後期間：${ts}～${t.end}</small><label style="display:flex;gap:6px;align-items:center;margin-top:6px;font-size:14px"><input type="checkbox" id="rsNoTemp"> 不恢復臨時額度</label>`:`—<small>${t?`臨時額度期間已於 ${t.end} 結束`:'暫停前沒有臨時額度'}</small>`}</td></tr></tbody>`;
  if($('#rsNoTemp'))$('#rsNoTemp').onchange=e=>{$('#rsTemp').disabled=e.target.checked};
  $('#resumeNote').value='';$('#resumeErr').innerHTML='';$('#resumeModal').hidden=false}
$('#resumeOk').onclick=()=>{
  const v=num($('#rsLimit').value),n=$('#resumeNote').value.trim(),tl=tempLeft(),keepT=tl&&!$('#rsNoTemp').checked,a=keepT?num($('#rsTemp').value):0;
  const e=[];if(!v)e.push('請輸入一般額度');else if(v>card.limit)e.push('一般額度不可高於暫停前');
  if(keepT){if(!a)e.push('請輸入臨時額度，或勾選「不恢復臨時額度」');else{if(a>card.temp.amount)e.push('臨時額度不可高於暫停前');if(v&&a<=v)e.push('臨時額度需高於一般額度')}}
  if(!n)e.push('請填寫說明');
  if(e.length){$('#resumeErr').innerHTML=`<p class="vc-msg err">${e.join('<br>')}</p>`;return}
  const before=`一般額度 ${vqMoney(card.limit)}${tl?`、臨時額度 ${vqMoney(card.temp.amount)}`:''}`;
  card.limit=v;if(tl){if(keepT){card.temp.amount=a}else card.temp=null}
  const after=`一般額度 ${vqMoney(v)}${keepT?`；臨時額度 ${vqMoney(a)}（～${card.temp.end}）`:''}`;
  const changed=after.replace(/；臨時額度 (NT\$ [\d,]+).*/,'、臨時額度 $1')!==before;
  card.status='active';card.pause=null;
  (card.log=card.log||[]).push([vqNow(),'恢復使用',ME,`恢復使用：${after}${changed?`（暫停前 ${before}）`:''}（說明：${n}）`,'']);vqSave(db);$('#resumeModal').hidden=true;render();
  flash('ok','已送出銀行並恢復使用（Demo 直接完成），已通知使用人。')};
$('#stopReason').innerHTML='<option value="">請選擇</option>'+VQ_STOP.map(r=>`<option>${r}</option>`).join('');
$('#stopReason').onchange=()=>$('#stopNoteLabel').classList.toggle('req',$('#stopReason').value==='其他');
$('#stopOk').onclick=()=>{const r=$('#stopReason').value,n=$('#stopNote').value.trim();
  const e=!r?'請選擇原因':(r==='其他'&&!n?'原因為「其他」時請填寫說明':'');
  if(e){$('#stopErr').innerHTML=`<p class="vc-msg err">${e}</p>`;return}
  /* 第二次確認：列出卡片與原因，勾選了解無法恢復後才能送出 */
  const tr=(l,v)=>`<tr><th style="width:110px">${l}</th><td>${v}</td></tr>`;
  $('#stopSum').innerHTML='<tbody>'+tr('使用人',vqEsc(card.user))+tr('卡片暱稱',card.nick?vqEsc(card.nick):'—')+tr('卡號末 4 碼',`<span class="vc-mono">${vqLast4(card.card)}</span>`)+tr('目前額度',vqMoney(vqEff(card)))+tr('註銷原因',vqEsc(r)+(n?`：${vqEsc(n)}`:''))+'</tbody>';
  $('#stopAck').checked=false;$('#stopGo').disabled=true;$('#stopModal').hidden=true;$('#stopConfirm').hidden=false};
$('#stopAck').onchange=e=>{$('#stopGo').disabled=!e.target.checked};
$('#stopBack').onclick=()=>{$('#stopConfirm').hidden=true;$('#stopModal').hidden=false};
$('#stopGo').onclick=()=>{if(!$('#stopAck').checked)return;const r=$('#stopReason').value,n=$('#stopNote').value.trim();
  card.status='stopped';card.stop={at:vqNow(),by:ME,reason:r,note:n};(card.log=card.log||[]).push([vqNow(),'註銷',ME,`註銷（原因：${r}${n?'：'+n:''}）`,'']);vqSave(db);$('#stopConfirm').hidden=true;render();flash('ok','已註銷（Demo 直接完成），已通知使用人。')};
$$('[data-close]').forEach(b=>b.onclick=()=>{b.closest('.decision-modal').hidden=true});
render();
}
