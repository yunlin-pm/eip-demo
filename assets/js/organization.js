function showToast(message){const el=document.getElementById('orgToast');if(!el)return;el.textContent=message;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}
function renderDepartments(){const body=document.getElementById('orgRows');if(!body)return;const field=document.getElementById('keywordField').value;const key=document.getElementById('keyword').value.trim().toLowerCase();const company=document.getElementById('companyFilter').value;const rows=departments.filter(d=>{const companyOk=!company||d.company===company;if(!key)return companyOk;const target=field==='name'?d.name:field==='manager'?d.manager:`${d.name} ${d.manager}`;return companyOk&&target.toLowerCase().includes(key)});document.getElementById('resultCount').textContent=rows.length;body.innerHTML=rows.length?rows.map(d=>`<tr><td>${d.id}</td><td>${d.company}</td><td>${d.path}</td><td>${d.name}</td><td>${d.manager}</td><td><a href="detail.html?id=${d.id}">編輯</a>　<a href="#" onclick="openMembers('${d.id}');return false">查看成員</a></td><td>${d.editor}</td><td>${d.edited}</td><td>${d.creator}</td><td>${d.created}</td><td><a href="#" onclick="deleteDepartment('${d.id}');return false">刪除</a></td></tr>`).join(''):`<tr><td colspan="11" class="empty">查無符合條件的部門</td></tr>`}
function clearFilters(){document.getElementById('keywordField').value='all';document.getElementById('keyword').value='';document.getElementById('companyFilter').value='';renderDepartments()}
function orgFullPath(d){return d.path==='—'?d.name:`${d.path} / ${d.name}`}
function buildOrgTree(company){
  const list=departments.filter(d=>d.company===company);
  if(!list.length)return '<p class="org-tree-empty">此公司尚無部門資料</p>';
  const byFullPath={};list.forEach(d=>{byFullPath[orgFullPath(d)]=d.id});
  const byId={};const children={};list.forEach(d=>{byId[d.id]=d;children[d.id]=[]});
  const roots=[];
  list.forEach(d=>{
    if(d.path==='—'){roots.push(d.id);return}
    const parentId=byFullPath[d.path];
    if(parentId){children[parentId].push(d.id)}else{roots.push(d.id)}
  });
  function renderNode(id){
    const d=byId[id];const kids=children[id];
    let html=`<span class="node">${d.name}　<span class="manager">${d.manager}</span></span>`;
    if(kids.length)html+='<ul>'+kids.map(k=>`<li>${renderNode(k)}</li>`).join('')+'</ul>';
    return html
  }
  return '<ul>'+roots.map(r=>`<li>${renderNode(r)}</li>`).join('')+'</ul>'
}
function renderOrgTreeFor(company){document.getElementById('orgTreeBody').innerHTML=buildOrgTree(company)}
function openTree(){
  const select=document.getElementById('treeCompanySelect');
  select.value='網家跨境服務股份有限公司';
  renderOrgTreeFor(select.value);
  document.getElementById('orgTreeModal').hidden=false
}
function closeTree(){document.getElementById('orgTreeModal').hidden=true}
// 部門成員：帳號「對應公司組織」的公司與完整部門路徑等於此部門者（僅直屬，不含下層部門）。
function departmentMembers(d){const full=orgFullPath(d);return (typeof employees==='undefined'?[]:employees).filter(e=>e.status==='啟用'&&e.orgs.some(o=>o.company===d.company&&o.path===full))}
function escapeHtml(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function openMembers(id){
  const d=departments.find(x=>x.id===id);if(!d)return;
  const list=departmentMembers(d);
  document.getElementById('memberIdentity').innerHTML=`<div><span class="member-label">公司：</span>${escapeHtml(d.company)}</div><div><span class="member-label">部門：</span>${escapeHtml(orgFullPath(d))} (共 ${list.length} 人)</div>`;
  document.getElementById('memberRows').innerHTML=list.length?list.map(e=>`<tr><td>${escapeHtml(e.id)}</td><td>${escapeHtml(e.code)}</td><td>${escapeHtml(e.name)}</td><td>${escapeHtml(e.nickname||'—')}</td><td>${escapeHtml(e.login)}</td></tr>`).join(''):'<tr><td colspan="5" class="empty">此部門目前沒有成員</td></tr>';
  document.getElementById('memberModal').hidden=false
}
function closeMembers(){document.getElementById('memberModal').hidden=true}
// ---- 組織異動紀錄（Demo 範例資料）：新增／修改／刪除各為一筆；修改的每個欄位列出「變更前 → 變更後」；
// 部門欄位保存異動當下的完整部門路徑，之後部門改名或搬移也不影響舊紀錄的呈現。
const ORG_LOG_MANAGER_POOL=['示範員工E (B019)','示範員工12 (B206)','示範員工13 (B209)','示範員工11 (B208)','示範員工14 (B210)'];
const ORG_LOG_SPECIAL={
  '26DEP0006':{create:{name:'活動組'},mods:[['部門名稱','活動組','活動企劃課']]},
  '26DEP0007':{create:{path:'總經理 / 代標代購事業本部 / 代標部'},mods:[['上級部門','總經理 / 代標代購事業本部 / 代標部','總經理 / 代標代購事業本部']]},
  '26DEP0012':{create:{name:'跨境業務課',manager:'示範員工17 (B212)'},mods:[['部門名稱','跨境業務課','跨境課'],['部門主管','示範員工17 (B212)','示範員工16 (B211)']]}
};
let orgLogCache=null;
function orgLogs(){
  if(orgLogCache)return orgLogCache;
  const logs=[];
  departments.forEach((d,i)=>{
    const sp=ORG_LOG_SPECIAL[d.id];
    let prev=ORG_LOG_MANAGER_POOL[i%ORG_LOG_MANAGER_POOL.length];if(prev===d.manager)prev=ORG_LOG_MANAGER_POOL[(i+1)%ORG_LOG_MANAGER_POOL.length];
    const init={name:d.name,path:d.path,manager:sp?d.manager:prev};if(sp&&sp.create)Object.assign(init,sp.create);
    const initPath=init.path==='—'?init.name:`${init.path} / ${init.name}`;
    logs.push({time:d.created,actor:d.creator,type:'新增',id:d.id,company:d.company,path:initPath,changes:[['部門名稱','',init.name],['上級部門','',init.path],['部門主管','',init.manager]]});
    logs.push({time:d.edited,actor:d.editor,type:'修改',id:d.id,company:d.company,path:orgFullPath(d),changes:sp?sp.mods:[['部門主管',prev,d.manager]]});
  });
  [['26DEP0034','測試課','總經理 / 後勤支援部','示範員工01 (B136)','2026/09/24 15:10:00','示範員工A','2026/09/25 16:40:12','示範員工02'],
   ['26DEP0035','臨時專案組','總經理 / 技術系統開發部','示範員工08 (B201)','2026/09/24 15:12:00','示範員工A','2026/09/25 11:20:45','示範員工A']].forEach(([id,name,path,mgr,ct,ca,dt,da])=>{
    const full=`${path} / ${name}`;
    logs.push({time:ct,actor:ca,type:'新增',id,company:'網家跨境服務股份有限公司',path:full,changes:[['部門名稱','',name],['上級部門','',path],['部門主管','',mgr]]});
    logs.push({time:dt,actor:da,type:'刪除',id,company:'網家跨境服務股份有限公司',path:full,changes:[['部門名稱',name,''],['上級部門',path,''],['部門主管',mgr,'']]});
  });
  logs.sort((a,b)=>a.time<b.time?1:a.time>b.time?-1:0);
  return orgLogCache=logs;
}
function logChangeText(c){const [f,from,to]=c;return `<div><b>${escapeHtml(f)}</b>：${from&&to?`${escapeHtml(from)} → ${escapeHtml(to)}`:to?escapeHtml(to):`${escapeHtml(from)}（刪除前）`}</div>`}
function renderLog(){
  const company=document.getElementById('logCompany').value,type=document.getElementById('logType').value,key=document.getElementById('logKeyword').value.trim().toLowerCase();
  const rows=orgLogs().filter(l=>l.company===company&&(!type||l.type===type)&&(!key||`${l.path} ${l.id} ${l.actor} ${l.changes.map(c=>c.join(' ')).join(' ')}`.toLowerCase().includes(key)));
  document.getElementById('logCount').textContent=rows.length;
  document.getElementById('logRows').innerHTML=rows.length?rows.map(l=>`<tr><td class="nowrap">${l.time}</td><td class="nowrap">${escapeHtml(l.actor)}</td><td class="nowrap"><span class="log-type log-${l.type==='新增'?'add':l.type==='修改'?'edit':'del'}">${l.type}</span></td><td>${escapeHtml(l.path)}<div class="log-id">${l.id}</div></td><td>${l.changes.map(logChangeText).join('')}</td></tr>`).join(''):'<tr><td colspan="5" class="empty">查無符合條件的異動紀錄</td></tr>'
}
function openLog(){document.getElementById('logCompany').value='網家跨境服務股份有限公司';document.getElementById('logType').value='';document.getElementById('logKeyword').value='';renderLog();document.getElementById('logModal').hidden=false}
function closeLog(){document.getElementById('logModal').hidden=true}
// 刪除檢核：有下級部門不可刪；有「啟用中」的員工歸屬不可刪（已停用帳號的歸屬不列入，與查看成員一致）。
function deleteDepartment(id){
  const d=departments.find(x=>x.id===id);if(!d)return;
  const full=orgFullPath(d);
  if(departments.some(x=>x.company===d.company&&(x.path===full||x.path.startsWith(full+' / ')))){showToast('部門仍有下級部門，不可刪除');return}
  if(departmentMembers(d).length){showToast('部門仍有啟用中的員工歸屬，不可刪除（已停用帳號不列入檢核）');return}
  // 通過檢核後：部門若已被表單引用（Demo 假設現有部門皆已被引用），先提示再刪除；不因被引用而阻擋。
  pendingDeleteId=id;
  document.getElementById('deleteConfirmName').textContent=`${d.company}　${orgFullPath(d)}`;
  document.getElementById('deleteConfirmModal').hidden=false
}
let pendingDeleteId=null;
function cancelDelete(){document.getElementById('deleteConfirmModal').hidden=true;pendingDeleteId=null}
function confirmDelete(){
  const d=departments.find(x=>x.id===pendingDeleteId);
  document.getElementById('deleteConfirmModal').hidden=true;pendingDeleteId=null;
  if(d)showToast(`Demo：${d.name} 已刪除（示意不實際刪除，並記入異動紀錄）`)
}
// 部門主管候選：帳號「對應公司組織」已歸屬於所選公司、且帳號狀態為啟用的員工；另含該公司現有部門已指派的主管
// （依定義已歸屬該公司），但若該帳號已停用則排除。只需同公司即可，不限本部門。
function employeeLabel(e){return `${e.name} (${e.code})`}
function managerCandidates(company){
  const all=typeof employees==='undefined'?[]:employees;
  const disabled=new Set(all.filter(e=>e.status!=='啟用').map(employeeLabel));
  const set=new Set();
  all.filter(e=>e.status==='啟用'&&e.orgs.some(o=>o.company===company)).forEach(e=>set.add(employeeLabel(e)));
  departments.filter(d=>d.company===company&&!disabled.has(d.manager)).forEach(d=>set.add(d.manager));
  return [...set];
}
// ---- 部門主管選擇：輸入框式下拉（最多 5 筆＋「搜尋更多…」）與搜尋視窗 ----
// 選定的主管存放在隱藏欄位 #manager（值同原本的「姓名 (員編)」），儲存檢核與變更確認沿用該值。
const MGR_MENU_MAX=5;
let managerState={label:'',stale:false};
function parseEmployeeLabel(label){const m=String(label).match(/^(.*?)\s*\(([^)]+)\)\s*$/);return m?{name:m[1],code:m[2]}:{name:String(label),code:''}}
// 候選人明細（供下拉與搜尋視窗）：只含員編、姓名、Email（員工可能對應多個部門，故不列所屬部門與上級主管）。
// 員工 Email 取員工主檔；僅出現在部門資料、尚無員工主檔的主管以員編帶出示意值。
function managerRoster(company){
  const all=typeof employees==='undefined'?[]:employees;
  return managerCandidates(company).map(label=>{
    const {name,code}=parseEmployeeLabel(label);
    const emp=all.find(e=>e.code===code);
    return {label,name,code,email:emp?emp.email:`${code.toLowerCase()}@example.com`}
  })
}
function rosterMatch(r,key){
  if(!key)return true;const k=key.toLowerCase();
  return [r.name,r.code,r.email].some(v=>String(v).toLowerCase().includes(k))
}
function syncManagerInput(){
  const inp=document.getElementById('managerInput');if(!inp)return;
  const company=document.getElementById('company').value;
  inp.disabled=!company;
  inp.placeholder=!company?'請先選擇公司':managerCandidates(company).length?'請選擇部門主管（可輸入姓名、員編或 Email 搜尋）':'此公司尚無已設定組織歸屬的員工帳號';
  inp.value=managerState.label?managerState.label+(managerState.stale?'（已停用或非該公司成員）':''):''
}
function setManager(label,stale){document.getElementById('manager').value=label||'';managerState={label:label||'',stale:!!stale};syncManagerInput()}
function renderManagerOptions(keep){
  const company=document.getElementById('company').value;
  const list=company?managerCandidates(company):[];
  if(keep)setManager(keep,!list.includes(keep));else setManager('',false);
  closeManagerMenu()
}
let mgrActive=-1;
function closeManagerMenu(){const m=document.getElementById('managerMenu');if(!m)return;m.hidden=true;mgrActive=-1;const inp=document.getElementById('managerInput');if(inp){inp.setAttribute('aria-expanded','false');syncManagerInput()}}
function renderManagerMenu(typed){
  const menu=document.getElementById('managerMenu'),company=document.getElementById('company').value;if(!company)return;
  const rows=managerRoster(company).filter(r=>rosterMatch(r,typed));
  const shown=rows.slice(0,MGR_MENU_MAX);
  menu.innerHTML=(shown.length?shown.map((r,i)=>`<button class="mgr-item" type="button" role="option" data-label="${escapeHtml(r.label)}" data-i="${i}">${escapeHtml(r.label)}</button>`).join(''):'<div class="mgr-empty">查無符合的員工，可點「搜尋更多…」改用其他關鍵字查詢</div>')+'<button class="mgr-more" type="button" id="mgrMoreBtn">搜尋更多…</button>';
  menu.hidden=false;mgrActive=-1;document.getElementById('managerInput').setAttribute('aria-expanded','true')
}
function highlightManagerItem(i){const items=[...document.querySelectorAll('#managerMenu .mgr-item')];if(!items.length)return;mgrActive=(i+items.length)%items.length;items.forEach((el,k)=>el.classList.toggle('active',k===mgrActive));items[mgrActive].scrollIntoView({block:'nearest'})}
function initManagerPicker(){
  const inp=document.getElementById('managerInput'),menu=document.getElementById('managerMenu');if(!inp)return;
  inp.addEventListener('focus',()=>{if(!inp.disabled){renderManagerMenu('');inp.select()}});
  inp.addEventListener('click',()=>{if(!inp.disabled&&menu.hidden)renderManagerMenu('')});
  inp.addEventListener('input',()=>renderManagerMenu(inp.value.trim()));
  inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();if(menu.hidden)renderManagerMenu('');highlightManagerItem(mgrActive+1)}
    else if(e.key==='ArrowUp'){e.preventDefault();highlightManagerItem(mgrActive-1)}
    else if(e.key==='Enter'){const it=menu.querySelectorAll('.mgr-item')[mgrActive];if(it){e.preventDefault();chooseManager(it.dataset.label)}}
    else if(e.key==='Escape'||e.key==='Tab'){closeManagerMenu()}
  });
  menu.addEventListener('mousedown',e=>e.preventDefault());
  menu.addEventListener('click',e=>{
    const it=e.target.closest('.mgr-item');if(it){chooseManager(it.dataset.label);return}
    if(e.target.closest('#mgrMoreBtn')){const typed=inp.value.trim();closeManagerMenu();openManagerSearch(typed===managerState.label?'':typed)}
  });
  document.addEventListener('mousedown',e=>{if(!menu.hidden&&!e.target.closest('#managerCombo'))closeManagerMenu()});
  inp.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==inp&&!menu.hidden)closeManagerMenu()},0));
  document.querySelectorAll('[data-close-mgrsearch]').forEach(el=>el.addEventListener('click',closeManagerSearch));
  const kw=document.getElementById('mgrSearchKeyword');
  kw.addEventListener('input',()=>renderManagerSearch());
  kw.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();renderManagerSearch()}});
  document.getElementById('mgrPager').addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(b&&!b.disabled){mgrPage=+b.dataset.page;renderManagerSearch(true)}});
  document.getElementById('mgrSearchBtn').addEventListener('click',()=>renderManagerSearch());
  const body=document.getElementById('mgrSearchRows');
  body.addEventListener('click',e=>{const tr=e.target.closest('tr[data-label]');if(tr)chooseManager(tr.dataset.label)});
  body.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const tr=e.target.closest('tr[data-label]');if(tr){e.preventDefault();chooseManager(tr.dataset.label)}}})
}
function chooseManager(label){setManager(label,false);closeManagerMenu();closeManagerSearch()}
function openManagerSearch(keyword){
  const company=document.getElementById('company').value;if(!company)return;
  document.getElementById('mgrSearchKeyword').value=keyword||'';
  renderManagerSearch();
  document.getElementById('managerSearchModal').hidden=false;
  document.getElementById('mgrSearchKeyword').focus()
}
function closeManagerSearch(){const m=document.getElementById('managerSearchModal');if(m)m.hidden=true}
const MGR_PAGE_SIZE=10;
let mgrPage=1;
function renderManagerSearch(keepPage){
  const company=document.getElementById('company').value,key=document.getElementById('mgrSearchKeyword').value.trim();
  const rows=managerRoster(company).filter(r=>rosterMatch(r,key));
  const pages=Math.max(1,Math.ceil(rows.length/MGR_PAGE_SIZE));
  mgrPage=keepPage===true?Math.min(Math.max(mgrPage,1),pages):1;
  const pageRows=rows.slice((mgrPage-1)*MGR_PAGE_SIZE,mgrPage*MGR_PAGE_SIZE);
  document.getElementById('mgrSearchCount').textContent=rows.length;
  document.getElementById('mgrSearchRows').innerHTML=pageRows.length?pageRows.map(r=>`<tr tabindex="0" data-label="${escapeHtml(r.label)}"><td class="nowrap">${escapeHtml(r.code)}</td><td class="nowrap">${escapeHtml(r.name)}</td><td>${escapeHtml(r.email)}</td></tr>`).join(''):'<tr><td colspan="3" class="empty">查無符合的員工</td></tr>';
  // 分頁：每頁 10 筆；頁數多時只顯示首頁、末頁與目前頁前後各一頁，其餘以「…」帶過
  const nums=[];for(let i=1;i<=pages;i++)if(pages<=7||i===1||i===pages||Math.abs(i-mgrPage)<=1)nums.push(i);
  let html=`<button type="button" data-page="${mgrPage-1}" aria-label="上一頁"${mgrPage<=1?' disabled':''}>‹</button>`,last=0;
  nums.forEach(n=>{if(n-last>1)html+='<span class="gap">…</span>';html+=n===mgrPage?`<button type="button" class="current" disabled>${n}</button>`:`<button type="button" data-page="${n}">${n}</button>`;last=n});
  html+=`<button type="button" data-page="${mgrPage+1}" aria-label="下一頁"${mgrPage>=pages?' disabled':''}>›</button>`;
  document.getElementById('mgrPager').innerHTML=html
}
// ---- 上級部門選擇：與部門主管同樣的輸入框式下拉（最多 5 筆＋「搜尋更多…」）與搜尋視窗，只查部門名稱 ----
// 搜尋視窗的「完整部門路徑」與組織管理列表一致：只含上級部門、不含該部門本身（第一層顯示「—」）；下拉與欄位內顯示的是含部門本身的完整路徑，用來辨識同名部門。
// 選定的上級部門 id 存放在隱藏欄位 #parent；不預先依公司篩選，仍於儲存時檢查（見儲存檢核）。上級部門可不選（第一層部門）。
let parentSel='';
function deptRoster(){return departments.map(d=>({id:d.id,path:orgFullPath(d),upper:d.path,name:d.name,manager:d.manager}))}
function deptMatch(r,key){return !key||r.name.toLowerCase().includes(key.toLowerCase())}
function syncParentInput(){const inp=document.getElementById('parentInput');if(!inp)return;const d=departments.find(x=>x.id===parentSel);inp.value=d?orgFullPath(d):''}
function setParent(id){parentSel=id||'';document.getElementById('parent').value=parentSel;syncParentInput()}
let parActive=-1;
function closeParentMenu(){const m=document.getElementById('parentMenu');if(!m)return;m.hidden=true;parActive=-1;const inp=document.getElementById('parentInput');inp.setAttribute('aria-expanded','false');syncParentInput()}
function renderParentMenu(typed){
  const menu=document.getElementById('parentMenu');
  const rows=deptRoster().filter(r=>deptMatch(r,typed)),shown=rows.slice(0,MGR_MENU_MAX);
  menu.innerHTML=(shown.length?shown.map(r=>`<button class="mgr-item" type="button" role="option" data-id="${escapeHtml(r.id)}">${escapeHtml(r.path)}</button>`).join(''):'<div class="mgr-empty">查無符合的部門，可點「搜尋更多…」改用其他關鍵字查詢</div>')+(parentSel?'<button class="mgr-more mgr-clear" type="button" id="parClearBtn">清除上級部門（改為第一層部門）</button>':'')+'<button class="mgr-more" type="button" id="parMoreBtn">搜尋更多…</button>';
  menu.hidden=false;parActive=-1;document.getElementById('parentInput').setAttribute('aria-expanded','true')
}
function highlightParentItem(i){const items=[...document.querySelectorAll('#parentMenu .mgr-item')];if(!items.length)return;parActive=(i+items.length)%items.length;items.forEach((el,k)=>el.classList.toggle('active',k===parActive));items[parActive].scrollIntoView({block:'nearest'})}
function chooseParent(id){setParent(id);closeParentMenu();closeParentSearch()}
function initParentPicker(){
  const inp=document.getElementById('parentInput'),menu=document.getElementById('parentMenu');if(!inp)return;
  inp.addEventListener('focus',()=>{renderParentMenu('');inp.select()});
  inp.addEventListener('click',()=>{if(menu.hidden)renderParentMenu('')});
  inp.addEventListener('input',()=>renderParentMenu(inp.value.trim()));
  inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();if(menu.hidden)renderParentMenu('');highlightParentItem(parActive+1)}
    else if(e.key==='ArrowUp'){e.preventDefault();highlightParentItem(parActive-1)}
    else if(e.key==='Enter'){const it=menu.querySelectorAll('.mgr-item')[parActive];if(it){e.preventDefault();chooseParent(it.dataset.id)}}
    else if(e.key==='Escape'||e.key==='Tab'){closeParentMenu()}
  });
  menu.addEventListener('mousedown',e=>e.preventDefault());
  menu.addEventListener('click',e=>{
    const it=e.target.closest('.mgr-item');if(it){chooseParent(it.dataset.id);return}
    if(e.target.closest('#parClearBtn')){setParent('');closeParentMenu();return}
    if(e.target.closest('#parMoreBtn')){const typed=inp.value.trim(),cur=departments.find(x=>x.id===parentSel);closeParentMenu();openParentSearch(cur&&typed===orgFullPath(cur)?'':typed)}
  });
  document.addEventListener('mousedown',e=>{if(!menu.hidden&&!e.target.closest('#parentCombo'))closeParentMenu()});
  inp.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==inp&&!menu.hidden)closeParentMenu()},0));
  document.querySelectorAll('[data-close-parsearch]').forEach(el=>el.addEventListener('click',closeParentSearch));
  const kw=document.getElementById('parSearchKeyword');
  kw.addEventListener('input',()=>renderParentSearch());
  kw.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();renderParentSearch()}});
  document.getElementById('parSearchBtn').addEventListener('click',()=>renderParentSearch());
  document.getElementById('parPager').addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(b&&!b.disabled){parPage=+b.dataset.page;renderParentSearch(true)}});
  const body=document.getElementById('parSearchRows');
  body.addEventListener('click',e=>{const tr=e.target.closest('tr[data-id]');if(tr)chooseParent(tr.dataset.id)});
  body.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const tr=e.target.closest('tr[data-id]');if(tr){e.preventDefault();chooseParent(tr.dataset.id)}}})
}
function openParentSearch(keyword){document.getElementById('parSearchKeyword').value=keyword||'';renderParentSearch();document.getElementById('parentSearchModal').hidden=false;document.getElementById('parSearchKeyword').focus()}
function closeParentSearch(){const m=document.getElementById('parentSearchModal');if(m)m.hidden=true}
let parPage=1;
function renderParentSearch(keepPage){
  const key=document.getElementById('parSearchKeyword').value.trim();
  const rows=deptRoster().filter(r=>deptMatch(r,key));
  const pages=Math.max(1,Math.ceil(rows.length/MGR_PAGE_SIZE));
  parPage=keepPage===true?Math.min(Math.max(parPage,1),pages):1;
  const pageRows=rows.slice((parPage-1)*MGR_PAGE_SIZE,parPage*MGR_PAGE_SIZE);
  document.getElementById('parSearchCount').textContent=rows.length;
  document.getElementById('parSearchRows').innerHTML=pageRows.length?pageRows.map(r=>`<tr tabindex="0" data-id="${escapeHtml(r.id)}"><td>${escapeHtml(r.upper)}</td><td class="nowrap">${escapeHtml(r.name)}</td><td class="nowrap">${escapeHtml(r.manager)}</td></tr>`).join(''):'<tr><td colspan="3" class="empty">查無符合的部門</td></tr>';
  const nums=[];for(let i=1;i<=pages;i++)if(pages<=7||i===1||i===pages||Math.abs(i-parPage)<=1)nums.push(i);
  let html=`<button type="button" data-page="${parPage-1}" aria-label="上一頁"${parPage<=1?' disabled':''}>‹</button>`,last=0;
  nums.forEach(n=>{if(n-last>1)html+='<span class="gap">…</span>';html+=n===parPage?`<button type="button" class="current" disabled>${n}</button>`:`<button type="button" data-page="${n}">${n}</button>`;last=n});
  html+=`<button type="button" data-page="${parPage+1}" aria-label="下一頁"${parPage>=pages?' disabled':''}>›</button>`;
  document.getElementById('parPager').innerHTML=html
}
let originalState=null;
function initDetail(){
  const params=new URLSearchParams(location.search);const editing=params.has('id');
  document.getElementById('detailTitle').textContent=editing?'編輯組織':'新增組織';
  document.getElementById('company').addEventListener('change',()=>renderManagerOptions());
  initManagerPicker();
  initParentPicker();
  renderManagerOptions();
  const d=editing?departments.find(x=>x.id===params.get('id')):null;
  if(d){
    document.getElementById('deptIdView').textContent=d.id;
    document.getElementById('deptName').value=d.name;
    document.getElementById('company').value=d.company;document.getElementById('company').disabled=true;
    renderManagerOptions(d.manager);
    const parent=departments.find(x=>x.company===d.company&&orgFullPath(x)===d.path);
    setParent(parent?parent.id:'');
    originalState={manager:d.manager,parent:d.path==='—'?'':(parent?parent.id:'')}
  }
}
// 儲存時檢查：必填、上級部門須與所選公司相同、上級部門不可是本身或本身的下級部門（避免循環）。
function saveDepartment(){
  const required=['deptName','company','manager'];
  if(required.some(id=>!document.getElementById(id).value)){showToast('請完成所有必填欄位');return}
  const company=document.getElementById('company').value;
  if(!managerCandidates(company).includes(document.getElementById('manager').value)){showToast('部門主管須為該公司啟用中的員工帳號，請重新選擇');return}
  const parent=departments.find(x=>x.id===document.getElementById('parent').value);
  if(parent){
    if(parent.company!==company){showToast('上級部門必須與所選公司相同');return}
    const selfId=new URLSearchParams(location.search).get('id');
    const self=selfId&&departments.find(x=>x.id===selfId);
    if(self){const selfPath=orgFullPath(self);const parentPath=orgFullPath(parent);
      if(parent.id===self.id||parentPath===selfPath||parentPath.startsWith(selfPath+' / ')){showToast('上級部門不可選擇部門本身或其下級部門');return}}
  }
  // 同一上級部門（含都沒有上級的最上層）底下，部門名稱不可重複。
  const name=document.getElementById('deptName').value.trim();
  const parentPath=parent?orgFullPath(parent):'—';
  const editId=new URLSearchParams(location.search).get('id');
  if(departments.some(x=>x.company===company&&x.path===parentPath&&x.name===name&&x.id!==editId)){showToast('同一上級部門下已有相同的部門名稱');return}
  // 編輯既有部門且變更了部門主管或上級部門：儲存前須確認（已送出或簽核中的表單不受影響）。
  const cur={manager:document.getElementById('manager').value,parent:document.getElementById('parent').value};
  if(originalState&&(cur.manager!==originalState.manager||cur.parent!==originalState.parent)){
    const parentLabel=id=>{const x=departments.find(y=>y.id===id);return x?orgFullPath(x):'（無）'};
    const lines=[];
    if(cur.manager!==originalState.manager)lines.push(`部門主管：${originalState.manager} → ${cur.manager}`);
    if(cur.parent!==originalState.parent)lines.push(`上級部門：${parentLabel(originalState.parent)} → ${parentLabel(cur.parent)}`);
    document.getElementById('managerConfirmChange').innerHTML=lines.map(l=>`<div>${escapeHtml(l)}</div>`).join('');
    document.getElementById('managerConfirmModal').hidden=false;return
  }
  showToast('Demo：組織資料已儲存')
}
function cancelManagerChange(){document.getElementById('managerConfirmModal').hidden=true}
function confirmManagerChange(){document.getElementById('managerConfirmModal').hidden=true;originalState={manager:document.getElementById('manager').value,parent:document.getElementById('parent').value};showToast('Demo：組織資料已儲存')}
document.addEventListener('DOMContentLoaded',()=>{renderDepartments();if(document.getElementById('detailTitle'))initDetail();document.querySelectorAll('[data-close-tree]').forEach(el=>el.addEventListener('click',closeTree));document.querySelectorAll('[data-cancel-manager]').forEach(el=>el.addEventListener('click',cancelManagerChange));document.querySelectorAll('[data-cancel-delete]').forEach(el=>el.addEventListener('click',cancelDelete));const dcOk=document.getElementById('deleteConfirmOk');if(dcOk)dcOk.addEventListener('click',confirmDelete);const mcOk=document.getElementById('managerConfirmOk');if(mcOk)mcOk.addEventListener('click',confirmManagerChange);document.querySelectorAll('[data-close-log]').forEach(el=>el.addEventListener('click',closeLog));['logCompany','logType'].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener('change',renderLog)});const logKey=document.getElementById('logKeyword');if(logKey)logKey.addEventListener('input',renderLog);document.querySelectorAll('[data-close-members]').forEach(el=>el.addEventListener('click',closeMembers));document.addEventListener('keydown',e=>{if(e.key==='Escape')['memberModal','orgTreeModal','logModal','managerConfirmModal','deleteConfirmModal','managerSearchModal','parentSearchModal'].forEach(id=>{const el=document.getElementById(id);if(el)el.hidden=true})});const treeSelect=document.getElementById('treeCompanySelect');if(treeSelect)treeSelect.addEventListener('change',()=>renderOrgTreeFor(treeSelect.value))});
