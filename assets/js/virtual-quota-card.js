/* 公司虛擬信用卡管理（額度版）：卡片內容頁
   顯示卡片資訊、申請歷程、異動紀錄、刷卡紀錄；具發卡設定權限者可「主動調降」「停卡」（皆需原因並通知使用人）。 */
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
let qFrom=m3(),qTo=isoD(vqToday());
const inR=d=>{const v=isoD(d);return(!qFrom||v>=qFrom)&&(!qTo||v<=qTo)};
$('#rFrom').value=qFrom;$('#rTo').value=qTo;
$('#rSearch').onclick=()=>{const f=$('#rFrom').value,t=$('#rTo').value;if(f&&t&&f>t){flash('err','起日不可晚於迄日');return}$('#flash').innerHTML='';qFrom=f;qTo=t;render()};
function render(){
  const st=vqState(card),on=st==='active';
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
    +cell('本期已刷',on?vqMoney(card.spent):'—','r')+cell('剩餘可用',on?vqMoney(vqAvail(card)):'—','r strong')
    +`</div></div>`+(card.stop?`<div class="vq-info-stop">停卡：${card.stop.at}　${vqEsc(card.stop.by)}：${vqEsc(card.stop.reason)}${card.stop.note?`（${vqEsc(card.stop.note)}）`:''}</div>`:'');
  const apps=db.apps.filter(a=>a.card===card.id&&inR(a.approved)).sort((a,b)=>b.approved.localeCompare(a.approved));
  $('#appRows').innerHTML=apps.length?apps.map(a=>`<tr><td class="nowrap"><a href="exec.html?no=${a.no}">${a.no}</a></td><td class="nowrap">${a.approved}</td><td><div class="vq-req-lines">${vqReqParts(a).map(([t,x])=>`<div><span class="vq-type">${VQ_TYPE[t]}</span><span>${x}</span></div>`).join('')}</div></td><td class="wrap">${vqResultText(a)}</td><td>${vqExecBadge(a)}</td></tr>`).join(''):'<tr><td colspan="5" class="vc-dim">查詢區間內沒有申請紀錄</td></tr>';
  const logs=(card.log||[]).filter(l=>inR(l[0])).slice().sort((x,y)=>y[0].localeCompare(x[0]));
  $('#logRows').innerHTML=logs.map(l=>`<tr><td class="nowrap">${l[0]}</td><td class="nowrap">${vqEsc(l[1])}</td><td class="wrap">${vqEsc(l[3])}</td><td class="nowrap">${vqLogBasis(l,n=>`exec.html?no=${n}`)}</td><td class="nowrap">${vqEsc(l[2])}</td></tr>`).join('')||'<tr><td colspan="5" class="vc-dim">查詢區間內沒有實際異動紀錄</td></tr>';
  $('#appCount').textContent=apps.length;$('#logCount').textContent=logs.length;
  const tx=db.tx.filter(t=>t.card===card.id&&inR(t.at)).sort((a,b)=>b.at.localeCompare(a.at));
  $('#txRows').innerHTML=tx.length?tx.map(t=>`<tr><td class="nowrap">${t.at}</td><td>${t.ok?'<span class="vq-exec x-done">授權成功</span>':`<span class="vq-exec x-reject">被拒絕</span><small class="vc-cell-sub">${vqEsc(t.note||'')}</small>`}</td><td>${vqEsc(t.merchant)}</td><td class="vc-num">${t.cur} ${vqNum(t.orig)}</td><td class="vc-num">${vqMoney(t.twd)}</td></tr>`).join(''):'<tr><td colspan="5" class="vc-dim">查詢區間內沒有刷卡紀錄</td></tr>';
  $('#txCount').textContent=tx.length;
  $('#actions').innerHTML=on&&canOp?`<button class="btn" id="lowerBtn" type="button">主動調降</button><button class="btn danger" id="stopBtn" type="button">停卡</button>`:'';
  if($('#lowerBtn'))$('#lowerBtn').onclick=openLower;
  if($('#stopBtn'))$('#stopBtn').onclick=()=>{$('#stopReason').value='';$('#stopNote').value='';$('#stopErr').innerHTML='';$('#stopModal').hidden=false};
}
/* 刷卡紀錄｜申請歷程｜異動紀錄 Tab（比照我的虛擬卡） */
$$('[data-sub]').forEach(b=>b.onclick=()=>{$('#rLabel').textContent={tx:'交易日期',apps:'核准日期',log:'異動日期'}[b.dataset.sub];$$('[data-sub]').forEach(x=>x.classList.toggle('active',x===b));$$('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==b.dataset.sub)});
function openLower(){$('#lowerInfo').innerHTML=`目前一般額度 <b>${vqMoney(card.limit)}</b>，本期已刷 ${vqMoney(card.spent)}。調降後不可為 0；要停用請改用「停卡」。`;$('#lowerAmt').value='';$('#lowerReason').value='';$('#lowerErr').innerHTML='';$('#lowerModal').hidden=false}
$('#lowerOk').onclick=()=>{const v=num($('#lowerAmt').value),r=$('#lowerReason').value.trim();
  const e=!v?'請輸入調降後額度':v>=card.limit?'調降後額度需低於目前額度':!r?'請填寫原因':'';
  if(e){$('#lowerErr').innerHTML=`<p class="vc-msg err">${e}</p>`;return}
  const from=card.limit;card.limit=v;(card.log=card.log||[]).push([vqNow(),'主動調降',ME,`一般額度 ${vqMoney(from)} → ${vqMoney(v)}（原因：${r}）`,'']);vqSave(db);$('#lowerModal').hidden=true;render();
  flash('ok',`已送出銀行並調降為 ${vqMoney(v)}（Demo 直接完成），已通知使用人。${v<card.spent?'<br>調降後低於本期已刷，繳款前將無法刷卡。':''}`)};
$('#stopReason').innerHTML='<option value="">請選擇</option>'+VQ_STOP.map(r=>`<option>${r}</option>`).join('');
$('#stopReason').onchange=()=>$('#stopNoteLabel').classList.toggle('req',$('#stopReason').value==='其他');
$('#stopOk').onclick=()=>{const r=$('#stopReason').value,n=$('#stopNote').value.trim();
  const e=!r?'請選擇原因':(r==='其他'&&!n?'原因為「其他」時請填寫說明':'');
  if(e){$('#stopErr').innerHTML=`<p class="vc-msg err">${e}</p>`;return}
  card.status='stopped';card.stop={at:vqNow(),by:ME,reason:r,note:n};(card.log=card.log||[]).push([vqNow(),'停卡',ME,`停卡（原因：${r}${n?'：'+n:''}）`,'']);vqSave(db);$('#stopModal').hidden=true;render();flash('ok','已停卡（Demo 直接完成），已通知使用人。')};
$$('[data-close]').forEach(b=>b.onclick=()=>{b.closest('.decision-modal').hidden=true});
render();
}
