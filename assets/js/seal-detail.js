const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],params=new URLSearchParams(location.search),mode=$('#mode');
/* 會簽單位：申請人須選「需要會簽／不需要會簽」才能送出；簽核端顯示申請人的選擇（不需填原因）。與簽呈單同一做法 */
const csBody=$('#csBody'),csRows=$('#countersignRows'),csError=$('#csError'),csState=$('#csState'),csPanel=$('#csPanel'),csStash=document.createDocumentFragment(),csRadios=$$('input[name="csNeed"]'),CIRCLED='①②③④⑤⑥⑦⑧⑨⑩';
const CS_MGR={'法務部':'李東海 (B125)','財務部':'示範員工10 (B207)'},CS_OPTS='<option value="">請選擇部門單位</option><option>法務部</option><option>財務部</option>';
const csValue=()=>{const r=csRadios.find(x=>x.checked);return r?r.value:''};
const csNoneNow=()=>document.body.classList.contains('readonly')&&csValue()==='none';
function csClear(){csError.hidden=true;csError.textContent='';csPanel.classList.remove('cs-invalid')}
function csRefresh(){csBody.hidden=csValue()!=='need'}
function applyCs(m){
  const read=m!=='new'&&m!=='edit',fresh=m==='new'&&!params.has('copy');
  if(fresh){while(csRows.firstChild)csStash.appendChild(csRows.firstChild)}else if(csStash.firstChild){csRows.appendChild(csStash)}
  const none=mode.value==='approve-none'||params.get('cs')==='none';
  csRadios.forEach(r=>{r.checked=!fresh&&r.value===(read&&none?'none':'need');r.disabled=read});
  csClear();csRefresh();
  if(read){const n=csValue()==='none';csState.hidden=false;csState.className='cs-state '+(n?'none':'need');
    csState.textContent=n?'申請人聲明：本申請不需要會簽單位。如認為應會簽，請於簽核意見說明並退回。':'申請人選擇：需要會簽';csBody.hidden=n}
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
csRows.addEventListener('click',e=>{if(e.target.classList.contains('link-btn')&&!document.body.classList.contains('readonly'))e.target.closest('tr').remove()});
csRows.addEventListener('change',e=>{if(e.target.classList.contains('department-select')){const c=e.target.closest('tr').querySelector('.manager-cell');if(c)c.textContent=CS_MGR[e.target.value]||'—'}});

function need(){return $('input[name=need]:checked').value}
function syncNeed(){const borrow=need()==='borrow';$('#borrowFields').hidden=!borrow;$('#printNeed').textContent=borrow?'借用':'蓋用';renderHandling()}
// 借出／歸還紀錄（保管者回壓）：借用＝待借出→已借出→已歸還；蓋用＝待用印→已用印。
const cur=()=>{const v=mode.value;return v==='viewOwn'||v==='voided'?'view':v==='approve-none'?'approve':v};
let handlingStep={borrow:0,stamp:0},paramStepUsed=false;
// 畫面情境：執行回報＝已核准、尚未回壓；執行人員—文件蓋印完成／印鑑未歸還／印鑑已歸還＝已有回壓紀錄（印鑑未歸還仍可回壓「已歸還」）。
const DONE={'done-cancel':{need:null,step:0},'done-stamp':{need:'stamp',step:1},'done-lent':{need:'borrow',step:1},'done-return':{need:'borrow',step:2}},isDone=m=>m in DONE;
// 執行回報分兩種情境，依單據的用印需求：蓋用單＝執行人員—印鑑蓋印（按「確認已蓋印」）；借用單＝執行人員—印鑑借出（按「確認已借出」，回壓後按鈕接著變「確認已歸還」）。
const EXEC={'execute-stamp':'stamp','execute-borrow':'borrow'},isExec=m=>m in EXEC;
function nowText(){const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`}
const KEEPER='示範員工23 (B218)',fmt=v=>v?v.replace(/-/g,'/'):'—';let rec={},cancelRec=null;  // Demo：執行者＝登入帳號，以印章保管者示意
function resetHandling(){const m=cur();if(isDone(m)){if(DONE[m].need)$(`input[name=need][value=${DONE[m].need}]`).checked=true}else if(isExec(m))$(`input[name=need][value=${EXEC[m]}]`).checked=true;
  const key=need()==='borrow'?'borrow':'stamp';let st=0;if(isDone(m))st=DONE[m].step;else if(!isExec(m)&&!paramStepUsed)st=+params.get('step')||0;
  if(m==='view'||m==='approve'||isExec(m)||isDone(m))paramStepUsed=true;
  handlingStep={borrow:0,stamp:0};handlingStep[key]=st;rec={lend:'',lendBy:'',ret:'',retBy:'',stamp:'',stampBy:''};cancelRec=m==='done-cancel'?{reason:'客戶合約內容變更，原用印文件作廢，無須處理。',by:KEEPER,at:'2026/09/26 10:20:00'}:null;$('#handlingTime').textContent='最後更新時間：—';
  if(st>0){$('#handlingTime').textContent='最後更新時間：2026/09/26 10:20:00';
    if(key==='borrow'){rec.lend='2026/09/25 09:30';rec.lendBy=KEEPER;if(st>=2){rec.ret='2026/09/30 16:00';rec.retBy=KEEPER}}else{rec.stamp='2026/09/25 14:30';rec.stampBy=KEEPER}}}
function renderHandling(){const m=cur(),borrow=need()==='borrow',key=borrow?'borrow':'stamp',step=handlingStep[key],read=m!=='new'&&m!=='edit',acting=isExec(m)||m==='done-lent';
  $('#handlingPanel').hidden=!!cancelRec||!(read&&(isExec(m)||step>0));$('#cancelPanel').hidden=!cancelRec;if(cancelRec){$('#cCancelKind').textContent=borrow?'取消借出':'取消蓋印';$('#cCancelAt').textContent=cancelRec.at;$('#cCancelBy').textContent=cancelRec.by;$('#cCancelReason').textContent=cancelRec.reason}
  $('#cancelAction').hidden=!(isExec(m)&&step===0);$('#cancelAction').textContent=borrow?'取消借出':'取消蓋印';$('#editHandling').hidden=!(isDone(m)&&step>0&&!$('#handlingPanel').hidden);
  $('#borrowRecord').hidden=!borrow;$('#stampRecord').hidden=borrow;
  $('#hLendDate').textContent=rec.lend||'—';$('#hLendBy').textContent=rec.lendBy||'—';$('#hReturnDate').textContent=rec.ret||'—';$('#hReturnBy').textContent=rec.retBy||'—';$('#hStampDate').textContent=fmt(rec.stamp);$('#hStampBy').textContent=rec.stampBy||'—';
  const btn=$('#completeAction'),next=borrow?['確認已借出','確認已歸還']:['確認已蓋印'];btn.hidden=!acting||step>=next.length;btn.textContent=next[step]||''}
function syncNeed(){const borrow=need()==='borrow';$('#borrowFields').hidden=!borrow;$('#printNeed').textContent=borrow?'借用':'蓋用';renderHandling()}
function applyMode(){const m=cur(),read=m!=='new'&&m!=='edit',no=params.get('no')||'CBS-CSI-2026-00003';
  const box={new:'newActions',edit:'editActions',view:'viewActions',approve:'approveActions','execute-stamp':'manageActions','execute-borrow':'manageActions','done-lent':'manageActions','done-stamp':'doneActions','done-return':'doneActions','done-cancel':'doneActions'}[m];
  $$('#newActions,#editActions,#approveActions,#viewActions,#manageActions,#doneActions').forEach(x=>x.hidden=x.id!==box);
  $('#routePanel').hidden=m==='new';$('#returnAlert').hidden=m!=='edit';$('#opinionSummary').hidden=!read;
  document.body.classList.toggle('readonly',read);document.body.classList.toggle('show-approval-details',read);
  $('#pageTitle').textContent=m==='new'?'新增公司印鑑申請（尚未產生單號）':isExec(m)?`執行回報公司印鑑申請（${no}）`:m==='done-cancel'?`已取消執行公司印鑑申請（${no}）`:isDone(m)?`執行完成公司印鑑申請（${no}）`:`${m==='approve'?'簽核':m==='edit'?'編輯':'查看'}公司印鑑申請（${no}）`;
  $('#applyDate').textContent=m==='new'?'申請日期：送出簽核後由系統回寫':'申請日期：2026/09/23';
  $$('input,select,textarea').forEach(el=>{if(el===mode||el.closest('#execModal,#decisionModal,#cancelModal,.cv-modal'))return;if(el.name==='need'){el.disabled=isDone(m)||isExec(m);return}el.disabled=read});if(window.syncSealReason)window.syncSealReason(read);syncSealOther();syncNeed();applyCs(m)}
// 舊連結 mode=execute／manage 依 need 參數轉成對應的執行回報情境
// 新增情境用印類別預設不選（其他情境保留範例資料的勾選）
// 新增情境（非複製）是空白表單，只留預設值：用印需求＝蓋用、一列空白文件、份數 1；切到其他情境時還原範例資料
let formSample=null;
function syncFormSample(){
  const blank=mode.value==='new'&&!params.has('copy'),table=$('.document-table'),add=$('.add-document'),reason=$('#sealReason');
  if(blank&&!formSample){
    formSample={types:$$('input[name=sealType]').map(x=>x.checked),dates:$$('#borrowFields input[type=date]').map(x=>x.value),reason:reason.innerHTML,docs:$$('.document-row')};
    formSample.docs.forEach(x=>x.remove());reason.innerHTML='';table.insertBefore(newDocRow(),add);renumberDocs();$('input[name=need][value=stamp]').checked=true;clearSealTypes();
  }else if(!blank&&formSample){
    const s=formSample;formSample=null;$$('.document-row').forEach(x=>x.remove());s.docs.forEach(x=>table.insertBefore(x,add));reason.innerHTML=s.reason;renumberDocs();
    $$('input[name=sealType]').forEach((x,i)=>x.checked=s.types[i]);$$('#borrowFields input[type=date]').forEach((x,i)=>x.value=s.dates[i]);
  }
}
function clearSealTypes(){$$('input[name=sealType]').forEach(x=>x.checked=false);$$('#borrowFields input[type=date]').forEach(x=>x.value='');planMin()}
// 預計借出／歸還日檢核（GSE-029）：預計借出日不得早於今天；預計歸還日不得早於預計借出日
const todayStr=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
const planInputs=()=>$$('#borrowFields input[type=date]');
function planMin(){const[b,r]=planInputs();b.min=todayStr();r.min=b.value||todayStr()}
function planCheck(){const[b,r]=planInputs();
  if(b.value&&b.value<todayStr())return '預計借出日不得早於今天。';
  if(b.value&&r.value&&r.value<b.value)return '預計歸還日不得早於預計借出日。';return ''}
planInputs()[0].addEventListener('change',e=>{const b=e.target,r=planInputs()[1];
  if(b.value&&b.value<todayStr()){alert('預計借出日不得早於今天。');b.value='';planMin();return}
  if(b.value&&r.value&&r.value<b.value){alert('預計歸還日不得早於預計借出日，已清除預計歸還日，請重新選擇。');r.value=''}planMin()});
planInputs()[1].addEventListener('change',e=>{const b=planInputs()[0],r=e.target;
  if(b.value&&r.value&&r.value<b.value){alert('預計歸還日不得早於預計借出日。');r.value=''}});
planMin();
$$('#newActions .btn.primary,#editActions .btn.primary').forEach(x=>x.addEventListener('click',()=>{{const re=window.sealReasonError&&window.sealReasonError();if(re){alert(re);return}}const miss=$$('.document-row').findIndex(r=>!r.querySelector('.row-file'));if(miss>=0){alert(`第 ${miss+1} 列用印文件尚未上傳附件檔案，每一列用印文件都須上傳附件。`);return}if(need()==='borrow'){const[b,r]=planInputs();
  if(!b.value||!r.value){alert('請填寫預計借出日與預計歸還日。');return}const m=planCheck();if(m){alert(m);return}}
  if(!csCheck())return;if(window.ClaimVoid)ClaimVoid.toast('公司印鑑申請已送出簽核（Demo 示意）。')}));
let startMode=params.get('mode')==='manage'?'execute':params.get('mode')||'new';if(startMode==='execute')startMode=params.get('need')==='borrow'?'execute-borrow':'execute-stamp';mode.value=startMode;if(mode.value!==startMode)mode.value='new';syncFormSample();if(mode.value==='new')clearSealTypes();if(params.get('need')==='borrow')$('input[name=need][value=borrow]').checked=true;mode.onchange=()=>{syncFormSample();if(mode.value==='new')clearSealTypes();resetHandling();history.replaceState(null,'',`?mode=${mode.value}&need=${need()}`);applyMode()};$$('input[name=need]').forEach(x=>x.onchange=()=>{if(isExec(mode.value))resetHandling();syncNeed()});$('#routeToggle').onclick=()=>{const open=$('#routeBody').classList.toggle('route-collapsed');$('#routeToggle').textContent=open?'查看':'收合'};$('#historyLink').onclick=()=>$('#historyModal').hidden=false;$$('[data-close-history]').forEach(x=>x.onclick=()=>$('#historyModal').hidden=true);
function openDecision(type){$('#decisionTitle').textContent=type==='approve'?'核准並批示':'退回原因';$('#decisionOpinion').placeholder=type==='approve'?'可填寫簽核意見（選填），留空可直接核准':'請輸入退回原因（必填）';$('#decisionModal').dataset.type=type;$('#decisionConfirm').textContent=type==='approve'?'確認核准':'確認退回';$('#decisionConfirm').className='btn '+(type==='approve'?'success':'danger-filled');$('#decisionModal').hidden=false}$('#approveBtn').onclick=()=>openDecision('approve');$('#rejectBtn').onclick=()=>openDecision('reject');$$('[data-close-modal]').forEach(x=>x.onclick=()=>$('#decisionModal').hidden=true);$('#decisionConfirm').onclick=()=>{if($('#decisionModal').dataset.type==='reject'&&!$('#decisionOpinion').value.trim()){alert('請輸入退回原因');return}alert($('#decisionModal').dataset.type==='reject'?'已退回申請':'本關已核准');$('#decisionModal').hidden=true};
const docTable=$('.document-table');
// 用印類別：「其他」勾選後才可輸入文字
function syncSealOther(){const on=$('#sealOther').checked,t=$('#sealOtherText');t.hidden=!on;t.disabled=!on||mode.value!=='new'&&mode.value!=='edit';if(!on)t.value=''}
$('#sealOther').onchange=()=>{syncSealOther();if($('#sealOther').checked)$('#sealOtherText').focus()};
function sealTypes(){return $$('input[name=sealType]:checked').map(x=>x.value==='其他'?'其他：'+($('#sealOtherText').value.trim()||'（未填）'):x.value)}
const escH=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function buildPrint(){{const ar=document.querySelector('#sealReason'),pr=document.querySelector('#printReason');pr.innerHTML=(ar.textContent.trim()||ar.querySelector('img'))?'<div class="print-rich">'+ar.innerHTML+'</div>':'—'}$$('.print-approval tbody tr').forEach(tr=>{tr.style.display=csNoneNow()&&/^會簽/.test(tr.cells[0].textContent)?'none':''});$('#printSealType').textContent=sealTypes().join('、')||'—';
  $('#printCompany').textContent=$('.memo-basic-panel select.control').value;$('#printDocNo').textContent=($('#pageTitle').textContent.match(/（([A-Z]{3}-[^）]+)）/)||[])[1]||'尚未產生單號';$('#printApplicant').textContent=$('#applicant').selectedOptions?$('#applicant').selectedOptions[0].textContent:$('#applicant').value;$('#printApplicantUnit').textContent=$('#applicantUnit').textContent.split('／').pop();{const d=($('#applyDate')?.textContent||'').replace('申請日期：','');$('#printApplyDate').textContent=/回寫/.test(d)||!d?'—':d}$('#printDocRows').innerHTML=$$('.document-row').map((r,i)=>`<tr><td>${i+1}</td><td>${escH(r.querySelector('.doc-name').value.trim()||'—')}</td><td>${escH(r.querySelector('.doc-copies').value||'—')}</td><td>${r.querySelector('.row-file b')?escH(r.querySelector('.row-file b').textContent):'—'}</td></tr>`).join('')}
// 列印「借出／歸還記錄」：列印當下已有值才帶入，沒有值留空白（借用單＝借出記錄＋歸還記錄；蓋用單＝蓋用記錄）
function buildPrintRecords(){const borrow=need()==='borrow',v=x=>escH(x||''),plan=(($$('#borrowFields input[type=date]')[1]||{}).value||'').replace(/-/g,'/');
  $('#printRecords').innerHTML=borrow
   ?`<tbody><tr><th class="rec-title" colspan="3">借出記錄</th></tr><tr class="rec-head"><th>借出日期</th><th>預計歸還日</th><th>借出人簽名</th></tr><tr class="rec-val"><td>${v(rec.lend)}</td><td>${v(plan)}</td><td>${v(rec.lendBy)}</td></tr><tr><th class="rec-title" colspan="3">歸還記錄</th></tr><tr class="rec-head"><th>預計歸還日</th><th>實際歸還日</th><th>保管人簽名</th></tr><tr class="rec-val"><td>${v(plan)}</td><td>${v(rec.ret)}</td><td>${v(rec.retBy)}</td></tr></tbody>`
   :`<tbody><tr><th class="rec-title" colspan="2">蓋用記錄</th></tr><tr class="rec-head"><th>實際蓋用時間</th><th>保管人簽名</th></tr><tr class="rec-val"><td>${v(fmt(rec.stamp)==='—'?'':fmt(rec.stamp))}</td><td>${v(rec.stampBy)}</td></tr></tbody>`}
window.addEventListener('beforeprint',()=>{buildPrint();buildPrintRecords()});
function renumberDocs(){$$('.document-row .row-no').forEach((el,i)=>el.textContent=i+1)}
function syncRowAttach(row){const has=!!row.querySelector('.row-file');row.querySelector('.upload-btn').hidden=has}
function newDocRow(){const row=document.createElement('div');row.className='document-row';row.innerHTML='<span class="row-no"></span><span class="m-label req">用印文件名稱</span><textarea class="control doc-name auto-grow" rows="1" maxlength="50" placeholder="請輸入用印文件名稱" aria-label="用印文件名稱"></textarea><span class="m-label req">用印份數</span><input class="control doc-copies" type="number" min="1" placeholder="份數" aria-label="用印份數" value="1"><span class="m-label req">附件檔案</span><div class="row-attach"><button class="upload-btn" type="button">📎 選擇上傳附件</button></div><button class="link-btn" type="button">刪除</button>';return row}
docTable.addEventListener('click',e=>{const t=e.target;
  if(t.classList.contains('add-document')){docTable.insertBefore(newDocRow(),t);renumberDocs();return}
  if(t.classList.contains('link-btn')){const rows=$$('.document-row');if(rows.length<=1){alert('至少需保留一列用印文件。');return}t.closest('.document-row').remove();renumberDocs();return}
  if(t.classList.contains('row-file-remove')){const row=t.closest('.document-row');row.querySelector('.row-file').remove();row.querySelector('.upload-btn').hidden=false;return}
  if(t.classList.contains('upload-btn')){const row=t.closest('.document-row'),box=row.querySelector('.row-attach');if(!row.querySelector('.row-file')){const f=document.createElement('div');f.className='row-file';f.innerHTML='<b title="用印文件.pdf">用印文件.pdf</b><button class="row-file-remove" type="button" title="移除附件">×</button>';box.prepend(f);t.hidden=true}}});
$('.add-unit').onclick=()=>{const row=document.createElement('tr');row.innerHTML='<td><select class="control department-select">'+CS_OPTS+'</select></td><td class="manager-cell">—</td><td><button class="link-btn" type="button">刪除</button></td>';csRows.appendChild(row)};
// 回填執行紀錄／編輯：彈窗，執行者固定帶登入帳號
let execKind='';
// 實際借出／歸還／蓋印時間：日期選擇器＋時、分下拉＋「現在」；組合後的值（YYYY/MM/DD HH:MM）存在隱藏欄位
const DT_RE=/^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2})$/;
function validDt(v){const m=DT_RE.exec(v);if(!m)return false;const[,y,mo,da,h,mi]=m.map(Number),d=new Date(y,mo-1,da,h,mi);return d.getFullYear()===y&&d.getMonth()===mo-1&&d.getDate()===da&&h<24&&mi<60}
function nowDt(){return nowText().slice(0,16)}
const dtParts=id=>$$('[data-dt="'+id+'"]');
function setDt(id,v){const m=DT_RE.exec(v||''),p=dtParts(id);$('#'+id).value=m?v:'';p[0].value=m?`${m[1]}-${m[2]}-${m[3]}`:'';p[1].value=m?m[4]:'';p[2].value=m?m[5]:'';p[0].max=nowDt().slice(0,10).replace(/\//g,'-')}
// 三格都選才有值；只選一部分時回傳 true，用來提示「請選擇完整的日期與時間」
const dtPartial=id=>{const f=[...dtParts(id)].filter(x=>x.value).length;return f>0&&f<3};
$$('[data-dt]').forEach(x=>x.addEventListener('change',()=>{const id=x.dataset.dt,p=dtParts(id);$('#'+id).value=[...p].every(y=>y.value)?`${p[0].value.replace(/-/g,'/')} ${p[1].value}:${p[2].value}`:''}));
$$('[data-now]').forEach(b=>b.onclick=()=>setDt(b.dataset.now,nowDt()));
function openExec(kind){execKind=kind;const borrow=need()==='borrow',step=handlingStep[borrow?'borrow':'stamp'],edit=kind==='edit';
  const lbl={lend:'實際借出時間',return:'實際歸還時間',stamp:'實際蓋印時間'};
  $('#execTitle').textContent=edit?'編輯借出／歸還紀錄':'回填執行紀錄';
  $('#execDateLabel').textContent=edit?(borrow?'實際借出時間':'實際蓋印時間'):lbl[kind];
  setDt('execDt',edit?(borrow?rec.lend:rec.stamp):'');
  $('#execField2').hidden=!(edit&&borrow&&step>=2);setDt('execDt2',edit&&borrow?rec.ret:'');
  $('#execBy').value=KEEPER;$('#execConfirm').textContent=edit?'儲存':'確認執行完成';$('#execModal').hidden=false;requestAnimationFrame(()=>dtParts('execDt')[0].focus())}
$$('[data-close-exec]').forEach(x=>x.onclick=()=>$('#execModal').hidden=true);
$('#completeAction').onclick=()=>{const borrow=need()==='borrow',step=handlingStep[borrow?'borrow':'stamp'];openExec(borrow?(step===0?'lend':'return'):'stamp')};
$('#editHandling').onclick=()=>openExec('edit');
$('#execConfirm').onclick=()=>{if(params.get('voided')==='1'){alert('此單已作廢，無法回填。');$('#execModal').hidden=true;return}
 const borrow=need()==='borrow',key=borrow?'borrow':'stamp',edit=execKind==='edit';
  const name=edit?(borrow?'實際借出時間':'實際蓋印時間'):{lend:'實際借出時間',return:'實際歸還時間',stamp:'實際蓋印時間'}[execKind];
  const v1=$('#execDt').value,v2=$('#execDt2').value,need2=edit&&!$('#execField2').hidden;
  if(dtPartial('execDt')){alert(`請選擇完整的${name}（日期、時、分）。`);return}
  if(!v1||!validDt(v1)){alert(`請填寫${name}。`);return}
  if(v1>nowDt()){alert(`${name}不得晚於目前時間。`);return}
  if(need2&&dtPartial('execDt2')){alert('請選擇完整的實際歸還時間（日期、時、分）。');return}
  if(need2&&(!v2||!validDt(v2))){alert('請填寫實際歸還時間。');return}
  if(need2&&v2>nowDt()){alert('實際歸還時間不得晚於目前時間。');return}
  if(need2&&v2<v1){alert('實際歸還時間不得早於實際借出時間。');return}
  if(execKind==='return'&&rec.lend&&v1<rec.lend){alert('實際歸還時間不得早於實際借出時間。');return}
  if(edit){if(borrow){rec.lend=v1;rec.lendBy=KEEPER;if(rec.ret){rec.ret=v2;rec.retBy=KEEPER}}else{rec.stamp=v1;rec.stampBy=KEEPER}}
  else if(execKind==='lend'){rec.lend=v1;rec.lendBy=KEEPER}else if(execKind==='return'){rec.ret=v1;rec.retBy=KEEPER}else{rec.stamp=v1;rec.stampBy=KEEPER}
  if(!edit)handlingStep[key]++;$('#handlingTime').textContent='最後更新時間：'+nowText();$('#execModal').hidden=true;renderHandling();
  alert(edit?'已更新借出／歸還紀錄。':execKind==='lend'?'已記錄印鑑借出，並通知申請人與印章保管者。':execKind==='return'?'已記錄印鑑歸還，並通知申請人與印章保管者。':'已記錄蓋印，並通知申請人與印章保管者。')};
// 取消借出／取消蓋印：僅「尚未執行」可取消；原因必填；送出後執行狀態為「取消執行」且無法異動
function openCancel(){const borrow=need()==='borrow',w=borrow?'借出':'蓋印';$('#cancelTitle').textContent='取消'+w;$('#cancelConfirm').textContent='確認取消'+w;
  $('#cancelWarn').textContent=`※ 送出後無法異動：本單執行狀態將變更為「取消執行」，不可再${w}，也無法復原；如仍需${borrow?'借用':'用印'}，請申請人重新填寫公司印鑑申請。`;
  $('#cancelReason').value='';$('#cancelCount').textContent='0／500';$('#cancelBy').value=KEEPER;$('#cancelModal').hidden=false;requestAnimationFrame(()=>$('#cancelReason').focus())}
$('#cancelAction').onclick=openCancel;
$('#cancelReason').addEventListener('input',e=>{$('#cancelCount').textContent=e.target.value.length+'／500'});
$$('[data-close-cancel]').forEach(x=>x.onclick=()=>$('#cancelModal').hidden=true);
$('#cancelConfirm').onclick=()=>{if(params.get('voided')==='1'){alert('此單已作廢，無法取消借出或蓋印。');$('#cancelModal').hidden=true;return}
 const r=$('#cancelReason').value.trim();if(!r){alert('請填寫取消原因。');return}const w=need()==='borrow'?'借出':'蓋印';
  cancelRec={reason:r,by:KEEPER,at:nowText()};$('#cancelModal').hidden=true;mode.value='done-cancel';history.replaceState(null,'',`?mode=done-cancel&need=${need()}`);applyMode();
  alert(`已取消${w}，執行狀態變更為「取消執行」，並通知申請人。`)};
resetHandling();
applyMode();
// 作廢（比照請款單、簽呈單、採購請購單）：申請人可在「申請中、簽核中、已退回、已核准（尚未借出／尚未蓋印）」作廢；已借出、已歸還、已蓋印、取消執行者不可作廢。
(function(){
  if(!window.ClaimVoid)return;
  const ME='示範員工A (T037)',viewBox=$('#viewActions'),editBox=$('#editActions'),titleEl=$('#pageTitle'),routeHead=$('#routePanel .round-badge');
  const NO_DEFAULT={'申請中':'CBS-CSI-2026-00006','簽核中':'CBS-CSI-2026-00006','尚未執行':'CBS-CSI-2026-00007','已借出':'CBS-CSI-2026-00003','已歸還':'CBS-CSI-2026-00008'};
  const BLOCK={'已借出':'印章保管者已確認借出印鑑，無法作廢。','已歸還':'印鑑已歸還，本單已結案，無法作廢。','已蓋印':'印章保管者已確認蓋印，本單已結案，無法作廢。','取消執行':'印章保管者已取消執行，本單已結案，無法作廢。'};
  const APPROVED=['尚未執行','已借出','已歸還','已蓋印','取消執行'];
  const st=()=>params.get('st')||'簽核中',docNo=()=>params.get('no')||NO_DEFAULT[st()]||'CBS-CSI-2026-00003';
  const mk=()=>{const b=document.createElement('button');b.type='button';b.className='btn tool-action void-action';b.hidden=true;b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>作廢';return b};
  const btn=mk(),btn2=mk();viewBox.appendChild(btn);editBox.appendChild(btn2);
  const copyLink=viewBox.querySelector('a.tool-action');
  const routeOrig=[...document.querySelectorAll('#routeBody .approval-stage')].map(el=>[el,el.className,el.innerHTML]);
  let info=null;
  const nowTxt=()=>nowText().slice(0,16);
  function sync(){syncCore();csRoute()}
  function syncCore(){
    const v=mode.value,voided=v==='voided',own=v==='viewOwn';
    routeOrig.forEach(([el,c,h])=>{el.className=c;el.innerHTML=h});routeHead.textContent='目前送審輪次：1';
    $('#voidAlert').hidden=!voided;
    btn.hidden=!own;btn2.hidden=!(v==='edit'&&params.get('st')!=='草稿');
    if(copyLink)copyLink.hidden=voided&&params.get('copy')==='0';
    if(own)titleEl.textContent='查看公司印鑑申請（'+docNo()+'）';
    if(!voided)return;
    const i=info||{reason:params.get('reason')||'申請內容需調整，作廢後重新申請。',time:params.get('at')||'2026/09/29 10:15',by:ME,from:params.get('from')||'簽核中'};
    titleEl.textContent='查看公司印鑑申請（'+docNo()+'）';titleEl.insertAdjacentHTML('beforeend','<span class="void-badge">已作廢</span>');
    $('#voidReasonText').textContent=i.reason;$('#voidWhoText').textContent=i.by+'　'+i.time;
    routeHead.textContent='狀態：已作廢';
    const stages=[...document.querySelectorAll('#routeBody .approval-stage')];
    // 作廢前已核准：④總經理核准完成，⑤印章保管者的待處理改標示為已作廢；其餘待簽核關卡一律標示已作廢
    if(i.from==='已核准'){const s4=stages[3];s4.className='approval-stage approved';const ss=s4.querySelector('.stage-status');ss.className='stage-status approved';ss.textContent='已核准';s4.querySelector('time').textContent='2026/09/24 09:00'}
    stages.forEach(el=>{if(!el.classList.contains('pending'))return;el.className='approval-stage voided';
      const s=el.querySelector('.stage-status');s.className='stage-status voided';s.textContent='已作廢';
      if(!el.querySelector('.stage-title').textContent.includes('印章保管者'))el.querySelector('.stage-person').textContent='申請人已作廢，流程終止';
      el.querySelector('time').textContent=i.time});
    $('#routePanel').hidden=false;
  }
  function openVoid(){
    const s=mode.value==='edit'?'已退回':st(),no=docNo(),approved=APPROVED.includes(s);
    ClaimVoid.open({no,status:approved?'已核准':s,statusText:approved?'已核准（'+s+'）':s,label:'公司印鑑申請',blockers:ClaimVoid.blockersOf(no),blockMessage:BLOCK[s]||'',
      warn:'此單已核准，作廢前請先與印章保管者確認尚未借出或蓋印。',extraNote:approved?'印章保管者在「執行管理」會看到此單標示為「已作廢」，無法再確認借出或蓋印。':'',
      onConfirm(reason){
        info={reason,time:nowTxt(),by:ME,from:approved?'已核准':s};
        params.set('no',no);mode.value='voided';history.replaceState(null,'','?mode=voided&need='+need()+'&no='+encodeURIComponent(no));
        applyMode();sync();ClaimVoid.toast('公司印鑑申請已作廢。');
      }});
  }
  btn.addEventListener('click',openVoid);btn2.addEventListener('click',openVoid);
  mode.addEventListener('change',()=>{info=null;sync()});
  sync();
})();
const applicantUnits={T037:'總經理室／後勤支援部／人事總務課',T021:'代標代購事業本部／客服部'};$('#applicant').onchange=e=>{$('#applicantUnit').textContent=applicantUnits[e.target.value]||'未設定所屬部門';$('#printApplicantUnit').textContent=$('#applicantUnit').textContent;$('#printApplicant').textContent=e.target.selectedOptions[0].textContent};

// 事由（必填，送出簽核時檢核）：HTML 簡易編輯器，與簽呈單說明、請款單補充說明同一做法（粗體、斜體、項目清單、顏色、大小、連結），可把圖片拖曳到輸入框上傳；
// 查看、簽核、執行等唯讀情境不顯示工具列。
(function(){
  const ed=document.querySelector('#sealReason'),msg=document.querySelector('#sealReasonMsg'),box=ed&&ed.closest('.editor').parentElement;
  if(!ed)return;
  if(params.get('reason')==='none')ed.innerHTML='';
  const hasContent=()=>!!(ed.textContent.trim()||ed.querySelector('img'));
  window.syncSealReason=function(read){ed.contentEditable=read?'false':'true';msg.hidden=true};
  window.sealReasonError=()=>hasContent()?'':'請填寫事由。';
  box.addEventListener('click',e=>{
    const b=e.target.closest('[data-command]');if(!b)return;
    let v=null;if(b.dataset.command==='createLink')v=prompt('請輸入連結網址');
    if(b.dataset.command!=='createLink'||v)document.execCommand(b.dataset.command,false,v);
    ed.focus();
  });
  document.querySelector('#sealReasonSize').onchange=e=>{document.execCommand('fontSize',false,e.target.value);ed.focus()};
  document.querySelector('#sealReasonColor').oninput=e=>{document.execCommand('foreColor',false,e.target.value);ed.focus()};
  ['dragenter','dragover'].forEach(t=>ed.addEventListener(t,e=>{if(ed.isContentEditable){e.preventDefault();ed.classList.add('drag-over')}}));
  ['dragleave','drop'].forEach(t=>ed.addEventListener(t,()=>ed.classList.remove('drag-over')));
  ed.addEventListener('drop',e=>{
    if(!ed.isContentEditable)return;
    e.preventDefault();msg.hidden=true;
    const files=[...(e.dataTransfer?.files||[])],imgs=files.filter(f=>f.type.startsWith('image/'));
    if(files.length>imgs.length){msg.textContent='事由只能拖曳圖片；其他檔案請使用用印文件的「附件檔案」。';msg.hidden=false}
    imgs.forEach(f=>{const r=new FileReader();r.onload=()=>{ed.focus();document.execCommand('insertImage',false,r.result)};r.readAsDataURL(f)});
  });
  window.syncSealReason(document.body.classList.contains('readonly'));
})();
