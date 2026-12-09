/* 虛擬卡額度申請：執行頁（公司虛擬信用卡管理（額度版）› 申請待處理 › 執行）
   - 設定者判斷：加到既有卡或另開新卡。
   - 實際額度／臨時額度／有效期限只能等於或低於（短於）核准值；與申請不同時必填原因。
   - 送出銀行 → 銀行處理中 → 成功自動「已執行」並更新卡片；失敗留在尚未執行。
   - 不執行：必填原因，簽核狀態維持已核准。 */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let db=vqLoad();
const role=(()=>{try{return sessionStorage.getItem('vqDemoRole')||'setter'}catch(e){return'setter'}})();
const canOp=role==='setter';
const params=new URLSearchParams(location.search);
const app=db.apps.find(a=>a.no===params.get('no'))||db.apps[0];
const row=(l,v)=>`<div class="field"><span class="label">${l}</span><div class="vc-val">${v}</div></div>`;
const flash=(t,h)=>{$('#flash').innerHTML=`<p class="vc-msg ${t}">${h}</p>`};
const ME='示範員工C';
const userCards=()=>db.cards.filter(c=>c.user===vqUser(app)&&['active','paused','applying'].includes(vqState(c)));

/* 畫面情境：切換示範的申請單 */
/* 只列畫面不同的代表情境；從列表點進其他單時，另外顯示該單號 */
const SCN=[['CBS-VCL-2026-00031','待執行－調整既有卡（調高＋延長期限）'],['CBS-VCL-2026-00032','待執行－新卡'],['CBS-VCL-2026-00034','待執行－調降額度'],['CBS-VCL-2026-00029','待執行－臨時調高'],['CBS-VCL-2026-00027','已執行'],['CBS-VCL-2026-00025','不執行']];
$('#mode').innerHTML=(SCN.some(x=>x[0]===app.no)?'':`<option value="${app.no}">${app.no}（從列表進入）</option>`)+SCN.map(([n,l])=>`<option value="${n}">${l}</option>`).join('');
$('#mode').value=app.no;$('#mode').onchange=e=>{location.search='?no='+e.target.value};
/* 申請內容：每個申請類型一行「[類型] 內容」 */
function reqLines(a){return`<div class="vq-req-lines">${vqReqParts(a).map(([t,x])=>`<div><span class="vq-type">${VQ_TYPE[t]}</span><span>${x}</span></div>`).join('')}</div>`}
const person=p=>`${vqEsc(p)}<span class="vq-dept">${VQ_DEPT[p]||''}</span>`;
$('#crumbLast').textContent=`虛擬卡額度申請（${app.no}）`;

function renderHead(){
  $('#title').innerHTML=`虛擬卡額度申請<span class="vc-title-id">（${app.no}）</span>`;$('#badge').innerHTML=vqExecBadge(app);
  $('#appRows').innerHTML=row('申請人',person(app.applicant))+row('申請核准日',app.approved)+row('用途說明',vqEsc(app.purpose))+row('佐證',vqProofs(app))+row('實際使用人',person(vqUser(app))).replace('class="field"','class="field vq-group-start"')+row('申請內容',reqLines(app));
  const cs=db.cards.filter(c=>c.user===vqUser(app));
  $('#curCards').innerHTML=cs.length?`<div class="vc-table-wrap"><table class="vc-table"><thead><tr><th>卡號</th><th>狀態</th><th>一般額度</th><th>臨時額度</th><th>已使用額度</th><th>有效期限</th></tr></thead><tbody>${cs.map(c=>`<tr><td class="vc-mono"><a href="card.html?id=${c.id}" target="_blank" rel="noopener">${vqMask(c.card)}</a></td><td>${vqBadge(c)}</td><td class="vc-num">${vqMoney(c.limit)}</td><td>${vqTempOn(c)?`${vqMoney(c.temp.amount)}<small class="vc-cell-sub">至 ${c.temp.end}</small>`:'—'}</td><td class="vc-num">${vqMoney(c.spent)}</td><td>${c.validTo}</td></tr>`).join('')}</tbody></table></div>`:'<p class="vc-dim" style="padding:14px 20px;margin:0">尚無虛擬卡，執行後會開一張新卡。</p>';
}

/* ---------- 執行設定 ---------- */
const R=app.req,has=t=>app.types.includes(t);
function renderSet(){
  /* 開新卡只適用「新卡」「調高額度」；調降、臨時調高、延長期限只能套用在既有卡 */
  const cs=userCards(),allowNew=has('new')||has('raise')||!cs.length,pick=cs.length&&!has('new')?cs[0].id:'new';
  const cardOpts=cs.map(c=>`<label class="${pick===c.id?'on':''}"><input type="radio" name="target" value="${c.id}"${pick===c.id?' checked':''}><span><b class="vc-mono">${vqMask(c.card)}${vqState(c)==='paused'?'<em class="vq-pause-tag">暫停使用中</em>':''}</b><small>一般額度 ${vqNum(c.limit)}．已使用額度 ${vqNum(c.spent)}．有效至 ${c.validTo}</small></span></label>`).join('')
    +(allowNew?`<label class="${pick==='new'?'on':''}"><input type="radio" name="target" value="new"${pick==='new'?' checked':''}><span><b>開一張新卡</b><small>向銀行申請新的虛擬子卡</small></span></label>`:'');
  let h=row('對應卡片',`<div class="vq-cardpick" id="pick">${cardOpts}</div>`);
  const needLimit=has('new')||has('raise')||has('lower');
  h+=`<div id="limitRow">${row('一般額度',`<div class="vc-inline"><span class="vc-unit">NT$</span><input class="control vc-amount" id="limit" inputmode="numeric"></div><span class="vq-cap" id="limitCap"></span><span class="vq-diff" id="limitDiff" hidden></span>`)}</div>`;
  if(has('temp'))h+=row('臨時調高',`<div class="vc-inline"><span class="vc-unit">NT$</span><input class="control vc-amount" id="tAmt" inputmode="numeric" value="${vqNum(R.temp.amount)}"></div><div class="vc-inline" style="margin-top:8px"><input class="control vc-date" id="tStart" value="${R.temp.start}"><span>～</span><input class="control vc-date" id="tEnd" value="${R.temp.end}"></div><span class="vq-cap">核准：${vqNum(R.temp.amount)}，${R.temp.start}～${R.temp.end}；金額不可高於、期間不可超出核准範圍</span><span class="vq-diff" id="tDiff" hidden></span>`);
  h+=`<div id="validRow">${row('有效期限',`<input class="control vc-date" id="valid"><span class="vq-cap" id="validCap"></span><span class="vq-diff" id="validDiff" hidden></span>`)}</div>`;
  h+=`<div id="reasonRow" hidden>${row('與申請不同的原因（必填）',`<textarea class="control" id="reason" rows="2" maxlength="200" placeholder="必填，會寫在通知信與申請異動紀錄中"></textarea>`)}</div><div id="setErr" style="padding:0 20px"></div>`;
  $('#setRows').innerHTML=h;
  $$('#pick input').forEach(r=>r.onchange=()=>{$$('#pick label').forEach(l=>l.classList.toggle('on',l.querySelector('input').checked));syncTarget()});
  ['limit','tAmt','tStart','tEnd','valid'].forEach(id=>{const el=$('#'+id);if(el)el.oninput=check});
  syncTarget();
}
const target=()=>($('#pick input:checked')||{}).value;
function syncTarget(){
  const t=target(),c=db.cards.find(x=>x.id===t),isNew=t==='new';
  const needLimit=isNew||has('raise')||has('lower');
  $('#limitRow').hidden=!needLimit;
  const capL=R.limit!=null?R.limit:(c?c.limit:null);
  if(needLimit){$('#limit').value=vqNum(capL!=null?capL:0);$('#limitCap').textContent=`${c&&!isNew?`目前 ${vqNum(c.limit)}；`:''}核准 ${vqNum(capL)}，不可高於核准值${has('lower')?'，也不可為 0':''}`}
  const needValid=isNew||has('extend');
  $('#validRow').hidden=!needValid;
  const capV=R.validTo||(c?c.validTo:vqAdd(vqToday(),365));
  if(needValid){$('#valid').value=capV;$('#validCap').textContent=`${c&&!isNew?`目前 ${c.validTo}；`:''}${R.validTo?`申請 ${R.validTo}，不可晚於申請日期`:'申請未指定，開新卡時請設定'}`}
  check();
}
const num=v=>Number(String(v||'').replace(/[^\d]/g,''));
function check(){
  const errs=[];let diff=false;
  const t=target(),c=db.cards.find(x=>x.id===t);
  if(c&&vqState(c)==='paused')errs.push('此卡暫停使用中，請先到卡片頁「恢復使用」後再執行');
  if(!$('#limitRow').hidden){const v=num($('#limit').value),cap=R.limit!=null?R.limit:(c?c.limit:0);
    if(!v)errs.push('請輸入一般額度');else if(v>cap)errs.push('一般額度不可高於核准值');
    if(has('lower')&&c&&v>=c.limit)errs.push('調降後的額度需低於目前額度');
    const d=v&&v!==cap;$('#limitDiff').hidden=!d;if(d){$('#limitDiff').textContent=`與申請不同：申請 ${vqNum(cap)} → 設定 ${vqNum(v)}`;diff=true}
    if(has('lower')&&c&&v&&v<c.spent)errs.push(`注意：設定後低於已使用額度 ${vqNum(c.spent)}，繳款前將無法刷卡`)}
  if(has('temp')){const a=num($('#tAmt').value),s=$('#tStart').value.trim(),e=$('#tEnd').value.trim();
    if(!a)errs.push('請輸入臨時調高金額');else if(a>R.temp.amount)errs.push('臨時調高金額不可高於核准值');
    if(s<R.temp.start||e>R.temp.end||s>e)errs.push('臨時調高期間需在核准範圍內，且起日不晚於迄日');
    const d=a!==R.temp.amount||s!==R.temp.start||e!==R.temp.end;$('#tDiff').hidden=!d;if(d){$('#tDiff').textContent=`與申請不同：申請 ${vqNum(R.temp.amount)}（${R.temp.start}～${R.temp.end}）`;diff=true}}
  if(!$('#validRow').hidden){const v=$('#valid').value.trim();
    if(!/^\d{4}\/\d{2}\/\d{2}$/.test(v))errs.push('有效期限格式為 YYYY/MM/DD');
    else{if(R.validTo&&v>R.validTo)errs.push('有效期限不可晚於申請日期');if(v<vqToday())errs.push('有效期限不可早於今天')}
    const d=R.validTo&&v!==R.validTo;$('#validDiff').hidden=!d;if(d){$('#validDiff').textContent=`與申請不同：申請 ${R.validTo} → 設定 ${v}`;diff=true}}
  $('#reasonRow').hidden=!diff;
  const pz=c&&vqState(c)==='paused';$('#setErr').innerHTML=pz?`<p class="vc-msg warn">此卡暫停使用中（${vqEsc(c.pause?c.pause.reason:'')}），需先到<a href="card.html?id=${c.id}" target="_blank" rel="noopener">卡片頁</a>「恢復使用」後才能執行。</p>`:'';
  return{errs:errs.filter(x=>!x.startsWith('注意')),warns:errs.filter(x=>x.startsWith('注意')),diff};
}

/* ---------- 送出 ---------- */
function collect(){
  const t=target(),c=db.cards.find(x=>x.id===t),out={target:t};
  if(!$('#limitRow').hidden)out.limit=num($('#limit').value);
  if(has('temp'))out.temp={amount:num($('#tAmt').value),start:$('#tStart').value.trim(),end:$('#tEnd').value.trim()};
  if(!$('#validRow').hidden)out.validTo=$('#valid').value.trim();
  return{out,c};
}
function openSend(){
  const r=check();
  if(r.diff&&!$('#reason').value.trim())r.errs.push('設定值與申請不同，請填寫原因');
  if(r.errs.length){$('#setErr').innerHTML=`<p class="vc-msg err">${r.errs.join('<br>')}</p>`;return}
  $('#setErr').innerHTML=r.warns.length?`<p class="vc-msg warn">${r.warns.join('<br>')}</p>`:'';
  const {out,c}=collect(),rows=[];
  if(!c)rows.push(['卡片','—','開一張新卡']);
  if(out.limit!=null)rows.push(['一般額度',c?vqNum(c.limit):'—',vqNum(out.limit)]);
  if(out.temp)rows.push(['臨時調高','—',`${vqNum(out.temp.amount)}（${out.temp.start}～${out.temp.end}）`]);
  if(out.validTo)rows.push(['有效期限',c?c.validTo:'—',out.validTo]);
  $('#sendSummary').innerHTML=`<p style="margin:0 0 8px">實際使用人：${vqEsc(vqUser(app))}　${c?`卡號 ${vqMask(c.card)}`:''}</p><table class="vq-change"><thead><tr><th>項目</th><th>目前</th><th>設定為</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td><td class="to">${x[2]}</td></tr>`).join('')}</tbody></table>${r.diff?`<p class="vc-msg warn" style="margin-top:10px">與申請不同，原因：${vqEsc($('#reason').value.trim())}</p>`:''}`;
  $('#sendModal').hidden=false;
}
$('#sendOk').onclick=()=>{
  const {out}=collect();app.pending={...out,reason:$('#reason')?$('#reason').value.trim():''};app.exec='sending';delete app.lastFail;vqSave(db);$('#sendModal').hidden=true;render();
  flash('ok','已送出銀行，等待銀行回覆。');
};
function bankDone(ok){
  const p=app.pending;if(!p)return;
  if(!ok){app.exec='pending';app.lastFail=`${vqNow()} 銀行回覆失敗（示意：系統忙碌，請稍後重試）`;delete app.pending;vqSave(db);render();flash('err','銀行處理失敗，申請維持「尚未執行」，可修正後重新送出。');return}
  let c=db.cards.find(x=>x.id===p.target);const at=vqNow(),log=[],Q=app.req||{};
  /* 與核准值不同才在該筆加註原因；有核准值才比較 */
  const dLimit=Q.limit!=null&&p.limit!==Q.limit,dValid=!!Q.validTo&&p.validTo!==Q.validTo,dTemp=!!(Q.temp&&p.temp)&&(p.temp.amount!==Q.temp.amount||p.temp.start!==Q.temp.start||p.temp.end!==Q.temp.end);
  if(!c){const id='VQ-2026-'+String(db.cards.length+1).padStart(4,'0');c={id,nick:app.purpose.slice(0,12),user:vqUser(app),card:'45327812000'+String(Math.floor(10000+Math.random()*89999)),limit:p.limit,temp:null,validTo:p.validTo,spent:0,status:'active',issued:vqToday(),log:[]};db.cards.push(c);log.push('開卡',`一般額度 ${vqMoney(p.limit)}；有效期限 ${p.validTo}`,dLimit||dValid)}
  else{
    if(p.limit!=null&&p.limit!==c.limit){log.push(p.limit>c.limit?'調高額度':'調降額度',`一般額度 ${vqMoney(c.limit)} → ${vqMoney(p.limit)}`,dLimit);c.limit=p.limit}
    if(p.temp){c.temp=p.temp;log.push('臨時調高',`臨時額度 ${vqMoney(p.temp.amount)}（${p.temp.start}～${p.temp.end}）${dTemp?`（核准 ${vqMoney(Q.temp.amount)}）`:''}`,dTemp)}
    if(p.validTo&&p.validTo!==c.validTo){log.push('延長期限',`有效期限 ${c.validTo} → ${p.validTo}`,dValid);c.validTo=p.validTo}
  }
  for(let i=0;i<log.length;i+=3)c.log.push([at,log[i],ME,`${log[i+1]}${log[i+2]&&p.reason?`（與申請不同，原因：${p.reason}）`:''}`,app.no]);
  app.card=c.id;app.exec='done';app.result={at,by:ME,limit:p.limit,temp:p.temp,validTo:p.validTo,reason:p.reason};delete app.pending;vqSave(db);render();
  flash('ok',`銀行處理成功，已標記「已執行」並通知申請人。<a href="card.html?id=${c.id}">查看卡片</a>`);
}

/* ---------- 不執行 ---------- */
$('#rjReason').innerHTML='<option value="">請選擇</option>'+VQ_REJECT.map(r=>`<option>${r}</option>`).join('');
$('#rjReason').onchange=()=>$('#rjNoteLabel').classList.toggle('req',$('#rjReason').value==='其他');
$('#rjOk').onclick=()=>{const r=$('#rjReason').value,n=$('#rjNote').value.trim();
  const e=!r?'請選擇原因':(r==='其他'&&!n?'原因為「其他」時請填寫說明':'');
  if(e){$('#rjErr').innerHTML=`<p class="vc-msg err">${e}</p>`;return}
  app.exec='reject';app.result={at:vqNow(),by:ME,reason:r,note:n};delete app.lastFail;vqSave(db);$('#rejectModal').hidden=true;render();flash('ok','已標記「不執行」，並通知申請人原因。')};
$$('[data-close]').forEach(b=>b.onclick=()=>{b.closest('.decision-modal').hidden=true});

function render(){
  renderHead();
  const pend=app.exec==='pending';
  $('#setPanel').hidden=!(pend&&canOp);
  if(pend&&canOp)renderSet();
  $('#resultPanel').hidden=!(app.exec==='done'||app.exec==='reject'||app.exec==='sending');
  if(app.exec==='sending'){const p=app.pending;$('#resultRows').innerHTML=row('狀態','銀行處理中，等待銀行回覆')+row('送出內容',[p.limit!=null?`一般額度 ${vqNum(p.limit)}`:'',p.temp?`臨時調高 ${vqNum(p.temp.amount)}（${p.temp.start}～${p.temp.end}）`:'',p.validTo?`有效至 ${p.validTo}`:''].filter(Boolean).join('，'))}
  else if(app.result){const x=app.result;$('#resultRows').innerHTML=row('執行結果',vqResultText(app))+row('處理人／時間',`${vqEsc(x.by)}　${x.at}`)+(app.card&&app.exec==='done'?row('卡片',`<a href="card.html?id=${app.card}" target="_blank" rel="noopener">${vqMask((db.cards.find(c=>c.id===app.card)||{}).card)}</a>`):'')}
  let acts='';
  if(pend&&canOp)acts=`<button class="btn" id="rejectBtn" type="button">不執行</button><button class="btn primary" id="sendBtn" type="button">送出銀行</button>`;
  if(app.exec==='sending')acts=`<span class="vc-dim">Demo 模擬：</span><button class="btn" id="simFail" type="button">銀行回覆失敗</button><button class="btn primary" id="simOk" type="button">銀行回覆成功</button>`;
  $('#actions').innerHTML=acts;
  if($('#sendBtn'))$('#sendBtn').onclick=openSend;
  if($('#rejectBtn'))$('#rejectBtn').onclick=()=>{$('#rjReason').value='';$('#rjNote').value='';$('#rjErr').innerHTML='';$('#rejectModal').hidden=false};
  if($('#simOk'))$('#simOk').onclick=()=>bankDone(true);
  if($('#simFail'))$('#simFail').onclick=()=>bankDone(false);
  if(pend&&!canOp)flash('warn','您沒有「發卡設定」權限，只能查看。');
  else if(pend&&app.lastFail)flash('err',vqEsc(app.lastFail));
}
render();
}
