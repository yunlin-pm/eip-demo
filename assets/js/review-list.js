const me='陳庭瑋 (T037)',pageSize=20;
// mode 對應內容頁畫面情境；progress＝本輪已確認／全部審閱人數
const data=[
{status:'未結案',no:'尚未產生單號',company:'網家跨境服務股份有限公司',description:'年度廣告刊登服務，確認刊登版位、費用與違約責任。',name:'新創廣告年度廣告刊登合約',partner:'新創廣告股份有限公司',owner:me,round:'—',progress:'—',created:'2026/12/17',closed:'—',mode:'edit',todo:false},
{status:'未結案',no:'CBS-GRV-2026-00006',company:'網家跨境服務股份有限公司',description:'洽談日本倉儲與配送服務合作，確認服務範圍、付款條件、解約及損害賠償等約定。',name:'大和物流倉儲與配送服務合約',partner:'大和物流股份有限公司',owner:me,round:'第 2 輪',progress:'4／4',created:'2026/12/10',closed:'—',mode:'owner',todo:false},
{status:'未結案',no:'CBS-GRV-2026-00005',company:'網家跨境服務股份有限公司',description:'2027 年度跨境物流服務，確認服務費率、時效承諾與賠償責任。',name:'雲端物流 2027 年度跨境物流服務合約',partner:'雲端物流股份有限公司',owner:me,round:'第 2 輪',progress:'4／4',created:'2026/12/08',closed:'—',mode:'ownerReady',todo:false},
{status:'未結案',no:'CBS-GRV-2026-00004',company:'網家跨境服務股份有限公司',description:'資訊系統年度維運服務，確認服務水準與資安責任。',name:'宏達資訊系統維運服務合約',partner:'宏達資訊股份有限公司',owner:'王曉明 (T021)',round:'第 1 輪',progress:'1／3',created:'2026/12/18',closed:'—',mode:'part',todo:true},
{status:'未結案',no:'CBS-GRV-2026-00003',company:'網家跨境服務股份有限公司',description:'日本運輸合作，確認運送範圍、費用及責任分擔。',name:'日本通運運輸合作合約',partner:'日本通運株式會社',owner:'林家筠 (T038)',round:'第 1 輪',progress:'2／3',created:'2026/12/17',closed:'—',mode:'partOp',todo:false,reviewed:true},
{status:'未結案',no:'CBS-GRV-2026-00002',company:'網家跨境服務股份有限公司',description:'倉庫租約續約，確認租期、租金調整與退租條件。',name:'遠東倉儲倉租續約',partner:'遠東倉儲股份有限公司',owner:'王曉明 (T021)',round:'第 1 輪',progress:'2／3',created:'2026/12/15',closed:'—',mode:'partOk',todo:false,reviewed:true},
{status:'已結案',no:'CBS-GRV-2026-00001',company:'網家跨境服務股份有限公司',description:'委託會計師事務所提供年度財務簽證服務。',name:'永信會計師事務所財務簽證服務合約',partner:'永信會計師事務所',owner:me,round:'第 2 輪',progress:'4／4',created:'2026/12/01',closed:'2026/12/16',mode:'closed',todo:false}
];
data.push({status:'未結案',no:'CBS-GRV-2026-00009',company:'網家跨境服務股份有限公司',description:'年度物流保險，確認保險範圍、保額與理賠流程。',name:'年度物流保險合約',partner:'示範保險股份有限公司',owner:me,round:'第 1 輪',progress:'1／3',created:'2026/12/18',closed:'—',mode:'ownerWait',todo:false});
data.push({status:'終止審閱',no:'CBS-GRV-2026-00010',company:'網家跨境服務股份有限公司',description:'倉儲系統導入服務，確認交付項目、驗收與維護責任。',name:'倉儲系統導入服務合約',partner:'示範系統股份有限公司',owner:me,round:'第 1 輪',progress:'1／3',created:'2026/12/16',closed:'—',mode:'ownerAborted',todo:false,reason:'客戶取消合作，不再需要審閱此合約。'});
data.push({status:'未結案',no:'CBS-GRV-2026-00007',company:'網家跨境服務股份有限公司',description:'年度設備維護服務，確認維護範圍與回應時效。',name:'年度設備維護服務合約',partner:'示範設備股份有限公司',owner:'林家筠 (T038)',round:'第 1 輪',progress:'1／2',created:'2026/12/18',closed:'—',mode:'allView',todo:false});
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let tab='mine',page=1,shown=[];
const ymd=v=>(v||'').replace(/\D/g,'').slice(0,8),rowDate=v=>v==='—'?'':ymd(v);
const tone=s=>s==='已結案'?'approved':s==='終止審閱'?'stopped':'signing';
const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function askAbortReason(partner,name,onOk){
 const mask=document.createElement('div');mask.className='rv-modal-mask';document.body.appendChild(mask);
 let reason='';
 const step1=()=>{
  mask.innerHTML=`<div class="rv-modal" role="dialog" aria-modal="true" aria-label="終止審閱"><h2>終止審閱</h2><div class="rv-modal-info"><div><span>對方簽約公司：</span>${esc(partner)}</div><div><span>案件名稱：</span>${esc(name)}</div></div><p class="rv-modal-warn">終止後案件無法復原，確認要終止？</p><label class="rv-modal-label" for="abortReason">終止原因<span class="rv-req">*</span></label><textarea id="abortReason" class="control" rows="4" maxlength="200" placeholder="請填寫終止審閱的原因（必填）">${esc(reason)}</textarea><div class="rv-modal-err" hidden>請填寫終止原因。</div><div class="rv-modal-actions"><button type="button" class="btn" data-x="cancel">取消</button><button type="button" class="btn danger" data-x="ok">確認終止</button></div></div>`;
  mask.querySelector('textarea').focus();
 };
 const step2=()=>{
  mask.innerHTML=`<div class="rv-modal" role="alertdialog" aria-modal="true" aria-label="再次確認終止審閱"><h2>再次確認終止審閱</h2><div class="rv-irrev"><span class="rv-irrev-icon" aria-hidden="true">!</span><div><b>終止後無法復原</b><p>案件將變為「終止審閱」，審閱中的輪次會一併停止，尚未發送的草稿輪次會移除，之後不能再新增輪次或結案。</p></div></div><div class="rv-modal-info"><div><span>案件名稱：</span>${esc(name)}</div><div><span>終止原因：</span>${esc(reason)}</div></div><div class="rv-modal-actions"><button type="button" class="btn" data-x="back">返回</button><button type="button" class="btn danger" data-x="final">確定終止</button></div></div>`;
 };
 mask.addEventListener('click',e=>{
  const x=e.target.dataset.x;
  if(x==='cancel'||e.target===mask){mask.remove();return}
  if(x==='ok'){const ta=mask.querySelector('textarea'),v=ta.value.trim();if(!v){mask.querySelector('.rv-modal-err').hidden=false;ta.focus();return}reason=v;step2()}
  if(x==='back')step1();
  if(x==='final'){mask.remove();onOk(reason)}
 });
 step1();
}
const short=(v,n)=>v.length>n?v.slice(0,n)+'…':v,short6=v=>short(v,6);
const canStop=r=>r.status==='未結案'&&r.owner===me&&r.mode!=='new';
const action=r=>r.mode==='edit'||r.todo?'編輯':'查看';
const canViewAll=()=>$('#reviewRole').value==='all';
const link=r=>`detail.html?mode=${r.mode}&no=${encodeURIComponent(r.no)}&name=${encodeURIComponent(r.name)}&partner=${encodeURIComponent(r.partner)}&owner=${encodeURIComponent(r.owner)}${r.todo||r.reviewed?'&round=1':''}${r.reason?'&reason='+encodeURIComponent(r.reason):''}`;
function filtered(){
 const st=$$('#statusFilter input:checked').map(x=>x.value),key=$('#keyword').value.trim().toLowerCase(),type=$('#keywordType').value,cf=ymd($('#createFrom').value),ct=ymd($('#createTo').value);
 return data.filter(r=>{
  if(tab==='mine'&&r.owner!==me||tab==='todo'&&!r.todo||tab==='reviewed'&&!r.reviewed||tab==='all'&&!canViewAll())return false;
  if(st.length&&!st.includes(r.status))return false;
  if(key){const v={no:r.no,name:r.name,partner:r.partner,owner:r.owner},t=type==='all'?Object.values(v).join(' '):v[type];if(!String(t).toLowerCase().includes(key))return false}
  const d=rowDate(r.created);if(cf&&(!d||d<cf)||ct&&(!d||d>ct))return false;return true
 }).sort((a,b)=>rowDate(b.created).localeCompare(rowDate(a.created)))
}
function render(){
 const all=filtered(),pages=Math.max(1,Math.ceil(all.length/pageSize));page=Math.min(page,pages);shown=all.slice((page-1)*pageSize,page*pageSize);
 $('#count').textContent=all.length;$('#pageText').textContent=`${page} / ${pages}`;$('#prevPage').disabled=page===1;$('#nextPage').disabled=page===pages;
 $('#rows').innerHTML=shown.map(r=>`<tr><td><span class="status ${tone(r.status)}">${r.status}</span></td><td><a class="row-action" href="${link(r)}">${action(r)}</a></td><td>${r.no}</td><td title="${r.company}">${short6(r.company)}</td><td>${r.partner}</td><td>${r.name}</td><td title="${r.description}">${short(r.description,10)}</td><td>${r.owner}</td><td>${r.created}</td><td>${r.closed}</td><td>${canStop(r)?`<a class="row-action danger" href="#" data-stop="${r.no}">終止審閱</a>`:''}</td></tr>`).join('');
 $$('#rows [data-stop]').forEach(a=>a.onclick=e=>{e.preventDefault();const r=data.find(x=>x.no===a.dataset.stop);if(!r||!canStop(r))return;askAbortReason(r.partner,r.name,reason=>{r.status='終止審閱';r.mode='ownerAborted';r.reason=reason;render()})});
 $('#cards').innerHTML=shown.map(r=>`<a class="mobile-claim-card" href="${link(r)}"><div class="mobile-claim-head"><span class="mobile-status ${tone(r.status)}">${r.status}</span>${r.todo?'<span class="mobile-signer">待我審閱</span>':''}</div><strong class="mobile-claim-no">${r.no}</strong><div class="mobile-company">${r.name}</div><div class="mobile-claim-meta"><span>負責人：${r.owner}</span><span>建立日期：${r.created}</span><span class="full">對方簽約公司：${r.partner}</span></div><div class="mobile-claim-foot"><span>${r.closed==='—'?'':'結案：'+r.closed}</span><span>${action(r)} <b>›</b></span></div></a>`).join('');
 $('#empty').hidden=shown.length>0;$('#mobileEmpty').hidden=shown.length>0
}
$('#reviewRole').onchange=()=>{const allowed=canViewAll();$('.tab[data-tab="all"]').hidden=!allowed;$('#mobileTab option[value="all"]').hidden=!allowed;if(!allowed&&tab==='all'){tab='mine';$('#mobileTab').value=tab;$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));}page=1;render()};
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');tab=b.dataset.tab;$('#mobileTab').value=tab;page=1;render()});
$('#mobileTab').onchange=e=>{tab=e.target.value;if(tab==='all'&&!canViewAll()){tab='mine';e.target.value=tab;}$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));page=1;render()};
$('#search').onclick=()=>{page=1;render()};
$('#clear').onclick=()=>{$('#keywordType').value='all';$('#keyword').value='';$('#createFrom').value='';$('#createTo').value='';$$('#statusFilter input').forEach(x=>x.checked=false);$('#statusSummary').textContent='全部';page=1;render()};
$$('#statusFilter input').forEach(x=>x.onchange=()=>{const v=$$('#statusFilter input:checked').map(i=>i.value);$('#statusSummary').textContent=v.length?v.join('、'):'全部'});
$('#prevPage').onclick=()=>{if(page>1){page--;render()}};$('#nextPage').onclick=()=>{page++;render()};
render();
