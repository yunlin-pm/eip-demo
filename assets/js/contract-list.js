const data=[
{status:'申請中',signer:'示範員工A (T037)',no:'CBS-GCN-2026-00006',partner:'大和物流股份有限公司',item:'合約審閱',summary:'與大和物流簽訂倉儲與配送服務合約，約定服務範圍與計價方式。',company:'網家跨境服務股份有限公司',unit:'人事總務課',applicant:'示範員工C (T038)',apply:'2026/09/22',approved:'—',signedByMe:false},
{status:'簽核中',signer:'示範員工A (T037)',no:'CBS-GCN-2026-00005',partner:'雲端物流股份有限公司',item:'合約審閱',summary:'與雲端物流公司簽訂 2027 年度跨境物流服務合約，約定服務範圍、計價方式與服務水準（SLA）。',company:'網家跨境服務股份有限公司',unit:'人事總務課',applicant:'示範員工A (T037)',apply:'2026/09/24',approved:'—',signedByMe:false},
{status:'草稿',signer:'',no:'尚未產生單號',partner:'新創廣告股份有限公司',item:'合約擬定',summary:'新創廣告公司年度廣告刊登合約，擬定合約條款。',company:'網家跨境服務股份有限公司',unit:'人事總務課',applicant:'示範員工A (T037)',apply:'—',approved:'—',signedByMe:false},
{status:'簽核中',signer:'示範員工E (B019)',no:'CBS-GCN-2026-00004',partner:'宏達資訊股份有限公司',item:'合約審閱',summary:'宏達資訊系統維運服務合約，約定維運範圍與回應時間。',company:'網家跨境服務股份有限公司',unit:'客服部',applicant:'示範員工B (T021)',apply:'2026/09/20',approved:'—',signedByMe:false},
{status:'簽核中',signer:'示範員工12 (B136)',no:'CBS-GCN-2026-00003',partner:'日本通運株式會社',item:'合約擬定',summary:'與日本通運株式會社擬定日本線運輸合作合約。',company:'網家跨境服務股份有限公司',unit:'訂單服務課',applicant:'示範員工B (T021)',apply:'2026/09/18',approved:'—',signedByMe:true},
{status:'已核准',signer:'',no:'CBS-GCN-2026-00002',partner:'遠東倉儲股份有限公司',item:'合約審閱',summary:'遠東倉儲倉租合約續約審閱，確認租金調整與保證金條款。',company:'網家跨境服務股份有限公司',unit:'人事總務課',applicant:'示範員工A (T037)',apply:'2026/09/10',approved:'2026/09/16',signedByMe:true},
{status:'已核准',signer:'',no:'CBS-GCN-2026-00001',partner:'永信會計師事務所',item:'合約擬定',summary:'永信會計師事務所財務簽證服務合約擬定。',company:'網家跨境服務股份有限公司',unit:'客服部',applicant:'示範員工B (T021)',apply:'2026/09/05',approved:'2026/09/12',signedByMe:false},
{status:'已作廢',signer:'',no:'CBS-GCN-2026-00008',partner:'東亞供應鏈股份有限公司',item:'合約審閱',summary:'東亞供應鏈採購合作合約審閱（簽約對象異動，已作廢）。',company:'網家跨境服務股份有限公司',unit:'人事總務課',applicant:'示範員工A (T037)',apply:'2026/09/23',approved:'—',signedByMe:false,voidedFrom:'簽核中',voidReason:'簽約對象改為其他廠商，原合約不再送審。',voidAt:'2026/09/25 11:20'},
{status:'已核准',signer:'',no:'CBS-GCN-2026-00009',partner:'聯合報關股份有限公司',item:'合約擬定',summary:'聯合報關報關服務合約擬定，約定報關費率與時效。',company:'網家跨境服務股份有限公司',unit:'人事總務課',applicant:'示範員工A (T037)',apply:'2026/09/12',approved:'2026/09/18',signedByMe:false},
{status:'已作廢',signer:'',no:'CBS-GCN-2026-00010',partner:'台灣包裝股份有限公司',item:'合約審閱',summary:'台灣包裝包材供應合約審閱（雙方終止洽談，已作廢）。',company:'網家跨境服務股份有限公司',unit:'客服部',applicant:'示範員工B (T021)',apply:'2026/09/08',approved:'2026/09/15',signedByMe:true,voidedFrom:'已核准',voidReason:'雙方終止合作洽談，合約不再簽訂。',voidAt:'2026/09/22 14:05'},
{status:'已退回',signer:'',no:'CBS-GCN-2026-00007',partner:'優選行銷股份有限公司',item:'合約審閱',summary:'優選行銷聯名活動合作合約審閱，已退回補充條文。',company:'網家跨境服務股份有限公司',unit:'人事總務課',applicant:'示範員工A (T037)',apply:'2026/09/21',approved:'—',signedByMe:false}
];
data.forEach(r=>{if(!r.creator)r.creator=r.applicant});
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const me='示範員工A (T037)',pageSize=20;let tab='mine',page=1,shown=[];
function mine(r){return r.applicant===me||r.creator===me}
const ymd=v=>(v||'').replace(/\D/g,'').slice(0,8),rowDate=v=>v==='—'?'':ymd(v);
function selectedStatuses(){return $$('#statusFilter input:checked').map(x=>x.value)}
function person(v){const m=String(v||'').match(/^(.*?)\s*\(([^)]+)\)$/);return{name:m?m[1]:v,id:m?m[2]:''}}
function tone(s){return s==='已作廢'?'voided':s==='草稿'?'draft':s==='已核准'?'approved':s==='已退回'?'rejected':s==='申請中'?'applying':'signing'}
// 作廢：僅申請人本人可作廢申請中、簽核中、已核准、已退回的單據（新增人、主管不可作廢）；草稿請用「刪除」
const VOIDABLE=['申請中','簽核中','已核准','已退回'];
const canVoid=r=>r.applicant===me&&VOIDABLE.includes(r.status);
const voidQS=r=>'&reason='+encodeURIComponent(r.voidReason||'')+'&at='+encodeURIComponent(r.voidAt||'')+'&from='+encodeURIComponent(r.voidedFrom||'');
function mode(r){return r.status==='已作廢'?'voided':r.status==='草稿'||r.status==='已退回'?'edit':r.signer===me?'approve':canVoid(r)?'viewOwn':'view'}
function action(r){const m=mode(r);return m==='edit'?'修改':m==='approve'?'簽核':'查看'}
function link(r){const m=mode(r),b=`detail.html?mode=${m}&no=${encodeURIComponent(r.no)}`;return m==='voided'?b+voidQS(r)+(mine(r)?'':'&copy=0'):m==='edit'?b+'&st='+encodeURIComponent(r.status):m==='viewOwn'?b+'&st='+encodeURIComponent(r.status):b}
function filtered(){
 const statuses=selectedStatuses(),co=$('#company').value,it=$('#item').value,key=$('#keyword').value.trim().toLowerCase(),type=$('#keywordType').value,af=ymd($('#applyFrom').value),at=ymd($('#applyTo').value),pf=ymd($('#approveFrom').value),pt=ymd($('#approveTo').value);
 return data.filter(r=>{
  if(tab==='mine'&&!mine(r)||tab==='todo'&&r.signer!==me||tab==='signed'&&!r.signedByMe)return false;
  if(statuses.length&&!statuses.includes(r.status)||co&&r.company!==co||it&&r.item!==it)return false;
  if(key){const p=person(r.applicant),values={no:r.no,partner:r.partner,applicantName:p.name,applicantId:p.id},target=type==='all'?Object.values(values).join(' '):values[type];if(!String(target||'').toLowerCase().includes(key))return false}
  const ad=rowDate(r.apply),pd=rowDate(r.approved);if(af&&(!ad||ad<af)||at&&(!ad||ad>at)||pf&&(!pd||pd<pf)||pt&&(!pd||pd>pt))return false;
  return true
 }).sort((a,b)=>rowDate(b.apply).localeCompare(rowDate(a.apply)))
}
const CO_SHORT={'網家跨境服務股份有限公司':'網家跨境'},coShort=c=>CO_SHORT[c]||c;
function render(){
 const all=filtered(),pages=Math.max(1,Math.ceil(all.length/pageSize));page=Math.min(page,pages);shown=all.slice((page-1)*pageSize,page*pageSize);
 $('#count').textContent=all.length;$('#pageText').textContent=`${all.length?(page-1)*pageSize+1+'-'+Math.min(page*pageSize,all.length):0} / ${all.length}`;$('#prevPage').disabled=page===1;$('#nextPage').disabled=page===pages;
 $('#rows').innerHTML=shown.map((r,i)=>`<tr><td><input class="pick" type="checkbox" data-i="${i}" aria-label="選取 ${r.no}"></td><td><span class="status ${tone(r.status)}">${r.status}</span></td><td>${r.signer||'—'}</td><td><a class="row-action" href="${link(r)}">${action(r)}</a></td><td>${r.no}</td><td>${r.partner}</td><td>${r.item}</td><td class="summary-cell" title="${r.summary}">${r.summary}</td><td class="company" title="${r.company}">${coShort(r.company)}</td><td>${r.unit}</td><td>${r.applicant}</td><td>${r.apply}</td><td>${r.approved}</td>${actionsCell(r,i)}</tr>`).join('');
 $('#cards').innerHTML=shown.map(r=>`<a class="mobile-claim-card" href="${link(r)}"><div class="mobile-claim-head"><span class="mobile-status ${tone(r.status)}">${r.status}</span>${r.signer?`<span class="mobile-signer">${r.signer}</span>`:''}</div><strong class="mobile-claim-no">${r.no}</strong><div class="mobile-company">${r.partner}</div><div class="mobile-claim-meta"><span>申請人：${r.applicant}</span><span>申請日期：${r.apply}</span><span class="full">申請項目：${r.item}　申請單位：${r.unit}</span><span class="full">合約說明：${r.summary}</span></div><div class="mobile-claim-foot"><span>${coShort(r.company)}</span><span>${action(r)} <b>›</b></span></div></a>`).join('');
 $('#empty').hidden=shown.length>0;$('#mobileEmpty').hidden=shown.length>0;$('#selectAll').checked=false;selection()
}
function printGuide(r){
 alert(`此清單列印僅為 Demo 示意，尚未提供清單摘要列印。\n請至合約送審申請書「${r.no}」的內容頁使用列印功能，查看完整簽核歷程。`);
}
function actionsCell(r,i){
 if(!mine(r))return'<td></td><td></td>';
 return`<td><button class="icon-action" type="button" title="列印" data-print-i="${i}">🖨</button></td><td><a class="icon-action" title="複製為新單" href="detail.html?mode=new&copy=${encodeURIComponent(r.no)}">📋</a></td>`;
}
$('#rows').addEventListener('click',e=>{const btn=e.target.closest('[data-print-i]');if(btn)printGuide(shown[Number(btn.dataset.printI)])});
function selectedRows(){return $$('.pick:checked').map(x=>shown[Number(x.dataset.i)])}
function selection(){const rows=selectedRows();$('#selected').textContent=rows.length;$('#withdraw').disabled=!rows.some(r=>mine(r)&&r.status==='申請中');$('#remove').disabled=!rows.some(r=>mine(r)&&r.status==='草稿');$('#voidRow').disabled=!(rows.length>1||(rows.length===1&&(canVoid(rows[0])||rows[0].status==='草稿'||rows[0].status==='已作廢')))}
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');tab=b.dataset.tab;$('#mobileTab').value=tab;page=1;render()});
$('#mobileTab').onchange=e=>{tab=e.target.value;$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));page=1;render()};
$('#search').onclick=()=>{page=1;render()};
$('#clear').onclick=()=>{$('#company').value='';$('#item').value='';$('#keywordType').value='all';$('#keyword').value='';$('#applyFrom').value='';$('#applyTo').value='';$('#approveFrom').value='';$('#approveTo').value='';$$('#statusFilter input').forEach(x=>x.checked=false);$('#statusSummary').textContent='全部';page=1;render()};
$$('#statusFilter input').forEach(x=>x.onchange=()=>{const values=selectedStatuses();$('#statusSummary').textContent=values.length?values.join('、'):'全部'});
$('#selectAll').onchange=e=>{$$('.pick').forEach(x=>x.checked=e.target.checked);selection()};$('#rows').onchange=e=>{if(e.target.classList.contains('pick'))selection()};
$('#prevPage').onclick=()=>{if(page>1){page--;render()}};$('#nextPage').onclick=()=>{page++;render()};
$('#withdraw').onclick=()=>{const rows=selectedRows(),eligible=rows.filter(r=>mine(r)&&r.status==='申請中'),skipped=rows.length-eligible.length;eligible.forEach(r=>{r.status='草稿';r.signer='';r.no='尚未產生單號';r.apply='—'});alert(`撤回完成：成功 ${eligible.length} 筆，未處理 ${skipped} 筆。`);render()};
$('#remove').onclick=()=>{const rows=selectedRows(),eligible=rows.filter(r=>mine(r)&&r.status==='草稿'),skipped=rows.length-eligible.length;if(!confirm(`確定刪除符合條件的 ${eligible.length} 筆草稿？刪除後前台將不再顯示。`))return;eligible.forEach(r=>data.splice(data.indexOf(r),1));alert(`刪除完成：成功 ${eligible.length} 筆，未處理 ${skipped} 筆。`);render()};
$('#voidRow').onclick=()=>{const rows=selectedRows();if(rows.length>1){ClaimVoid.toast('作廢作業僅限單筆執行，請重新勾選。');return}if(rows.length===1&&rows[0].status==='草稿'){ClaimVoid.toast('草稿狀態的資料不適用作廢作業，請使用刪除功能。');return}if(rows.length===1&&rows[0].status==='已作廢'){ClaimVoid.toast('此筆資料已作廢，無法再次作廢。');return}if(rows.length!==1||!canVoid(rows[0]))return;const r=rows[0];
 ClaimVoid.open({no:r.no,status:r.status,label:'合約送審申請書',blockers:ClaimVoid.blockersOf(r.no),
  warn:'此單已核准，作廢前請先確認尚未據此提出公司印鑑申請、用印或簽約。',
  onConfirm(reason){const d=new Date(),p=n=>String(n).padStart(2,'0');r.voidedFrom=r.status;r.voidReason=reason;r.voidAt=d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());r.status='已作廢';r.signer='';render();ClaimVoid.toast('合約送審申請書 '+r.no+' 已作廢。')}})};
render();
