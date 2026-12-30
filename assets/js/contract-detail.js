const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],params=new URLSearchParams(location.search),mode=$('#mode');
const DEPTS={'法務部':'李東海 (B125)','財務部':'周怡君 (F002)','代標代購事業本部／代購部':'示範員工E (B019)','代標代購事業本部／代購部／訂單服務課':'示範員工12 (B136)'};
const applicantUnits={T037:'總經理室／後勤支援部／人事總務課',T021:'代標代購事業本部／客服部'};
const DOC_NO='CBS-GCN-2026-00005';
// 範例資料：新增為空白；修改／查看／簽核載入範例；複製（?copy=1）帶入範例但清除單號與簽核資料
const SAMPLE={item:'審閱',partner:'雲端物流股份有限公司',biz:['物流','系統'],bizOther:'',
 summary:'與雲端物流公司簽訂 2027 年度跨境物流服務合約，約定服務範圍、計價方式與服務水準（SLA）。',
 clauses:{'付款條件':'第 5 條：每月結算，次月 25 日前以匯款支付，月結 30 天。','合約期限':'第 3 條：2027/01/01～2027/12/31，共 1 年。','解約條件':'第 11 條：任一方得於 30 日前書面通知終止；重大違約得立即終止。','賠償條件':'第 10 條：因可歸責於乙方之事由致甲方受損害者，乙方應負賠償責任，賠償上限為該年度已收費用總額。','特殊條款':'第 9 條：服務水準未達 98% 時，按月費 5% 計罰；違約金上限為年度費用 20%。','其他':''},
 clauseNone:['續約條件'],
 docs:{'合約送審申請表':'1','合約':'12','報價單':'2','協議書':'','其他':''},docOther:'',
 units:['法務部','財務部']};
function setForm(d){
  $$('input[name=item]').forEach(x=>x.checked=x.value===d.item);
  $('#partner').value=d.partner;$('#summary').value=d.summary;
  $$('input[name=biz]').forEach(x=>x.checked=d.biz.includes(x.value));$('#bizOther').value=d.bizOther;
  $$('[data-clause]').forEach(x=>x.value=d.clauses[x.dataset.clause]||'');
  $$('[data-clause-radio]').forEach(x=>{const n=x.dataset.clauseRadio,m=(d.clauseNone||[]).includes(n)?'none':(d.clauses[n]?'has':'');x.checked=x.value===m});
  syncClauses();
  $$('#docCount .doc-count-row').forEach(r=>{const box=r.querySelector('[data-doc]'),name=box.dataset.doc,n=r.querySelector('input[type=number]'),v=d.docs[name]||'';box.checked=!!v;n.value=v});
  $('#docOtherName').value=d.docOther;
  $('#countersignRows').innerHTML='';d.units.forEach(u=>addUnit(u));
  syncBiz();syncDocs();syncOur();
}
function blankForm(){return{item:'',partner:'',biz:[],bizOther:'',summary:'',clauses:{},clauseNone:[],docs:{'合約送審申請表':'1'},docOther:'',units:[]}}
function syncClauses(){$$('[data-clause-row]').forEach(r=>{const has=!!r.querySelector('[data-clause-radio][value=has]:checked'),t=r.querySelector('textarea');t.hidden=!has;if(!has)t.value=''})}
document.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('[data-clause-radio]'))syncClauses()});
function syncOur(){$('#ourCompany').textContent=$('#company').value}
$('#company').addEventListener('change',syncOur);
function syncBiz(){const on=$('#bizOtherChk').checked,ro=mode.value!=='new'&&mode.value!=='edit';$('#bizOther').hidden=!on;$('#bizOther').disabled=!on||ro;if(!on)$('#bizOther').value=''}
function syncDocs(){
  const ro=mode.value!=='new'&&mode.value!=='edit';let total=0,any=false;
  $$('#docCount .doc-count-row').forEach(r=>{const box=r.querySelector('[data-doc]'),n=r.querySelector('input[type=number]');n.disabled=ro||!box.checked;if(!box.checked)n.value='';[...r.children].forEach(x=>{if(x.matches('input.control,em'))x.hidden=!box.checked});if(box.checked){any=true;total+=Number(n.value)||0}});
  $('#docOtherName').disabled=ro||!$('#docOtherChk').checked;if(!$('#docOtherChk').checked)$('#docOtherName').value='';
  $('#docTotal').textContent=any?total:'—';
}
function addUnit(sel){
  const tr=document.createElement('tr');
  tr.innerHTML='<td><select class="control department-select"><option value="">請選擇部門單位</option>'+Object.keys(DEPTS).map(d=>`<option>${d}</option>`).join('')+'</select></td><td class="manager-cell">—</td><td><button class="link-btn" type="button">刪除</button></td>';
  const s=tr.querySelector('select'),m=tr.querySelector('.manager-cell');s.value=sel||'';m.textContent=DEPTS[s.value]||'—';
  s.onchange=()=>{m.textContent=DEPTS[s.value]||'—';refreshUnit(s)};tr.querySelector('.link-btn').onclick=()=>tr.remove();
  $('#countersignRows').appendChild(tr);enhanceUnit(s);
}
/* 會簽單位：申請人須選「需要會簽／不需要會簽」才能送出；簽核端顯示申請人的選擇（不需填原因）。與簽呈單、公司印鑑申請同一做法 */
const csBody=$('#csBody'),csRows=$('#countersignRows'),csError=$('#csError'),csState=$('#csState'),csPanel=$('#csPanel'),csStash=document.createDocumentFragment(),csRadios=$$('input[name="csNeed"]'),CIRCLED='①②③④⑤⑥⑦⑧⑨⑩';
const csValue=()=>{const r=csRadios.find(x=>x.checked);return r?r.value:''};
const csNoneNow=()=>document.body.classList.contains('readonly')&&csValue()==='none';
function csClear(){csError.hidden=true;csError.textContent='';csPanel.classList.remove('cs-invalid')}
function csRefresh(){csBody.hidden=csValue()!=='need'}
function applyCs(m,read,copy){
  const fresh=m==='new'&&!copy;
  // 全新合約送審：會簽單位清單為空、未選擇；其餘情境保留範例資料
  if(fresh){while(csRows.firstChild)csStash.appendChild(csRows.firstChild)}else if(csStash.firstChild){csRows.appendChild(csStash)}
  const none=mode.value==='approve-none'||params.get('cs')==='none';
  csRadios.forEach(r=>{r.checked=!fresh&&r.value===(read&&none?'none':'need');r.disabled=read});
  csClear();csRefresh();
  if(read){const n=csValue()==='none';csState.hidden=false;csState.className='cs-state '+(n?'none':'need');
    csState.textContent=n?'申請人聲明：本合約送審不需要會簽單位。如認為應會簽，請於簽核意見說明並退回。':'申請人選擇：需要會簽';csBody.hidden=n}
  else csState.hidden=true;
  csRoute();
}
function csRoute(){
  const none=csNoneNow();let n=0;
  $$('#routeBody .approval-stage').forEach(el=>{const t=el.querySelector('.stage-title');el.hidden=none&&/會簽單位/.test(t.textContent);if(!el.hidden){t.textContent=t.textContent.replace(/^[①-⑩]/,CIRCLED[n]);n++}});
  $$('#opinionSummary .opinion-list article').forEach(a=>{if(/^會簽/.test(a.querySelector('b').textContent))a.hidden=none});
}
function csCheck(){
  const v=csValue();let msg='';
  if(!v)msg='請選擇是否需要會簽單位。';
  else if(v==='need'){const rows=[...csRows.querySelectorAll('tr')];if(!rows.length||rows.some(r=>!r.querySelector('.department-select').value))msg='已選擇「需要會簽」，請至少設定一個會簽單位；若不需要會簽，請改選「不需要會簽」。'}
  csClear();if(!msg)return true;
  csError.textContent=msg;csError.hidden=false;csPanel.classList.add('cs-invalid');csPanel.scrollIntoView({block:'center',behavior:'smooth'});return false;
}
csRadios.forEach(r=>r.addEventListener('change',()=>{csClear();csRefresh()}));
/* 部門單位選擇：選完後主要顯示末層，上層路徑以灰色小字放下方；原生 select 保留為資料來源（隱藏） */
function splitUnit(text){const p=(text||'').split('／');return{leaf:p[p.length-1]||'',parent:p.slice(0,-1).join('／')}}
function escapeHtml(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function unitHtml(text,placeholder){
  if(!text)return`<span class="unit-leaf unit-placeholder">${placeholder||'請選擇部門單位'}</span>`;
  const u=splitUnit(text);
  return`<span class="unit-leaf">${escapeHtml(u.leaf)}</span>${u.parent?`<span class="unit-parent">${escapeHtml(u.parent)}</span>`:''}`;
}
function refreshUnit(select){
  const trigger=select.nextElementSibling;if(!trigger||!trigger.classList.contains('unit-trigger'))return;
  const opt=select.selectedOptions[0],text=select.value&&opt?opt.text:'';
  trigger.querySelector('.unit-text').innerHTML=unitHtml(text);
  trigger.title=text;
}
function enhanceUnit(select){
  if(select.dataset.enhanced)return;select.dataset.enhanced='1';select.classList.add('unit-native');select.tabIndex=-1;
  const trigger=document.createElement('button');trigger.type='button';trigger.className='unit-trigger';trigger.setAttribute('aria-haspopup','listbox');
  trigger.innerHTML='<span class="unit-text"></span><span class="unit-caret" aria-hidden="true"></span>';
  select.after(trigger);refreshUnit(select);
  trigger.onclick=()=>openUnitPop(select,trigger);
}
let unitPop=null,unitPopCtx=null;
function closeUnitPop(){if(!unitPop)return;unitPop.remove();unitPop=null;if(unitPopCtx&&unitPopCtx.trigger)unitPopCtx.trigger.setAttribute('aria-expanded','false');unitPopCtx=null}
function openUnitPop(select,trigger){
  if(document.body.classList.contains('readonly'))return;
  const reopen=unitPopCtx&&unitPopCtx.trigger===trigger;closeUnitPop();if(reopen)return;
  const options=[...select.options].filter(o=>o.value);
  unitPop=document.createElement('div');unitPop.className='unit-pop';unitPop.setAttribute('role','dialog');
  unitPop.innerHTML='<div class="unit-pop-head"><input type="search" class="unit-search" placeholder="搜尋部門單位" aria-label="搜尋部門單位"><button type="button" class="unit-pop-close" aria-label="關閉">×</button></div><ul class="unit-list" role="listbox"></ul><div class="unit-empty" hidden>找不到符合的部門單位</div>';
  const list=unitPop.querySelector('.unit-list'),search=unitPop.querySelector('.unit-search'),empty=unitPop.querySelector('.unit-empty');
  const render=q=>{
    const kw=q.trim().toLowerCase(),shown=options.filter(o=>!kw||o.text.toLowerCase().includes(kw));
    list.innerHTML=shown.map(o=>`<li role="option" tabindex="-1" data-value="${escapeHtml(o.value)}" class="${o.value===select.value?'is-selected':''}" aria-selected="${o.value===select.value}">${unitHtml(o.text)}</li>`).join('');
    empty.hidden=shown.length>0;
  };
  render('');document.body.appendChild(unitPop);
  trigger.setAttribute('aria-expanded','true');unitPopCtx={select,trigger};
  const place=()=>{
    if(!unitPop)return;
    if(window.matchMedia('(max-width:700px)').matches){unitPop.classList.add('is-sheet');unitPop.style.cssText='';return}
    unitPop.classList.remove('is-sheet');
    const r=trigger.getBoundingClientRect(),w=Math.max(r.width,340),left=Math.min(Math.max(8,r.left),window.innerWidth-w-8);
    unitPop.style.width=w+'px';unitPop.style.left=left+'px';
    const h=unitPop.offsetHeight,below=window.innerHeight-r.bottom-8;
    unitPop.style.top=(below>=Math.min(h,260)||r.top<h?r.bottom+4:Math.max(8,r.top-h-4))+'px';
  };
  place();unitPopCtx.place=place;
  const pick=li=>{select.value=li.dataset.value;refreshUnit(select);select.dispatchEvent(new Event('change',{bubbles:true}));closeUnitPop();trigger.focus()};
  list.onclick=e=>{const li=e.target.closest('li');if(li)pick(li)};
  search.oninput=()=>render(search.value);
  unitPop.querySelector('.unit-pop-close').onclick=()=>{closeUnitPop();trigger.focus()};
  unitPop.onkeydown=e=>{
    const items=[...list.querySelectorAll('li')],i=items.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();(items[i+1]||items[0])?.focus()}
    else if(e.key==='ArrowUp'){e.preventDefault();(i<=0?search:items[i-1]).focus()}
    else if(e.key==='Enter'&&document.activeElement.tagName==='LI'){e.preventDefault();pick(document.activeElement)}
    else if(e.key==='Enter'&&document.activeElement===search){e.preventDefault();items[0]&&pick(items[0])}
    else if(e.key==='Escape'){e.stopPropagation();closeUnitPop();trigger.focus()}
  };
  search.focus({preventScroll:true});
}
document.addEventListener('mousedown',e=>{if(unitPop&&!unitPop.contains(e.target)&&!e.target.closest('.unit-trigger'))closeUnitPop()});
window.addEventListener('resize',()=>{if(unitPopCtx&&unitPopCtx.place)unitPopCtx.place()});
window.addEventListener('scroll',e=>{if(unitPop&&!unitPop.contains(e.target)&&!unitPop.classList.contains('is-sheet'))closeUnitPop()},true);
$('.add-unit').onclick=()=>addUnit('');
function applyMode(){
  const m=mode.value==='approve-none'?'approve':mode.value,read=m==='view'||m==='approve'||m==='viewOwn'||m==='voided',no=params.get('no')||DOC_NO,copy=!!params.get('copy');
  const box={new:'newActions',edit:'editActions',view:'viewActions',viewOwn:'viewActions',voided:'viewActions',approve:'approveActions'}[m];
  $$('#newActions,#editActions,#approveActions,#viewActions').forEach(x=>x.hidden=x.id!==box);
  $('#routePanel').hidden=m==='new';$('#returnAlert').hidden=m!=='edit';$('#opinionSummary').hidden=!read;
  document.body.classList.toggle('readonly',read);document.body.classList.toggle('show-approval-details',read);
  $('#pageTitle').textContent=m==='new'?'新增合約送審申請書（尚未產生單號）':`${m==='approve'?'簽核':m==='edit'?'編輯':'查看'}合約送審申請書（${no}）`;
  $('#applyDate').textContent=m==='new'?'申請日期：送出簽核後由系統回寫':'申請日期：2026/09/24';
  setForm(m==='new'&&!copy?blankForm():SAMPLE);
  $$('input,select,textarea,button.link-btn').forEach(el=>{if(el===mode||el.closest('#decisionModal,.cv-modal'))return;if(el.matches('button'))return;el.disabled=read});
  $('#sampleFile').hidden=m==='new';
  syncBiz();syncDocs();$('#applicantUnit').textContent=applicantUnits[$('#applicant').value]||'';
  applyCs(m,read,copy);
}
mode.value=params.get('mode')||'new';if(!mode.value)mode.value='new';
mode.onchange=()=>{history.replaceState(null,'',`?mode=${mode.value}`);params.delete('copy');applyMode()};
$('#applicant').onchange=e=>{$('#applicantUnit').textContent=applicantUnits[e.target.value]||'未設定所屬部門'};
$('#bizOtherChk').onchange=syncBiz;$('#docCount').addEventListener('input',syncDocs);$('#docCount').addEventListener('change',syncDocs);
$('#routeToggle').onclick=()=>{const open=$('#routeBody').classList.toggle('route-collapsed');$('#routeToggle').textContent=open?'查看':'收合'};
$('#historyLink').onclick=()=>$('#historyModal').hidden=false;$$('[data-close-history]').forEach(x=>x.onclick=()=>$('#historyModal').hidden=true);
function openDecision(type){$('#decisionTitle').textContent=type==='approve'?'核准並批示':'退回原因';$('#decisionOpinion').placeholder=type==='approve'?'可填寫簽核意見（選填），留空可直接核准':'請輸入退回原因（必填）';$('#decisionOpinion').value='';$('#decisionModal').dataset.type=type;$('#decisionConfirm').textContent=type==='approve'?'確認核准':'確認退回';$('#decisionConfirm').className='btn '+(type==='approve'?'success':'danger-filled');$('#decisionModal').hidden=false}
$('#approveBtn').onclick=()=>openDecision('approve');$('#rejectBtn').onclick=()=>openDecision('reject');$$('[data-close-modal]').forEach(x=>x.onclick=()=>$('#decisionModal').hidden=true);
$('#decisionConfirm').onclick=()=>{const t=$('#decisionModal').dataset.type;if(t==='reject'&&!$('#decisionOpinion').value.trim()){alert('請輸入退回原因');return}alert(t==='reject'?'已退回申請':'本關已核准');$('#decisionModal').hidden=true};
// 送出簽核驗證
function validate(){
  if(!$('input[name=item]:checked'))return'請選擇申請項目。';
  if(!$('#partner').value.trim())return'請填寫對方簽約公司。';
  if(!$$('input[name=biz]:checked').length)return'請至少勾選一項業務類型。';
  if($('#bizOtherChk').checked&&!$('#bizOther').value.trim())return'請填寫其他業務類型說明。';
  if(!$('#summary').value.trim())return'請填寫合約說明（簡述）。';
  for(const row of $$('[data-clause-row]')){const n=row.dataset.clauseRow,pick=row.querySelector('[data-clause-radio]:checked');if(!pick)return`請選擇「${n}」是否有約定。`;if(pick.value==='has'&&!row.querySelector('textarea').value.trim())return`請填寫「${n}」的條文位置說明。`}
  const checked=$$('#docCount [data-doc]:checked');if(!checked.length)return'請至少勾選一項文件並填寫張數。';
  for(const box of checked){const n=box.closest('.doc-count-row').querySelector('input[type=number]');if(box.dataset.doc==='其他'&&!$('#docOtherName').value.trim())return'請填寫其他文件項目名稱。';if(!(Number(n.value)>=1))return`請填寫「${box.dataset.doc}」的張數。`}
  return'';
}
function submit(){const err=validate();if(err){alert(err);return}
  if(!csCheck())return;
  $('#pageTitle').textContent='合約送審申請書（CBS-GCN-2026-00011）';$('#applyDate').textContent='申請日期：'+new Date().toLocaleDateString('zh-TW',{year:'numeric',month:'2-digit',day:'2-digit'});
  alert('已送出簽核，系統已回寫申請日期與申請單號。')}
['#submitBtn','#submitBtn2'].forEach(s=>$(s).onclick=submit);['#saveDraft','#saveDraft2'].forEach(s=>$(s).onclick=()=>alert('已儲存草稿。'));
// 列印版：依目前畫面資料產生
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dash=v=>String(v||'').trim()||'—';
function buildPrint(){
  const m=mode.value,title=$('#pageTitle').textContent,mm=title.match(/（(CBS-[^）]+)）/);
  $('#pCompany').textContent=$('#company').value;$('#pDocNo').textContent=mm?mm[1]:'—';
  $('#pApplicant').textContent=$('#applicant').selectedOptions[0].textContent;$('#pUnit').textContent=dash($('#applicantUnit').textContent).split('／').pop();
  $('#pDate').textContent=m==='new'||/回寫/.test($('#applyDate').textContent)?'—':$('#applyDate').textContent.replace('申請日期：','');
  $('#pItem').textContent=dash($('input[name=item]:checked')?.value?'合約'+$('input[name=item]:checked').value:'');
  $('#pOur').textContent=dash($('#company').value);$('#pPartner').textContent=dash($('#partner').value);
  $('#pBiz').textContent=dash($$('input[name=biz]:checked').map(x=>x.value==='其他'?'其他：'+($('#bizOther').value||'—'):x.value).join('、'));
  $('#pSummary').textContent=dash($('#summary').value);
  $('#pAttach').textContent=$('#sampleFile').hidden?'未附附件':'已附 1 份：'+$('#sampleFile .file-name').textContent;
  $('#pClause').innerHTML=$$('[data-clause]').map(el=>{const row=el.closest('[data-clause-row]'),pick=row&&row.querySelector('[data-clause-radio]:checked'),v=!row?dash(el.value):!pick?'—':pick.value==='none'?'未約定':dash(el.value);return`<tr><th>${esc(el.dataset.clause)}</th><td>${esc(v).replace(/\n/g,'<br>')}</td></tr>`}).join('');
  let total=0;const rows=$$('#docCount .doc-count-row').filter(r=>r.querySelector('[data-doc]').checked).map(r=>{const name=r.querySelector('[data-doc]').dataset.doc,n=Number(r.querySelector('input[type=number]').value)||0;total+=n;return`<tr><td>${esc(name==='其他'?'其他：'+dash($('#docOtherName').value):name)}</td><td>${n||'—'}</td></tr>`});
  $('#pDocs').innerHTML=(rows.join('')||'<tr><td colspan="2">—</td></tr>')+`<tr class="print-total"><th>合計</th><td>${rows.length?total+' 張':'—'}</td></tr>`;
  const ops={'部級主管':'同意送審，請法務確認解約條款。','會簽單位':'建議補充違約金上限，已於合約中確認。'};
  $('#pApproval').innerHTML=m==='new'?'<tr><td colspan="5">尚未送出簽核</td></tr>':$$('.approval-stage:not([hidden])').map(st=>{const lv=st.querySelector('.stage-title').textContent.replace(/^[①-⑩]\s*/,''),t=st.querySelector('time').textContent.trim();return`<tr><td>${esc(lv)}</td><td>${esc(st.querySelector('.stage-person').textContent.trim())}</td><td>${esc(st.querySelector('.stage-status').textContent.trim())}</td><td>${esc(t==='—'?'—':t.slice(0,10))}</td><td>${esc(ops[lv]||'—')}</td></tr>`}).join('')+(m!=='new'&&csNoneNow()?'<tr><td colspan="5">會簽單位：不需要會簽（申請人聲明）</td></tr>':'');
}
window.addEventListener('beforeprint',buildPrint);
applyMode();
// 作廢（比照請款單、簽呈單、採購請購單）：申請人可在「申請中、簽核中、已退回、已核准」作廢；被其他單據（請款單）引用者不可作廢。
(function(){
  if(!window.ClaimVoid)return;
  const ME='示範員工A (T037)',viewBox=$('#viewActions'),editBox=$('#editActions'),titleEl=$('#pageTitle'),routeHead=$('#routePanel .round-badge');
  const NO_DEFAULT={'申請中':'CBS-GCN-2026-00005','簽核中':'CBS-GCN-2026-00005','已核准':'CBS-GCN-2026-00009'};
  const st=()=>params.get('st')||'簽核中',docNo=()=>params.get('no')||NO_DEFAULT[st()]||DOC_NO;
  const mk=()=>{const b=document.createElement('button');b.type='button';b.className='btn tool-action void-action';b.hidden=true;b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>作廢';return b};
  const btn=mk(),btn2=mk();viewBox.appendChild(btn);editBox.appendChild(btn2);
  const copyLink=viewBox.querySelector('a.tool-action');
  const routeOrig=[...document.querySelectorAll('#routeBody .approval-stage')].map(el=>[el,el.className,el.innerHTML]);
  let info=null;
  const nowTxt=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
  function sync(){
    const v=mode.value,voided=v==='voided',own=v==='viewOwn';
    routeOrig.forEach(([el,c,h])=>{el.className=c;el.innerHTML=h});routeHead.textContent='目前送審輪次：1';csRoute();
    $('#voidAlert').hidden=!voided;
    btn.hidden=!own;btn2.hidden=!(v==='edit'&&params.get('st')!=='草稿');
    if(copyLink)copyLink.hidden=voided&&params.get('copy')==='0';
    if(own)titleEl.textContent='查看合約送審申請書（'+docNo()+'）';
    if(!voided)return;
    const i=info||{reason:params.get('reason')||'簽約對象異動，作廢後重新送審。',time:params.get('at')||'2026/09/25 11:20',by:ME,from:params.get('from')||'簽核中'};
    titleEl.textContent='查看合約送審申請書（'+docNo()+'）';titleEl.insertAdjacentHTML('beforeend','<span class="void-badge">已作廢</span>');
    $('#voidReasonText').textContent=i.reason;$('#voidWhoText').textContent=i.by+'　'+i.time;
    routeHead.textContent='狀態：已作廢';
    const stages=[...document.querySelectorAll('#routeBody .approval-stage')];
    // 作廢前已核准：④法務單位、⑤財務單位、⑥總經理亦為已核准；其餘待簽核關卡標示已作廢
    if(i.from==='已核准')stages.slice(3).forEach((el,k)=>{el.className='approval-stage approved';const s=el.querySelector('.stage-status');s.className='stage-status approved';s.textContent='已核准';el.querySelector('time').textContent=k?'2026/09/25 10:00':'2026/09/24 16:30'});
    stages.forEach(el=>{if(!el.classList.contains('pending'))return;el.className='approval-stage voided';
      const s=el.querySelector('.stage-status');s.className='stage-status voided';s.textContent='已作廢';
      el.querySelector('.stage-person').textContent='申請人已作廢，流程終止';el.querySelector('time').textContent=i.time});
    $('#routePanel').hidden=false;
  }
  function openVoid(){
    const s=mode.value==='edit'?'已退回':st(),no=docNo();
    ClaimVoid.open({no,status:s,label:'合約送審申請書',blockers:ClaimVoid.blockersOf(no),
      warn:'此單已核准，作廢前請先確認尚未據此提出公司印鑑申請、用印或簽約。',
      onConfirm(reason){
        info={reason,time:nowTxt(),by:ME,from:s};
        params.set('no',no);mode.value='voided';history.replaceState(null,'','?mode=voided&no='+encodeURIComponent(no));
        applyMode();sync();ClaimVoid.toast('合約送審申請書已作廢。');
      }});
  }
  btn.addEventListener('click',openVoid);btn2.addEventListener('click',openVoid);
  mode.addEventListener('change',()=>{info=null;sync()});
  sync();
})();
