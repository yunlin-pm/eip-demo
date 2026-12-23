// 系統權限群組資料（permissionGroups）在 permission-group-data.js；公司開放功能在 company-feature-data.js。
function showToast(message){const el=document.getElementById('pgToast');if(!el)return;el.textContent=message;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
// 說明在列表最多顯示 15 字，超過的以「...」截斷，完整內容以滑入提示查看。
// 說明為多行輸入：列表以單行顯示（換行視為空白）。
function descFlat(v){return v.replace(/\s*\n\s*/g,' ')}
function descShort(v){v=descFlat(v);return v.length>15?v.slice(0,15)+'...':v}
function escapeHtml(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function pgCompanyName(code){const c=companyByCode(code);return c?c.name:code}
function renderGroups(){
  const body=document.getElementById('pgRows');if(!body)return;
  const key=document.getElementById('keyword').value.trim().toLowerCase();
  const field=document.getElementById('keywordField').value;
  const company=document.getElementById('companyFilter').value;
  const rows=permissionGroups.filter(g=>{
    if(company&&g.company!==company)return false;
    if(!key)return true;
    const target=field==='name'?g.name:field==='desc'?g.desc:field==='id'?g.id:`${g.id} ${g.name} ${g.desc}`;
    return target.toLowerCase().includes(key)
  });
  document.getElementById('resultCount').textContent=rows.length;
  body.innerHTML=rows.length?rows.map(g=>`<tr><td>${g.id}</td><td>${escapeHtml(g.name)}${g.preset?' <span class="pg-tag">預設</span>':''}</td><td>${escapeHtml(pgCompanyName(g.company))}</td><td${descFlat(g.desc).length>15?` title="${escapeHtml(g.desc)}"`:''}>${escapeHtml(descShort(g.desc))}</td><td>${groupMembers(g).length}</td><td><a href="detail.html?id=${g.id}">編輯</a>　<a href="detail.html?copy=${g.id}">複製</a></td><td>${g.editor}</td><td>${g.edited}</td><td>${g.creator}</td><td>${g.created}</td><td>${g.preset?'<span class="pg-na" title="各公司的預設群組不可刪除">—</span>':`<a href="#" onclick="deleteGroup('${g.id}');return false">刪除</a>`}</td></tr>`).join(''):`<tr><td colspan="11" class="empty">查無符合條件的群組</td></tr>`
}
function clearFilters(){document.getElementById('keywordField').value='all';document.getElementById('keyword').value='';document.getElementById('companyFilter').value='';renderGroups()}
// 員工在某公司使用的群組（sysPerms：公司名稱 → 群組名稱）
function usesGroup(e,g){return (e.sysPerms||{})[pgCompanyName(g.company)]===g.name}
// 刪除檢核：預設群組不可刪除；只檢查「啟用中」的員工帳號是否使用此群組；已停用帳號不列入。
function deleteGroup(id){
  const g=permissionGroups.find(x=>x.id===id);if(!g)return;
  if(g.preset){showToast(`「${g.name}」是公司預設群組，不可刪除`);return}
  const users=(typeof employees==='undefined'?[]:employees).filter(e=>e.status==='啟用'&&usesGroup(e,g));
  if(users.length){showToast(`「${g.name}」仍有啟用中的帳號使用，請先改派群組後再刪除`);return}
  showToast(`Demo：「${g.name}」已通過刪除檢核（僅有已停用帳號使用時可刪除，示意不實際刪除）`)
}
// 成員只在員工管理指定：啟用中、且在群組所屬公司選了本群組的帳號；已停用帳號不列入。
function groupMembers(g){return (typeof employees==='undefined'?[]:employees).filter(e=>e.status==='啟用'&&usesGroup(e,g))}
function renderMembers(g){
  const body=document.getElementById('pgMemberRows');if(!body)return;
  const list=g?groupMembers(g):[];
  body.innerHTML=list.length?list.map(e=>`<tr><td>${e.id}</td><td>${escapeHtml(e.code)}</td><td>${escapeHtml(e.name)}</td><td>${escapeHtml(e.login)}</td><td>${escapeHtml(pgCompanyName(g.company))}</td></tr>`).join(''):'<tr><td colspan="5" class="empty">此群組目前沒有成員</td></tr>';
}
// 權限矩陣：只列該公司已開放的功能；基本權限（原灰色鎖定）改為一般可調整勾選。
function renderPgMatrix(code,grants){
  const box=document.getElementById('pgPermMatrix');
  if(!code){box.innerHTML='<p class="field-note">請先選擇適用公司，系統會列出該公司已開放的功能。</p>';return}
  if(!(COMPANY_FEATURES[code]||[]).length){box.innerHTML='<p class="field-note">此公司尚未開放任何功能，請先至「公司功能開放管理」設定。</p>';return}
  renderPermMatrix(box,grants,{company:code,unlock:true})
}
function initDetail(){
  const params=new URLSearchParams(location.search);
  const editing=params.has('id'),copying=params.has('copy');
  document.getElementById('detailTitle').textContent=editing?'編輯群組':copying?'複製群組':'新增群組';
  const sel=document.getElementById('pgCompany');
  COMPANY_DEFS.forEach(c=>{const o=document.createElement('option');o.value=c.code;o.textContent=`${c.code}　${c.name}`;sel.appendChild(o)});
  const note=document.getElementById('pgNameNote');
  if(editing){
    const g=permissionGroups.find(x=>x.id===params.get('id'))||permissionGroups[0];
    document.getElementById('pgIdView').textContent=g.id;
    document.getElementById('pgName').value=g.name;
    document.getElementById('pgDesc').value=g.desc;
    sel.value=g.company;sel.disabled=true;
    document.getElementById('pgCompanyNote').textContent='適用公司建立後不可修改；如需用在其他公司，請用列表的「複製」另建群組。';
    if(g.preset){document.getElementById('pgName').disabled=true;note.hidden=false;note.textContent=`${pgCompanyName(g.company)} 的預設群組：名稱與適用公司不可修改、不可刪除，權限內容可調整。新增員工時預設帶入此群組。`}
    renderMembers(g);
    renderPgMatrix(g.company,g.perms);
  }else if(copying){
    const g=permissionGroups.find(x=>x.id===params.get('copy'))||permissionGroups[0];
    document.getElementById('pgName').value=(g.name+'-副本').slice(0,30);
    document.getElementById('pgDesc').value=g.desc;
    sel.value=g.company;sel.disabled=true;
    document.getElementById('pgCompanyNote').textContent=`複製自「${g.name}」：適用公司沿用來源群組、不可修改，權限內容一併帶入，可再調整。`;
    renderMembers(null);
    renderPgMatrix(g.company,g.perms);
  }else{
    renderMembers(null);
    renderPgMatrix('',[]);
    sel.addEventListener('change',()=>{
      // 新增群組預填該公司的基本權限（原所有帳號預設具有的項目），可再調整。
      renderPgMatrix(sel.value,sel.value?permBasicGrants(sel.value):[]);
      const nm=document.getElementById('pgName');if(sel.value&&!nm.value.trim())nm.value=sel.value+'-';
    });
  }
}
function saveGroup(){
  const company=document.getElementById('pgCompany').value;
  const name=document.getElementById('pgName').value.trim();
  if(!company||!name||name===company+'-'){showToast('請完成所有必填欄位');return}
  // 群組名稱全系統不可重複（修改時排除自己）
  const editId=new URLSearchParams(location.search).get('id');
  if(permissionGroups.some(x=>x.name===name&&x.id!==editId)){showToast('群組名稱已存在');return}
  showToast('Demo：群組資料已儲存')
}
document.addEventListener('DOMContentLoaded',()=>{
  renderGroups();
  if(document.getElementById('detailTitle'))initDetail();
});
