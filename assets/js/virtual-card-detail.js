/* 公司虛擬信用卡管理（Demo）：內容頁（設定者）。
   新增卡號：選擇已核准請款單（付款方式＝公司虛擬信用卡）→ 帶入使用人、用途、建議額度、建議使用期間 → 送出銀行申請（申請中）
            → 銀行回傳卡號（取得 CVV 中，系統自動查 CVV）→ 取得 CVV 並通知使用人（已發卡）／CVV 逾時（交付異常）。
   提醒：同一請款單已有有效卡（VCM-010）、額度高於請款金額 2 倍、一次性使用期間超過 14 天（VCM-011、VCM-018），皆只提醒不阻擋。
   已發卡：停卡、重新交付（卡片資料已清除時）、改由他人接手；交付異常：重新查詢 CVV、停卡。
   銀行回傳在 Demo 以「Demo 模擬」按鈕代替；CVV 等待時間為示意（待銀行回覆 B01、B21）。 */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const params=new URLSearchParams(location.search);
const ME='示範員工甲 (D001)';
let cards=vcLoad();
let card=cards.find(c=>c.id===params.get('id'));
const mode=card?'view':'new';
const esc=s=>String(s??'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const toIso=v=>(v||'').replace(/\//g,'-'),fromIso=v=>(v||'').replace(/-/g,'/');
const row=(label,val)=>`<div class="field"><span class="label">${label}</span><div class="vc-val">${val}</div></div>`;
const msg=(type,html)=>`<p class="vc-msg ${type}">${html}</p>`;
function flash(type,html){$('#flash').innerHTML=html?msg(type,html):''}
function save(){vcSave(cards)}
function addLog(action,who,note){(card.log=card.log||[]).push([vcNow(),action,who,note||''])}

/* 畫面情境下拉 */
$('#mode').innerHTML=`<option value="new">新增卡號</option>`+cards.map(c=>`<option value="${c.id}">查看：${c.id}（${VC_STATE_TEXT[vcState(c)]}）</option>`).join('');
$('#mode').value=mode==='new'?'new':card.id;
$('#mode').onchange=e=>{location.href=e.target.value==='new'?'detail.html?mode=new':`detail.html?id=${e.target.value}`};

/* ---------- 請款單資訊（新增與查看共用） ---------- */
function claimRows(cl){
  if(!cl)return row('請款單','—');
  const cur=cl.currency==='OTHER'?`其他外幣（${esc(cl.otherName||'')}）`:VC_CURRENCY[cl.currency];
  return row('請款單號',`<b>${cl.no}</b><small class="vc-sub">核准日 ${cl.approved}</small>`)+row('申請人',`${esc(cl.applicant)}<small class="vc-sub">申請單位：${esc(cl.dept)}</small>`)+row('摘要',esc(cl.summary))+row('請款金額',vcMoney(cl.amount))+row('刷卡幣別',cur)+row('刷卡類型',`${VC_TYPE[cl.type]}<small class="vc-sub">${esc(vcClaimPayText(cl))}</small>`)+row('預計使用期間',cl.type==='recurring'?`${cl.start}～${cl.end}`:'一次性：設定日～設定日＋14 天');
}
const activeCardsOf=(no,exceptId)=>cards.filter(c=>c.claimNo===no&&c.id!==exceptId&&vcIsActive(c));
function multiWarn(no){const list=activeCardsOf(no);if(!list.length)return'';const cl=vcClaimOf(no),sum=list.reduce((a,c)=>a+c.amount,0);
  return`<div class="vc-msg warn"><b>此請款單已對應 ${list.length} 張有效的卡</b>（一張請款單可對應多張卡，請確認是否需要再新增）<ul class="vc-ul">${list.map(c=>`<li>卡號末 4 碼 ${c.card?c.card.slice(-4):'（尚未發卡）'}｜${vcMoney(c.amount)}｜${VC_STATE_TEXT[vcState(c)]}｜${c.id}</li>`).join('')}</ul>已發額度合計 <b>${vcMoney(sum)}</b> ／ 請款金額 <b>${vcMoney(cl.amount)}</b></div>`}

/* ---------- 新增卡號 ---------- */
let claim=null;
function initForm(){
  const eligible=VC_CLAIMS.filter(c=>c.approved);
  $('#claim').innerHTML+=eligible.map(c=>`<option value="${c.no}">${c.no}｜${c.applicant}｜${c.summary}｜${vcMoney(c.amount)}</option>`).join('');
  $('#company').innerHTML=VC_COMPANIES.map(c=>`<option>${c.name}</option>`).join('');
  $('#user').innerHTML=VC_EMPLOYEES.map(e=>`<option>${vcEmpLabel(e)}</option>`).join('');
  $('#company').onchange=()=>{$('#parentNote').textContent=`依請款單帶入，不可修改；公司母卡：${vcCompanyOf($('#company').value).parent}（本階段只開放 CBS）`};
  $('#user').onchange=()=>{const e=vcEmpOf($('#user').value);$('#deptNote').textContent=`依請款單申請人帶入，不可修改${e?`；部門：${e.dept}`:''}。如需換人，發卡後可用「改由他人接手」。`};
  /* 公司、使用人依請款單帶入並鎖定（VCM-028） */
  $('#company').disabled=true;$('#user').disabled=true;
  $('#amount').addEventListener('input',e=>{const raw=e.target.value.replace(/[^\d]/g,'').slice(0,12);e.target.value=raw?Number(raw).toLocaleString('en-US'):'';amountWarn()});
  ['#start','#end'].forEach(s=>$(s).addEventListener('change',dateWarn));
  $('#start').min=toIso(vcToday());
  $('#claim').onchange=()=>pickClaim($('#claim').value);
  $('#company').onchange();
  $('#actions').innerHTML='<button class="btn primary" id="submitBtn" type="button">送出銀行申請</button>';
  $('#submitBtn').onclick=openSubmit;
  const pre=params.get('claim')||(cards.find(c=>c.id===params.get('from'))||{}).claimNo;
  if(pre){$('#claim').value=pre;pickClaim(pre);if(params.get('from'))flash('warn',`已帶入 ${esc(params.get('from'))} 的請款單，請確認後重新送出。`)}
  /* 從「待建卡」按「建卡」進入（帶 claim 參數）：不顯示請款單選擇列，直接顯示對應請款單資訊（VCM-026） */
  if(params.get('claim')&&vcClaimOf(params.get('claim'))){const row=$('#claim').closest('.vc-grid');if(row)row.hidden=true;
    const h=$('#claim').closest('.panel').querySelector('h2');if(h)h.innerHTML='對應請款單<small>由「待建卡」建卡；如需改選其他請款單，請回列表或使用「＋ 新增卡號」</small>'}
}
function pickClaim(no){
  claim=vcClaimOf(no);
  $('#setPanel').hidden=!claim;$('#claimInfo').hidden=!claim;
  if(!claim){$('#claimInfo').innerHTML='';return}
  $('#claimInfo').innerHTML=`<div class="vc-claim-box"><div class="vc-grid">${claimRows(claim)}</div>${multiWarn(no)}</div>`;
  $('#user').value=claim.applicant;$('#user').onchange();
  $('#purpose').value=claim.summary;
  const sg=vcSuggest(claim);
  /* 額度：NT$ 輸入框＋「帶入建議額度」同一列；下方一行「請款單核准金額 X，建議額度 Y」 */
  $('#useSuggest').hidden=!sg;
  $('#useClaimAmt').onclick=()=>{$('#amount').value=vcNum(claim.amount);amountWarn()};
  if(sg){$('#suggestBox').innerHTML=`<div class="vc-suggest-line">請款單核准金額 <b>${vcMoney(claim.amount)}</b>，建議額度 <b class="vc-sg-val">${vcMoney(sg.value)}</b></div><small class="field-note">計算方式：${esc(sg.formula)}${claim.currency!=='TWD'?'（參考匯率、手續費率為暫定值）':''}</small>`;
    $('#useSuggest').onclick=()=>{$('#amount').value=vcNum(sg.value);amountWarn()};$('#amount').value=vcNum(sg.value)}
  else{$('#suggestBox').innerHTML=`<div class="vc-suggest-line">請款單核准金額 <b>${vcMoney(claim.amount)}</b>，此幣別不提供建議額度</div><p class="vc-msg warn">刷卡幣別為其他外幣（${esc(claim.otherName||'')}），請自行設定額度。請注意匯率波動與國外交易手續費，額度應保有彈性。<br><span class="vc-dim">${esc(vcClaimPayText(claim))}</span></p>`;$('#amount').value=''}
  /* 建議額度規則一覽（台幣／美金／日幣／其他外幣），目前幣別標示「本單適用」 */
  {const R=VC_SETTINGS.rates,f=(VC_SETTINGS.feeRate*100).toFixed(1),cur=claim.currency,tag=k=>cur===k?'<em class="vc-rule-on">本單適用</em>':'';
   $('#suggestBox').insertAdjacentHTML('beforeend',`<div class="vc-rules"><b>建議額度規則</b><ul>
<li${cur==='TWD'?' class="on"':''}>台幣：請款金額${tag('TWD')}</li>
<li${cur==='USD'?' class="on"':''}>美金：美金金額 × 參考匯率 ${R.USD} × (1 ＋ 手續費 ${f}%)${tag('USD')}</li>
<li${cur==='JPY'?' class="on"':''}>日幣：日幣金額 × 參考匯率 ${R.JPY} × (1 ＋ 手續費 ${f}%)${tag('JPY')}</li>
<li${cur==='OTHER'?' class="on"':''}>其他外幣：不提供建議，請自行設定${tag('OTHER')}</li>
</ul><small>計算結果無條件進位到整數；參考匯率、手續費率為暫定值（VCM-Q02）。</small></div>`)}
  const d=vcSuggestDates(claim);$('#start').value=toIso(d.start);$('#end').value=toIso(d.end);
  $('#dateNote').textContent=claim.type==='once'?`一次性：建議 ${d.start}～${d.end}（設定日起 14 天），到期自然失效、不需停卡。`:`週期性：依請款單預計使用期間 ${claim.start}～${claim.end}${claim.start<vcToday()?'（起日已過，改為今天；銀行規定啟用日不可早於送出日）':''}。`;
  amountWarn();dateWarn();
}
const amountVal=()=>Number($('#amount').value.replace(/,/g,''))||0;
function overWarnText(){if(!claim)return'';const a=amountVal();return a>claim.amount*VC_SETTINGS.overRatio?`設定額度 ${vcMoney(a)} 高於請款金額 ${vcMoney(claim.amount)} 的 ${VC_SETTINGS.overRatio} 倍，請確認是否正確。`:''}
function amountWarn(){const t=overWarnText();$('#amountWarn').innerHTML=t?msg('warn',t):''}
function onceWarnText(){if(!claim||claim.type!=='once')return'';const s=fromIso($('#start').value),e=fromIso($('#end').value);if(!s||!e)return'';return vcDiffDays(s,e)>VC_SETTINGS.oneTimeDays?'一次性付款建議終止日設在啟用日後 14 天內。':''}
function dateWarn(){const t=onceWarnText();$('#dateWarn').innerHTML=t?msg('warn',t):''}
function readForm(){return{company:$('#company').value,claimNo:claim?claim.no:'',user:$('#user').value,purpose:$('#purpose').value.trim(),amount:amountVal(),start:fromIso($('#start').value),end:fromIso($('#end').value),remark:$('#remark').value.trim()}}
function validate(f){const e=[];$$('.vc-invalid').forEach(x=>x.classList.remove('vc-invalid'));const bad=(sel,t)=>{e.push(t);$(sel).classList.add('vc-invalid')};
  if(!f.claimNo)bad('#claim','請選擇請款單');
  if(!f.user)bad('#user','請選擇使用人');
  if(!f.purpose)bad('#purpose','請輸入用途');
  if(!f.amount)bad('#amount','請輸入額度（大於 0 的整數）');
  if(!f.start)bad('#start','請選擇啟用日');else if(f.start<vcToday())bad('#start','啟用日不可早於今天');
  if(!f.end)bad('#end','請選擇終止日');else if(f.start&&f.end<=f.start)bad('#end','終止日須晚於啟用日');
  return e}
function summary(c){return`<dl><dt>請款單</dt><dd>${esc(c.claimNo||'—')}</dd><dt>使用人</dt><dd>${esc(c.user)}</dd><dt>用途</dt><dd>${esc(c.purpose)}</dd><dt>額度</dt><dd>${vcMoney(c.amount)}</dd><dt>使用期間</dt><dd>${c.start}～${c.end}</dd>${c.card?`<dt>卡號</dt><dd>${c.card}</dd>`:''}</dl>`}
function openSubmit(){const f=readForm(),errs=validate(f);
  if(errs.length){flash('err','請修正以下項目：<br>'+errs.map(esc).join('<br>'));window.scrollTo({top:0,behavior:'smooth'});return}
  flash('','');$('#submitSummary').innerHTML=summary(f);
  $('#submitWarns').innerHTML=[multiWarn(f.claimNo),overWarnText()&&msg('warn',overWarnText()),onceWarnText()&&msg('warn',onceWarnText())].filter(Boolean).join('');
  $('#submitModal').hidden=false}
$('#submitOk').onclick=()=>{const f=readForm(),emp=vcEmpOf(f.user);
  const n=Math.max(0,...cards.map(c=>Number(c.id.slice(-5))))+1,id=`VC-2026-${String(n).padStart(5,'0')}`,now=vcNow();
  cards.unshift({id,...f,dept:emp?emp.dept:'',status:'applying',created:now,creator:ME,log:[[now,'送出銀行申請',ME,'銀行已受理，等待開卡結果']]});
  save();location.href=`detail.html?id=${id}&done=submit`};

/* ---------- 查看 ---------- */
function renderView(){const st=vcState(card),cl=vcClaimOf(card.claimNo),v=vcView(card);
  $('#crumbLast').textContent=card.id;$('#viewTitle').textContent=card.id;$('#viewBadge').innerHTML=`<span class="vc-status s-${st}">${VC_STATE_TEXT[st]}</span>`;
  $('#infoRows').innerHTML=row('公司',`${esc(card.company)}<small class="vc-sub">公司母卡：${vcCompanyOf(card.company).parent}</small>`)+row('使用人',`${esc(card.user)}<small class="vc-sub">部門：${esc(card.dept||'—')}</small>`)+row('用途',esc(card.purpose))+row('額度',vcMoney(card.amount))+row('使用期間',`${card.start}～${card.end}`)+row('備註',esc(card.remark)||'—')+row('建立',`${esc(card.creator)}　${card.created}`);
  $('#claimRows').innerHTML=claimRows(cl);
  let bank;
  if(st==='applying')bank=row('發卡狀態','<span class="vc-dim">已送出申請，等待銀行回傳卡號</span>');
  else if(st==='failed')bank=row('發卡狀態','<span class="vc-error">申請失敗</span>')+row('銀行回覆',esc(card.failMsg||'—'));
  else{
    const cvv=st==='cvv'?'<span class="vc-dim">查詢中（已自動送出 CVV 查詢）</span>':st==='deliverError'?'<span class="vc-error">未取得</span><small class="vc-sub">送出 CVV 查詢後超過等待時間仍未回傳（等待時間待銀行回覆 B01、B21）</small>':'已取得';
    const viewTxt=(v.key==='none'?'—':`${v.text}${card.viewUntil?`<small class="vc-sub">查看期限：${card.viewUntil}（未查看 7 天、首次查看後 3 天，重看不延長）${card.firstView?`；首次查看 ${card.firstView}`:''}</small>`:''}`);
    bank=row('卡號',`<span class="vc-mono">${card.card||'—'}</span><small class="vc-sub">只顯示前 6 碼與後 4 碼</small>`)+row('卡片效期',card.expiry||'—')+row('銀行回傳時間',card.issued||'—')+row('CVV',cvv)+row('交付狀態',viewTxt)+(st==='expired'?row('目前狀態','<span class="vc-dim">已超過終止日，銀行端已自動失效（不需停卡）</span>'):'');
  }
  $('#bankRows').innerHTML=bank;
  $('#stopPanel').hidden=!card.stopReason;
  if(card.stopReason)$('#stopRows').innerHTML=row('停卡原因',esc(card.stopReason))+row('說明',esc(card.stopNote)||'—')+row('送出停卡',`${esc(card.stopBy)}　${card.stopAt}`)+row('停卡完成',card.stopDone||'<span class="vc-dim">等待銀行回覆</span>');
  const tx=VC_TX.filter(t=>t.card===card.id);
  $('#txRows').innerHTML=tx.length?tx.map(t=>`<tr><td class="nowrap">${t.at}</td><td class="nowrap">${t.ok?'<span class="vc-ok">成功</span>':'<span class="vc-error">被拒絕</span>'}</td><td>${esc(t.merchant)}${t.note?`<small class="vc-sub">${esc(t.note)}</small>`:''}</td><td class="nowrap">${t.cur} ${vcNum(t.orig)}</td><td class="nowrap vc-num">${vcMoney(t.twd)}</td><td class="nowrap">${t.auth}</td></tr>`).join(''):'<tr><td colspan="6" class="vc-dim">尚無刷卡紀錄</td></tr>';
  $('#logRows').innerHTML=(card.log||[]).slice().reverse().map(l=>`<tr><td class="nowrap">${l[0]}</td><td class="nowrap">${esc(l[1])}</td><td class="nowrap">${esc(l[2])}</td><td>${esc(l[3])||'—'}</td></tr>`).join('');
  /* 操作 */
  const acts=[];
  if(st==='deliverError')acts.push('<button class="btn primary" id="reCvvBtn" type="button">重新查詢 CVV</button>');
  if(st==='issued'&&v.key==='cleared')acts.push('<button class="btn" id="redeliverBtn" type="button">重新交付</button>');
  if(st==='issued')acts.push('<button class="btn" id="handBtn" type="button">改由他人接手</button>');
  if(['issued','deliverError'].includes(st))acts.push('<button class="btn danger" id="stopBtn" type="button">停卡</button>');
  if(st==='failed')acts.push(`<a class="btn primary" href="detail.html?mode=new&from=${card.id}">以此請款單重新申請</a>`);
  $('#actions').innerHTML=acts.join('');
  if($('#stopBtn'))$('#stopBtn').onclick=openStop;
  if($('#reCvvBtn'))$('#reCvvBtn').onclick=()=>{card.status='cvv';addLog('重新查詢 CVV',ME,'已重新送出 CVV 查詢');save();flash('ok','已重新送出 CVV 查詢，等待銀行回傳。');renderView()};
  if($('#redeliverBtn'))$('#redeliverBtn').onclick=()=>{if(!confirm('重新交付會以原申請序號向銀行重新查詢卡號與 CVV，並重新通知使用人。確定嗎？'))return;
    Object.assign(card,{cleared:false,firstView:null,delivered:vcNow(),viewUntil:vcAddDays(vcToday(),VC_SETTINGS.viewDays)});addLog('重新交付',ME,'重新查詢卡號與 CVV，寄送「卡號已發放」');save();flash('ok','已重新交付並通知使用人。');renderView()};
  if($('#handBtn'))$('#handBtn').onclick=openHand;
  /* Demo 模擬銀行回傳 */
  let demo='';
  if(st==='applying')demo='<button class="btn" data-sim="card" type="button">銀行回傳：卡號</button><button class="btn" data-sim="fail" type="button">銀行回傳：申請失敗</button>';
  if(st==='cvv')demo='<button class="btn" data-sim="cvv" type="button">銀行回傳：CVV</button><button class="btn" data-sim="cvvTimeout" type="button">CVV 逾時未回傳</button>';
  if(st==='stopping')demo='<button class="btn" data-sim="stopped" type="button">銀行回覆：停卡完成</button><button class="btn" data-sim="stopFail" type="button">銀行回覆：停卡失敗</button>';
  $('#demoBox').hidden=!demo;$('#demoBtns').innerHTML=demo;$$('[data-sim]').forEach(b=>b.onclick=()=>simulate(b.dataset.sim));
  const opt=$(`#mode option[value="${card.id}"]`);if(opt)opt.textContent=`查看：${card.id}（${VC_STATE_TEXT[st]}）`;
}
function simulate(kind){const now=vcNow();
  if(kind==='card'){const last4=String(1000+Math.floor(Math.random()*9000));Object.assign(card,{status:'cvv',card:`453278******${last4}`,expiry:card.end.slice(0,7),issued:now,cvvSent:now});addLog('銀行回傳卡號','系統',`卡號 ${card.card}；自動送出 CVV 查詢`);flash('ok','銀行已回傳卡號，系統已自動送出 CVV 查詢。')}
  if(kind==='fail'){Object.assign(card,{status:'failed',failMsg:'銀行回覆申請失敗（示意；正式代碼表待銀行提供 B02）'});addLog('申請失敗','系統','銀行回覆失敗（示意）');flash('err','銀行回覆申請失敗，可以此請款單重新申請。')}
  if(kind==='cvv'){Object.assign(card,{status:'issued',delivered:now,cleared:false,firstView:null,viewUntil:vcAddDays(vcToday(),VC_SETTINGS.viewDays)});addLog('取得 CVV、通知使用人','系統','寄送「卡號已發放」');flash('ok',`已取得 CVV，並通知使用人卡號已發放。`)}
  if(kind==='cvvTimeout'){card.status='deliverError';addLog('交付異常','系統','CVV 查詢超過等待時間未回傳（示意）');flash('err','CVV 未回傳，狀態改為交付異常，已通知設定者。')}
  if(kind==='stopped'){Object.assign(card,{status:'stopped',stopDone:now,cleared:true});addLog('停卡完成','系統','銀行端卡號已刪除；寄送「停卡完成」');flash('ok','銀行已回覆停卡完成，已通知使用人與申請人。')}
  if(kind==='stopFail'){card.status='issued';addLog('停卡失敗','系統','銀行回覆失敗，卡片仍可使用，請重新送出停卡（示意）');flash('err','停卡失敗，卡片回到已發卡，請重新送出停卡。')}
  save();renderView()}

/* 停卡 */
$('#stopReason').innerHTML+=VC_STOP_REASONS.map(r=>`<option>${r}</option>`).join('');
$('#stopReason').onchange=()=>$('#stopNoteLabel').classList.toggle('req',$('#stopReason').value==='其他');
function openStop(){$('#stopSummary').innerHTML=summary(card);
  $('#stopReason').value='';$('#stopNote').value='';$('#stopReason').onchange();$('#stopErr').innerHTML='';$('#stopModal').hidden=false}
$('#stopOk').onclick=()=>{const r=$('#stopReason').value,n=$('#stopNote').value.trim();
  const err=!r?'請選擇停卡原因':(r==='其他'&&!n?'停卡原因為「其他」時請填寫說明':'');
  if(err){$('#stopErr').innerHTML=msg('err',err);return}
  Object.assign(card,{status:'stopping',stopReason:r,stopNote:n,stopBy:ME,stopAt:vcNow(),cleared:true});addLog('送出停卡',ME,r+(n?'：'+n:''));
  save();$('#stopModal').hidden=true;flash('ok','已送出停卡，等待銀行回覆；EIP 內的卡片資料已清除。');renderView()};

/* 改由他人接手 */
function openHand(){$('#handUser').innerHTML='<option value="">請選擇</option>'+VC_EMPLOYEES.filter(e=>vcEmpLabel(e)!==card.user).map(e=>`<option>${vcEmpLabel(e)}</option>`).join('');$('#handNote').value='';$('#handErr').innerHTML='';$('#handModal').hidden=false}
$('#handOk').onclick=()=>{const u=$('#handUser').value;if(!u){$('#handErr').innerHTML=msg('err','請選擇新使用人');return}
  const old=card.user,emp=vcEmpOf(u),n=$('#handNote').value.trim();Object.assign(card,{user:u,dept:emp?emp.dept:card.dept,cleared:true,firstView:null});
  addLog('改由他人接手',ME,`${old} → ${u}${n?'：'+n:''}；原使用人的卡片資料已清除`);save();$('#handModal').hidden=true;flash('ok',`已改由 ${esc(u)} 接手。新使用人需要卡號時，請按「重新交付」。`);renderView()};

/* 視窗關閉 */
$$('[data-close]').forEach(x=>x.onclick=()=>x.closest('.decision-modal').hidden=true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')$$('.decision-modal').forEach(m=>m.hidden=true)});

/* 啟動 */
if(mode==='new'){initForm()}
else{$('#formArea').hidden=true;$('#viewArea').hidden=false;renderView();
  if(params.get('done')==='submit')flash('ok','已送出銀行申請，等待銀行回傳卡號。');
  if(params.get('stop')==='1'&&['issued','deliverError'].includes(vcState(card)))openStop()}
