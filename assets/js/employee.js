// 公司選項只列「登入帳號所屬的公司」（規格 2.1、3.2）。Demo 以預覽列的「登入帳號」切換，列表與內容頁共用同一個選擇。
const LOGIN_SCENARIOS={
  single:{label:'只屬於網家跨境',companies:['網家跨境服務股份有限公司']},
  multi:{label:'屬於網家跨境、比比昂',companies:['網家跨境服務股份有限公司','比比昂株式會社']}
};
const LOGIN_KEY='empDemoLogin1';
let loginScenario='single';
try{const v=sessionStorage.getItem(LOGIN_KEY);if(LOGIN_SCENARIOS[v])loginScenario=v}catch(e){}
function loginCompanies(){return LOGIN_SCENARIOS[loginScenario].companies}
function renderCompanyFilter(){
  const sel=document.getElementById('companyFilter');if(!sel)return;
  const cur=sel.value;
  sel.innerHTML='<option value="">全部</option>'+loginCompanies().map(c=>`<option>${c}</option>`).join('');
  if(loginCompanies().includes(cur))sel.value=cur;
}
function initLoginScenario(){
  const sel=document.getElementById('loginScenario');if(!sel)return;
  sel.innerHTML=Object.keys(LOGIN_SCENARIOS).map(k=>`<option value="${k}">${LOGIN_SCENARIOS[k].label}</option>`).join('');
  sel.value=loginScenario;
  sel.addEventListener('change',()=>{
    loginScenario=sel.value;
    try{sessionStorage.setItem(LOGIN_KEY,loginScenario)}catch(e){}
    renderCompanyFilter();renderEmployees();
    // 內容頁：關閉新增區塊，並依新的登入帳號重畫既有歸屬能否刪除；畫面上已加入的資料保留
    if(document.getElementById('empOrgEditRows')){
      closeOrgAddPanel();
      document.querySelectorAll('#empOrgEditRows [data-org-row]').forEach(r=>{r.lastElementChild.innerHTML=orgDeleteCell(r.dataset.company)});
    }
  });
}
// 簽核資格群組摘要：員工內容頁僅供查看，實際成員關係由「簽核資格群組管理」維護。
const signoffGroupCatalog={
  'CBS-總經理':{id:'26SQG0001',desc:'公司層級最終決行，對應各表單的總經理／代表關卡。'},
  'CBS-財務會簽':{id:'26SQG0002',desc:'請購單、請款單等單據勾選會簽時的財務關卡。'},
  'CBS-印鑑保管組':{id:'26SQG0003',desc:'公司印鑑申請單的保管人核決關卡。'}
};
function showToast(message){const el=document.getElementById('empToast');if(!el)return;el.textContent=message;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}
// 帳號狀態以標籤（Tag）呈現：啟用＝綠色、停用＝灰色，沿用列表共用的 .status 標籤樣式。
function statusTag(status){return `<span class="status ${status==='啟用'?'approved':'draft'}">${status}</span>`}
function permLabel(e){const m=e.sysPerms||{};const list=Object.keys(m).map(c=>m[c]).filter(Boolean);return list.length?list.map(escapeHtml).join('、'):'尚未設定'}
function signoffLabel(e){return (e.signoffGroups&&e.signoffGroups.length)?e.signoffGroups.join('、'):'—'}
function signoffCell(e){return (e.signoffGroups&&e.signoffGroups.length)?`<a href="#" onclick="openSignoff('${e.id}');return false">查看簽核資格</a>`:'—'}
function renderEmployees(){
  const body=document.getElementById('empRows');if(!body)return;
  const field=document.getElementById('keywordField').value;
  const key=document.getElementById('keyword').value.trim().toLowerCase();
  const company=document.getElementById('companyFilter').value;
  const status=document.getElementById('statusFilter').value;
  const rows=employees.filter(e=>{
    const companyOk=(company?e.orgs.some(o=>o.company===company):e.orgs.some(o=>loginCompanies().includes(o.company)))&&(!status||e.status===status);
    if(!key)return companyOk;
    const keywordTargets={
      code:e.code,
      name:e.name,
      nickname:e.nickname,
      login:e.login,
      email:e.email
    };
    const target=field==='all'?Object.values(keywordTargets).join(' '):(keywordTargets[field]||'');
    return companyOk&&target.toLowerCase().includes(key)
  });
  document.getElementById('resultCount').textContent=rows.length;
  body.innerHTML=rows.length?rows.map(e=>`<tr><td>${e.id}</td><td>${statusTag(e.status)}</td><td><a href="detail.html?id=${e.id}">編輯</a></td><td>${e.code}</td><td>${e.name}</td><td>${e.nickname}</td><td>${permLabel(e)}</td><td>${signoffCell(e)}</td><td>${e.editor}</td><td>${e.edited}</td><td>${e.creator}</td><td>${e.created}</td><td>${e.status==='啟用'?`<a href="#" onclick="toggleStatus('${e.id}');return false">停用</a>`:'—'}</td></tr>`).join(''):`<tr><td colspan="13" class="empty">查無符合條件的員工</td></tr>`
}
function clearFilters(){document.getElementById('keywordField').value='all';document.getElementById('keyword').value='';document.getElementById('companyFilter').value='';document.getElementById('statusFilter').value='';renderEmployees()}
// 停用帳號：先檢查是否為部門主管、再檢查是否為簽核資格群組成員（任一是則不可停用）；通過後再提醒「不會轉移未完成的工作」並由使用者確認。
function memberSignoffGroups(e){const label=`${e.name} (${e.code})`;return (typeof signoffGroups==='undefined'?[]:signoffGroups).filter(g=>g.members.includes(label))}
function managedDepartments(e){const label=`${e.name} (${e.code})`;return (typeof departments==='undefined'?[]:departments).filter(d=>d.manager===label)}
function deptFullPath(d){return d.path==='—'?d.name:`${d.path} / ${d.name}`}
function escapeHtml(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function openDeactivate(title,bodyHtml,buttonsHtml){
  document.getElementById('deactivateTitle').textContent=title;
  document.getElementById('deactivateBody').innerHTML=bodyHtml;
  document.getElementById('deactivateActions').innerHTML=buttonsHtml;
  document.getElementById('deactivateModal').hidden=false;
}
function closeDeactivate(){document.getElementById('deactivateModal').hidden=true}
function toggleStatus(id){
  const e=employees.find(x=>x.id===id);if(!e||e.status!=='啟用')return;
  const managed=managedDepartments(e);
  if(managed.length){
    openDeactivate('無法停用帳號',
      `<p class="confirm-text">「${escapeHtml(e.name)}（${escapeHtml(e.code)}）」目前是以下部門的部門主管，不可停用。請先到「組織管理」更換部門主管後，再停用帳號：</p><ul class="confirm-list">${managed.map(d=>`<li>${escapeHtml(d.company)}／${escapeHtml(deptFullPath(d))}</li>`).join('')}</ul>`,
      '<button class="btn primary" type="button" data-close-deactivate>我知道了</button>');
    return;
  }
  const inGroups=memberSignoffGroups(e);
  if(inGroups.length){
    openDeactivate('無法停用帳號',
      `<p class="confirm-text">「${escapeHtml(e.name)}（${escapeHtml(e.code)}）」目前是以下簽核資格群組的成員，不可停用。請先到「簽核資格群組管理」將該帳號移出群組後，再停用帳號：</p><ul class="confirm-list">${inGroups.map(g=>`<li>${escapeHtml(g.company)}／${escapeHtml(g.name)}</li>`).join('')}</ul>`,
      '<button class="btn primary" type="button" data-close-deactivate>我知道了</button>');
    return;
  }
  openDeactivate('確認停用帳號',
    `<p class="confirm-text">此人可能有待簽單據。停用帳號不會轉移該帳號有未完成簽核、代理及執行的工作，請先確認工作已處理完成，或請他先設定代理人代為簽核。<br>確認要停用帳號？</p>`,
    `<button class="btn" type="button" data-close-deactivate>取消</button><button class="btn primary" type="button" id="deactivateOk">確認停用</button>`);
  document.getElementById('deactivateOk').addEventListener('click',()=>{
    e.status='停用';closeDeactivate();renderEmployees();showToast(`帳號 ${e.id} 已停用`);
  });
}

// 登入帳號不屬於的公司：既有歸屬只能查看、不可刪除（EMP-Q07 暫定做法）
function orgDeleteCell(company){return loginCompanies().includes(company)?'<button class="link-button" type="button" onclick="deleteOrgRow(this)">刪除</button>':'<span title="登入帳號不屬於這家公司，不可刪除">—</span>'}
function orgRowHtml(company,path,deptId){
  return `<tr data-org-row data-company="${company}" data-path="${path}"${deptId?` data-dept-id="${deptId}"`:''}><td>${company}</td><td>${path}</td><td>${orgDeleteCell(company)}</td></tr>`;
}
function emptyOrgRowHtml(){return '<tr data-org-empty><td colspan="3" class="empty">尚未新增公司組織</td></tr>'}
function renderOrgRows(rows){document.getElementById('empOrgEditRows').innerHTML=rows.length?rows.map(o=>orgRowHtml(o.company,o.path)).join(''):emptyOrgRowHtml();renderSysPerms()}
function deleteOrgRow(button){button.closest('tr').remove();const body=document.getElementById('empOrgEditRows');if(!body.querySelector('[data-org-row]'))body.innerHTML=emptyOrgRowHtml();renderSysPerms()}
function openOrgAddPanel(){
  const panel=document.getElementById('empOrgAddPanel');
  document.getElementById('empOrgAddCompany').innerHTML=loginCompanies().map(c=>`<option>${c}</option>`).join('');
  setEmpDept('');
  panel.hidden=false;
}
function closeOrgAddPanel(){closeEmpDeptMenu();closeEmpDeptSearch();document.getElementById('empOrgAddPanel').hidden=true}
function confirmOrgRow(){
  const company=document.getElementById('empOrgAddCompany').value;
  const dept=(typeof departments==='undefined'?[]:departments).find(x=>x.id===document.getElementById('empOrgAddDepartment').value&&x.company===company);
  if(!dept){showToast('請選擇歸屬部門');return}
  const path=deptFullPath(dept);
  const body=document.getElementById('empOrgEditRows');
  // 同一家公司可有多個歸屬部門（2026-11-18 解除「同公司只能一個部門」）；同公司、同部門不可重複。
  const sameDept=Array.from(body.querySelectorAll('[data-org-row]')).some(row=>row.dataset.company===company&&row.dataset.path===path);
  if(sameDept){showToast(`此帳號已有「${company}」的相同歸屬部門，請勿重複新增`);return}
  body.querySelector('[data-org-empty]')?.remove();
  body.insertAdjacentHTML('beforeend',orgRowHtml(company,path,dept.id));
  closeOrgAddPanel();
  renderSysPerms();
}

// ---- 歸屬部門選擇：比照組織管理「上級部門」——輸入框式下拉（最多 5 筆＋「搜尋更多…」）與搜尋視窗（每頁 10 筆，只查部門名稱） ----
// 候選部門依新增區塊所選公司篩選；搜尋視窗的「完整部門路徑」只含上級部門、不含該部門本身（第一層顯示「—」）；下拉與欄位內顯示含部門本身的完整路徑。
// 選定的部門系統編號存放在隱藏欄位 #empOrgAddDepartment；更換公司時清除已選部門。
const EMP_MENU_MAX=5,EMP_PAGE_SIZE=10;
let empDeptSel='',empDeptActive=-1,empDeptPage=1;
function empDeptRoster(){const c=document.getElementById('empOrgAddCompany').value;return (typeof departments==='undefined'?[]:departments).filter(d=>d.company===c).map(d=>({id:d.id,path:deptFullPath(d),upper:d.path,name:d.name,manager:d.manager}))}
function empDeptMatch(r,key){return !key||r.name.toLowerCase().includes(key.toLowerCase())}
function syncEmpDeptInput(){const inp=document.getElementById('empDeptInput');if(!inp)return;const d=(typeof departments==='undefined'?[]:departments).find(x=>x.id===empDeptSel);inp.value=d?deptFullPath(d):''}
function setEmpDept(id){empDeptSel=id||'';const h=document.getElementById('empOrgAddDepartment');if(h)h.value=empDeptSel;syncEmpDeptInput()}
function closeEmpDeptMenu(){const m=document.getElementById('empDeptMenu');if(!m)return;m.hidden=true;empDeptActive=-1;document.getElementById('empDeptInput').setAttribute('aria-expanded','false');syncEmpDeptInput()}
function renderEmpDeptMenu(typed){
  const menu=document.getElementById('empDeptMenu');
  const rows=empDeptRoster().filter(r=>empDeptMatch(r,typed)),shown=rows.slice(0,EMP_MENU_MAX);
  menu.innerHTML=(shown.length?shown.map(r=>`<button class="mgr-item" type="button" role="option" data-id="${escapeHtml(r.id)}">${escapeHtml(r.path)}</button>`).join(''):'<div class="mgr-empty">查無符合的部門，可點「搜尋更多…」改用其他關鍵字查詢</div>')+'<button class="mgr-more" type="button" id="empDeptMoreBtn">搜尋更多…</button>';
  menu.hidden=false;empDeptActive=-1;document.getElementById('empDeptInput').setAttribute('aria-expanded','true')
}
function highlightEmpDeptItem(i){const items=[...document.querySelectorAll('#empDeptMenu .mgr-item')];if(!items.length)return;empDeptActive=(i+items.length)%items.length;items.forEach((el,k)=>el.classList.toggle('active',k===empDeptActive));items[empDeptActive].scrollIntoView({block:'nearest'})}
function chooseEmpDept(id){setEmpDept(id);closeEmpDeptMenu();closeEmpDeptSearch()}
function openEmpDeptSearch(keyword){document.getElementById('empDeptSearchKeyword').value=keyword||'';renderEmpDeptSearch();document.getElementById('empDeptSearchModal').hidden=false;document.getElementById('empDeptSearchKeyword').focus()}
function closeEmpDeptSearch(){const m=document.getElementById('empDeptSearchModal');if(m)m.hidden=true}
function renderEmpDeptSearch(keepPage){
  const key=document.getElementById('empDeptSearchKeyword').value.trim();
  const rows=empDeptRoster().filter(r=>empDeptMatch(r,key));
  const pages=Math.max(1,Math.ceil(rows.length/EMP_PAGE_SIZE));
  empDeptPage=keepPage===true?Math.min(Math.max(empDeptPage,1),pages):1;
  const pageRows=rows.slice((empDeptPage-1)*EMP_PAGE_SIZE,empDeptPage*EMP_PAGE_SIZE);
  document.getElementById('empDeptSearchCount').textContent=rows.length;
  document.getElementById('empDeptSearchRows').innerHTML=pageRows.length?pageRows.map(r=>`<tr tabindex="0" data-id="${escapeHtml(r.id)}"><td>${escapeHtml(r.upper)}</td><td class="nowrap">${escapeHtml(r.name)}</td><td class="nowrap">${escapeHtml(r.manager)}</td></tr>`).join(''):'<tr><td colspan="3" class="empty">查無符合的部門</td></tr>';
  const nums=[];for(let i=1;i<=pages;i++)if(pages<=7||i===1||i===pages||Math.abs(i-empDeptPage)<=1)nums.push(i);
  let html=`<button type="button" data-page="${empDeptPage-1}" aria-label="上一頁"${empDeptPage<=1?' disabled':''}>‹</button>`,last=0;
  nums.forEach(n=>{if(n-last>1)html+='<span class="gap">…</span>';html+=n===empDeptPage?`<button type="button" class="current" disabled>${n}</button>`:`<button type="button" data-page="${n}">${n}</button>`;last=n});
  html+=`<button type="button" data-page="${empDeptPage+1}" aria-label="下一頁"${empDeptPage>=pages?' disabled':''}>›</button>`;
  document.getElementById('empDeptPager').innerHTML=html
}
function initEmpDeptPicker(){
  const inp=document.getElementById('empDeptInput'),menu=document.getElementById('empDeptMenu');if(!inp)return;
  inp.addEventListener('focus',()=>{renderEmpDeptMenu('');inp.select()});
  inp.addEventListener('click',()=>{if(menu.hidden)renderEmpDeptMenu('')});
  inp.addEventListener('input',()=>renderEmpDeptMenu(inp.value.trim()));
  inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();if(menu.hidden)renderEmpDeptMenu('');highlightEmpDeptItem(empDeptActive+1)}
    else if(e.key==='ArrowUp'){e.preventDefault();highlightEmpDeptItem(empDeptActive-1)}
    else if(e.key==='Enter'){const it=menu.querySelectorAll('.mgr-item')[empDeptActive];if(it){e.preventDefault();chooseEmpDept(it.dataset.id)}}
    else if(e.key==='Escape'||e.key==='Tab'){closeEmpDeptMenu()}
  });
  menu.addEventListener('mousedown',e=>e.preventDefault());
  menu.addEventListener('click',e=>{
    const it=e.target.closest('.mgr-item');if(it){chooseEmpDept(it.dataset.id);return}
    if(e.target.closest('#empDeptMoreBtn')){const typed=inp.value.trim(),cur=(typeof departments==='undefined'?[]:departments).find(x=>x.id===empDeptSel);closeEmpDeptMenu();openEmpDeptSearch(cur&&typed===deptFullPath(cur)?'':typed)}
  });
  document.addEventListener('mousedown',e=>{if(!menu.hidden&&!e.target.closest('#empDeptCombo'))closeEmpDeptMenu()});
  inp.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==inp&&!menu.hidden)closeEmpDeptMenu()},0));
  document.getElementById('empOrgAddCompany').addEventListener('change',()=>setEmpDept(''));
  document.querySelectorAll('[data-close-empdept]').forEach(el=>el.addEventListener('click',closeEmpDeptSearch));
  const kw=document.getElementById('empDeptSearchKeyword');
  kw.addEventListener('input',()=>renderEmpDeptSearch());
  kw.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();renderEmpDeptSearch()}});
  document.getElementById('empDeptSearchBtn').addEventListener('click',()=>renderEmpDeptSearch());
  document.getElementById('empDeptPager').addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(b&&!b.disabled){empDeptPage=+b.dataset.page;renderEmpDeptSearch(true)}});
  const body=document.getElementById('empDeptSearchRows');
  body.addEventListener('click',e=>{const tr=e.target.closest('tr[data-id]');if(tr)chooseEmpDept(tr.dataset.id)});
  body.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const tr=e.target.closest('tr[data-id]');if(tr){e.preventDefault();chooseEmpDept(tr.dataset.id)}}})
}

// ---- 系統權限：員工對應幾家公司（帳號對應公司組織），就列幾列；每家公司必選一個該公司的系統權限群組（不提供自訂） ----
// sysPermSel：公司名稱 → 群組名稱。公司第一次出現時預設帶入該公司的「預設群組」（例如 CBS-EIP初始權限），可改選同公司的其他群組。
let sysPermSel={};
function orgCompaniesNow(){return [...new Set(Array.from(document.querySelectorAll('#empOrgEditRows [data-org-row]')).map(r=>r.dataset.company))]}
function renderSysPerms(){
  const body=document.getElementById('empSysPermRows');if(!body)return;
  // 先把畫面上目前的選擇存起來，再依公司組織重建
  body.querySelectorAll('select[data-company]').forEach(sel=>{sysPermSel[sel.dataset.company]=sel.value});
  const open=new Set([...body.querySelectorAll('tr[data-prev-open]')].map(r=>r.dataset.prevOpen));
  const comps=orgCompaniesNow();
  if(!comps.length){body.innerHTML='<tr><td colspan="3" class="empty">請先新增「帳號對應公司組織」，再為每家公司選擇系統權限群組</td></tr>';return}
  body.innerHTML=comps.map(c=>{
    const groups=permGroupsOfCompany(c).slice().sort((x,y)=>(y.preset?1:0)-(x.preset?1:0));
    if(!(c in sysPermSel)||(sysPermSel[c]&&!groups.some(g=>g.name===sysPermSel[c]))){const p=presetGroupOfCompany(c);sysPermSel[c]=p?p.name:''}
    const cur=sysPermSel[c];
    const opts=groups.length?`<option value="">請選擇群組</option>`+groups.map(g=>`<option value="${escapeHtml(g.name)}"${g.name===cur?' selected':''}>${escapeHtml(g.name)}${g.preset?'（預設）':''}</option>`).join(''):'<option value="">此公司尚無可選群組</option>';
    return `<tr data-company-row="${escapeHtml(c)}"><td>${escapeHtml(c)}</td><td><select class="control" data-company="${escapeHtml(c)}"${groups.length?'':' disabled'}>${opts}</select>${groups.length?'':'<div class="field-note">此公司尚無可選的系統權限群組（預設群組由 RD 在公司上線時建立）。</div>'}</td><td><button class="link-button" type="button" data-toggle-preview="${escapeHtml(c)}">${open.has(c)?'收合權限':'查看權限'}</button></td></tr><tr data-preview-row="${escapeHtml(c)}"${open.has(c)?` data-prev-open="${escapeHtml(c)}"`:' hidden'}><td colspan="3"><div class="sysperm-preview" data-preview-box="${escapeHtml(c)}"></div></td></tr>`
  }).join('');
  comps.forEach(c=>{if(open.has(c))renderSysPermPreview(c)});
}
function renderSysPermPreview(c){
  const box=document.querySelector(`[data-preview-box="${CSS.escape(c)}"]`);if(!box)return;
  const g=permGroupByName(sysPermSel[c]);
  if(!g){box.innerHTML='<p class="field-note">請先選擇系統權限群組。</p>';return}
  box.innerHTML='';
  const inner=document.createElement('div');box.appendChild(inner);
  renderPermMatrix(inner,g.perms,{readonly:true,onlyGranted:true,company:g.company,unlock:true});
  const note=document.createElement('p');note.className='field-note';note.innerHTML=`群組內容由「<a href="../permission-groups/list.html">系統權限群組管理</a>」統一維護，此處僅預覽「${escapeHtml(g.name)}」已授予的權限。`;box.appendChild(note)
}
function onSysPermClick(ev){
  const btn=ev.target.closest&&ev.target.closest('[data-toggle-preview]');if(!btn)return;
  const c=btn.dataset.togglePreview;
  const row=document.querySelector(`tr[data-preview-row="${CSS.escape(c)}"]`);
  const show=row.hidden;row.hidden=!show;
  if(show){row.dataset.prevOpen=c;renderSysPermPreview(c)}else{delete row.dataset.prevOpen}
  btn.textContent=show?'收合權限':'查看權限';
}
function onSysPermChange(ev){
  const sel=ev.target.closest&&ev.target.closest('select[data-company]');if(!sel)return;
  sysPermSel[sel.dataset.company]=sel.value;
  const row=document.querySelector(`tr[data-preview-row="${CSS.escape(sel.dataset.company)}"]`);
  if(row&&!row.hidden)renderSysPermPreview(sel.dataset.company)
}
// 頭像：僅接受 JPG、PNG，檔案上限 2 MB，其他不限。Demo 只做檢核，不實際上傳。
function uploadAvatar(){
  const inp=document.createElement('input');inp.type='file';inp.accept='.jpg,.jpeg,.png,image/jpeg,image/png';
  inp.onchange=()=>{const f=inp.files[0];if(!f)return;
    if(!['image/jpeg','image/png'].includes(f.type)){showToast('僅支援 JPG、PNG 格式');return}
    if(f.size>2*1024*1024){showToast('圖片不可超過 2 MB');return}
    showToast('Demo：頭像檔案檢核通過（僅示意，不實際上傳）')};
  inp.click()
}
function deleteAvatar(){showToast('Demo：頭像刪除僅示意')}

function renderSignoffQualifications(list){
  const body=document.getElementById('signoffQualificationRows');if(!body)return;
  body.innerHTML=list.length?list.map(name=>{
    const group=signoffGroupCatalog[name]||{id:'—',desc:'—'};
    return `<tr><td>${group.id}</td><td>${name}</td><td>${group.desc}</td></tr>`;
  }).join(''):'<tr><td colspan="3" class="empty">尚未指定簽核資格</td></tr>';
}
function openSignoff(id){
  const e=employees.find(x=>x.id===id);if(!e)return;
  document.getElementById('signoffIdentity').textContent=`${e.name} (${e.code})`;
  renderSignoffQualifications(e.signoffGroups||[]);
  document.getElementById('signoffModal').hidden=false;
}
function closeSignoff(){document.getElementById('signoffModal').hidden=true}

function initDetail(){
  const params=new URLSearchParams(location.search);
  const editing=params.has('id');
  document.getElementById('detailTitle').textContent=editing?'編輯員工':'新增員工';
  if(editing){
    const e=employees.find(x=>x.id===params.get('id'))||employees[0];
    document.getElementById('empIdView').textContent=e.id;
    document.getElementById('empName').value=e.name;
    document.getElementById('empCode').value=e.code;
    document.getElementById('empLogin').value=e.login;
    // 登入帳號建立後不可修改（RD 不接受重新綁定 Google 身分）；輸入錯誤時停用此帳號再以正確帳號新建。
    document.getElementById('empLogin').disabled=true;
    document.getElementById('empLoginNote').textContent='※ 登入帳號建立後不可修改；若輸入錯誤，請停用此帳號後以正確的登入帳號新建';
    document.getElementById('empEmail').value=e.email;
    document.getElementById('empNickname').value=e.nickname;
    document.getElementById('empLocale').value=e.locale;
    document.getElementById('empTimezone').value=e.timezone;
    sysPermSel=Object.assign({},e.sysPerms||{});
    renderOrgRows(e.orgs);
  }else{
    sysPermSel={};
    renderOrgRows([]);
  }
  const loginInput=document.getElementById('empLogin');
  loginInput.addEventListener('input',()=>{const emailInput=document.getElementById('empEmail');if(!emailInput.dataset.touched)emailInput.value=loginInput.value});
  document.getElementById('empEmail').addEventListener('input',e=>{e.target.dataset.touched='1'})
}
function saveEmployee(){
  const required=['empName','empCode','empLogin','empEmail','empLocale','empTimezone'];
  if(required.some(id=>!document.getElementById(id).value)){showToast('請完成所有必填欄位');return}
  if(!document.querySelector('#empOrgEditRows [data-org-row]')){showToast('請至少新增一筆帳號對應公司組織');return}
  const orgKeys=Array.from(document.querySelectorAll('#empOrgEditRows [data-org-row]')).map(r=>r.dataset.company+'|'+r.dataset.path);
  const dupOrg=orgKeys.find((k,i)=>orgKeys.indexOf(k)!==i);
  if(dupOrg){showToast(`此帳號有重複的歸屬部門（${dupOrg.replace('|','／')}），請刪除重複的資料`);return}
  const mailRe=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if(!mailRe.test(document.getElementById('empLogin').value.trim())||!mailRe.test(document.getElementById('empEmail').value.trim())){showToast('請輸入正確的 Email 格式');return}
  // 系統權限：帳號對應的每家公司都必須選一個該公司的系統權限群組（不可自訂）
  renderSysPerms();
  const noGroup=orgCompaniesNow().find(c=>!sysPermSel[c]);
  if(noGroup){showToast(`請為「${noGroup}」選擇系統權限群組`);return}
  // 部門主管檢核：帳號若是某公司任一部門的部門主管，儲存時該公司至少要保留一筆歸屬（否則違反「主管須歸屬該公司」）。
  const selfIdForMgr=new URLSearchParams(location.search).get('id');
  const selfEmp=employees.find(x=>x.id===selfIdForMgr);
  if(selfEmp){
    const keptCompanies=new Set(Array.from(document.querySelectorAll('#empOrgEditRows [data-org-row]')).map(r=>r.dataset.company));
    const lost=managedDepartments(selfEmp).filter(d=>!keptCompanies.has(d.company));
    if(lost.length){
      const company=lost[0].company;
      const names=lost.filter(d=>d.company===company).map(d=>d.name);
      showToast(`此帳號是「${company}」的部門主管（${names.slice(0,3).join('、')}${names.length>3?`等 ${names.length} 個部門`:''}），不可移除該公司的全部歸屬，請先到組織管理更換部門主管`);
      return;
    }
    // 簽核資格群組成員檢核：帳號若是某公司簽核資格群組的成員，該公司至少要保留一筆歸屬（群組成員須歸屬該公司）。
    const lostGroups=memberSignoffGroups(selfEmp).filter(g=>!keptCompanies.has(g.company));
    if(lostGroups.length){
      const company=lostGroups[0].company;
      const names=lostGroups.filter(g=>g.company===company).map(g=>g.name);
      showToast(`此帳號是「${company}」的簽核資格群組成員（${names.join('、')}），不可移除該公司的全部歸屬，請先到簽核資格群組管理移除成員`);
      return;
    }
  }
  // 唯一性檢查：登入帳號全系統不可重複（不分大小寫）；員工編號在同一公司內不可重複（依此帳號的每一家對應公司檢查；帳號至少有一筆對應公司組織）。
  // 只比對啟用中的帳號（已停用帳號不占用登入帳號與員工編號），編輯時排除自己。
  const selfId=new URLSearchParams(location.search).get('id');
  const others=employees.filter(x=>x.id!==selfId&&x.status==='啟用');
  const login=document.getElementById('empLogin').value.trim().toLowerCase();
  if(others.some(x=>x.login.toLowerCase()===login)){showToast('登入帳號已被其他帳號使用');return}
  const code=document.getElementById('empCode').value.trim().toLowerCase();
  const myCompanies=new Set(Array.from(document.querySelectorAll('#empOrgEditRows [data-org-row]')).map(r=>r.dataset.company));
  for(const company of myCompanies){
    if(others.some(x=>x.code.toLowerCase()===code&&x.orgs.some(o=>o.company===company))){showToast(`員工編號在「${company}」已被使用`);return}
  }
  showToast('Demo：員工資料已儲存')
}
document.addEventListener('DOMContentLoaded',()=>{
  initLoginScenario();renderCompanyFilter();
  renderEmployees();
  document.querySelectorAll('[data-close-signoff]').forEach(el=>el.addEventListener('click',closeSignoff));
  document.addEventListener('click',ev=>{if(ev.target.closest&&ev.target.closest('[data-close-deactivate]'))closeDeactivate()});
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){if(document.getElementById('signoffModal'))closeSignoff();if(document.getElementById('deactivateModal'))closeDeactivate();if(document.getElementById('empDeptSearchModal'))closeEmpDeptSearch()}});
  if(document.getElementById('detailTitle'))initDetail();
  const spBody=document.getElementById('empSysPermRows');if(spBody){spBody.addEventListener('click',onSysPermClick);spBody.addEventListener('change',onSysPermChange)}
  const addOrgBtn=document.getElementById('addOrgRow');if(addOrgBtn)addOrgBtn.addEventListener('click',openOrgAddPanel);
  const cancelOrgBtn=document.getElementById('cancelOrgRow');if(cancelOrgBtn)cancelOrgBtn.addEventListener('click',closeOrgAddPanel);
  const confirmOrgBtn=document.getElementById('confirmOrgRow');if(confirmOrgBtn)confirmOrgBtn.addEventListener('click',confirmOrgRow);
  initEmpDeptPicker();
});





