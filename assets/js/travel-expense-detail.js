// 國外出差請款單內容頁（HTE）
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],params=new URLSearchParams(location.search),mode=$('#mode');
const PEOPLE={F003:{name:'李志遠 (F003)',unit:'總經理室'},B019:{name:'示範員工E (B019)',unit:'總經理室／後勤支援部'},T037:{name:'示範員工A (T037)',unit:'總經理室／後勤支援部／人事總務課'},T021:{name:'示範員工B (T021)',unit:'代標代購事業本部／客服部'},T038:{name:'示範員工C (T038)',unit:'總經理室／後勤支援部／人事總務課'}};
// 申請人角色（Demo 示意：依組織判定）；簽核路線依角色決定，見 stages()
const ROLE={T037:'一般員工',T021:'一般員工',T038:'課長',B019:'部長',F003:'副總經理'};
const ME='示範員工A (T037)';
const DOC_NO={view:'CBS-HTE-2026-00006',viewOwn:'CBS-HTE-2026-00006',viewMgr:'CBS-HTE-2026-00006',viewDir:'CBS-HTE-2026-00006',viewVP:'CBS-HTE-2026-00006',approveHR:'CBS-HTE-2026-00006',approveFin:'CBS-HTE-2026-00006',approveGM:'CBS-HTE-2026-00006',approve:'CBS-HTE-2026-00004',approved:'CBS-HTE-2026-00003',edit:'CBS-HTE-2026-00005',editHR:'CBS-HTE-2026-00005',voided:'CBS-HTE-2026-00001'};
const TYPES=['住宿費','膳雜費','交通費','機票費用','其他費用'];
const DESC_PH={'住宿費':'住宿費項目說明 (如：住宿地點)','膳雜費':'膳雜費項目說明 (如：用餐地點)','交通費':'交通費項目說明 (如：交通形式、起訖地點)','機票費用':'機票費項目說明 (如：起訖地點)','其他費用':'請輸入支出項目說明'};// 費用說明提示文字依費用類別顯示
// Demo 範例資料用示意匯率；新增列、更換消費幣別時一律不預設帶入匯率，由申請人自行填寫（出差日前一日臺灣銀行即期賣出匯率）
const CURRENCIES=['新台幣','日幣','美金','人民幣','其他'];// 消費幣別選項；選「其他」須自行填寫幣別名稱（預支費用已改僅新台幣，與此選項無關）
const RATES={'新台幣':1,'日幣':0.2085,'美金':32.45,'人民幣':4.52};
const TOKYO={htr:'CBS-HTR-2026-00002',applicant:'T037',reason:'拜訪日本合作倉儲，盤點跨境集運作業流程。',place:'日本 東京',start:'2026-08-17',end:'2026-08-21',voucher:'9',remark:'',
 rows:[['住宿費','東京','日幣',72000],['膳雜費','東京','日幣',30000],['交通費','東京','日幣',7500],['機票費用','台北－東京（來回）','新台幣',18600],['其他費用','eSIM 漫遊','新台幣',450],['其他費用','伴手禮（合作倉儲）','日幣',3240]],
 summary:'1. 盤點合作倉儲入庫、檢貨、包裝與出庫流程，確認每日處理量與尖峰時段。\n2. 與倉儲主管討論 2027 年度 SLA：出庫時效 24 小時內、異常件回報 4 小時內。\n3. 實地查看退貨處理區，確認退貨件的拍照與標記流程。',
 advice:'建議 Q1 導入出庫異常即時通報機制，並與客服部共用異常件清單，縮短客訴回覆時間。',attach:true};
const SEOUL={htr:'CBS-HTR-2026-00010',applicant:'T037',reason:'與韓國合作夥伴洽談代購服務合作方案。',place:'韓國 首爾',start:'2026-11-03',end:'2026-11-04',voucher:'5',remark:'',
 rows:[['住宿費','首爾','其他',150000,0.0235,'韓元'],['膳雜費','首爾','其他',120000,0.0235,'韓元'],['交通費','首爾','其他',40000,0.0235,'韓元'],['機票費用','台北－首爾（來回）','新台幣',12800],['其他費用','eSIM 漫遊','新台幣',300]],
 summary:'與韓國合作夥伴確認代購服務合作範圍、報價方式與上線時程。',advice:'建議先以美妝類商品試行 3 個月，再評估擴大品類。',attach:false};
const STAGE_DEF=[{lv:'課級主管',person:'示範員工C (T038)',time:'2026/08/25 10:20',op:''},{lv:'部級主管',person:'示範員工E (B019)',time:'2026/08/25 15:40',op:''},{lv:'人事單位',person:'人事單位群組　示範員工01 (B136)',grp:'人事單位（簽核資格群組成員，任一人簽核）',time:'2026/08/26 14:05',op:'出差報告已確認。'},{lv:'財務單位',person:'財務單位群組　示範員工10 (B207)',grp:'財務單位（簽核資格群組成員，任一人簽核）',time:'2026/08/27 11:30',op:'憑證已核對。'},{lv:'總經理',person:'總經理（簽核資格群組成員）',grp:'總經理（簽核資格群組成員）',time:'2026/08/28 09:40',op:'同意，依最近付款日匯款。'}];
const RETURN_OP='住宿費金額與收據不符，請修正並補附住宿收據。',RETURN_OP_HR='實際出差日期與出差申請不符，請修正實際開始日、結束日後重新送出。';
const retOp=m=>m==='editHR'?RETURN_OP_HR:RETURN_OP;
const LABEL={approved:'已核准',pending:'待簽核',waiting:'待簽核',returned:'已退回',voided:'已作廢'};
const isRead=m=>!['new','edit','editHR'].includes(m);
// 人事單位「僅本關重審」退回後的修改：只能改實際開始日、結束日及住宿／膳雜／交通費的數量（天數），其餘欄位鎖定
const lockForm=m=>isRead(m)||m==='editHR';
const fmt=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
const ymdSlash=v=>v?v.replace(/-/g,'/'):'—';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function days(){const s=$('#startDate').value,e=$('#endDate').value;if(!s||!e)return 0;const d=Math.round((new Date(e)-new Date(s))/864e5)+1;return d>0?d:-1}
// 簽核路線依申請人角色：一般員工＝課級→部級→人事單位→財務單位→總經理；課長＝部級→…；部長、副總經理＝人事單位→財務單位→總經理
function stages(){const r=ROLE[$('#applicant').value]||'一般員工',skip=r==='課長'?['課級主管']:(r==='部長'||r==='副總經理')?['課級主管','部級主管']:[];return STAGE_DEF.filter(s=>!skip.includes(s.lv)).map(s=>Object.assign({},s))}
const MY_LV={approve:'課級主管',approveHR:'人事單位',approveFin:'財務單位',approveGM:'總經理'};
function markMe(list,m){const s=list.find(x=>x.lv===MY_LV[m]);if(s){s.person=ME;s.grp=''}}
const hrIdx=list=>list.findIndex(s=>s.lv==='人事單位');
function stageStates(m,list){
  if(m==='approved')return list.map(()=>'approved');
  if(m==='edit')return list.map((s,i)=>i===0?'resubmit':'waiting');
  if(m==='editHR'){const hi=hrIdx(list);return list.map((s,i)=>i<hi?'approved':i===hi?'resubmit':'waiting')}
  const cur=list.findIndex(s=>s.lv===(MY_LV[m]||'人事單位'));// 簽核中：停在人事單位；簽核情境停在登入者的關卡
  return list.map((s,i)=>i<cur?'approved':i===cur?'pending':'waiting');
}
// ===== 出差申請單號：輸入或選擇後帶入原申請內容（可修改） =====
let loadedHtr='';
const claimed=no=>Object.entries(window.DOC_REFS||{}).some(([k,v])=>k===no&&v.some(x=>x.type==='國外出差請款單'&&x.status!=='已作廢'&&x.status!=='已刪除'));
const appOf=no=>(window.TRAVEL_APPS||[]).find(a=>a.no===no);
function htrOptions(){
  const who=(PEOPLE[$('#applicant').value]||{}).name;
  $('#htrOptions').innerHTML=(window.TRAVEL_APPS||[]).filter(a=>a.status==='已核准'&&a.applicant===who).map(a=>`<option value="${a.no}">${a.place}　${a.start}～${a.end}</option>`).join('');
}
function advanceOf(a){if(!a)return'—';const m=/NT\$\s*([\d,]+)/.exec(a.advance||'');return m?'NT$ '+m[1]:'NT$ 0'}// 出差前預支費用取自原出差申請（僅新台幣）；不需要預支顯示 NT$ 0，尚未選出差申請顯示「—」
function renderHtrSummary(){
  const a=appOf($('#htrNo').value.trim());$('#advancePaid').textContent=advanceOf(a);
  const htrHref=a?'../travels/detail.html?mode='+(a.applicant===ME?'approved':'view')+'&no='+encodeURIComponent(a.no):'';
  $('#htrSummaryBody').innerHTML=a?`<dl class="htr-dl"><dt>出差申請單號</dt><dd>${a.no}</dd><dt>預計出差期間</dt><dd>${a.start} ～ ${a.end}</dd><dt>出差地點</dt><dd>${esc(a.place)}</dd><dt>預支費用</dt><dd>${esc(a.advance)}</dd><dt>代理人</dt><dd>${a.agent}</dd></dl><a class="htr-link" href="${htrHref}" target="_blank" rel="noopener"><span class="htr-link-ico" aria-hidden="true">📄</span>查看原出差申請 <span aria-hidden="true">↗</span></a>`:'<p class="help">輸入出差申請單號後，這裡會顯示原申請的出差期間與預支費用，方便核對。</p>';
}
function pickHtr(fill){
  const no=$('#htrNo').value.trim();if(!no){renderHtrSummary();return}
  const a=appOf(no),d=(window.TRAVEL_APP_DETAIL||{})[no],who=(PEOPLE[$('#applicant').value]||{}).name;
  if(fill){
    if(!a||a.status!=='已核准'){alert('查無此單號的已核准國外出差申請，請重新輸入。');$('#htrNo').value='';renderHtrSummary();return}
    if(a.applicant!==who){alert('只能選擇申請人本人已核准的國外出差申請。');$('#htrNo').value='';renderHtrSummary();return}
    if(d){$('#reason').value=d.reason;$('#place').value=d.place;$('#startDate').value=d.start;$('#endDate').value=d.end;syncDays();}
  }
  renderHtrSummary();
}
// ===== 出差旅費明細 =====
function rowHtml(r){
  const [type,desc,cur,total,rate,curOther]=r||['','','新台幣','','',''];
  return `<tr><td><select class="control f-type"><option value="">請選擇</option>${TYPES.map(t=>`<option${t===type?' selected':''}>${t}</option>`).join('')}</select></td><td><input class="control f-desc" value="${esc(desc)}" placeholder="請先選擇費用類別"></td><td><select class="control f-cur">${CURRENCIES.map(c=>`<option${c===cur?' selected':''}>${c}</option>`).join('')}</select><input class="control f-cur-other" maxlength="20" placeholder="請填寫幣別名稱" value="${esc(curOther||'')}" style="margin-top:4px" hidden></td><td><input class="control f-total num" inputmode="decimal" value="${total?fmt(total):''}" placeholder="金額"></td><td><input class="control f-rate num" inputmode="decimal" value="${rate||''}"></td><td><input class="control f-twd num" inputmode="numeric" placeholder="台幣金額"></td><td><span class="row-act"><button type="button" class="copy">複製</button>|<button type="button" class="del">刪除</button></span></td></tr>`;
}
const num=v=>Number(String(v||'').replace(/,/g,''))||0;
function calcRow(tr,resetRate){
  const ro=lockForm(mode.value),type=tr.querySelector('.f-type').value,cur=tr.querySelector('.f-cur').value,rEl=tr.querySelector('.f-rate'),tEl=tr.querySelector('.f-twd');
  tr.querySelector('.f-desc').placeholder=DESC_PH[type]||'請先選擇費用類別';
  const twd=cur==='新台幣';if(twd)rEl.value='';const cOt=tr.querySelector('.f-cur-other');cOt.hidden=cur!=='其他';if(cur!=='其他')cOt.value='';rEl.disabled=ro||twd;rEl.placeholder=twd?'—':'匯率';
  // 消費幣別合計由申請人直接填寫；請款金額（台幣）= 合計 × 匯率（新台幣 = 合計），可手動修改
  const total=num(tr.querySelector('.f-total').value);
  if(!tEl.dataset.manual)tEl.value=total&&(twd||num(rEl.value)>0)?fmt(Math.round(twd?total:total*num(rEl.value))):'';
}
function calcTotal(){let t=0;$$('#expenseRows tr').forEach(tr=>t+=num(tr.querySelector('.f-twd').value));$('#expenseTotal').textContent='NT$ '+fmt(t);return t}
function addRow(r,after){const tb=$('#expenseRows'),tmp=document.createElement('tbody');tmp.innerHTML=rowHtml(r);const tr=tmp.firstElementChild;after?after.after(tr):tb.appendChild(tr);calcRow(tr,false);return tr}
$('#expenseRows').addEventListener('input',e=>{const tr=e.target.closest('tr');if(!tr)return;if(e.target.matches('.f-twd'))e.target.dataset.manual='1';if(e.target.matches('.f-total,.f-twd')){const raw=e.target.value.replace(/[^\d.]/g,'');e.target.value=raw?fmt(raw):''}calcRow(tr,false);calcTotal()});
$('#expenseRows').addEventListener('change',e=>{const tr=e.target.closest('tr');if(!tr)return;if(e.target.matches('.f-cur')){delete tr.querySelector('.f-twd').dataset.manual;tr.querySelector('.f-rate').value='';tr.querySelector('.f-cur-other').value='';calcRow(tr,false)}else calcRow(tr,false);calcTotal()});
$('#expenseRows').addEventListener('click',e=>{const tr=e.target.closest('tr');if(!tr)return;
  if(e.target.matches('.copy')){const v=[tr.querySelector('.f-type').value,tr.querySelector('.f-desc').value,tr.querySelector('.f-cur').value,num(tr.querySelector('.f-total').value),tr.querySelector('.f-rate').value,tr.querySelector('.f-cur-other').value];const nt=addRow(v,tr),st=tr.querySelector('.f-twd');if(st.dataset.manual){const nw=nt.querySelector('.f-twd');nw.value=st.value;nw.dataset.manual='1';calcRow(nt,false)}calcTotal()}
  if(e.target.matches('.del')){if($$('#expenseRows tr').length<=1){tr.querySelectorAll('input').forEach(i=>{i.value='';delete i.dataset.manual});tr.querySelector('.f-type').value='';tr.querySelector('.f-cur').value='新台幣';calcRow(tr,true)}else tr.remove();calcTotal()}});
$('#addRow').onclick=()=>{addRow();calcTotal()};
// ===== 表單資料 =====
function setForm(d){
  $('#applicant').value=d.applicant||'T037';syncPeople();
  $('#htrNo').value=d.htr||'';loadedHtr=d.htr||'';$('#reason').value=d.reason||'';$('#place').value=d.place||'';$('#startDate').value=d.start||'';$('#endDate').value=d.end||'';
  $('#voucher').value=d.voucher||'';$('#remark').value=d.remark||'';$('#summary').value=d.summary||'';$('#advice').value=d.advice||'';
  $('#expenseRows').innerHTML='';(d.rows&&d.rows.length?d.rows:[null]).forEach(r=>addRow(r&&r.length<5?r.concat(r[2]==='新台幣'?'':(RATES[r[2]]||'')):r));
  $('#sampleFile').hidden=!d.attach;
  renderHtrSummary();
}
function syncPeople(){$('#applicantUnit').textContent=(PEOPLE[$('#applicant').value]||{}).unit||'未設定所屬部門';htrOptions()}
function syncDays(){const d=days(),h=$('#daysHint');h.classList.toggle('error',d<0);h.innerHTML=d<0?'結束日不可早於開始日':d?`共 <b>${d}</b> 天`:'共 — 天'}
// 簽核路線與關卡、簽核意見彙整：比照簽呈單呈現
const CIRCLE='①②③④⑤';
function renderRoute(){
  const m=mode.value,list=stages();markMe(list,m);
  const st=stageStates(m,list),ret=m==='edit'||m==='editHR',RT=list[hrIdx(list)];
  const stage=(s,i,k)=>{const cls=k==='returned'?'returned':k==='approved'?'approved':'pending',stCls=k==='returned'?'rejected-stage':k==='approved'?'approved':'pending';
    const who=k==='approved'||k==='returned'?'簽核者：'+s.person:k==='pending'?'待簽核者：'+(s.grp||s.person):k==='resubmit'?'重新送出後由此關開始簽核':'待前序關卡完成';
    return`<div class="approval-stage ${cls}"><div class="stage-title">${CIRCLE[i]} ${s.lv}</div><span class="stage-status ${stCls}">${LABEL[k]||'待簽核'}</span><div class="stage-person">${who}</div><time>簽核日期：${k==='approved'||k==='returned'?s.time:'—'}</time></div>`};
  const summary=ret?`<div class="round-summary"><div class="return-record"><b>第 1 次退回</b><span>時間：${RT.time}</span><span>退回者：<b>${RT.lv}</b>　${RT.person.replace(/^.*　/,'')}</span><span>退回原因：${retOp(m)}</span></div></div>`:'';
  $('#routeBody').style.setProperty('--route-cols',list.length);
  $('#routeBody').innerHTML=summary+list.map((s,i)=>stage(s,i,st[i])).join('');
  $('#routePanel .round-badge').textContent=ret?'目前送審輪次：2':'目前送審輪次：1';
  const done=list.map((s,i)=>({s,k:st[i]})).filter(x=>x.k==='approved'||x.k==='returned');
  $('#opinionList').innerHTML=done.length?done.map(x=>{const op=x.k==='returned'?retOp(m):x.s.op;return`<article><div><b>${x.s.lv}</b><span>${x.s.person.replace(/^.*　/,'')}</span><span class="stage-status ${x.k==='returned'?'rejected-stage':'approved'}">${LABEL[x.k]}</span></div><p class="${x.k==='returned'?'rejected-opinion':op?'':'muted-opinion'}">${op||'無簽核意見'}</p></article>`}).join(''):'<p class="opinion-empty">目前尚無簽核意見。</p>';
  const hist=[['2026/08/24 17:40','送出簽核',$('#applicant').selectedOptions[0].textContent]].concat(list.map((s,i)=>st[i]==='approved'?[s.time,`核准（${s.lv}）`,s.person.replace(/^.*　/,'')]:null).filter(Boolean));
  if(ret){if(m==='edit')list.slice(0,list.indexOf(RT)).forEach(s=>hist.push([s.time,`核准（${s.lv}）`,s.person.replace(/^.*　/,'')]));hist.push([RT.time,`退回${m==='editHR'?'（僅本關重審）':''}（${RT.lv}）`,RT.person.replace(/^.*　/,'')+'：'+retOp(m)])}
  $('#historyBody').innerHTML=hist.map(h=>`<div class="history-row"><time>${h[0]}</time><div><strong>${h[1]}</strong>　${h[2]}</div></div>`).join('');
}
// 檢附資料「上傳檔案」（選填）：新增情境預設無檔案，其他情境帶一份範例；複製不帶入
const claimCard=n=>`<div class="file-card"><button class="file-preview" type="button" title="預覽附件"><span class="file-thumb">${/\.pdf$/i.test(n)?'PDF':'JPG'}</span><span class="file-meta"><b class="file-name">${esc(n)}</b><small class="file-status">✓ 已上傳・點擊預覽</small></span></button><button class="file-action file-download" type="button" title="下載附件">⇩</button><button class="file-action file-remove" type="button" title="移除附件">×</button></div>`;
function resetClaimAttach(m){const area=$('#claimAttach');area.querySelectorAll('.file-card').forEach(c=>c.remove());if(m!=='new')$('#claimUploadBtn').insertAdjacentHTML('beforebegin',claimCard('機票電子收據.pdf'))}
$('#claimUploadBtn').addEventListener('click',()=>{if(lockForm(mode.value))return;const n=$('#claimAttach').querySelectorAll('.file-card').length;$('#claimUploadBtn').insertAdjacentHTML('beforebegin',claimCard(n?`附件_${n+1}.jpg`:'住宿收據.jpg'))});
$('#claimAttach').addEventListener('click',e=>{const x=e.target.closest('.file-remove');if(x&&!lockForm(mode.value))x.closest('.file-card').remove()});
function docNo(){return params.get('no')||DOC_NO[mode.value]||DOC_NO.view}
function applyMode(){
  const m=mode.value,read=isRead(m),copy=!!params.get('copy');
  const box={new:'newActions',edit:'editActions',editHR:'editActions',approve:'approveActions',approveHR:'approveActions',approveFin:'approveActions',approveGM:'approveActions'}[m]||'viewActions';
  $$('#newActions,#editActions,#approveActions,#viewActions').forEach(x=>x.hidden=x.id!==box);
  $('#currentBtn').hidden=m!=='approveHR';
  $('#routePanel').hidden=m==='new';$('#returnAlert').hidden=!(m==='edit'||m==='editHR');
  $('#returnReason').textContent=retOp(m);$('#returnResubmit').innerHTML=m==='editHR'?'僅人事單位重審<small class="return-note">僅能修改實際開始日、結束日，修正後直接回到人事單位關卡；已核准的主管不用重簽。</small>':'需重新簽核（從第一關開始）';
  $('#opinionSummary').hidden=!read;
  document.body.classList.toggle('readonly',read);document.body.classList.toggle('locked-hr',m==='editHR');
  $('#pageTitle').textContent=m==='new'?'新增國外出差請款單（尚未產生單號）':`${/^approve(HR|Fin|GM)?$/.test(m)?'簽核':m==='edit'||m==='editHR'?'編輯':'查看'}國外出差請款單（${docNo()}）`;
  $('#applyDate').textContent=m==='new'?'申請日期：送出簽核後由系統回寫':m==='approved'?'申請日期：2026/11/10':'申請日期：2026/08/24';
  const sample=m==='approved'?SEOUL:Object.assign({},TOKYO,m==='approve'?{applicant:'T021',htr:'CBS-HTR-2026-00004',reason:'日本客服外包廠商季度檢討與流程稽核。',start:'2026-09-08',end:'2026-09-12'}:{});
  // 新增：空白；從出差申請「建立請款單」進入（?htr=）時直接帶入該出差申請；複製：帶入表頭、出差資訊（含出差申請單號）與出差旅費明細，憑證與備註、出差報告不帶入
  setForm(m==='new'?(copy?Object.assign({},TOKYO,{voucher:'',remark:'',summary:'',advice:'',attach:false}):{}):sample);
  if(m==='new'&&copy)loadedHtr='';// 複製：出差申請單號一併帶入，但視為新單的引用，送出時檢核是否已被其他請款單引用
  // 申請人角色情境（比照國外出差申請）：課長、部長、副總經理的簽核路線不同
  {const as={viewMgr:'T038',viewDir:'B019',viewVP:'F003'}[m];if(as){$('#applicant').value=as;syncPeople()}}
  $$('input,select,textarea').forEach(el=>{if(el===mode||el.closest('#decisionModal,.cv-modal'))return;el.disabled=m==='editHR'?!['startDate','endDate'].includes(el.id):read});
  resetClaimAttach(m);
  $$('#expenseRows tr').forEach(tr=>calcRow(tr,false));calcTotal();
  syncDays();renderRoute();
  if(m==='new'&&params.get('htr')){$('#htrNo').value=params.get('htr');pickHtr(true)}
}
mode.value=params.get('mode')||'new';if(!mode.value)mode.value='new';
mode.onchange=()=>{history.replaceState(null,'',`?mode=${mode.value}`);params.delete('copy');params.delete('no');params.delete('htr');applyMode()};
$('#applicant').onchange=()=>{syncPeople();if($('#htrNo').value){$('#htrNo').value='';renderHtrSummary()}renderRoute()};
$('#htrNo').addEventListener('change',()=>pickHtr(true));
['#startDate','#endDate'].forEach(s=>$(s).addEventListener('change',syncDays));
$('#uploadBtn').onclick=()=>{$('#sampleFile').hidden=false};
$$('.file-remove').forEach(b=>b.onclick=()=>{$('#sampleFile').hidden=true});
$('#routeToggle').onclick=()=>{const closed=$('#routeBody').classList.toggle('route-collapsed');$('#routeToggle').textContent=closed?'查看':'收合'};
$('#historyLink').onclick=()=>$('#historyModal').hidden=false;$$('[data-close-history]').forEach(x=>x.onclick=()=>$('#historyModal').hidden=true);
const DECISION={approve:['核准並批示','可填寫簽核意見（選填），留空可直接核准','確認核准'],reject:['退回（重新簽核）','請輸入退回原因（必填）；申請人修改後重新送出，將從第一關重新簽核','確認退回'],current:['退回補正（僅本關重審）','請輸入退回原因（必填）；申請人修改後重新送出，直接回到人事單位關重審','確認退回']};
function openDecision(type){const d=DECISION[type];$('#decisionTitle').textContent=d[0];$('#decisionOpinion').placeholder=d[1];$('#decisionConfirm').textContent=d[2];$('#decisionOpinion').value='';$('#decisionModal').dataset.type=type;$('#decisionModal').hidden=false}
$('#approveBtn').onclick=()=>openDecision('approve');$('#rejectBtn').onclick=()=>openDecision('reject');$('#currentBtn').onclick=()=>openDecision('current');$$('[data-close-modal]').forEach(x=>x.onclick=()=>$('#decisionModal').hidden=true);
$('#decisionConfirm').onclick=()=>{const t=$('#decisionModal').dataset.type;if(t!=='approve'&&!$('#decisionOpinion').value.trim()){alert('請輸入退回原因');return}
 alert(t==='approve'?(mode.value==='approveGM'?'本申請已完成核准，已通知申請人；財務單位將依最近付款日匯款至員工帳戶。':'本關已核准，已通知下一關簽核者。'):t==='current'?'已退回（僅本關重審）：申請人僅能修改天數，修改後重新送出，將直接回到人事單位關。':'已退回申請：申請人修改後重新送出，將從第一關重新簽核。');$('#decisionModal').hidden=true};
// ===== 送出簽核檢核 =====
function validate(){
  const no=$('#htrNo').value.trim();if(!no)return'請輸入出差申請單號。';
  const a=appOf(no);if(!a||a.status!=='已核准')return'出差申請單號必須是申請人本人已核准的國外出差申請。';
  if(no!==loadedHtr&&claimed(no))return`出差申請 ${no} 已建立國外出差請款單，不可重複請款。`;// 送出時檢核是否被其他請款單引用（Demo：載入單據原本的單號視為本單自己的引用，不檢核）
  if(!$('#reason').value.trim())return'請填寫出差事由。';
  if(!$('#place').value.trim())return'請填寫出差地點。';
  if(!$('#startDate').value||!$('#endDate').value)return'請選擇實際開始日與實際結束日。';
  const d=days();if(d<0)return'實際結束日不可早於實際開始日。';
  const rows=$$('#expenseRows tr');
  for(const [i,tr] of rows.entries()){const n=`第 ${i+1} 筆明細`,type=tr.querySelector('.f-type').value;
    if(!type)return n+'：請選擇費用類別。';
    if(!tr.querySelector('.f-desc').value.trim())return n+'：請填寫費用說明。';
    if(!(num(tr.querySelector('.f-total').value)>0))return n+'：請填寫消費幣別合計（須大於 0）。';
    if(tr.querySelector('.f-cur').value==='其他'&&!tr.querySelector('.f-cur-other').value.trim())return n+'：請填寫其他消費幣別名稱。';
    if(tr.querySelector('.f-cur').value!=='新台幣'&&!(num(tr.querySelector('.f-rate').value)>0))return n+'：請填寫匯率。';
    if(!(num(tr.querySelector('.f-twd').value)>0))return n+'：請款金額（台幣）須大於 0。';}
  if($('#voucher').value!==''&&!(Number($('#voucher').value)>=1))return'憑證單數須為大於等於 1 的整數，或留空。';// 憑證單數為選填
  if(!$('#summary').value.trim())return'請填寫出差摘要。';
  if(!$('#advice').value.trim())return'請填寫心得建議。';
  return'';
}
function submit(){const err=validate();if(err){alert(err);return}
  if(mode.value==='editHR'){alert(`已重新送出（實際出差共 ${days()} 天），將直接回到人事單位關重審。`);return}
  $('#pageTitle').textContent='國外出差請款單（CBS-HTE-2026-00007）';$('#applyDate').textContent='申請日期：'+new Date().toLocaleDateString('zh-TW',{year:'numeric',month:'2-digit',day:'2-digit'});
  alert(`已送出簽核（請款金額合計 NT$ ${fmt(calcTotal())}），系統已回寫申請日期與申請單號。`)}
['#submitBtn','#submitBtn2'].forEach(s=>$(s).onclick=submit);['#saveDraft','#saveDraft2'].forEach(s=>$(s).onclick=()=>alert('已儲存草稿。'));
// ===== 列印 =====
const dash=v=>String(v||'').trim()||'—',br=v=>esc(dash(v)).replace(/\n/g,'<br>');
function buildPrint(){
  const m=mode.value,mm=$('#pageTitle').textContent.match(/（(CBS-[^）]+)）/);
  $('#pCompany').textContent=$('#company').value;$('#pDocNo').textContent=mm?mm[1]:'—';
  $('#pApplicant').textContent=$('#applicant').selectedOptions[0].textContent;$('#pUnit').textContent=dash($('#applicantUnit').textContent).split('／').pop();
  $('#pHtr').textContent=dash($('#htrNo').value);$('#pDate').textContent=/回寫/.test($('#applyDate').textContent)?'—':$('#applyDate').textContent.replace('申請日期：','');
  $('#pReason').innerHTML=br($('#reason').value);$('#pPlace').textContent=dash($('#place').value);
  $('#pPeriod').textContent=$('#startDate').value&&$('#endDate').value?`${ymdSlash($('#startDate').value)} ～ ${ymdSlash($('#endDate').value)}（共 ${days()} 天）`:'—';
  $('#pRows').innerHTML=$$('#expenseRows tr').map(tr=>{const g=s=>tr.querySelector(s),cur=g('.f-cur').value;return`<tr><td>${esc(dash(g('.f-type').value))}</td><td>${esc(dash(g('.f-desc').value))}</td><td>${esc(cur==='其他'?'其他：'+dash(g('.f-cur-other').value):cur)}</td><td class="num">${dash(g('.f-total').value)}</td><td class="num">${cur==='新台幣'?'—':dash(g('.f-rate').value)}</td><td class="num">${dash(g('.f-twd').value)}</td></tr>`}).join('')+`<tr class="print-total"><th colspan="5">請款金額合計</th><th class="num">${$('#expenseTotal').textContent}</th></tr><tr class="print-total"><th colspan="5">出差前預支費用</th><th class="num">${esc($('#advancePaid').textContent)}</th></tr>`;
  {const names=[...$('#claimAttach').querySelectorAll('.file-name')].map(x=>x.textContent);$('#pClaimAttach').textContent=names.length?`已附 ${names.length} 份：${names.join('、')}`:'未附資料'}
  $('#pVoucher').textContent=$('#voucher').value?$('#voucher').value+' 張':'—';$('#pRemark').innerHTML=br($('#remark').value);
  $('#pSummary').innerHTML=br($('#summary').value);$('#pAdvice').innerHTML=br($('#advice').value);$('#pAttach').textContent=$('#sampleFile').hidden?'未附資料':'已附 1 份：'+$('#sampleFile .file-name').textContent;
  const plist=stages();markMe(plist,m);const st=stageStates(m,plist);
  $('#pApproval').innerHTML=m==='new'?'<tr><td colspan="5">尚未送出簽核</td></tr>':plist.map((s,i)=>{const k=st[i],done=k==='approved'||k==='returned';return`<tr><td>${s.lv}</td><td>${esc(s.person)}</td><td>${LABEL[k]||'待簽核'}</td><td>${done?s.time.slice(0,10):'—'}</td><td>${esc(done&&s.op?s.op:'—')}</td></tr>`}).join('');
}
window.addEventListener('beforeprint',buildPrint);
applyMode();
// 作廢（比照請款單）：申請人可在申請中、簽核中、已退回、已核准作廢；作廢後原出差申請可重新建立請款單
(function(){
  if(!window.ClaimVoid)return;
  const viewBox=$('#viewActions'),editBox=$('#editActions'),titleEl=$('#pageTitle'),routeHead=$('#routePanel .round-badge');
  const mk=()=>{const b=document.createElement('button');b.type='button';b.className='btn tool-action void-action';b.hidden=true;b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>作廢';return b};
  const btn=mk(),btn2=mk();viewBox.appendChild(btn);editBox.appendChild(btn2);
  const copyLink=viewBox.querySelector('a.tool-action');let info=null;
  const nowTxt=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
  function sync(){
    const v=mode.value,voided=v==='voided';$('#voidAlert').hidden=!voided;routeHead.textContent=v==='edit'||v==='editHR'?'目前送審輪次：2':'目前送審輪次：1';
    btn.hidden=!(v==='viewOwn'||v==='approved');btn2.hidden=!(v==='edit'||v==='editHR');if(copyLink)copyLink.hidden=voided&&params.get('copy')==='0';
    if(!voided)return;
    const i=info||{reason:params.get('reason')||'出差申請單號選錯，作廢後重新建立。',time:params.get('at')||'2026/08/20 09:15',by:ME};
    titleEl.textContent='查看國外出差請款單（'+docNo()+'）';titleEl.insertAdjacentHTML('beforeend','<span class="void-badge">已作廢</span>');
    $('#voidReasonText').textContent=i.reason;$('#voidWhoText').textContent=i.by+'　'+i.time;routeHead.textContent='狀態：已作廢';
    $$('#routeBody .approval-stage').forEach(el=>{if(!el.classList.contains('pending'))return;el.className='approval-stage voided';const s=el.querySelector('.stage-status');s.className='stage-status voided';s.textContent='已作廢';el.querySelector('.stage-person').textContent='申請人已作廢，流程終止';el.querySelector('time').textContent=i.time});
  }
  function openVoid(){
    const s=mode.value==='edit'||mode.value==='editHR'?'已退回':mode.value==='approved'?'已核准':'簽核中',no=docNo();
    ClaimVoid.open({no,status:s,label:'國外出差請款單',blockers:[],extraNote:'作廢後，原出差申請可重新建立國外出差請款單。',
      onConfirm(reason){info={reason,time:nowTxt(),by:ME};params.set('no',no);mode.value='voided';history.replaceState(null,'','?mode=voided&no='+encodeURIComponent(no));applyMode();sync();ClaimVoid.toast('國外出差請款單已作廢。')}});
  }
  btn.addEventListener('click',openVoid);btn2.addEventListener('click',openVoid);
  mode.addEventListener('change',()=>{info=null;sync()});sync();
})();
