/* 虛擬卡額度申請：內容頁（新增／編輯／查看／簽核） */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const Q=new URLSearchParams(location.search);
const SCN={new:'mode=new',newCard:'mode=new&card=VQ-2026-0001&type=raise',edit:'mode=edit&no=CBS-VCL-2026-00030',viewSigning:'mode=view&no=CBS-VCL-2026-00036',approve:'mode=approve&no=CBS-VCL-2026-00035',viewPending:'mode=view&no=CBS-VCL-2026-00031',viewDone:'mode=view&no=CBS-VCL-2026-00020',viewReject:'mode=view&no=CBS-VCL-2026-00025'};
const MODE=Q.get('mode')||'new';
const editable=MODE==='new'||MODE==='edit';
const db=vqLoad();
const src=Q.get('no')?vaFind(Q.get('no')):Q.get('copy')?vaFind(Q.get('copy')):null;
const ORDER=['new','raise','lower','temp','extend'];
const AMT=['raise','lower','temp'];

/* 畫面情境選單 */
(()=>{const cur=Object.keys(SCN).find(k=>SCN[k]===location.search.slice(1))||(MODE==='new'?(Q.get('card')?'newCard':'new'):MODE==='edit'?'edit':MODE==='approve'?'approve':'viewSigning');$('#mode').value=cur;$('#mode').onchange=e=>location.search='?'+SCN[e.target.value]})();

/* 表單資料 */
const st={applicant:VA_ME,user:VA_ME,types:new Set(),card:'',limit:'',tAmt:'',tStart:'',tEnd:'',validTo:'',purpose:'',docs:[],files:[]};
const vqPlain=v=>String(v||'').replace(/<br\s*\/?>|<\/(p|div|li)>/gi,' ').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const vqRich=v=>/<[a-z][\s\S]*>/i.test(String(v||''))?String(v):vqEsc(v).replace(/\n/g,'<br>');
const purposeFilled=()=>{const d=document.createElement('div');d.innerHTML=st.purpose||'';return !!(d.textContent.trim()||d.querySelector('img'))};
const iso=s=>String(s||'').replace(/\//g,'-'),slash=s=>String(s||'').replace(/-/g,'/');
if(src){
  st.applicant=src.applicant;st.user=src.user||src.applicant;src.types.forEach(t=>st.types.add(t));st.card=src.card||'';
  const r=src.req||{};if(r.limit!=null)st.limit=r.limit;if(r.temp){st.tAmt=r.temp.amount;st.tStart=iso(r.temp.start);st.tEnd=iso(r.temp.end)}if(r.validTo)st.validTo=iso(r.validTo);
  st.purpose=src.purpose;st.docs=src.proofs.filter(p=>p.kind==='form').map(p=>p.no);
  st.files=Q.get('copy')?[]:src.proofs.filter(p=>p.kind==='file').map(p=>p.name);
  if(Q.get('copy')&&(MODE==='new')){/* 複製：臨時調高期間不帶入，避免帶到過去日期 */st.tStart='';st.tEnd=''}
}else{
  if(VA_UNIT[Q.get('applicant')])st.applicant=st.user=Q.get('applicant');
  if(Q.get('card')&&db.cards.some(c=>c.id===Q.get('card')&&c.user===st.user&&['active','paused'].includes(vqState(c))))st.card=Q.get('card');
  const t=Q.get('type');if(t&&VQ_TYPE[t])st.types.add(t);
}

/* 實際使用人須與申請人同一單位（簽核主管依申請人單位） */
const sameUnit=a=>Object.keys(VA_UNIT).filter(p=>VA_UNIT[p]===VA_UNIT[a]);
const myCards=()=>db.cards.filter(c=>c.user===st.user&&['active','paused'].includes(vqState(c)));
const card=()=>db.cards.find(c=>c.id===st.card);
const has=t=>st.types.has(t);
const num=v=>Number(String(v).replace(/,/g,''))||0;

/* 單據狀態 */
const status=MODE==='new'?'草稿':src?src.status:'草稿';
function header(){
  const no=MODE==='new'?'':src&&src.no;
  return`<section class="panel memo-basic-panel"><h2><span>${MODE==='new'?'新增虛擬卡額度申請（尚未產生單號）':`虛擬卡額度申請（${no||'尚未產生單號'}）`}${MODE==='new'?'':` <span class="va-badges">${vaStatus(status)}${src&&src.status==='已核准'?' '+vqExecBadge(src):''}</span>`}</span><small>${src&&src.submitted&&MODE!=='new'?`申請日期：${src.submitted}`:'申請日期：送出簽核後由系統回寫'}</small></h2><div class="panel-body basic-grid">
  <label><span class="label${editable?' req':''}">公司</span>${editable?`<select class="control" disabled><option>${VQ_COMPANY}</option></select><small class="field-note">公司虛擬信用卡以CBS公司名義申請，僅供 CBS 員工申請使用。</small>`:`<span class="va-text">${VQ_COMPANY}</span>`}</label>
  <label><span class="label${editable?' req':''}">申請人</span>${editable?`<select class="control" id="fApplicant">${Object.keys(VA_UNIT).map(p=>`<option${p===st.applicant?' selected':''}>${p}</option>`).join('')}</select><small class="field-note">${VA_UNIT[st.applicant]}</small>`:`<span class="va-text">${st.applicant}</span><small class="field-note">${VA_UNIT[st.applicant]}</small>`}</label>
  <label><span class="label${editable?' req':''}">實際使用人</span>${editable?`<select class="control" id="fUser">${sameUnit(st.applicant).map(p=>`<option${p===st.user?' selected':''}>${p}</option>`).join('')}</select><small class="field-note">${VA_UNIT[st.user]}</small><small class="field-note va-user-note">限與申請人同一單位。卡片發給實際使用人，額度與刷卡紀錄會顯示在他的「我的虛擬卡」。</small>`:`<span class="va-text">${st.user}</span><small class="field-note">${VA_UNIT[st.user]}</small>`}</label>
</div></section>`;
}

/* 申請內容 */
function cardLine(c){if(!c)return'';return`<div class="va-cur"><span>目前額度 <b>${vqMoney(vqEff(c))}</b>${vqTempOn(c)?`<small>（臨時調高至 ${c.temp.end}，一般額度 ${vqMoney(c.limit)}）</small>`:''}</span><span>已使用額度 <b>${vqMoney(c.spent)}</b></span><span>有效至 <b>${c.validTo}</b></span></div>${vqState(c)==='paused'?'<p class="va-warn" style="margin-top:6px">此卡目前暫停使用中，仍可提出申請；核准後需待虛擬卡設定人員「恢復使用」後才會執行。</p>':''}`}
const diffText=(base,v)=>v?`一般額度 ${vqNum(base)} → <b>${vqNum(v)}</b>（${v>=base?'+':''}${vqNum(v-base)}）`:`目前一般額度 ${vqNum(base)}`;
function contentEdit(){
  const cs=myCards(),c=card(),isNew=has('new');
  const typeBox=ORDER.map(t=>`<label><input type="checkbox" name="vType" value="${t}"${has(t)?' checked':''}> ${VQ_TYPE[t]}</label>`).join('');
  const cardRow=isNew?'':`<div class="va-row seal-row"><div class="seal-row-label"><span class="label req">對應卡片</span></div><div class="seal-row-body vertical">${cs.length?`<select class="control va-card" id="fCard"><option value="">請選擇要調整的卡片</option>${cs.map(x=>`<option value="${x.id}"${x.id===st.card?' selected':''}>${vqEsc(x.nick||x.id)}｜${vqMask(x.card)}${vqState(x)==='paused'?'（暫停使用中）':''}</option>`).join('')}</select>${cardLine(c)}`:`<p class="va-warn">實際使用人目前沒有可調整的虛擬卡（已到期或已註銷的卡無法調整），請改選「新卡」。</p>`}</div></div>`;
  const base=c?c.limit:0,v=num(st.limit);
  const diff=c?`<small class="va-hint" id="fDiff">${diffText(base,v)}</small>`:'';
  const limitRow=(isNew||has('raise')||has('lower'))?`<div class="va-row seal-row"><div class="seal-row-label"><span class="label req">${isNew?'期望額度':'調整後額度'}</span></div><div class="seal-row-body vertical"><div class="va-money"><span>NT$</span><input class="control" id="fLimit" inputmode="numeric" value="${st.limit===''?'':vqNum(st.limit)}" placeholder="${isNew?'請輸入期望額度':'請輸入調整後的一般額度'}"></div>${diff}<small class="va-hint">${isNew?'額度為循環額度，本期繳款後恢復；額度本身沒有期間。':has('lower')?'調降不可降為 0；如不再使用，請由虛擬卡設定人員註銷。':'填寫調整後的「一般額度」總額，不是增加的金額。'}</small></div></div>`:'';
  const tempRow=has('temp')?`<div class="va-row seal-row"><div class="seal-row-label"><span class="label req">臨時調高</span></div><div class="seal-row-body vertical"><div class="va-money"><span>NT$</span><input class="control" id="fTAmt" inputmode="numeric" value="${st.tAmt===''?'':vqNum(st.tAmt)}" placeholder="臨時期間的額度"></div><div class="va-period"><input class="control" type="date" id="fTStart" value="${st.tStart}"><span>～</span><input class="control" type="date" id="fTEnd" value="${st.tEnd}"></div><small class="va-hint">${c?`一般額度 ${vqNum(c.limit)}；`:''}期滿自動恢復為一般額度。天數上限待銀行回覆結帳日／繳款日後訂定。</small></div></div>`:'';
  const validRow=(isNew||has('extend'))?`<div class="va-row seal-row"><div class="seal-row-label"><span class="label req">${isNew?'期望有效期限':'延長至'}</span></div><div class="seal-row-body vertical"><input class="control" type="date" id="fValid" value="${st.validTo}">${c&&has('extend')?`<small class="va-hint">目前有效至 ${c.validTo}</small>`:''}<small class="va-hint">實際有效期限由虛擬卡設定人員執行時設定，不會超過核准的期限。</small></div></div>`:'';
  return`<section class="panel"><h2>申請內容</h2><div class="panel-body seal-rows">${notice()}
  <div class="va-row seal-row"><div class="seal-row-label"><span class="label req">申請類型</span></div><div class="seal-row-body vertical"><div class="va-types">${typeBox}</div><small class="va-hint">「新卡」不可與其他類型同時申請；調高、調降、臨時調高三選一，可與「延長期限」一起申請。</small></div></div>
  ${cardRow}${limitRow}${tempRow}${validRow}
  <div class="va-row seal-row"><div class="seal-row-label"><span class="label req">用途說明</span></div><div class="seal-row-body vertical"><div class="editor"><div class="editor-toolbar"><button type="button" data-command="bold" title="粗體"><b>B</b></button><button type="button" data-command="italic" title="斜體"><i>I</i></button><button type="button" data-command="insertUnorderedList">• 清單</button><label class="editor-select-label">大小<select id="fPurposeSize"><option value="3">一般</option><option value="4">大</option><option value="5">特大</option></select></label><label class="editor-color-label">顏色<input id="fPurposeColor" type="color" value="#1f2d3d" title="文字顏色"></label><button type="button" data-command="createLink">連結</button></div><div class="rich-editor control va-purpose" id="fPurpose" contenteditable="true" data-placeholder="請說明此卡要支付的項目，例如 ChatGPT Business 團隊方案（年繳）；也可直接把圖片（例如表格截圖）拖曳到此處上傳">${vqRich(st.purpose)}</div></div><small class="va-hint va-purpose-msg" id="fPurposeMsg" hidden></small><small class="va-hint">如佐證單據沒有金額（如簽呈單、合約送審申請），請在此說明預估費用與計費週期，例如「研討會報名費約 NT$ 4,000＋訂房約 NT$ 2,000」。</small></div></div>
  </div></section>`;
}
function contentView(){
  const a=src,c=db.cards.find(x=>x.id===a.card);
  const rows=[['申請類型',vqTypes(a)],a.card?['對應卡片',c?`${vqEsc(c.nick||c.id)}｜${vqMask(c.card)}${a.status!=='已核准'?cardLine(c):''}`:a.card]:null,['申請內容',vqReqText(a)],['用途說明',`<div class="va-rich">${vqRich(a.purpose)}</div>`]].filter(Boolean);
  return`<section class="panel"><h2>申請內容</h2><div class="panel-body seal-rows">${rows.map(([k,v])=>`<div class="va-row seal-row"><div class="seal-row-label"><span class="label">${k}</span></div><div class="seal-row-body va-text">${v}</div></div>`).join('')}</div></section>`;
}

/* 佐證資料 */
const lowerOnly=()=>st.types.size>0&&[...st.types].every(t=>t==='lower');
/* 附件與關聯單據（比照請款單） */
function linkedTable(nos,edit){
  if(!nos.length)return`<div class="linked-empty">${edit?'尚未引用任何單據':'未引用關聯單據'}</div>`;
  return`<table class="table linked-table"><thead><tr><th>核准日期</th><th>單號</th><th>表單類型</th><th>識別資訊</th><th class="va-amt">預估金額</th>${edit?'<th class="detail-act">刪除</th>':''}</tr></thead><tbody>${nos.map(no=>{const d=vaDoc(no),hide=edit&&!d.mine;return`<tr><td class="nowrap">${d.approved}</td><td><a class="linked-no" href="${vaDocUrl(no)}" target="_blank" rel="noopener" title="唯讀查看此單據">${no}</a></td><td>${vaDocType(no)}</td><td class="linked-title">${hide?'<span title="他人的單據於編輯時不顯示識別資訊">—</span>':vqEsc(d.title||'—')}</td><td class="va-amt">${hide?'<span title="他人的單據於編輯時不顯示">—</span>':amtCell(d)}</td>${edit?`<td class="detail-act"><button class="detail-remove" type="button" data-unlink="${no}" title="移除此關聯單據">🗑</button></td>`:''}</tr>`}).join('')}</tbody></table>${amtSummary(nos,edit)}`;
}
function amtCell(d){const a=d.amt;if(!a)return'—';if(a.nt==null)return`<span class="va-amt-na">${a.note||'—'}</span>`;return`<span class="va-amt-num">${vqMoney(a.nt)}</span>${a.note?`<small>${a.note}</small>`:''}`}
/* 合計：只加有金額的單據；編輯時他人的單據不計入也不顯示 */
function amtSummary(nos,edit){
  const ds=nos.map(vaDoc),shown=ds.filter(d=>!(edit&&!d.mine)),withAmt=shown.filter(d=>d.amt&&d.amt.nt!=null),none=shown.length-withAmt.length,hidden=ds.length-shown.length;
  const req=editable?vaBasis({req:reqObj(),cur:card()?{limit:card().limit}:{}}):vaBasis(src);
  const parts=[];
  parts.push(withAmt.length?`關聯單據預估金額合計 <b class="va-amt-total">${vqMoney(withAmt.reduce((t,d)=>t+d.amt.nt,0))}</b>（${withAmt.length} 筆）`:'關聯單據沒有可加總的金額');
  if(req)parts.push(`本次申請${(editable?has('temp'):(src.req||{}).temp)?'臨時調高額度':'額度'} <b class="va-amt-total">${vqMoney(req)}</b>`);
  const notes=[];if(none)notes.push(`另有 ${none} 筆單據無金額欄位或無法預估，請點單號查看`);if(hidden)notes.push(`${hidden} 筆他人的單據於簽核時才顯示金額`);
  return`<div class="va-amt-sum">${parts.join('；')}${notes.length?`<small>${notes.join('；')}。</small>`:''}<small>預估金額可能是月費、年費或一次性費用，與循環額度不一定能直接比較，請簽核人自行判斷。</small></div>`;
}
const fileCards=(files,edit)=>files.map((f,i)=>`<div class="file-card"><button class="file-preview" type="button" title="預覽附件"><span class="file-thumb">${(f.split('.').pop()||'').toUpperCase()}</span><span class="file-meta"><b class="file-name">${vqEsc(f)}</b><small class="file-status">✓ 已上傳・點擊預覽</small></span></button><button class="file-action file-download" type="button" title="下載附件">⇩</button>${edit?`<button class="file-action file-remove" type="button" data-fdel="${i}" title="移除附件">×</button>`:''}</div>`).join('');
function proofEdit(){
  return`<section class="panel"><h2><span class="${lowerOnly()?'':'label req va-h2req'}">附件與關聯單據</span></h2><div class="panel-body attach-body">
  <div class="att-sec linked-sec"><h3>關聯單據</h3><div class="help linked-help">若為EIP表單，請直接選擇關聯單據，無須額外上傳附件，點選單號連結可以查看原單據內容。</div>${linkedTable(st.docs,true)}<button class="add detail-add linked-add" id="addLinked" type="button">＋ 引用已核准單據</button></div>
  <div class="att-sec"><h3>上傳檔案</h3><div class="attachment-area">${fileCards(st.files,true)}<button class="upload-btn" type="button" id="addFile">📎 選擇上傳附件</button></div><div class="help">※ 如報價單、訂閱方案說明等需於簽核時一併審閱之資料，請於此處檢附。<br>※ 單一檔案最大 5 MB，最多 20 個檔案。</div></div>
  <p class="help va-proof-rule">${lowerOnly()?'只申請調降額度可免附佐證。':'關聯單據與上傳檔案至少提供一項；只申請延長期限也需要附佐證。'}</p>
  </div></section>`;
}
function proofView(){
  const files=src.proofs.filter(p=>p.kind==='file').map(p=>p.name),docs=src.proofs.filter(p=>p.kind==='form').map(p=>p.no);
  return`<section class="panel"><h2>附件與關聯單據</h2><div class="panel-body attach-body"><div class="att-sec linked-sec"><h3>關聯單據</h3>${linkedTable(docs,false)}</div><div class="att-sec"><h3>上傳檔案</h3>${files.length?`<div class="attachment-area">${fileCards(files,false)}</div>`:'<div class="linked-empty">未上傳附件</div>'}</div></div></section>`;
}
/* 引用已核准單據彈窗（比照請款單）：預設列出自己的已核准單據；他人的單據須輸入完整單號，且不顯示識別資訊 */
function openPicker(){
  const used=new Set(st.docs),sel=new Set(),okDoc=d=>d.status==='已核准'&&VA_LINK_TYPES.includes(vaDocType(d.no));
  const ov=document.createElement('div');ov.className='linkpick-ov';
  ov.innerHTML=`<div class="linkpick" role="dialog" aria-modal="true"><div class="linkpick-head"><h3>引用已核准單據</h3><button class="linkpick-x" type="button" aria-label="關閉">×</button></div><div class="linkpick-filter"><select class="control lp-type"><option value="">全部表單類型</option>${VA_LINK_TYPES.map(t=>`<option>${t}</option>`).join('')}</select><input class="control lp-q" placeholder="搜尋單號或識別資訊；他人的單據請輸入完整單號" autocomplete="off"></div><div class="linkpick-body"></div><div class="linkpick-foot"><span class="lp-count">已選 0 筆</span><span class="lp-spacer"></span><button class="btn lp-cancel" type="button">取消</button><button class="btn primary lp-ok" type="button" disabled>加入所選單據</button></div></div>`;
  document.body.appendChild(ov);document.body.style.overflow='hidden';
  const q=s=>ov.querySelector(s),body=q('.linkpick-body'),ok=q('.lp-ok');
  const item=(d,foreign)=>{const u=used.has(d.no);return`<label class="lp-item${u?' used':''}"><input type="checkbox" data-no="${d.no}"${u?' disabled checked':sel.has(d.no)?' checked':''}><span class="lp-no">${d.no}</span><span class="lp-kind">${vaDocType(d.no)}</span><span class="lp-title">${foreign?'<i>—</i>':vqEsc(d.title||'—')}</span><span class="lp-date">${u?'<em>已加入</em>':'核准 '+d.approved}</span></label>`};
  const draw=()=>{
    const ty=q('.lp-type').value,t=q('.lp-q').value.trim().toLowerCase();
    const own=VA_DOCS.filter(d=>d.mine&&okDoc(d)&&(!ty||vaDocType(d.no)===ty)&&(!t||d.no.toLowerCase().includes(t)||(d.title||'').toLowerCase().includes(t))).sort((a,b)=>b.approved.localeCompare(a.approved));
    const any=t?VA_DOCS.find(d=>d.no.toLowerCase()===t):null,foreign=any&&!any.mine&&okDoc(any)?any:null;
    let msg='';
    if(any&&!okDoc(any))msg=any.status!=='已核准'?'此單據尚未核准，不可引用':'此類表單不可作為關聯單據';
    else if(t&&!own.length&&!foreign)msg='查無符合的已核准單據；他人的單據請輸入完整單號';
    else if(!t&&!own.length)msg='沒有可引用的已核准單據；他人的單據請輸入完整單號搜尋';
    body.innerHTML=(own.length?`<div class="lp-group"><span>${t?'符合的單據':'我的已核准單據'}（${own.length}）</span></div><div class="lp-cols"><span></span><span>單號</span><span>表單類型</span><span>識別資訊</span><span>核准日期</span></div>`+own.map(d=>item(d,false)).join(''):'')+(foreign?`<div class="lp-group"><span>他人的單據（完整單號符合）</span></div>`+item(foreign,true):'')+(msg?`<div class="lp-empty">${msg}</div>`:'');
  };
  const count=()=>{q('.lp-count').textContent=`已選 ${sel.size} 筆`;ok.disabled=!sel.size;ok.textContent=sel.size?`加入所選單據（${sel.size}）`:'加入所選單據'};
  body.addEventListener('change',e=>{const n=e.target.dataset.no;if(!n)return;e.target.checked?sel.add(n):sel.delete(n);count()});
  q('.lp-type').onchange=draw;q('.lp-q').oninput=draw;
  const close=()=>{ov.remove();document.body.style.overflow='';document.removeEventListener('keydown',esc,true)};
  const esc=e=>{if(e.key==='Escape'){e.preventDefault();close()}};document.addEventListener('keydown',esc,true);
  q('.linkpick-x').onclick=close;q('.lp-cancel').onclick=close;ov.addEventListener('mousedown',e=>{if(e.target===ov)close()});
  ok.onclick=()=>{sel.forEach(n=>{if(!st.docs.includes(n))st.docs.push(n)});close();render()};
  draw();count();q('.lp-q').focus();
}
/* 注意事項：比照國外出差申請「國外出差資訊」區塊最上方的【注意事項】 */
const notice=()=>`<div class="note-lines"><b>【注意事項】</b><br>一、以外幣刷卡時，銀行會另收國外交易手續費（約 1.5%）。<br>二、外幣消費依銀行入帳時的匯率換算新台幣，<b>申請額度時請預留手續費與匯差</b>。</div>`;

/* 簽核路線 */
function routeData(){
  const a=editable?{applicant:st.applicant,req:reqObj(),cur:card()?{limit:card().limit}:{}}:src;
  const r=vaRoute(a);
  if(editable)return r.map(x=>Object.assign(x,{s:'wait'}));
  const ap=src.status==='已核准',idx=src.signer?r.findIndex(x=>x.stage===src.stage):-1;
  return r.map((x,i)=>Object.assign(x,{s:ap||idx>i?'approved':idx===i?'pending':'wait',at:ap?(i===r.length-1?src.approved:vqAdd(src.approved,-Math.max(0,Math.min(2,r.length-2-i)))):idx>i?vqAdd(src.submitted,Math.min(i,1)):'',person:idx===i?src.signer:x.person}));
}
function route(){
  const r=routeData(),basis=editable?vaBasis({req:reqObj(),cur:card()?{limit:card().limit}:{}}):vaBasis(src);
  const lab={approved:'已核准',pending:'待簽核',wait:editable?'預計':'尚未簽核'};
  return`<section class="panel v2-route-wide va-route"><h2><span class="route-heading"><span>${editable?'預計簽核路線':'簽核路線與關卡'}</span>${basis?`<span class="round-badge">依調整後總額度 ${vqMoney(basis)}</span>`:''}</span></h2><div class="body route">${r.map((x,i)=>`<div class="approval-stage ${x.s==='approved'?'approved':x.s==='pending'?'pending':''}"><div class="stage-title">${'①②③④⑤⑥⑦⑧'[i]} ${x.stage}</div><span class="stage-status ${x.s==='approved'?'approved':x.s==='pending'?'pending':''}">${lab[x.s]}</span><div class="stage-person">${x.person}</div><time>${x.at||'—'}</time></div>`).join('')}</div>${editable?'<p class="va-route-note">主管關卡依「調整後總額度」比照請款單核決級距（臨時調高以臨時額度、只延長期限以目前額度計算），再經財務人員、虛擬卡設定人員。（暫定）</p>':''}</section>`;
}

/* 右側：執行紀錄、簽核意見 */
function execPanel(){
  if(editable||!src||src.status!=='已核准')return'';
  const a=src,x=a.result,c=db.cards.find(k=>k.id===a.card);
  let body='';
  if(a.exec==='pending'||a.exec==='sending')body=`<p class="va-text">${vqExecBadge(a)}</p><p class="help">已核准，等待虛擬卡設定人員於「作業管理 › 公司虛擬信用卡管理」執行；完成後會寄信通知申請人。</p>`;
  else if(a.exec==='done')body=`<table class="handling-table"><tbody><tr><th>執行狀態</th><td>${vqExecBadge(a)}</td></tr><tr><th>執行時間</th><td>${x.at}</td></tr><tr><th>執行者</th><td>${x.by}</td></tr><tr><th>實際設定</th><td>${vqResultText(a)}</td></tr></tbody></table>${c&&(a.user||a.applicant)===VA_ME?`<p><a class="row-action" href="../virtual-quota/my-card.html?id=${c.id}">查看卡片：${vqEsc(c.nick||c.id)}</a></p>`:''}`;
  else body=`<table class="handling-table"><tbody><tr><th>執行狀態</th><td>${vqExecBadge(a)}</td></tr><tr><th>處理時間</th><td>${x.at}</td></tr><tr><th>處理者</th><td>${x.by}</td></tr><tr><th>不執行原因</th><td>${vqEsc(x.reason)}${x.note?`<br>${vqEsc(x.note)}`:''}</td></tr></tbody></table><p class="help">簽核狀態維持「已核准」，此單不會再執行，也不影響卡片額度。如需重新申請，請使用「複製」另開新單。</p>`;
  return`<section class="panel handling-panel"><h2>執行紀錄</h2><div class="panel-body">${body}</div></section>`;
}
function opinions(){
  if(editable||!src)return'';
  const op=src.status==='已核准'?[['財務人員','王美玲 (F012)','預算內，同意。'],['部級主管','羅弘奕 (B019)','同意，請依用途使用。']]:[];
  return`<section class="panel unit-panel opinion-summary"><h2>簽核意見彙整</h2>${op.length?`<div class="opinion-list">${op.map(o=>`<article><div><b>${o[0]}</b><span>${o[1]}</span><span class="stage-status approved">已核准</span></div><p>${o[2]}</p></article>`).join('')}</div>`:'<p class="note">目前沒有簽核意見。</p>'}</section>`;
}

/* 組合 */
function reqObj(){const r={};if(has('new')||has('raise')||has('lower'))r.limit=num(st.limit)||null;if(has('temp'))r.temp={amount:num(st.tAmt),start:slash(st.tStart),end:slash(st.tEnd)};if(has('new')||has('extend'))r.validTo=slash(st.validTo);return r}
function returnAlert(){if(!src||!src.returned||MODE!=='edit')return'';const r=src.returned;return`<section class="return-alert"><div class="icon">!</div><div><h3>虛擬卡額度申請已退回</h3><div class="return-info"><div><span>退回者：</span><b>${r.by}（${r.stage}）</b></div><div><span>退回原因：</span><b>${vqEsc(r.reason)}</b></div><div><span>重新送審：</span><b>需重新簽核（從第一關開始）</b></div></div></div></section>`}
function render(){
  const main=editable?header()+contentEdit()+proofEdit():header()+contentView()+proofView();
  const side=execPanel()+opinions();
  $('#app').innerHTML=returnAlert()+route()+`<div class="detail-grid${side?'':' va-single'}"><div>${main}</div>${side?`<aside>${side}</aside>`:''}</div>`;
  bind();
}
function actions(){
  const A=$('#actions');
  if(editable)A.innerHTML=`<button class="btn" type="button" id="draft">儲存草稿</button><button class="btn primary" type="button" id="submit">送出簽核</button>`;
  else if(MODE==='approve')A.innerHTML=`<button class="btn approve" type="button" id="approveBtn">核准本關</button><button class="btn reject" type="button" id="rejectBtn">退回 (重新簽核)</button><span class="action-divider"></span><button class="btn tool-action" type="button" onclick="window.print()">列印</button>`;
  else A.innerHTML=`<button class="btn tool-action" type="button" onclick="window.print()">列印</button>${src&&src.applicant===VA_ME?`<a class="btn tool-action" href="detail.html?mode=new&copy=${encodeURIComponent(src.no)}">複製</a>`:''}`;
}
function flash(msg,err){$('#flash').innerHTML=`<div class="va-flash${err?' err':''}">${msg}</div>`;$('#flash').scrollIntoView({block:'nearest'})}

/* 互動 */
function bind(){
  if(!editable)return;
  const on=(s,ev,f)=>{const el=$(s);if(el)el.addEventListener(ev,f)};
  on('#fApplicant','change',e=>{const old=st.applicant;st.applicant=e.target.value;if(st.user===old||VA_UNIT[st.user]!==VA_UNIT[st.applicant]){st.user=st.applicant;st.card=''}render()});
  on('#fUser','change',e=>{st.user=e.target.value;st.card='';render()});
  $$('[name=vType]').forEach(b=>b.onchange=()=>{
    const t=b.value;
    if(b.checked){if(t==='new')st.types=new Set(['new']);else{st.types.delete('new');if(AMT.includes(t))AMT.forEach(x=>st.types.delete(x));st.types.add(t)}}
    else st.types.delete(t);
    if(has('new'))st.card='';render();
  });
  on('#fCard','change',e=>{st.card=e.target.value;render()});
  const money=(sel,k)=>on(sel,'input',e=>{const raw=e.target.value.replace(/[^\d]/g,'');st[k]=raw?Number(raw):'';e.target.value=raw?vqNum(raw):'';refreshRoute()});
  money('#fLimit','limit');money('#fTAmt','tAmt');
  on('#fLimit','input',()=>{const d=$('#fDiff'),c=card();if(d&&c)d.innerHTML=diffText(c.limit,num(st.limit))});
  on('#fTStart','change',e=>{st.tStart=e.target.value});on('#fTEnd','change',e=>{st.tEnd=e.target.value});on('#fValid','change',e=>{st.validTo=e.target.value});
  on('#fPurpose','input',e=>{st.purpose=e.target.innerHTML});
  {const ed=$('#fPurpose'),msg=$('#fPurposeMsg');
  if(ed){
    $$('.va-page .editor-toolbar [data-command]').forEach(b=>b.onclick=()=>{let v=null;if(b.dataset.command==='createLink')v=prompt('請輸入連結網址');if(b.dataset.command!=='createLink'||v)document.execCommand(b.dataset.command,false,v);ed.focus();st.purpose=ed.innerHTML});
    $('#fPurposeSize').onchange=e=>{document.execCommand('fontSize',false,e.target.value);ed.focus();st.purpose=ed.innerHTML};
    $('#fPurposeColor').oninput=e=>{document.execCommand('foreColor',false,e.target.value);ed.focus();st.purpose=ed.innerHTML};
    ['dragenter','dragover'].forEach(t=>ed.addEventListener(t,e=>{e.preventDefault();ed.classList.add('drag-over')}));
    ['dragleave','drop'].forEach(t=>ed.addEventListener(t,()=>ed.classList.remove('drag-over')));
    ed.addEventListener('drop',e=>{
      e.preventDefault();msg.hidden=true;
      const files=[...(e.dataTransfer?.files||[])],imgs=files.filter(f=>f.type.startsWith('image/'));
      if(files.length>imgs.length){msg.textContent='用途說明只能拖曳圖片；其他檔案請使用「佐證」的上傳檔案。';msg.hidden=false}
      imgs.forEach(f=>{const r=new FileReader();r.onload=()=>{ed.focus();document.execCommand('insertImage',false,r.result);st.purpose=ed.innerHTML};r.readAsDataURL(f)});
    });
  }}
  $$('[data-unlink]').forEach(b=>b.onclick=()=>{st.docs=st.docs.filter(n=>n!==b.dataset.unlink);render()});
  on('#addLinked','click',openPicker);
  $$('[data-fdel]').forEach(b=>b.onclick=()=>{st.files.splice(+b.dataset.fdel,1);render()});
  on('#addFile','click',()=>{st.files.push(`佐證文件_${st.files.length+1}.pdf`);render()});
}
function refreshRoute(){const sum=$('.va-amt-sum');if(sum&&editable){const t=document.createElement('div');t.innerHTML=amtSummary(st.docs,true);sum.replaceWith(t.firstElementChild)}const old=$('.va-route');if(old){const t=document.createElement('div');t.innerHTML=route();old.replaceWith(t.firstElementChild)}}
function validate(){
  const e=[],c=card(),T=vqToday();
  if(VA_UNIT[st.user]!==VA_UNIT[st.applicant])e.push('實際使用人須與申請人同一單位。');
  if(!st.types.size)e.push('請選擇申請類型。');
  if(st.types.size&&!has('new')){if(!myCards().length)e.push('實際使用人目前沒有可調整的虛擬卡，請改選「新卡」。');else if(!c)e.push('請選擇對應卡片。')}
  const v=num(st.limit);
  if(has('new')&&!v)e.push('請輸入期望額度。');
  if(c&&has('raise')){if(!v)e.push('請輸入調整後額度。');else if(v<=c.limit)e.push(`調高額度須大於目前一般額度 ${vqNum(c.limit)}。`)}
  if(c&&has('lower')){if(!v)e.push('請輸入調整後額度；調降不可降為 0，如不再使用請由虛擬卡設定人員註銷。');else if(v>=c.limit)e.push(`調降額度須小於目前一般額度 ${vqNum(c.limit)}。`)}
  if(has('temp')){const t=num(st.tAmt);if(!t)e.push('請輸入臨時調高額度。');else if(c&&t<=c.limit)e.push(`臨時調高額度須大於目前一般額度 ${vqNum(c.limit)}。`);
    if(!st.tStart||!st.tEnd)e.push('請填寫臨時調高期間。');else{if(slash(st.tStart)<T)e.push('臨時調高開始日不可早於今天。');if(st.tEnd<=st.tStart)e.push('臨時調高結束日須晚於開始日。')}}
  if(has('new')){if(!st.validTo)e.push('請填寫期望有效期限。');else if(slash(st.validTo)<=T)e.push('期望有效期限須晚於今天。')}
  if(has('extend')&&c){if(!st.validTo)e.push('請填寫延長後的有效期限。');else if(slash(st.validTo)<=c.validTo)e.push(`延長後的有效期限須晚於目前有效期限 ${c.validTo}。`)}
  if(!purposeFilled())e.push('請填寫用途說明。');
  if(st.types.size&&!lowerOnly()&&!st.docs.length&&!st.files.length)e.push('請提供佐證：引用關聯單據或上傳檔案，至少一項。');
  return e;
}
function bindActions(){
  const on=(s,f)=>{const el=$(s);if(el)el.onclick=f};
  on('#draft',()=>flash('Demo：已儲存草稿。'));
  on('#submit',()=>{const e=validate();if(e.length)return flash(`<b>無法送出，請修正以下項目：</b><ul>${e.map(x=>`<li>${x}</li>`).join('')}</ul>`,true);
    const r=vaRoute({applicant:st.applicant,req:reqObj(),cur:card()?{limit:card().limit}:{}});
    flash(`Demo：已送出簽核，單號 <b>CBS-VCL-2026-00038</b>。第一關：${r[0].stage} ${r[0].person}。`)});
  let kind='approve';
  const open=k=>{kind=k;$('#decisionTitle').textContent=k==='approve'?'核准本關':'退回 (重新簽核)';$('#decisionLabel').className=k==='approve'?'label':'label req';$('#decisionLabel').textContent=k==='approve'?'簽核意見':'退回原因';$('#decisionOpinion').placeholder=k==='approve'?'可填寫簽核意見（選填），留空可直接核准':'請說明退回原因（必填）';$('#decisionConfirm').textContent=k==='approve'?'確認核准':'確認退回';$('#decisionOpinion').value='';$('#decisionErr').hidden=true;$('#decisionModal').hidden=false};
  on('#approveBtn',()=>open('approve'));on('#rejectBtn',()=>open('reject'));
  $$('[data-close-modal]').forEach(b=>b.onclick=()=>$('#decisionModal').hidden=true);
  $('#decisionConfirm').onclick=()=>{if(kind==='reject'&&!$('#decisionOpinion').value.trim()){$('#decisionErr').hidden=false;return}$('#decisionModal').hidden=true;$('#actions').innerHTML='<span class="va-done">已'+(kind==='approve'?'核准':'退回')+'，Demo 不變更資料</span>';flash(kind==='approve'?'Demo：已核准本關，送往下一關「虛擬卡設定人員」。':'Demo：已退回申請人，申請人修正後需從第一關重新簽核。')};
}
if(!src&&MODE!=='new'){$('#app').innerHTML='<p class="empty">找不到這張申請單。</p>'}else{actions();render();bindActions();if(Q.get('print')==='1')setTimeout(()=>window.print(),300)}
