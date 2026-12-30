const data=[
{status:'草稿',wait:'—',no:'尚未產生單號',company:'網家跨境服務股份有限公司',applicantUnit:'後勤支援部／人事總務課',unit:'後勤支援部／人事總務課',purpose:'訂單出貨',product:'辦公文具',reason:'部門辦公文具庫存不足，補充日常使用',applicant:'示範員工A (T037)',need:'2026/10/15',apply:'—',approve:'—',mode:'edit'},
{status:'申請中',wait:'示範員工C (T038)',no:'CBS-FPU-2026-00105',company:'網家跨境服務股份有限公司',applicantUnit:'後勤支援部／人事總務課',unit:'後勤支援部／人事總務課',purpose:'測試',product:'測試治具',reason:'新品測試需採購測試治具以驗證相容性',applicant:'示範員工A (T037)',need:'2026/10/10',apply:'2026/09/18',approve:'—',mode:'view'},
{status:'簽核中',wait:'陳志明 (A008)',no:'CBS-FPU-2026-00102',company:'網家跨境服務股份有限公司',applicantUnit:'客服部',unit:'代標代購事業本部／代購部',purpose:'訂單出貨',product:'筆記型電腦',reason:'新進人員到職，需配置筆記型電腦',applicant:'示範員工B (T021)',creator:'示範員工A (T037)',need:'2026/10/03',apply:'2026/09/16',approve:'—',mode:'approve'},
{status:'已退回',wait:'—',no:'CBS-FPU-2026-00099',company:'網家跨境服務股份有限公司',applicantUnit:'後勤支援部／人事總務課',unit:'後勤支援部／人事總務課',purpose:'訂單出貨',product:'印表機碳粉匣',reason:'印表機碳粉匣庫存不足，補充後勤部門使用',applicant:'示範員工A (T037)',need:'2026/10/12',apply:'2026/09/09',approve:'—',mode:'edit'},
{status:'簽核中',wait:'陳志明 (A008)',no:'CBS-FPU-2026-00101',company:'網家跨境服務股份有限公司',applicantUnit:'後勤支援部／人事總務課',unit:'後勤支援部／人事總務課',purpose:'參展',product:'展場佈置耗材',reason:'年底商展需採購展場佈置耗材',applicant:'示範員工A (T037)',need:'2026/10/18',apply:'2026/09/14',approve:'—',mode:'view'},
{status:'已核准',wait:'—',no:'CBS-FPU-2026-00108',company:'網家跨境服務股份有限公司',applicantUnit:'後勤支援部／人事總務課',unit:'後勤支援部／人事總務課',purpose:'個人領用',product:'人體工學椅',reason:'後勤同仁座椅老舊，需汰換人體工學椅',applicant:'示範員工A (T037)',need:'2026/10/22',apply:'2026/09/13',approve:'2026/09/16',mode:'view'},
{status:'已核准',wait:'—',no:'CBS-FPU-2026-00096',company:'網家跨境服務股份有限公司',applicantUnit:'後勤支援部／人事總務課',unit:'後勤支援部／人事總務課',purpose:'測試',product:'測試用行動電源',reason:'新品測試需採購行動電源',applicant:'示範員工A (T037)',need:'2026/09/20',apply:'2026/09/08',approve:'2026/09/12',mode:'view'},
{status:'已作廢',wait:'—',no:'CBS-FPU-2026-00093',company:'網家跨境服務股份有限公司',applicantUnit:'後勤支援部／人事總務課',unit:'後勤支援部／人事總務課',purpose:'訂單出貨',product:'包裝紙箱',reason:'出貨包材補貨，後改由供應商直送',applicant:'示範員工A (T037)',need:'2026/09/28',apply:'2026/09/05',approve:'—',mode:'voided',voidedFrom:'簽核中',voidReason:'改由供應商直送，不需再採購。',voidAt:'2026/09/19 14:05'},
{status:'已作廢',wait:'—',no:'CBS-FPU-2026-00095',company:'網家跨境服務股份有限公司',applicantUnit:'後勤支援部／人事總務課',unit:'後勤支援部／人事總務課',purpose:'個人領用',product:'辦公室盆栽',reason:'辦公室綠化採購',applicant:'示範員工A (T037)',need:'2026/09/30',apply:'2026/09/06',approve:'2026/09/10',mode:'voided',voidedFrom:'已核准',voidReason:'部門預算凍結，暫緩採購。',voidAt:'2026/09/21 10:20'},
{status:'已核准',wait:'—',no:'CBS-FPU-2026-00098',company:'網家跨境服務股份有限公司',applicantUnit:'後勤支援部／人事總務課',unit:'後勤支援部／人事總務課',purpose:'個人領用',product:'辦公耗材',reason:'月度辦公耗材補貨，供部門日常使用',applicant:'示範員工C (T038)',need:'2026/09/30',apply:'2026/09/12',approve:'2026/09/17',mode:'view',signedByMe:true},
{status:'已核准',wait:'—',no:'CBS-FPU-2026-00110',company:'網家跨境服務股份有限公司',applicantUnit:'客服部',unit:'後勤支援部／人事總務課',purpose:'訂單出貨',product:'筆記型電腦',reason:'客服部新進人員到職，需配置筆記型電腦',applicant:'示範員工B (T021)',need:'2026/10/20',apply:'2026/09/15',approve:'2026/09/20',mode:'view'},
{status:'已核准',wait:'—',no:'CBS-FPU-2026-00114',company:'網家跨境服務股份有限公司',applicantUnit:'客服部',unit:'代標代購事業本部／代購部',purpose:'測試',product:'測試手機',reason:'代購部新品測試需採購測試手機',applicant:'示範員工B (T021)',need:'2026/10/28',apply:'2026/09/19',approve:'2026/09/23',mode:'view'}
];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const me='示範員工A (T037)',pageSize=20;let tab='mine',page=1,shown=[];
data.forEach(r=>{if(!r.creator)r.creator=r.applicant});
function mine(r){return r.applicant===me||r.creator===me}
const ymd=v=>(v||'').replace(/\D/g,'').slice(0,8),rowDate=v=>v==='—'?'':ymd(v);
function person(v){const m=String(v||'').match(/^(.*?)\s*\(([^)]+)\)$/);return{name:m?m[1]:v,id:m?m[2]:''}}
function plainText(v){return String(v||'').replace(/<br\s*\/?>|<\/(p|div|li)>/gi,' ').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()}function reasonText(v){v=plainText(v);return v?(v.length>20?v.slice(0,20)+'…':v):'—'}
function dept(v){return String(v||'').split('／').pop()}
function cls(s){return s==='已作廢'?'voided':s==='草稿'?'draft':s==='申請中'?'applying':s==='簽核中'?'signing':s==='已核准'?'approved':s==='已退回'?'rejected':''}
const VOIDABLE=['申請中','簽核中','已核准','已退回'];
function canVoid(r){return r.applicant===me&&VOIDABLE.includes(r.status)}
// 申請人查看時帶入的狀態（申請中／簽核中／已核准）
function stText(r){return r.status}
function voidQS(r){return '&no='+encodeURIComponent(r.no)+'&reason='+encodeURIComponent(r.voidReason||'')+'&at='+encodeURIComponent(r.voidAt||'')+'&from='+encodeURIComponent(r.voidedFrom||'')}
function rowMode(r){if(r.status==='已作廢')return 'voided'+voidQS(r)+(mine(r)?'':'&copy=0');if(r.status==='已退回'&&r.applicant===me)return 'editReturned&no='+encodeURIComponent(r.no);if(r.mode==='view'&&canVoid(r))return 'viewOwn&no='+encodeURIComponent(r.no)+'&st='+encodeURIComponent(stText(r));return r.mode}
function act(r){const m=rowMode(r).split('&')[0];return m==='edit'||m==='editReturned'?'編輯':m==='approve'?'簽核':'查看'}
function printNotice(){alert('列印示意畫面請至「內容頁」使用列印功能查看。')}
function actionsCell(r){if(tab==='todo'||tab==='signed'||!mine(r))return'<td></td><td></td>';return`<td><button class="icon-action" title="列印" onclick="printNotice('${r.no}')">🖨</button></td><td><a class="icon-action" title="複製為新單" href="detail.html?mode=new">📋</a></td>`}
function selectedStatuses(){return $$('#statusFilter input:checked').map(x=>x.value)}
function filtered(){
 const statuses=selectedStatuses(),co=$('#company').value,key=$('#keyword').value.trim().toLowerCase(),type=$('#keywordType').value,af=ymd($('#applyFrom').value),at=ymd($('#applyTo').value),pf=ymd($('#approveFrom').value),pt=ymd($('#approveTo').value);
 return data.filter(r=>{
  if(tab==='mine'&&!mine(r)||tab==='todo'&&r.mode!=='approve'||tab==='signed'&&!r.signedByMe)return false;
  if(statuses.length&&!statuses.includes(r.status)||co&&r.company!==co)return false;
  if(key){const p=person(r.applicant),values={no:r.no,product:r.product,applicantName:p.name,applicantId:p.id,purpose:r.purpose,reason:plainText(r.reason),applicantUnit:r.applicantUnit,unit:r.unit},target=type==='all'?Object.values(values).join(' '):values[type];if(!String(target||'').toLowerCase().includes(key))return false}
  const ad=rowDate(r.apply),pd=rowDate(r.approve);if(af&&(!ad||ad<af)||at&&(!ad||ad>at)||pf&&(!pd||pd<pf)||pt&&(!pd||pd>pt))return false;
  return true
 }).sort((a,b)=>rowDate(b.apply).localeCompare(rowDate(a.apply)))
}
function render(){
  const all=filtered(),pages=Math.max(1,Math.ceil(all.length/pageSize));page=Math.min(page,pages);shown=all.slice((page-1)*pageSize,page*pageSize);
 $('#count').textContent=all.length;$('#pageText').textContent=`${all.length?(page-1)*pageSize+1+'-'+Math.min(page*pageSize,all.length):0} / ${all.length}`;$('#prevPage').disabled=page===1;$('#nextPage').disabled=page===pages;
 $('#rows').innerHTML=shown.map((r,i)=>`<tr><td class="col-pick"><input class="pick" type="checkbox" data-i="${i}" aria-label="選取 ${r.no}"></td><td><span class="status ${cls(r.status)}">${r.status}</span></td><td class="col-wait">${r.wait}</td><td><a class="row-action" href="detail.html?mode=${rowMode(r)}">${act(r)}</a></td><td>${r.no}</td><td>${r.company}</td><td title="${plainText(r.reason)}">${reasonText(r.reason)}</td><td>${dept(r.unit)}</td><td>${r.applicant}</td><td>${r.apply}</td><td>${r.approve}</td>${actionsCell(r)}</tr>`).join('');
 $('#cards').innerHTML=shown.map(r=>`<a class="mobile-claim-card" href="detail.html?mode=${rowMode(r)}"><div class="mobile-claim-head"><span class="mobile-status ${cls(r.status)}">${r.status}</span>${r.wait&&r.wait!=='—'?`<span class="mobile-signer">${r.wait}</span>`:''}</div><strong class="mobile-claim-no">${r.no}</strong><div class="mobile-claim-meta"><span>申請人：${r.applicant}</span><span class="full">採購單位：${dept(r.unit)}</span><span class="full">申請說明：${reasonText(r.reason)}</span></div><div class="mobile-claim-foot"><span>${r.company}</span><span>${act(r)} <b>›</b></span></div></a>`).join('');
 $('#empty').hidden=shown.length>0;$('#mobileEmpty').hidden=shown.length>0;$('#selectAll').checked=false;selection()
}
function selectedRows(){return $$('.pick:checked').map(x=>shown[Number(x.dataset.i)])}
function selection(){const rows=selectedRows();$('#selected').textContent=rows.length;$('#withdraw').disabled=!rows.some(r=>mine(r)&&r.status==='申請中');$('#remove').disabled=!rows.some(r=>mine(r)&&r.status==='草稿');$('#voidRow').disabled=!(rows.length>1||(rows.length===1&&(canVoid(rows[0])||rows[0].status==='草稿'||rows[0].status==='已作廢')))}
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');tab=b.dataset.tab;$('#mobileTab').value=tab;page=1;render()});
$('#mobileTab').onchange=e=>{tab=e.target.value;$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));page=1;render()};
$('#search').onclick=()=>{page=1;render()};
$('#clear').onclick=()=>{$$('.filters select,.filters input:not(#statusFilter input)').forEach(x=>x.value='');$$('#statusFilter input').forEach(x=>x.checked=false);$('#statusSummary').textContent='全部';page=1;render()};
$$('#statusFilter input').forEach(x=>x.onchange=()=>{const values=selectedStatuses();$('#statusSummary').textContent=values.length?values.join('、'):'全部'});
$('#selectAll').onchange=e=>{$$('.pick').forEach(x=>x.checked=e.target.checked);selection()};$('#rows').onchange=e=>{if(e.target.classList.contains('pick'))selection()};
$('#prevPage').onclick=()=>{if(page>1){page--;render()}};$('#nextPage').onclick=()=>{page++;render()};
$('#withdraw').onclick=()=>{const rows=selectedRows(),eligible=rows.filter(r=>mine(r)&&r.status==='申請中'),skipped=rows.length-eligible.length;eligible.forEach(r=>{r.status='草稿';r.wait='—';r.no='尚未產生單號';r.apply='—';r.mode='edit'});alert(`撤回完成：成功 ${eligible.length} 筆，未處理 ${skipped} 筆。`);render()};
$('#remove').onclick=()=>{const rows=selectedRows(),eligible=rows.filter(r=>mine(r)&&r.status==='草稿'),skipped=rows.length-eligible.length;if(!confirm(`確定刪除符合條件的 ${eligible.length} 筆草稿？刪除後前台將不再顯示。`))return;eligible.forEach(r=>data.splice(data.indexOf(r),1));alert(`刪除完成：成功 ${eligible.length} 筆，未處理 ${skipped} 筆。`);render()};
$('#voidRow').onclick=()=>{
 const rows=selectedRows();if(rows.length>1){ClaimVoid.toast('作廢作業僅限單筆執行，請重新勾選。');return}if(rows.length===1&&rows[0].status==='草稿'){ClaimVoid.toast('草稿狀態的資料不適用作廢作業，請使用刪除功能。');return}if(rows.length===1&&rows[0].status==='已作廢'){ClaimVoid.toast('此筆資料已作廢，無法再次作廢。');return}if(rows.length!==1||!canVoid(rows[0]))return;const r=rows[0];
 // 已核准（純簽核版沒有執行階段）：可作廢，警語提醒先確認尚未向廠商下單
 ClaimVoid.open({no:r.no,status:r.status,statusText:r.status,label:'採購請購單',blockers:ClaimVoid.blockersOf(r.no),
  warn:'此單已核准，作廢前請先確認尚未向廠商下單。',
  onConfirm(reason){const d=new Date(),p=n=>String(n).padStart(2,'0');r.voidedFrom=r.status;r.voidReason=reason;r.voidAt=d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());r.status='已作廢';r.wait='—';r.mode='voided';render();ClaimVoid.toast('採購請購單 '+r.no+' 已作廢。')}})
};
render();
