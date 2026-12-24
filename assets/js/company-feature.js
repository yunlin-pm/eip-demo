/* 公司功能開放管理：維護 COMPANY_FEATURES（company-feature-data.js）。Demo 僅示意儲存，不實際寫回資料。 */
function showToast(message){const el=document.getElementById('pgToast');if(!el)return;el.textContent=message;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3200)}
function cfOpenCount(code){return (COMPANY_FEATURES[code]||[]).length}
function renderCompanies(){
  const body=document.getElementById('cfRows');if(!body)return;
  document.getElementById('resultCount').textContent=COMPANY_DEFS.length;
  body.innerHTML=COMPANY_DEFS.map(c=>{
    const n=cfOpenCount(c.code),m=COMPANY_META[c.code],preset=permissionGroups.find(g=>g.company===c.code&&g.preset);
    return `<tr><td>${c.code}</td><td>${c.name}</td><td>${n}</td><td>${preset?preset.name:'—（尚未建立）'}</td><td><a href="detail.html?code=${c.code}">設定</a></td><td>${m.editor}</td><td>${m.edited}</td></tr>`
  }).join('')
}
let cfCode='',cfInitial=[];
function cfOpenable(f){return f.id!=='company-features'&&!f.soon&&(!f.only||f.only===cfCode)}
function renderCfMatrix(open){
  const box=document.getElementById('cfMatrix');
  box.innerHTML=PERM_CATALOG.map(l1=>{
    const funcs=l1.funcs.filter(cfOpenable);if(!funcs.length)return '';
    return `<div class="pm-group"><div class="pm-band"><span>${l1.label}</span></div>`+funcs.map(f=>{
      const base=f.id==='overview',on=base||open.includes(f.id);
      const name=f.sub?f.label+'－'+f.sub:f.label;
      return `<div class="pm-row"><div class="pm-fn"><span>${name}</span></div><div class="pm-acts"><label class="pm-act${base?' pm-locked':''}"${base?' title="基礎功能，不可取消"':''}><input type="checkbox" data-cf="${f.id}"${on?' checked':''}${base?' disabled':''}> 開放${base?'（基礎功能）':''}</label></div></div>`
    }).join('')+'</div>'
  }).join('');
  box.classList.add('pm')
}
function cfCurrent(){return [...document.querySelectorAll('#cfMatrix [data-cf]:checked')].map(c=>c.dataset.cf)}
function initCfDetail(){
  const code=new URLSearchParams(location.search).get('code')||'CBS';
  const c=companyByCode(code)||COMPANY_DEFS[0];cfCode=c.code;cfInitial=[...(COMPANY_FEATURES[c.code]||[])];
  document.getElementById('cfCode').textContent=c.code;
  document.getElementById('cfName').textContent=c.name;
  document.getElementById('cfFirstNote').hidden=permissionGroups.some(g=>g.company===c.code&&g.preset);
  renderCfMatrix(cfInitial);
}
function saveFeatures(){
  const now=cfCurrent();
  const shown=[...document.querySelectorAll('#cfMatrix [data-cf]')].map(c=>c.dataset.cf);
  const init=cfInitial.filter(x=>shown.includes(x));// 不在畫面上的功能（如公司功能開放管理本身）不列入異動
  const added=now.filter(x=>!init.includes(x)),removed=init.filter(x=>!now.includes(x));
  const hasPreset=permissionGroups.some(g=>g.company===cfCode&&g.preset);
  if(!hasPreset){showToast(`${cfCode} 尚未建立預設群組，無法開放功能；請先由 RD 建立「${cfCode}-EIP初始權限」`);return}
  if(!added.length&&!removed.length){showToast('沒有變更');return}
  showToast(`Demo：已儲存（新增開放 ${added.length} 項、關閉 ${removed.length} 項）。`+(removed.length?'關閉的功能，群組內已授予的權限保留但暫不生效。':'新開放的功能在既有群組預設不勾選。'))
}
document.addEventListener('DOMContentLoaded',()=>{renderCompanies();if(document.getElementById('cfMatrix'))initCfDetail()});
