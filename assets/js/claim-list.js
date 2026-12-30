const data=[
{status:'草稿',signer:'',no:'尚未產生單號',company:'網家跨境服務股份有限公司',summary:'9月辦公室租金',subject:'租金支出',amount:0,applicant:'示範員工A',apply:'2026/08/14',approved:'—'},
{status:'已退回',signer:'',no:'CBS-FRE-2026-00033',company:'網家跨境服務股份有限公司',summary:'文具用品採購',subject:'文具用品',amount:100,applicant:'示範員工A',apply:'2026/08/13',approved:'—'},
{status:'已核准',signer:'',no:'CBS-FRE-2026-00030',company:'網家跨境服務股份有限公司',summary:'8月份郵資及掛號費用',subject:'郵資',amount:10000000,applicant:'示範員工A',apply:'2026/08/12',approved:'2026/08/14 15:20',printedAt:'2026/12/15 10:20'},
{status:'已退回',signer:'',no:'CBS-FRE-2026-00029',company:'網家跨境服務股份有限公司',summary:'7月電話費',subject:'郵電費',amount:68000,applicant:'示範員工A',apply:'2026/08/12',approved:'—'},
{status:'已退回',signer:'',no:'CBS-FRE-2026-00028',company:'網家跨境服務股份有限公司',summary:'台北至高雄出差高鐵票',subject:'旅費',amount:579,applicant:'示範員工A',apply:'2026/08/12',approved:'—'},
{status:'已作廢',signer:'',no:'CBS-FRE-2026-00021',company:'網家跨境服務股份有限公司',summary:'客戶禮品費',subject:'交際費',amount:3200,applicant:'示範員工A',apply:'2026/08/05',approved:'—',voidReason:'金額填寫錯誤，已另開新單重新申請。',voidAt:'2026/08/06 09:41'},
{status:'申請中',signer:'示範員工A',no:'CBS-FRE-2026-00016',company:'網家跨境服務股份有限公司',summary:'辦公室冷氣維修費用',subject:'修繕費',amount:2300,applicant:'示範員工B',creator:'示範員工A',apply:'2026/08/03',approved:'—'},
{status:'申請中',signer:'示範員工E',no:'CBS-FRE-2026-00015',company:'網家跨境服務股份有限公司',summary:'Facebook 廣告費',subject:'廣告費',amount:100,applicant:'示範員工A',apply:'2026/07/31',approved:'—'},
{status:'草稿',signer:'',no:'尚未產生單號',company:'網家跨境服務股份有限公司',summary:'公司財產保險費',subject:'保險費',amount:0,applicant:'示範員工A',apply:'2026/07/29',approved:'—'},
{status:'申請中',signer:'示範員工E',no:'CBS-FRE-2026-00014',company:'網家跨境服務股份有限公司',summary:'客戶餐敘',subject:'交際費',amount:100,applicant:'示範員工A',apply:'2026/07/29',approved:'—'},
{status:'申請中',signer:'示範員工E',no:'CBS-FRE-2026-00013',company:'網家跨境服務股份有限公司',summary:'部門聚餐',subject:'職工福利',amount:100,applicant:'示範員工A',apply:'2026/07/29',approved:'—'},
{status:'申請中',signer:'示範員工E',no:'CBS-FRE-2026-00012',company:'網家跨境服務股份有限公司',summary:'颱風天計程車費用(上班)',subject:'交通費',amount:150,applicant:'示範員工A',apply:'2026/07/29',approved:'—'},
{status:'已作廢',signer:'',no:'CBS-FRE-2026-00010',company:'網家跨境服務股份有限公司',summary:'雲端協作軟體年費',subject:'雜項購置',amount:45000,applicant:'示範員工A',apply:'2026/07/28',approved:'2026/07/30 11:02',voidReason:'供應商改以信用卡請款，不需走請款單。',voidAt:'2026/08/10 14:25'},
{status:'申請中',signer:'示範員工E',no:'CBS-FRE-2026-00006',company:'網家跨境服務股份有限公司',summary:'打印機碳粉匣',subject:'雜項費用',amount:100,applicant:'示範員工A',apply:'2026/07/27',approved:'—'},
{status:'申請中',signer:'示範員工E',no:'CBS-FRE-2026-00005',company:'網家跨境服務股份有限公司',summary:'8月辦公室租金',subject:'租金支出',amount:150,applicant:'示範員工A',apply:'2026/07/27',approved:'—'},
{status:'已核准',signer:'',no:'CBS-FRE-2026-00004',company:'網家跨境服務股份有限公司',summary:'影印紙',subject:'文具用品',amount:300,applicant:'示範員工A',apply:'2026/07/23',approved:'2026/07/25 10:08',printedAt:'2026/07/28 15:42'},
{status:'簽核中',signer:'示範員工01',no:'CBS-FRE-2026-00003',company:'網家跨境服務股份有限公司',summary:'國際快遞郵資',subject:'郵資',amount:200000,applicant:'示範員工A',apply:'2026/07/23',approved:'—'}
];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];const currentUser='示範員工A';let tab='mine',shown=[];
const personIds={'示範員工A':'T037','示範員工B':'T021','示範員工E':'B019','示範員工01':'B136'};
data.forEach((r,i)=>{if(!r.creator)r.creator=r.applicant;r.applicantId=personIds[r.applicant]||'';r.payee=i%3===0?'網家跨境服務股份有限公司':i%3===1?'示範員工甲':'台灣雲端服務股份有限公司';r.signedByCurrentUser=['已核准','簽核中'].includes(r.status)&&r.signer!==currentUser;if(r.status==='草稿')r.apply='—';if(r.subject==='旅費')r.subject='旅費（不含海外出差）';if(r.subject==='雜項費用')r.subject='雜項購置'});
function mine(r){return r.applicant===currentUser||r.creator===currentUser}
function ymd(v){return(v||'').replace(/\D/g,'').slice(0,8)}function rowDate(v){return(v||'').slice(0,10).replace(/\D/g,'')}
// 作廢：僅申請人本人（非新增人）可作廢；狀態限申請中、簽核中、已核准、已退回；草稿請用刪除。
function canVoid(r){return r.applicant===currentUser&&['申請中','簽核中','已核准','已退回'].includes(r.status)}
function modeFor(r){if(r.status==='草稿')return'edit';if(r.status==='已退回')return'returned-full';if(r.signer===currentUser)return'manager';if(r.status==='已作廢')return'voided&reason='+encodeURIComponent(r.voidReason||'')+'&at='+encodeURIComponent((r.voidAt||'').replace(/\//g,'-'));if(canVoid(r))return'view-own&st='+encodeURIComponent(r.status);return'view'}
function selectedStatuses(){return $$('#statusFilter input:checked').map(x=>x.value)}
// 清單版面窄：請款公司只顯示前 4 個字，超過以「…」表示（完整公司名稱以滑鼠移到欄位上顯示）
function companyText(c){const chars=[...String(c)];return chars.length>4?chars.slice(0,4).join('')+'…':String(c)}
function filtered(){const statuses=selectedStatuses(),sub=$('#subject').value,co=$('#company').value,key=$('#keyword').value.trim().toLowerCase(),keyType=$('#keywordType').value||'all',af=ymd($('#applyFrom').value),at=ymd($('#applyTo').value),pf=ymd($('#approveFrom').value),pt=ymd($('#approveTo').value);return data.filter(r=>{if(tab==='mine'&&!mine(r))return false;if(tab==='todo'&&r.signer!==currentUser)return false;if(tab==='signed'&&!r.signedByCurrentUser)return false;if(statuses.length&&!statuses.includes(r.status))return false;if(sub&&r.subject!==sub)return false;if(co&&r.company!==co)return false;if(key){const values={applicantName:r.applicant,applicantId:r.applicantId,no:r.no,payee:r.payee};const target=keyType==='all'?Object.values(values).join(' '):values[keyType];if(!String(target||'').toLowerCase().includes(key))return false}const ad=rowDate(r.apply),pd=rowDate(r.approved);if(af&&ad<af||at&&ad>at||pf&&(!pd||pd<pf)||pt&&(!pd||pd>pt))return false;return true})}
function statusTone(r){return r.status==='已作廢'?'voided':r.status==='已退回'?'rejected':r.status==='已核准'?'approved':r.status==='草稿'?'draft':r.status==='簽核中'?'signing':'applying'}
function actionText(r){return r.status==='草稿'||r.status==='已退回'?'編輯':r.signer===currentUser?'簽核':'查看'}
// 摘要欄：僅顯示請款明細第一列摘要，最多 10 個字，超過以「…」表示（完整內容放在 title）。
function summaryText(v){const t=Array.from(v||'');return t.length>20?t.slice(0,20).join('')+'…':(v||'—')}
function displayPerson(name){return name&&personIds[name]?`${name}(${personIds[name]})`:name}
// 列印狀態：任何人按下「列印」即記錄「最近列印時間」（不論申請人、財務或其他人；按下就算，不論是否真的送出列印）；已列印時圖示右下角顯示小勾，滑鼠移上顯示「最近列印時間」。
function printButton(r){const t=r.printedAt;return`<button class="icon-action print-btn${t?' is-printed':''}" data-print="${data.indexOf(r)}" title="${t?'最近列印時間：'+t:'列印'}" aria-label="${t?'列印（已列印，最近列印時間：'+t+'）':'列印'}">🖨${t?'<i class="print-check" aria-hidden="true">✓</i>':''}</button>`}
// 核准日期只顯示日期 YYYY/MM/DD（資料保留時間，供排序與查詢使用）
function dateOnly(v){return/^\d{4}\/\d{2}\/\d{2}/.test(v||'')?v.slice(0,10):(v||'—')}
function nowStamp(){const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())}
function actionsCell(r){if(!mine(r))return'<td></td><td></td>';return`<td>${printButton(r)}</td><td><a class="icon-action" title="複製為新單" href="../forms/claim-detail.html?mode=new&copy=${encodeURIComponent(r.no)}">📋</a></td>`}
function render(){
shown=filtered();
$('#count').textContent=shown.length;
$('#rows').innerHTML=shown.map((r,i)=>`<tr><td><input class="pick" type="checkbox" data-i="${i}" aria-label="選取 ${r.no}"></td><td><span class="status ${statusTone(r)}">${r.status}</span></td><td>${r.signer?displayPerson(r.signer):'—'}</td><td><a class="row-action" href="../forms/claim-detail.html?mode=${modeFor(r)}&no=${encodeURIComponent(r.no)}">${actionText(r)}</a></td><td>${r.no}</td><td class="company" title="${r.company}">${companyText(r.company)}</td><td class="summary"${r.summary&&summaryText(r.summary)!==r.summary?` title="${r.summary}"`:''}>${summaryText(r.summary)}</td><td>${r.subject}</td><td class="right">NT$ ${r.amount.toLocaleString('zh-TW')}</td><td>${displayPerson(r.applicant)}</td><td>${r.apply}</td><td>${dateOnly(r.approved)}</td>${actionsCell(r)}</tr>`).join('');
const cards=$('#mobileCards');
if(cards)cards.innerHTML=shown.map(r=>`<a class="mobile-claim-card" href="../forms/claim-detail.html?mode=${modeFor(r)}&no=${encodeURIComponent(r.no)}"><div class="mobile-claim-head"><span class="mobile-status ${statusTone(r)}">${r.status}</span>${r.signer?`<span class="mobile-signer">${displayPerson(r.signer)}</span>`:''}</div><strong class="mobile-claim-no">${r.no}</strong>${r.summary?`<div class="mobile-summary">${Array.from(r.summary).length>20?Array.from(r.summary).slice(0,20).join('')+'…':r.summary}</div>`:''}<div class="mobile-company">${r.company}</div><div class="mobile-claim-meta ${r.status==='草稿'?'is-draft':''}"><span>申請人：${displayPerson(r.applicant)}</span>${r.status==='草稿'?'':`<span>申請日期：${r.apply}</span>`}</div><div class="mobile-claim-foot"><strong>NT$ ${r.amount.toLocaleString('zh-TW')}</strong><span>${actionText(r)} <b aria-hidden="true">›</b></span></div></a>`).join('');
$('#empty').hidden=shown.length>0;
if($('#mobileEmpty'))$('#mobileEmpty').hidden=shown.length>0;
$('#selectAll').checked=false;
selection()
}
function selectedRows(){return $$('.pick:checked').map(x=>shown[Number(x.dataset.i)])}
function selection(){const rows=selectedRows(),n=rows.length;$('#selected').textContent=n;$('#withdraw').disabled=!rows.some(r=>mine(r)&&r.status==='申請中');$('#remove').disabled=!rows.some(r=>mine(r)&&r.status==='草稿');$('#voidRow').disabled=!(n>1||(n===1&&(canVoid(rows[0])||rows[0].status==='草稿'||rows[0].status==='已作廢')))}
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');tab=b.dataset.tab;if($('#mobileTab'))$('#mobileTab').value=tab;render()});
if($('#mobileTab'))$('#mobileTab').onchange=e=>{tab=e.target.value;$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));render()};
$('#search').onclick=render;
$('#rows').addEventListener('click',e=>{const b=e.target.closest('.print-btn');if(!b)return;const r=data[+b.dataset.print];if(!r)return;r.printedAt=nowStamp();window.print();render()});
$('#clear').onclick=()=>{$('#subject').value='';$('#company').value='';$('#keywordType').value='all';$('#keyword').value='';$('#applyFrom').value='';$('#applyTo').value='';$('#approveFrom').value='';$('#approveTo').value='';$$('#statusFilter input').forEach(x=>x.checked=false);$('#statusSummary').textContent='全部';render()};
$('#voidRow').onclick=()=>{const rows=selectedRows();if(rows.length>1){ClaimVoid.toast('作廢作業僅限單筆執行，請重新勾選。');return}if(rows.length===1&&rows[0].status==='草稿'){ClaimVoid.toast('草稿狀態的資料不適用作廢作業，請使用刪除功能。');return}if(rows.length===1&&rows[0].status==='已作廢'){ClaimVoid.toast('此筆資料已作廢，無法再次作廢。');return}if(rows.length!==1||!canVoid(rows[0]))return;const r=rows[0];ClaimVoid.open({no:r.no,status:r.status,label:'請款單',onConfirm(reason){const d=new Date(),p=n=>String(n).padStart(2,'0');r.voidReason=reason;r.voidAt=d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());r.status='已作廢';r.signer='';render();ClaimVoid.toast('請款單 '+r.no+' 已作廢。')}})};
$('#selectAll').onchange=e=>{$$('.pick').forEach(x=>x.checked=e.target.checked);selection()};
$('#rows').onchange=e=>{if(e.target.classList.contains('pick'))selection()};
$$('#statusFilter input').forEach(x=>x.onchange=()=>{const values=selectedStatuses();$('#statusSummary').textContent=values.length?values.join('、'):'全部'});
$('#withdraw').onclick=()=>{const selected=selectedRows(),eligible=selected.filter(r=>mine(r)&&r.status==='申請中'),skipped=selected.length-eligible.length;eligible.forEach(r=>{r.status='草稿';r.signer='';r.no='尚未產生單號';r.apply='—'});alert(`撤回完成：成功 ${eligible.length} 筆，未處理 ${skipped} 筆。`);render()};
$('#remove').onclick=()=>{const selected=selectedRows(),eligible=selected.filter(r=>mine(r)&&r.status==='草稿'),skipped=selected.length-eligible.length;if(!confirm(`確定刪除符合條件的 ${eligible.length} 筆草稿？刪除後前台將不再顯示。`))return;eligible.forEach(r=>data.splice(data.indexOf(r),1));alert(`刪除完成：成功 ${eligible.length} 筆，未處理 ${skipped} 筆。`);render()};
render();
