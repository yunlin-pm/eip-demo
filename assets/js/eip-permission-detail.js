const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],params=new URLSearchParams(location.search),mode=$('#mode'),form=$('#form'),routePanel=$('#routePanel'),routeBody=$('#routeBody'),routeToggle=$('#routeToggle'),historyModal=$('#historyModal'),returnAlert=$('#returnAlert'),roundSummary=$('#roundSummary'),roundBadge=$('#roundBadge'),executionModal=$('#executionModal'),executionPanel=$('#executionPanel'),executionSummary=$('#executionSummary'),editExecutionBtn=$('#editExecutionBtn'),copyBtn=$('#copyBtn'),editPrintBtn=$('#editPrintBtn'),viewActions=$('#viewActions'),opinionSummary=$('#opinionSummary');
const loginUser=document.body.dataset.eipUser||'—';
const READONLY_MODES=['view','viewOwn','voided','approve','execute','done'];
// 申請人（可選公司與所屬單位）、員工（部門）範例資料
const people={DEMO_T037:{unit:'總經理室／後勤支援部／人事總務課',companies:['網家跨境服務股份有限公司','空中補給股份有限公司','比比昂株式會社']},DEMO_T021:{unit:'營運本部／客戶服務部',companies:['網家跨境服務股份有限公司']},DEMO_T038:{unit:'技術本部／資訊部／SRE',companies:['網家跨境服務股份有限公司','比比昂株式會社']},DEMO_A008:{unit:'技術本部／資訊部／EIP 管理',companies:['網家跨境服務股份有限公司']}};
// 員工主檔（示意）：員編、姓名、Email、完整部門路徑（員工若對應多個部門，Demo 以主要歸屬部門帶出）
const roster=[
{code:'DEMO_B325',name:'示範人員1',email:'demo-b325@example.com',path:'代購事業本部 / 客服部'},
{code:'DEMO_B302',name:'示範人員2',email:'demo-b302@example.com',path:'代購事業本部 / 客服部'},
{code:'DEMO_T032',name:'示範人員3',email:'demo-t032@example.com',path:'總經理室 / 財務會計部 / BBN財會課'},
{code:'DEMO_T031',name:'示範人員4',email:'demo-t031@example.com',path:'總經理室 / 財務會計部 / BBN財會課'},
{code:'DEMO_T003',name:'示範人員5',email:'demo-t003@example.com',path:'技術本部 / 資訊部 / 開發課'},
{code:'DEMO_B002',name:'示範人員6',email:'demo-b002@example.com',path:'代購事業本部 / 採購部'},
{code:'DEMO_T004',name:'示範人員7',email:'demo-t004@example.com',path:'總經理室 / 後勤支援部 / 人事總務課'},
{code:'DEMO_B313',name:'示範人員8',email:'demo-b313@example.com',path:'代標代購事業本部 / 標購部'},
{code:'DEMO_T037',name:'示範員工A',email:'demo-t037@example.com',path:'總經理室 / 後勤支援部 / 人事總務課'},
{code:'DEMO_T021',name:'示範人員10',email:'demo-t021@example.com',path:'營運本部 / 客戶服務部'},
{code:'DEMO_T038',name:'示範人員11',email:'demo-t038@example.com',path:'技術本部 / 資訊部 / SRE'},
{code:'DEMO_B019',name:'示範人員12',email:'demo-b019@example.com',path:'代購事業本部 / 代購部'},
{code:'DEMO_A008',name:'示範人員13',email:'demo-a008@example.com',path:'技術本部 / 資訊部 / EIP 管理'},
{code:'DEMO_B136',name:'示範人員14',email:'demo-b136@example.com',path:'代標代購事業本部 / 標購部'},
{code:'DEMO_B268',name:'示範人員15',email:'demo-b268@example.com',path:'代標代購事業本部 / 標購部'},
{code:'DEMO_B222',name:'示範人員16',email:'demo-b222@example.com',path:'代購事業本部 / 採購部'},
{code:'DEMO_B014',name:'示範人員17',email:'demo-b014@example.com',path:'營運本部 / 物流部'},
{code:'DEMO_T015',name:'示範人員18',email:'demo-t015@example.com',path:'技術本部 / 資訊部'},
{code:'DEMO_T016',name:'示範人員19',email:'demo-t016@example.com',path:'技術本部'},
{code:'DEMO_T051',name:'示範人員20',email:'demo-t051@example.com',path:'營運本部 / 客戶服務部'},
{code:'DEMO_T052',name:'示範人員21',email:'demo-t052@example.com',path:'技術本部 / 資訊部 / SRE'},
{code:'DEMO_T053',name:'示範人員22',email:'demo-t053@example.com',path:'總經理室 / 財務會計部'}];
const directory=Object.fromEntries(roster.map(r=>[r.code,{name:r.name,dept:r.path}]));
const rosterByCode=Object.fromEntries(roster.map(r=>[r.code,r]));
// 執行紀錄：EIP 管理人員在核准後回填執行紀錄（執行時間、執行內容、執行者），執行狀態改為「已執行」
let executionRecord={executor:'示範人員13 (DEMO_A008)',date:'2026/09/25',note:'已於員工管理建立帳號並指定系統權限群組，已通知申請人。'};
function fillPersonInfo(){const person=people[$('#applicant').value],company=$('#companySelect'),current=company.value;$('#applicantUnit').textContent=person?.unit||'';company.innerHTML=(person?.companies||[]).map(name=>'<option>'+name+'</option>').join('');if((person?.companies||[]).includes(current))company.value=current}
$('#applicant').onchange=fillPersonInfo;
function renderExecutionSummary(r){$('#executorView').textContent=r.executor;$('#executionDateView').textContent=r.date||'—';$('#executionNoteView').textContent=r.note||'—'}
const approvalOpinions=[{stage:'申請單位主管',person:'示範人員12 (DEMO_B019)',status:'approved',statusText:'已核准',opinion:'請 EIP 管理人員確認員工是否已具備帳號，避免重複建立。'}];
function renderOpinionSummary(){
  const withOpinion=approvalOpinions.filter(o=>o.opinion&&o.opinion.trim()),rows=$('#opinionRows'),empty=$('#opinionEmpty');
  if(withOpinion.length){rows.hidden=false;empty.hidden=true;rows.innerHTML=withOpinion.map(o=>`<article><div><b>${o.stage}</b><span>${o.person}</span><span class="stage-status ${o.status}">${o.statusText}</span></div><p>${o.opinion}</p></article>`).join('')}
  else{rows.hidden=true;empty.hidden=false}
}
renderOpinionSummary();

// ===== 權限使用者資訊（可多位；已選員工顯示「姓名(員編)」與完整部門路徑，空白列為輸入框式下拉）=====
const userBody=$('#userRows'),USER_MENU_MAX=8,USER_PAGE_SIZE=10;
const TRASH='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function setUserRow(row,code){
  row.dataset.code=code||'';
  const del=`<button class="ep-user-del row-delete" type="button" aria-label="刪除此員工" title="刪除">${TRASH}</button>`;
  if(code){const r=rosterByCode[code];row.innerHTML=`<div class="ep-user-info"><b>${esc(r.name)}(${r.code})</b><small>${esc(r.path)}</small></div>${del}`}
  else row.innerHTML=`<div class="mgr-combo ep-user-combo"><input class="control ep-user-input" type="text" role="combobox" aria-expanded="false" autocomplete="off" placeholder="請選擇員工（可輸入姓名、員編或 Email 搜尋）"><div class="mgr-menu" role="listbox" hidden></div></div>${del}`;
}
function userRow(code){const d=document.createElement('div');d.className='ep-user-row';setUserRow(d,code);return d}
function setUserRows(list){userBody.replaceChildren(...list.map(userRow))}
const chosenCodes=except=>[...userBody.querySelectorAll('.ep-user-row')].filter(r=>r!==except).map(r=>r.dataset.code).filter(Boolean);
function rosterMatch(r,key){if(!key)return true;const k=key.toLowerCase();return [r.name,r.code,r.email].some(v=>String(v).toLowerCase().includes(k))}
function candidates(row,key){const used=chosenCodes(row);return roster.filter(r=>!used.includes(r.code)&&rosterMatch(r,key))}
function closeUserMenus(){userBody.querySelectorAll('.mgr-menu').forEach(m=>{m.hidden=true});userBody.querySelectorAll('.ep-user-input').forEach(i=>i.setAttribute('aria-expanded','false'))}
let userActive=-1;
function renderUserMenu(row,typed){
  const menu=row.querySelector('.mgr-menu'),inp=row.querySelector('.ep-user-input');if(!menu)return;
  closeUserMenus();
  const rows=candidates(row,typed),shown=rows.slice(0,USER_MENU_MAX);
  menu.innerHTML=(shown.length?shown.map(r=>`<button class="mgr-item" type="button" role="option" data-code="${r.code}">${esc(r.name)}(${r.code})</button>`).join(''):'<div class="mgr-empty">查無符合的員工，可點「搜尋更多…」改用其他關鍵字查詢</div>')+'<button class="mgr-more" type="button" data-more>搜尋更多…</button>';
  menu.hidden=false;userActive=-1;inp.setAttribute('aria-expanded','true');
}
function highlightUserItem(row,i){const items=[...row.querySelectorAll('.mgr-item')];if(!items.length)return;userActive=(i+items.length)%items.length;items.forEach((el,k)=>el.classList.toggle('active',k===userActive));items[userActive].scrollIntoView({block:'nearest'})}
function chooseUser(row,code){setUserRow(row,code);closeUserMenus();closeUserSearch()}
userBody.addEventListener('focusin',e=>{if(e.target.classList.contains('ep-user-input'))renderUserMenu(e.target.closest('.ep-user-row'),'')});
userBody.addEventListener('click',e=>{
  const row=e.target.closest('.ep-user-row');if(!row)return;
  const del=e.target.closest('.row-delete');
  if(del){if(userBody.querySelectorAll('.ep-user-row').length<=1)setUserRow(row,'');else row.remove();closeUserMenus();return}
  const it=e.target.closest('.mgr-item');if(it){chooseUser(row,it.dataset.code);return}
  if(e.target.closest('[data-more]')){const typed=row.querySelector('.ep-user-input').value.trim();closeUserMenus();openUserSearch(row,typed);return}
  if(e.target.classList.contains('ep-user-input')&&row.querySelector('.mgr-menu').hidden)renderUserMenu(row,e.target.value.trim());
});
userBody.addEventListener('input',e=>{if(e.target.classList.contains('ep-user-input'))renderUserMenu(e.target.closest('.ep-user-row'),e.target.value.trim())});
userBody.addEventListener('keydown',e=>{
  if(!e.target.classList.contains('ep-user-input'))return;const row=e.target.closest('.ep-user-row'),menu=row.querySelector('.mgr-menu');
  if(e.key==='ArrowDown'){e.preventDefault();if(menu.hidden)renderUserMenu(row,'');highlightUserItem(row,userActive+1)}
  else if(e.key==='ArrowUp'){e.preventDefault();highlightUserItem(row,userActive-1)}
  else if(e.key==='Enter'){const it=menu.querySelectorAll('.mgr-item')[userActive];if(it){e.preventDefault();chooseUser(row,it.dataset.code)}}
  else if(e.key==='Escape'||e.key==='Tab')closeUserMenus();
});
userBody.addEventListener('mousedown',e=>{if(e.target.closest('.mgr-menu'))e.preventDefault()});
document.addEventListener('mousedown',e=>{if(!e.target.closest('.ep-user-combo'))closeUserMenus()});
$('#addUserRow').onclick=()=>{const blank=[...userBody.querySelectorAll('.ep-user-row')].find(r=>!r.dataset.code);if(blank){blank.querySelector('.ep-user-input').focus();return}const r=userRow();userBody.appendChild(r);r.querySelector('.ep-user-input').focus()};
// 搜尋員工視窗：查員編、姓名、Email，每頁 10 筆
let pickRow=null,userPage=1;
function openUserSearch(row,keyword){pickRow=row;$('#userSearchKeyword').value=keyword||'';renderUserSearch();$('#userSearchModal').hidden=false;$('#userSearchKeyword').focus()}
function closeUserSearch(){const m=$('#userSearchModal');if(m)m.hidden=true;pickRow=null}
function renderUserSearch(keepPage){
  const key=$('#userSearchKeyword').value.trim(),rows=candidates(pickRow,key),pages=Math.max(1,Math.ceil(rows.length/USER_PAGE_SIZE));
  userPage=keepPage===true?Math.min(Math.max(userPage,1),pages):1;
  $('#userSearchCount').textContent=rows.length;
  $('#userSearchRows').innerHTML=rows.slice((userPage-1)*USER_PAGE_SIZE,userPage*USER_PAGE_SIZE).map(r=>`<tr tabindex="0" data-code="${r.code}"><td class="nowrap">${r.code}</td><td class="nowrap">${esc(r.name)}</td><td>${esc(r.email)}</td></tr>`).join('')||'<tr><td colspan="3" class="empty">查無符合的員工，請調整關鍵字。</td></tr>';
  const nums=[];for(let i=1;i<=pages;i++)if(pages<=7||i===1||i===pages||Math.abs(i-userPage)<=1)nums.push(i);
  let html=`<button type="button" data-page="${userPage-1}" aria-label="上一頁"${userPage<=1?' disabled':''}>‹</button>`,last=0;
  nums.forEach(n=>{if(n-last>1)html+='<span class="gap">…</span>';html+=n===userPage?`<button type="button" class="current" disabled>${n}</button>`:`<button type="button" data-page="${n}">${n}</button>`;last=n});
  html+=`<button type="button" data-page="${userPage+1}" aria-label="下一頁"${userPage>=pages?' disabled':''}>›</button>`;
  $('#userPager').innerHTML=html;
}
$$('[data-close-usersearch]').forEach(x=>x.addEventListener('click',closeUserSearch));
$('#userSearchBtn').addEventListener('click',()=>renderUserSearch());
$('#userSearchKeyword').addEventListener('input',()=>renderUserSearch());
$('#userSearchKeyword').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();renderUserSearch()}});
$('#userPager').addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(b&&!b.disabled){userPage=+b.dataset.page;renderUserSearch(true)}});
$('#userSearchRows').addEventListener('click',e=>{const tr=e.target.closest('tr[data-code]');if(tr&&pickRow)chooseUser(pickRow,tr.dataset.code)});
$('#userSearchRows').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const tr=e.target.closest('tr[data-code]');if(tr&&pickRow){e.preventDefault();chooseUser(pickRow,tr.dataset.code)}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#userSearchModal').hidden)closeUserSearch()});

// ===== 申請類型：停用帳號不需選系統權限 =====
function selectedType(){return $('input[name=applyType]:checked')?.value||''}
function syncType(){
  const t=selectedType(),needPerm=t!=='停用帳號';
  $('#permGroupRow').hidden=!needPerm;$('#permNoteRow').hidden=!needPerm;
  const readonly=READONLY_MODES.includes(mode.value);
  $('#permGroup').disabled=readonly||!needPerm;$('#permNote').disabled=readonly||!needPerm;
  $('#permGroup').required=needPerm;
  const custom=$('#permGroup').value==='自訂';
  $('#permNoteLabel').classList.toggle('req',needPerm&&custom);
  $('#permNote').required=needPerm&&custom;
}
$$('input[name=applyType]').forEach(x=>x.addEventListener('change',syncType));
$('#permGroup').addEventListener('change',syncType);

// ===== 範例內容：新增（非複製）時整張表單空白；其他情境帶入一筆範例申請 =====
let sampleLoaded=null;
function loadForm(filled){
  if(filled===sampleLoaded)return;sampleLoaded=filled;
  $$('#envList input[type=checkbox]').forEach(x=>x.checked=false);
  if(filled){$('#envList input[value=正式]').checked=true;$('#envList input[value=測試]').checked=true}
  syncOtherFields();
  $$('input[name=applyType]').forEach(x=>x.checked=filled&&x.value==='新增帳號');
  $('#permGroup').value=filled?'行政人員':'';$('#permNote').value='';
  ReasonEditor.set(filled?'業務部門新進同仁需使用 EIP 申請與簽核表單，請建立帳號並指定「行政人員」系統權限群組。':'');
  setUserRows(filled?['DEMO_T021','DEMO_T038']:[null]);
  syncType();
}
function applyMode(){
  const v=mode.value,readonly=READONLY_MODES.includes(v),done=v==='done',executed=['view','done'].includes(v),wasReturned=v==='edit';
  loadForm(!(v==='new'&&!params.get('copy')));
  $$('.control').forEach(x=>{if(x!==mode&&!x.closest('#executionModal'))x.disabled=readonly});
  ReasonEditor.lock(readonly);
  syncOtherFields();syncType();
  form.classList.toggle('is-readonly',readonly);
  $('#editActions').classList.toggle('view-only',readonly);
  copyBtn.hidden=v!=='edit';
  editPrintBtn.hidden=v!=='edit';
  opinionSummary.hidden=v==='new';
  $('#approveActions').classList.toggle('view-only',v!=='approve');
  $('#executeActions').classList.toggle('view-only',v!=='execute');
  $('#doneActions').classList.toggle('view-only',v!=='done');
  viewActions.classList.toggle('view-only',!['view','viewOwn','voided'].includes(v));
  executionPanel.classList.toggle('view-only',!executed);
  $('#addUserRow').hidden=readonly;
  userBody.classList.toggle('is-readonly',readonly);
  // 已核准後（查看／執行回報／執行完成）關卡全部顯示為已核准；簽核中情境維持範例的簽核進度
  const allApproved=['view','execute','done'].includes(v)||(v==='viewOwn'&&/尚未執行|已核准/.test(params.get('st')||''));
  $$('.approval-stage').forEach(st=>{if(!allApproved)return;st.classList.remove('pending');st.classList.add('approved');const b=st.querySelector('.stage-status');b.classList.remove('pending');b.classList.add('approved');b.textContent='已核准'});
  executionSummary.hidden=!executed;
  editExecutionBtn.hidden=!done;
  if(executed)renderExecutionSummary(executionRecord);
  const no=params.get('no');
  $('#docNo').textContent=v==='new'?'尚未產生單號':no||'CBS-IBS-2026-00006';
  $('#submitDate').textContent=v==='new'?'申請日期：送出簽核後由系統回寫':'申請日期：2026/09/17';
  routePanel.hidden=v==='new';
  returnAlert.hidden=!wasReturned;
  roundSummary.hidden=!wasReturned;
  roundBadge.textContent='目前送審輪次：1';
  if(v!=='new'){routeBody.classList.add('route-collapsed');routeToggle.textContent='查看'}
}
// 使用環境「其他」才需填說明
function syncOtherFields(){$$('.other-toggle').forEach(x=>{const t=document.getElementById(x.dataset.target);if(!t)return;const show=x.checked;t.classList.toggle('hidden',!show);t.disabled=!show||READONLY_MODES.includes(mode.value);if(!show)t.value=''})}
$$('.other-toggle').forEach(x=>x.addEventListener('change',syncOtherFields));
mode.onchange=applyMode;mode.value=params.get('mode')||'new';if(![...mode.options].some(x=>x.value===mode.value))mode.value='new';fillPersonInfo();applyMode();
$('#historyLink').onclick=()=>{historyModal.hidden=false};
$$('[data-close-history]').forEach(x=>x.onclick=()=>{historyModal.hidden=true});

// ===== 執行紀錄：比照雲端權限申請——EIP 管理人員按「確認執行完成」開啟「回填執行紀錄」視窗 =====
const EXECUTOR_DEFAULT='示範人員13 (DEMO_A008)';
function openExecutionModal(prefill){
  $('#executorInput').value=prefill?prefill.executor:EXECUTOR_DEFAULT;
  $('#executionDateInput').value=prefill?prefill.date.replace(/\//g,'-'):'';
  $('#executionNoteInput').value=prefill?prefill.note:'';
  executionModal.hidden=false;
  requestAnimationFrame(()=>$('#executorInput').focus());
}
function closeExecutionModal(){executionModal.hidden=true}
$('#completeBtn').onclick=e=>{e.preventDefault();openExecutionModal(null)};
editExecutionBtn.onclick=()=>openExecutionModal(executionRecord);
$$('[data-close-execution]').forEach(x=>x.onclick=closeExecutionModal);
$('#executionConfirm').onclick=()=>{
  const executor=$('#executorInput').value.trim(),dateValue=$('#executionDateInput').value,note=$('#executionNoteInput').value.trim();
  if(!executor||!dateValue||!note){alert('請填寫執行時間、執行內容與執行者。');return}
  if(params.get('voided')==='1'){closeExecutionModal();alert('此單已作廢，無法回填執行完成。');return}
  const wasExecuting=mode.value==='execute';
  executionRecord={executor,date:dateValue.replace(/-/g,'/'),note};
  closeExecutionModal();
  alert(wasExecuting?'已回壓執行完成，執行狀態更新為「已執行」。':'已更新執行紀錄。');
  if(!wasExecuting)renderExecutionSummary(executionRecord);
};
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!historyModal.hidden)historyModal.hidden=true;if(!executionModal.hidden)executionModal.hidden=true});
routeToggle.onclick=()=>{const opening=routeBody.classList.contains('route-collapsed');routeBody.classList.toggle('route-collapsed');routeToggle.textContent=opening?'收合':'查看'};

// ===== 送出簽核 =====
$('#submitBtn').onclick=e=>{e.preventDefault();
// 申請人本人是 EIP 管理人員、技術副部長或技術部長的簽核人時，阻擋送出（Demo 以範例路線的簽核人對應）
const selfStage=({DEMO_A008:'EIP 管理人員',DEMO_D012:'技術副部長',DEMO_D020:'技術部長'})[$('#applicant').value];if(selfStage){alert(`您是本單「${selfStage}」的簽核人，無法以自己的名義送出 EIP 權限申請，請由其他同仁擔任申請人送出。`);return}
if(!selectedType()){alert('請選擇申請類型。');return}
if(!$$('#envList input[type=checkbox]:checked').length){alert('請至少勾選一項使用環境。');return}
const other=$('#envList .other-toggle');if(other.checked&&!$('#envOther').value.trim()){alert('使用環境選擇「其他」時，請填寫說明。');$('#envOther').focus();return}
if(!ReasonEditor.filled()){alert('請填寫申請原因／用途。');ReasonEditor.focus();return}
const codes=$$('#userRows .ep-user-row').map(x=>x.dataset.code);
if(codes.some(c=>!c)){alert('請選擇申請員工，或刪除空白列。');return}
const dup=codes.find((c,i)=>codes.indexOf(c)!==i);if(dup){alert(`申請員工「${directory[dup].name} (${dup})」重複，請刪除重複的列。`);return}
if(selectedType()!=='停用帳號'){
  if(!$('#permGroup').value){alert('請選擇系統權限。');return}
  if($('#permGroup').value==='自訂'&&!$('#permNote').value.trim()){alert('系統權限選擇「自訂」時，請於權限說明填寫所需功能與權限。');$('#permNote').focus();return}
}
if(!form.reportValidity())return;
$('#docNo').textContent='CBS-IBS-2026-00007';$('#submitDate').textContent='申請日期：'+new Date().toLocaleDateString('zh-TW');alert('已送出簽核，系統已回寫申請日期與申請單號。')};
if(params.get('copy')&&params.get('copy')!=='0'){mode.value='new';sampleLoaded=null;applyMode();$('#docNo').textContent='尚未產生單號';$('#submitDate').textContent='申請日期：送出簽核後由系統回寫'}

// ===== 列印（beforeprint 時即時帶入畫面欄位值）=====
function printText(value){const text=(value??'').toString().trim();return text||'—'}
function printEscape(value){return printText(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
function labelText(input){return (input.closest('label')?.childNodes[1]?.textContent||input.closest('label')?.textContent||'').trim()}
function buildPrintView(){
  $('#epPrintCompany').textContent=printText($('#companySelect').selectedOptions[0]?.textContent);
  $('#epPrintDocNo').textContent=printText($('#docNo').textContent);
  $('#epPrintApplicant').textContent=printText($('#applicant').selectedOptions[0]?.textContent);
  $('#epPrintApplicantUnit').textContent=printText($('#applicantUnit').textContent).split('／').pop();
  {const d=$('#submitDate').textContent.replace(/^申請日期：\s*/,'');$('#epPrintDate').textContent=/回寫/.test(d)?'—':printText(d)}
  const envs=$$('#envList input[type="checkbox"]:checked').map(i=>{const base=labelText(i),t=i.dataset.target&&document.getElementById(i.dataset.target),v=t?.value.trim();return v?`${base}（${v}）`:base});
  $('#epPrintEnvironment').textContent=envs.length?envs.join('、'):'—';
  ReasonEditor.fillPrint($('#epPrintReason'));
  const type=selectedType(),needPerm=type!=='停用帳號';
  $('#epPrintType').textContent=printText(type);
  $('#epPrintPerm').textContent=needPerm?printText($('#permGroup').value):'—（停用帳號不需系統權限）';
  $('#epPrintPermNote').textContent=needPerm?printText($('#permNote').value):'—';
  const users=$$('#userRows .ep-user-row').map((row,i)=>{const r=rosterByCode[row.dataset.code];return`<tr><td>${i+1}</td><td>${printEscape(r?r.path:'')}</td><td>${printEscape(r?r.name+'('+r.code+')':'')}</td></tr>`});
  $('#epPrintUsers').innerHTML=users.join('')||'<tr><td colspan="3">—</td></tr>';
  const approvedDates={'申請單位主管':'2026/09/17','EIP 管理人員':'2026/09/18','技術副部長':'2026/09/19','技術部長':'2026/09/20'};
  const opinionByStage=Object.fromEntries(approvalOpinions.map(item=>[item.stage,item.opinion]));
  const approvalRows=$$('.approval-stage').map(stage=>{
    const level=stage.querySelector('.stage-title').textContent.replace(/^[①-⑩]\s*/,''),person=stage.querySelector('.stage-person').textContent.replace(/^簽核者：/,'').trim(),status=stage.querySelector('.stage-status').textContent.trim();
    return`<tr><td>${printEscape(level)}</td><td>${printEscape(person)}</td><td>${printEscape(status)}</td><td>${status==='已核准'?printEscape(approvedDates[level]):'—'}</td><td>${printEscape(opinionByStage[level])}</td></tr>`;
  });
  $('#epPrintApprovalRows').innerHTML=approvalRows.join('')||'<tr><td colspan="5">尚未送出簽核</td></tr>';
  const showExecution=['view','done'].includes(mode.value);
  $('#epPrintExecutionDate').textContent=showExecution?printText(executionRecord.date):'—';
  $('#epPrintExecutor').textContent=showExecution?printText(executionRecord.executor):'—';
  $('#epPrintExecutionNote').textContent=showExecution?printText(executionRecord.note):'—';
}
window.addEventListener('beforeprint',buildPrintView);
// 作廢（比照系統連線申請）：申請人可在「申請中、簽核中、已退回、已核准且尚未執行」時作廢；已執行不可作廢。
(function(){
  if(!window.ClaimVoid)return;
  const ME='示範員工A (DEMO_T037)',viewBox=$('#viewActions'),editBox=$('#editActions'),routeHead=$('#roundBadge');
  const st=()=>params.get('st')||'簽核中',docNo=()=>params.get('no')||'CBS-IBS-2026-00006';
  const mk=()=>{const b=document.createElement('button');b.type='button';b.className='btn tool-action void-action';b.hidden=true;b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>作廢';return b};
  const btn=mk(),btn2=mk();viewBox.appendChild(btn);editBox.appendChild(btn2);
  const copyLink=viewBox.querySelector('a.tool-action');
  const docTitle=document.querySelector('.cloud-basic-title>span');
  const stagesEl=()=>[...document.querySelectorAll('#routeBody .approval-stage')];
  let info=null,snap=null;
  const nowTxt=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
  const restore=()=>{if(!snap)return;snap.forEach(([el,c,h])=>{el.className=c;el.innerHTML=h});snap=null};
  function sync(){
    const v=mode.value,voided=v==='voided',own=v==='viewOwn';
    $('#voidAlert').hidden=!voided;
    btn.hidden=!own;btn2.hidden=!(v==='edit'&&params.get('st')!=='草稿');
    if(copyLink)copyLink.hidden=voided&&params.get('copy')==='0';
    document.querySelectorAll('.void-badge').forEach(x=>x.remove());
    if(!voided)return;
    const i=info||{reason:params.get('reason')||'改由其他方式處理，不需要此權限。',time:params.get('at')||'2026/09/25 11:20',by:ME,from:params.get('from')||'簽核中'};
    if(docTitle)docTitle.insertAdjacentHTML('beforeend','<span class="void-badge">已作廢</span>');
    $('#voidReasonText').textContent=i.reason;$('#voidWhoText').textContent=i.by+'　'+i.time;
    routeHead.textContent='狀態：已作廢';
    const stages=stagesEl();
    if(!snap)snap=stages.map(el=>[el,el.className,el.innerHTML]);
    if(i.from==='已核准')stages.forEach(el=>{if(el.classList.contains('skipped'))return;el.className='approval-stage approved';const s=el.querySelector('.stage-status');s.className='stage-status approved';s.textContent='已核准'});
    stages.forEach(el=>{if(el.classList.contains('skipped')||el.classList.contains('approved'))return;el.className='approval-stage voided';
      const s=el.querySelector('.stage-status');s.className='stage-status voided';s.textContent='已作廢';
      el.querySelector('.stage-person').textContent='申請人已作廢，流程終止'});
    routePanel.hidden=false;
  }
  function openVoid(){
    const raw=mode.value==='edit'?'已退回':st(),no=docNo(),approved=raw==='尚未執行'||raw==='已核准';
    const s=approved?'已核准':raw;
    ClaimVoid.open({no,status:s,statusText:approved?'已核准（尚未執行）':s,label:'EIP 權限申請',blockers:ClaimVoid.blockersOf(no),
      warn:'此單已核准，作廢前請先與 EIP 管理人員確認尚未開始建立帳號或調整權限。',
      extraNote:approved?'具執行權限的 EIP 管理人員在「執行管理」會看到此單標示為「已作廢」，無法再回填執行完成。':'',
      onConfirm(reason){
        info={reason,time:nowTxt(),by:ME,from:s};
        params.set('no',no);mode.value='voided';history.replaceState(null,'','?mode=voided&no='+encodeURIComponent(no));
        applyMode();sync();ClaimVoid.toast('EIP 權限申請 '+no+' 已作廢。');
      }});
  }
  btn.addEventListener('click',openVoid);btn2.addEventListener('click',openVoid);
  mode.onchange=()=>{info=null;restore();applyMode();sync()};
  sync();
})();
