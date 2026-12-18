const me='陳庭瑋 (T037)',pageSize=20;
// mode 對應內容頁畫面情境；progress＝本輪已確認／全部審閱人數
const data=[
{status:'草稿',no:'尚未產生單號',name:'新創廣告年度廣告刊登合約',partner:'新創廣告股份有限公司',owner:me,round:'—',progress:'—',created:'2026/12/17',closed:'—',mode:'edit',todo:false},
{status:'審閱中',no:'CBS-GRV-2026-00006',name:'大和物流倉儲與配送服務合約',partner:'大和物流股份有限公司',owner:me,round:'第 2 輪',progress:'2／4',created:'2026/12/10',closed:'—',mode:'owner',todo:false},
{status:'審閱中',no:'CBS-GRV-2026-00005',name:'雲端物流 2027 年度跨境物流服務合約',partner:'雲端物流股份有限公司',owner:me,round:'第 2 輪',progress:'4／4',created:'2026/12/08',closed:'—',mode:'ownerReady',todo:false},
{status:'審閱中',no:'CBS-GRV-2026-00004',name:'宏達資訊系統維運服務合約',partner:'宏達資訊股份有限公司',owner:'王曉明 (T021)',round:'第 1 輪',progress:'1／3',created:'2026/12/18',closed:'—',mode:'part',todo:true},
{status:'審閱中',no:'CBS-GRV-2026-00003',name:'日本通運運輸合作合約',partner:'日本通運株式會社',owner:'林家筠 (T038)',round:'第 1 輪',progress:'1／3',created:'2026/12/17',closed:'—',mode:'partOp',todo:false},
{status:'審閱中',no:'CBS-GRV-2026-00002',name:'遠東倉儲倉租續約',partner:'遠東倉儲股份有限公司',owner:'王曉明 (T021)',round:'第 1 輪',progress:'2／3',created:'2026/12/15',closed:'—',mode:'partOk',todo:false},
{status:'已結案',no:'CBS-GRV-2026-00001',name:'永信會計師事務所財務簽證服務合約',partner:'永信會計師事務所',owner:me,round:'第 2 輪',progress:'4／4',created:'2026/12/01',closed:'2026/12/16',mode:'closed',todo:false}
];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let tab='mine',page=1,shown=[];
const ymd=v=>(v||'').replace(/\D/g,'').slice(0,8),rowDate=v=>v==='—'?'':ymd(v);
const tone=s=>s==='草稿'?'draft':s==='已結案'?'approved':'signing';
const action=r=>r.mode==='edit'?'修改':(r.todo?'回覆':(r.owner===me&&r.status==='審閱中'?'處理':'查看'));
const link=r=>`detail.html?mode=${r.mode}&no=${encodeURIComponent(r.no)}&name=${encodeURIComponent(r.name)}&partner=${encodeURIComponent(r.partner)}`;
function filtered(){
 const st=$$('#statusFilter input:checked').map(x=>x.value),key=$('#keyword').value.trim().toLowerCase(),type=$('#keywordType').value,cf=ymd($('#createFrom').value),ct=ymd($('#createTo').value);
 return data.filter(r=>{
  if(tab==='mine'&&r.owner!==me||tab==='todo'&&!r.todo)return false;
  if(st.length&&!st.includes(r.status))return false;
  if(key){const v={no:r.no,name:r.name,partner:r.partner,owner:r.owner},t=type==='all'?Object.values(v).join(' '):v[type];if(!String(t).toLowerCase().includes(key))return false}
  const d=rowDate(r.created);if(cf&&(!d||d<cf)||ct&&(!d||d>ct))return false;return true
 }).sort((a,b)=>rowDate(b.created).localeCompare(rowDate(a.created)))
}
function render(){
 const all=filtered(),pages=Math.max(1,Math.ceil(all.length/pageSize));page=Math.min(page,pages);shown=all.slice((page-1)*pageSize,page*pageSize);
 $('#count').textContent=all.length;$('#pageText').textContent=`${page} / ${pages}`;$('#prevPage').disabled=page===1;$('#nextPage').disabled=page===pages;
 $('#rows').innerHTML=shown.map(r=>`<tr><td><span class="status ${tone(r.status)}">${r.status}</span></td><td><a class="row-action" href="${link(r)}">${action(r)}</a></td><td>${r.no}</td><td>${r.name}</td><td>${r.partner}</td><td>${r.owner}</td><td>${r.round}</td><td>${r.progress}</td><td>${r.created}</td><td>${r.closed}</td></tr>`).join('');
 $('#cards').innerHTML=shown.map(r=>`<a class="mobile-claim-card" href="${link(r)}"><div class="mobile-claim-head"><span class="mobile-status ${tone(r.status)}">${r.status}</span>${r.todo?'<span class="mobile-signer">待我回覆</span>':''}</div><strong class="mobile-claim-no">${r.no}</strong><div class="mobile-company">${r.name}</div><div class="mobile-claim-meta"><span>負責人：${r.owner}</span><span>建立日期：${r.created}</span><span class="full">對方簽約公司：${r.partner}</span><span class="full">${r.round}　回覆進度：${r.progress}</span></div><div class="mobile-claim-foot"><span>${r.closed==='—'?'':'結案：'+r.closed}</span><span>${action(r)} <b>›</b></span></div></a>`).join('');
 $('#empty').hidden=shown.length>0;$('#mobileEmpty').hidden=shown.length>0
}
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');tab=b.dataset.tab;$('#mobileTab').value=tab;page=1;render()});
$('#mobileTab').onchange=e=>{tab=e.target.value;$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));page=1;render()};
$('#search').onclick=()=>{page=1;render()};
$('#clear').onclick=()=>{$('#keywordType').value='all';$('#keyword').value='';$('#createFrom').value='';$('#createTo').value='';$$('#statusFilter input').forEach(x=>x.checked=false);$('#statusSummary').textContent='全部';page=1;render()};
$$('#statusFilter input').forEach(x=>x.onchange=()=>{const v=$$('#statusFilter input:checked').map(i=>i.value);$('#statusSummary').textContent=v.length?v.join('、'):'全部'});
$('#prevPage').onclick=()=>{if(page>1){page--;render()}};$('#nextPage').onclick=()=>{page++;render()};
render();
