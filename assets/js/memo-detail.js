const params=new URLSearchParams(location.search),mode=document.getElementById('mode'),routePanel=document.getElementById('routePanel'),routeBody=document.getElementById('routeBody'),routeToggle=document.getElementById('routeToggle'),historyModal=document.getElementById('historyModal'),returnAlert=document.getElementById('returnAlert'),roundSummary=document.getElementById('roundSummary'),roundBadge=document.getElementById('roundBadge');
function applyMode(){
  const rawMode=mode.value,m=(rawMode==='view-own'||rawMode==='voided')?'view':rawMode==='approve-none'?'approve':rawMode,isRead=m==='view'||m==='approve',isCopy=m==='new'&&params.has('copy'),formNo=params.get('no'),wasReturned=m==='edit';
  document.body.classList.toggle('readonly',isRead);
  document.body.classList.toggle('show-approval-details',m==='view'||m==='approve');
  document.getElementById('newActions').hidden=m!=='new';
  document.getElementById('editActions').hidden=m!=='edit';
  document.getElementById('approveActions').hidden=m!=='approve';
  document.getElementById('viewActions').hidden=m!=='view';
  document.querySelector('.opinion-summary').hidden=!(m==='view'||m==='approve');
  returnAlert.hidden=!wasReturned;
  roundSummary.hidden=!wasReturned;
  roundBadge.textContent=wasReturned?'目前送審輪次：2':'目前送審輪次：1';
  routePanel.hidden=m==='new';
  if(m!=='new'){routeBody.classList.add('route-collapsed');routeToggle.textContent='查看'}
  document.querySelectorAll('.panel .control').forEach(x=>x.disabled=isRead);
  const editor=document.getElementById('description');editor.contentEditable=String(!isRead);
  document.querySelector('.editor-toolbar').hidden=isRead;
  document.getElementById('pageTitle').textContent=m==='new'?'新增簽呈單（尚未產生單號）':m==='edit'?`修改簽呈單（${formNo||'CBS-GSI-2026-00003'}）`:m==='approve'?`簽核簽呈單（${formNo||'CBS-GSI-2026-00002'}）`:`查看簽呈單（${formNo||'CBS-GSI-2026-00001'}）`;
  document.getElementById('applyDate').textContent=m==='new'?'申請日期：送出簽核後由系統回寫':'申請日期：2026/09/16';
  document.getElementById('subject').value=isCopy?'年度教育訓練計畫－複製':formNo==='CBS-GSI-2026-00007'?'客服品質改善方案':m==='new'?'':'年度教育訓練計畫';
  if(m!=='new'&&!editor.innerHTML)editor.innerHTML=formNo==='CBS-GSI-2026-00007'?'<p>為提升客服回覆品質與處理效率，擬調整客服作業流程並建立案件追蹤機制，請核示。</p><ul><li>統一回覆與升級處理原則</li><li>建立每月品質檢視機制</li></ul>':'<p>為提升同仁專業能力，擬辦理年度教育訓練，請核示。</p><ul><li>課程日期：2026/10/15</li><li>參加對象：全體同仁</li></ul>';
  if(m==='new')editor.innerHTML=isCopy?'<p>為提升服務品質，擬推動客服流程改善方案，請核示。</p>':'';
  document.getElementById('sampleFile').hidden=m==='new';
  applyCs(m,isCopy,formNo,rawMode==='approve-none');
}
/* 會簽單位：申請人須選「需要會簽／不需要會簽」才能送出；簽核端顯示申請人的選擇（不需填原因） */
const csBody=document.getElementById('csBody'),csRows=document.getElementById('countersignRows'),csError=document.getElementById('csError'),csState=document.getElementById('csState'),csPanel=document.getElementById('csPanel'),csStash=document.createDocumentFragment();
const csRadios=[...document.querySelectorAll('input[name="csNeed"]')],CIRCLED='①②③④⑤⑥⑦⑧⑨⑩';
function csValue(){const r=csRadios.find(x=>x.checked);return r?r.value:''}
function csClear(){csError.hidden=true;csError.textContent='';csPanel.classList.remove('cs-invalid')}
function csRefresh(){csBody.hidden=csValue()!=='need'}
function applyCs(m,isCopy,formNo,forceNone){
  const isRead=m==='view'||m==='approve',fresh=m==='new'&&!isCopy;
  // 全新簽呈單：會簽單位清單為空、未選擇；其餘情境保留範例資料
  if(fresh){while(csRows.firstChild)csStash.appendChild(csRows.firstChild)}
  else if(csStash.firstChild){csRows.appendChild(csStash)}
  const noneSample=forceNone||params.get('cs')==='none'||formNo==='CBS-GSI-2026-00007';
  csRadios.forEach(r=>{r.checked=!fresh&&r.value===(isRead&&noneSample?'none':'need');r.disabled=isRead});
  csClear();csRefresh();
  if(isRead){
    const none=csValue()==='none';
    csState.hidden=false;csState.className='cs-state '+(none?'none':'need');
    csState.textContent=none?'申請人聲明：本簽呈不需要會簽單位。如認為應會簽，請於簽核意見說明並退回。':'申請人選擇：需要會簽';
    csBody.hidden=none;
  }else csState.hidden=true;
  csRoute();
}
function csRoute(){
  const none=document.body.classList.contains('readonly')&&csValue()==='none';
  let n=0;
  routeBody.querySelectorAll('.approval-stage').forEach(el=>{
    const t=el.querySelector('.stage-title');
    el.hidden=none&&/會簽單位/.test(t.textContent);
    if(!el.hidden){t.textContent=t.textContent.replace(/^[①-⑩]/,CIRCLED[n]);n++}
  });
  document.querySelectorAll('#opinionRows article').forEach(a=>{if(/^會簽/.test(a.querySelector('b').textContent))a.hidden=none});
}
function csCheck(){
  const v=csValue();let msg='';
  if(!v)msg='請選擇是否需要會簽單位。';
  else if(v==='need'){const rows=[...csRows.querySelectorAll('tr')];if(!rows.length||rows.some(r=>!r.querySelector('.department-select').value))msg='已選擇「需要會簽」，請至少設定一個會簽單位；若不需要會簽，請改選「不需要會簽」。'}
  csClear();
  if(!msg)return true;
  csError.textContent=msg;csError.hidden=false;csPanel.classList.add('cs-invalid');csPanel.scrollIntoView({block:'center',behavior:'smooth'});
  return false;
}
csRadios.forEach(r=>r.addEventListener('change',()=>{csClear();csRefresh()}));
document.querySelectorAll('#newActions .btn.primary,#editActions .btn.primary').forEach(b=>{if(b.textContent.trim()!=='送出簽核')return;b.addEventListener('click',()=>{if(!csCheck())return;if(window.ClaimVoid)ClaimVoid.toast('簽呈單已送出簽核（Demo 示意）。')})});
routeToggle.onclick=()=>{const opening=routeBody.classList.contains('route-collapsed');routeBody.classList.toggle('route-collapsed');routeToggle.textContent=opening?'收合':'查看'};
document.getElementById('historyLink').onclick=()=>{historyModal.hidden=false};
document.querySelectorAll('[data-close-history]').forEach(x=>x.onclick=()=>{historyModal.hidden=true});
mode.value=params.get('mode')||'new';mode.onchange=applyMode;
const applicantUnits={T037:'總經理室／後勤支援部／人事總務課',T021:'代標代購事業本部／客服部',T038:'總經理室／後勤支援部／人事總務課'};
document.getElementById('applicant').onchange=event=>{document.getElementById('applicantUnit').textContent=applicantUnits[event.target.value]||'未設定所屬部門'};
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
const managerMap={'部':'示範員工E (B019)','課':'示範員工12 (B136)','活動課':'示範員工E (B019)'};
const unitOptions='<option value="">請選擇部門單位</option><option value="部">代標代購事業本部／代購部</option><option value="課">代標代購事業本部／代購部／訂單服務課</option><option value="活動課">代標代購事業本部／代購部／活動企劃課</option>';
document.querySelectorAll('.add-unit').forEach(button=>button.onclick=()=>{const body=document.getElementById(button.dataset.target),row=document.createElement('tr'),approval=button.dataset.target==='countersignRows';row.innerHTML='<td><select class="control department-select">'+unitOptions+'</select></td><td class="manager-cell">請選擇部門後帶入</td>'+(approval?'<td class="approval-only"><span class="stage-status pending">尚未送出</span></td>':'')+'<td><button class="link-btn" type="button">刪除</button></td>';body.appendChild(row);enhanceUnit(row.querySelector('.department-select'))});
document.addEventListener('change',event=>{if(!event.target.classList.contains('department-select'))return;event.target.closest('tr').querySelector('.manager-cell').textContent=managerMap[event.target.value]||'請選擇部門後帶入'});
document.addEventListener('click',event=>{const command=event.target.closest('[data-command]');if(command){let value=null;if(command.dataset.command==='createLink')value=prompt('請輸入連結網址');if(command.dataset.command!=='createLink'||value)document.execCommand(command.dataset.command,false,value);document.getElementById('description').focus();return}if(event.target.classList.contains('link-btn'))event.target.closest('tr').remove()});
document.getElementById('editorSize').onchange=event=>{document.execCommand('fontSize',false,event.target.value);document.getElementById('description').focus()};
document.getElementById('editorColor').oninput=event=>{document.execCommand('foreColor',false,event.target.value);document.getElementById('description').focus()};
document.getElementById('importCountersign').onclick=()=>{
  const notifyBody=document.getElementById('notifyRows'),existing=new Set([...notifyBody.querySelectorAll('.department-select')].map(x=>x.value));let added=0;
  [...document.querySelectorAll('#countersignRows .department-select')].forEach(select=>{if(!select.value||existing.has(select.value))return;const row=document.createElement('tr');row.innerHTML=`<td><select class="control department-select">${unitOptions}</select></td><td class="manager-cell">${managerMap[select.value]||'未設定主管'}</td><td><button class="link-btn" type="button">刪除</button></td>`;row.querySelector('select').value=select.value;notifyBody.appendChild(row);enhanceUnit(row.querySelector('select'));existing.add(select.value);added++});
  alert(added?`已帶入 ${added} 個會簽單位。`:'沒有可新增的會簽單位。');
};

const decisionModal=document.getElementById('decisionModal'),decisionTitle=document.getElementById('decisionTitle'),decisionOpinion=document.getElementById('decisionOpinion'),decisionConfirm=document.getElementById('decisionConfirm');
let decisionType='approve';
function isCountersignStage(){return params.get('no')==='CBS-GSI-2026-00005'}
function openDecision(type){
  decisionType=type;
  const approving=type==='approve',required=!approving||isCountersignStage(),label=decisionOpinion.closest('label').querySelector('.label');
  decisionTitle.textContent=approving?'核准本關':'退回（重新簽核）';
  decisionConfirm.textContent=approving?'確認核准':'確認退回';
  decisionConfirm.className='btn '+(approving?'success':'danger-filled');
  label.classList.toggle('req',required);
  decisionOpinion.placeholder=required?(approving?'請輸入簽核意見（必填）':'請輸入退回原因（必填）'):'可填寫簽核意見（選填），留空可直接核准';
  decisionOpinion.value='';
  decisionModal.hidden=false;
  requestAnimationFrame(()=>decisionOpinion.focus());
}
function closeDecision(){decisionModal.hidden=true;decisionOpinion.value=''}
document.getElementById('approveBtn').onclick=()=>openDecision('approve');
document.getElementById('rejectBtn').onclick=()=>openDecision('reject');
document.querySelectorAll('[data-close-modal]').forEach(button=>button.onclick=closeDecision);
decisionConfirm.onclick=()=>{
  const opinion=decisionOpinion.value.trim();
  const approved=decisionType==='approve',countersign=isCountersignStage(),status=countersign?document.getElementById('currentUnitStatus'):document.querySelector('.approval-stage.pending:not([hidden]) .stage-status');
  if(!opinion&&(!approved||isCountersignStage())){decisionOpinion.setCustomValidity(approved?'請填寫簽核意見':'請填寫退回原因');decisionOpinion.reportValidity();decisionOpinion.setCustomValidity('');return}
  status.textContent=approved?'已核准':'已退回';
  status.className='stage-status '+(approved?'approved':'rejected-stage');
  if(countersign){
    const row=status.closest('tr');
    const deptSelect=row.querySelector('.department-select');
    const deptText=deptSelect?deptSelect.selectedOptions[0].text:'';
    const deptLabel='會簽：'+(deptText.split('／').pop()||'目前單位');
    const signerName=(row.querySelector('.manager-cell')&&row.querySelector('.manager-cell').textContent.trim())||'未指定簽核人';
    row.classList.remove('unit-pending','unit-approved');if(approved)row.classList.add('unit-approved');
    const article=document.createElement('article');
    article.innerHTML=`<div><b>${deptLabel}</b><span>${signerName}</span><span class="stage-status ${approved?'approved':'rejected-stage'}">${approved?'已核准':'已退回'}</span></div><p${approved?'':' class="rejected-opinion"'}>${opinion}</p>`;
    document.getElementById('opinionRows').appendChild(article);
  }
  closeDecision();
};
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!decisionModal.hidden)closeDecision();if(event.key==='Escape'&&!historyModal.hidden)historyModal.hidden=true});

function stageInfo(el){
  return {
    title:(el.querySelector('.stage-title').textContent||'').replace(/^[①-⑩]\s*/,''),
    status:el.querySelector('.stage-status').textContent,
    person:(el.querySelector('.stage-person')?.textContent||'').replace(/^簽核者：/,''),
    date:(el.querySelector('time')?.textContent||'').replace(/^簽核日期：/,'')||'—'
  };
}
function opinionFor(label,status){
  if(status&&status.includes('待'))return'';
  const article=[...document.querySelectorAll('#opinionRows article')].find(a=>a.querySelector('b').textContent===label);
  return article?article.querySelector('p').textContent:'';
}
function unitRowsText(bodyId){
  const rows=[...document.querySelectorAll('#'+bodyId+' tr')];
  if(!rows.length)return'無';
  return rows.map(row=>{
    const select=row.querySelector('.department-select'),mgr=row.querySelector('.manager-cell');
    return`部門單位：${select&&select.selectedOptions[0]?select.selectedOptions[0].text:'—'}，主管：${mgr?mgr.textContent.trim():'—'}`;
  }).join('<br>');
}
function buildPrintView(){
  const m=(mode.value==='view-own'||mode.value==='voided')?'view':mode.value==='approve-none'?'approve':mode.value,formNo=params.get('no')||{new:'尚未產生單號',edit:'CBS-GSI-2026-00003',approve:'CBS-GSI-2026-00002',view:'CBS-GSI-2026-00001'}[m];
  document.getElementById('printDocNo').textContent=formNo;
  const companySelect=document.querySelector('.memo-basic-panel select.control');
  document.getElementById('printCompany').textContent=companySelect?companySelect.selectedOptions[0].text:'';
  const applicantSelect=document.getElementById('applicant');
  document.getElementById('printApplicant').textContent=applicantSelect.selectedOptions[0].text;
  document.getElementById('printApplicantUnit').textContent=document.getElementById('applicantUnit').textContent.split('／').pop();
  document.getElementById('printApplyDate').textContent=document.getElementById('applyDate').textContent.replace('申請日期：','').replace(/.*回寫.*/,'—');
  document.getElementById('printSubject').textContent=document.getElementById('subject').value;
  document.getElementById('printDescription').innerHTML=document.getElementById('description').innerHTML||'（無）';
  const fileEl=document.getElementById('sampleFile');
  document.getElementById('printAttachment').textContent=fileEl.hidden?'未附附件':'已附 1 份';
  const csNone=document.body.classList.contains('readonly')&&csValue()==='none';
  document.getElementById('printCountersign').innerHTML=csNone?'不需要會簽（申請人聲明）':unitRowsText('countersignRows');
  document.getElementById('printNotify').innerHTML=unitRowsText('notifyRows');
  const stages=[...document.querySelectorAll('.approval-stage')],rows=[];
  if(stages.length){
    const first=stageInfo(stages[0]);rows.push({level:first.title,signer:first.person,status:first.status,date:first.date,opinion:opinionFor(first.title,first.status)});
    const second=stageInfo(stages[1]);rows.push({level:second.title,signer:second.person,status:second.status,date:second.date,opinion:opinionFor(second.title,second.status)});
    if(!csNone)[...document.querySelectorAll('#countersignRows tr')].forEach(row=>{
      const select=row.querySelector('.department-select'),deptText=select&&select.selectedOptions[0]?select.selectedOptions[0].text:'',label='會簽：'+(deptText.split('／').pop()||deptText||'未指定'),mgr=row.querySelector('.manager-cell');
      const statusEl=row.querySelector('.approval-only .stage-status'),status=statusEl?statusEl.textContent:'尚未送出';
      rows.push({level:label,signer:mgr?mgr.textContent.trim():'—',status,date:'—',opinion:opinionFor(label,status)});
    });
    const last=stageInfo(stages[stages.length-1]);rows.push({level:last.title,signer:last.person,status:last.status,date:last.date,opinion:opinionFor(last.title,last.status)});
  }
  document.getElementById('printApprovalRows').innerHTML=rows.map(r=>`<tr><td>${r.level}</td><td>${r.signer}</td><td>${r.status}</td><td>${String(r.date).slice(0,10)}</td><td>${r.opinion||'—'}</td></tr>`).join('')||'<tr><td colspan="5">尚未送出簽核</td></tr>';
}
window.addEventListener('beforeprint',buildPrintView);
document.querySelectorAll('.department-select').forEach(enhanceUnit);
applyMode();

// 作廢（簽呈單）：申請人可在「申請中、簽核中、已核准、已退回」作廢，須填作廢原因；被請款單等單據引用者不可作廢；作廢後為「已作廢」唯讀。
(function(){
  if(!window.ClaimVoid)return;
  const ME='示範員工A (T037)',$=id=>document.getElementById(id);
  const titleEl=$('pageTitle'),alertEl=$('voidAlert'),viewBox=$('viewActions'),editBox=$('editActions');
  const histEl=document.querySelector('#historyModal .audit-content');
  const stageOrig=[...routeBody.querySelectorAll('.approval-stage')].map(el=>[el,el.className,el.innerHTML]);
  const histOrig=histEl?histEl.innerHTML:'';
  const mkBtn=()=>{const b=document.createElement('button');b.type='button';b.className='btn tool-action void-action';b.hidden=true;b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>作廢';return b};
  const btnView=mkBtn(),btnEdit=mkBtn();
  editBox.appendChild(btnEdit);
  // 申請人查看／已作廢：提供「複製」（比照請款單：查看、列印、複製）
  const copyLink=document.createElement('a');copyLink.className='btn tool-action';copyLink.textContent='複製';copyLink.hidden=true;viewBox.appendChild(copyLink);viewBox.appendChild(btnView); // 順序：列印、複製、作廢
  const csOrig=[...document.querySelectorAll('#countersignRows .stage-status')].map(el=>[el,el.textContent,el.className]);
  let info=null;
  const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const nowText=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
  let lastNo='';
  const docNo=()=>(info&&lastNo)||params.get('no')||(mode.value==='view-own'?'CBS-GSI-2026-00008':mode.value==='voided'?'CBS-GSI-2026-00010':mode.value==='edit'?'CBS-GSI-2026-00003':'CBS-GSI-2026-00001');
  const statusNow=()=>mode.value==='view-own'?(params.get('st')||'已核准'):mode.value==='edit'?'已退回':'';
  function sync(){syncCore();csRoute()}
  function syncCore(){
    const v=mode.value,voided=v==='voided',draft=v==='edit'&&params.get('st')==='草稿';
    btnView.hidden=v!=='view-own';btnEdit.hidden=!(v==='edit'&&!draft);
    copyLink.hidden=!(v==='view-own'||voided);copyLink.href='detail.html?mode=new&copy='+encodeURIComponent(docNo());
    csOrig.forEach(([el,t,c])=>{el.textContent=t;el.className=c});
    alertEl.hidden=!voided;
    stageOrig.forEach(([el,cls,html])=>{el.className=cls;el.innerHTML=html});
    if(histEl)histEl.innerHTML=histOrig;
    document.querySelectorAll('.void-badge').forEach(x=>x.remove());
    if(v==='view-own'||voided){routePanel.hidden=false}
    if(v==='view-own'&&!params.get('no'))titleEl.textContent='查看簽呈單（'+docNo()+'）';
    if(!voided)return;
    const i=info||{reason:params.get('reason')||'活動取消，不需再簽呈。',time:(params.get('at')||'2026/09/18 09:41'),by:ME};
    const no=docNo();
    titleEl.textContent='查看簽呈單（'+no+'）';
    titleEl.insertAdjacentHTML('beforeend','<span class="void-badge">已作廢</span>');
    $('voidReasonText').textContent=i.reason;$('voidWhoText').textContent=i.by+'　'+i.time;
    roundBadge.textContent='狀態：已作廢';
    csOrig.forEach(([el,t])=>{if(/待簽核/.test(t)){el.textContent='已作廢';el.className='stage-status voided'}});
    stageOrig.forEach(([el])=>{
      if(!el.classList.contains('pending'))return;
      el.className='approval-stage voided';
      const st=el.querySelector('.stage-status');if(st){st.className='stage-status voided';st.textContent='已作廢'}
      const pe=el.querySelector('.stage-person');if(pe)pe.textContent='申請人已作廢，流程終止';
      const tm=el.querySelector('time');if(tm)tm.textContent='作廢日期：'+i.time;
    });
    if(histEl){histEl.querySelectorAll('.history-row').forEach(r=>{if(/退回/.test(r.textContent))r.remove()});histEl.insertAdjacentHTML('beforeend','<div class="history-row"><time>'+i.time+'</time><div><strong>申請人作廢</strong>　'+i.by+'：'+esc(i.reason)+'</div></div>')}
  }
  function openVoid(){
    const no=docNo();
    ClaimVoid.open({no,status:statusNow(),label:'簽呈單',blockers:ClaimVoid.blockersOf(no),onConfirm(reason){
      lastNo=no;info={reason,time:nowText(),by:ME};
      mode.value='voided';applyMode();sync();
      ClaimVoid.toast('簽呈單已作廢。');
    }});
  }
  btnView.addEventListener('click',openVoid);btnEdit.addEventListener('click',openVoid);
  mode.addEventListener('change',()=>{if(mode.value!=='voided'){info=null;lastNo=''}sync()});
  sync();
})();
