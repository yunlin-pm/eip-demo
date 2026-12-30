const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],params=new URLSearchParams(location.search),mode=$('#mode'),form=$('#form'),routePanel=$('#routePanel'),routeBody=$('#routeBody'),routeToggle=$('#routeToggle'),historyModal=$('#historyModal'),returnAlert=$('#returnAlert'),roundSummary=$('#roundSummary'),roundBadge=$('#roundBadge'),executionModal=$('#executionModal'),executionPanel=$('#executionPanel'),executionSummary=$('#executionSummary'),editExecutionBtn=$('#editExecutionBtn'),copyBtn=$('#copyBtn'),editPrintBtn=$('#editPrintBtn'),viewActions=$('#viewActions'),opinionSummary=$('#opinionSummary');
const people={T037:{id:'T037',unit:'總經理室／後勤支援部／人事總務課',email:'t037@example.com'},T021:{id:'T021',unit:'營運本部／客戶服務部',email:'t021@example.com'},T038:{id:'T038',unit:'技術本部／資訊部／SRE',email:'t038@example.com'}};
function fillPersonInfo(){const p=people[$('#applicant').value];if(!p)return;$('#applicantUnit').textContent=p.unit;$('#applicantEmailNote').textContent=p.email}
/* AI 工具帳號：預設唯讀，帶入申請人的公司 Email（切換申請人時更新）；勾選「申請多人共用帳號」後改為可自行輸入（必填），
   此時切換申請人不覆蓋已輸入的帳號；取消勾選則清除輸入並恢復申請人的公司 Email。 */
/* 共用帳號必填，且須為 Email 格式（與員工管理的 Email 檢核同一訊息）。 */
const ACCOUNT_EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function validateAccount(){
  const el=$('#aiAccountInput');
  if(el.hidden){el.setCustomValidity('');return}
  const v=el.value.trim();
  el.setCustomValidity(!v?'請輸入 AI 工具帳號':ACCOUNT_EMAIL_RE.test(v)?'':'請輸入正確的 Email 格式');
}
function syncSharedAccount(){
  const shared=$('#sharedAccount').checked;
  $('#applicantEmailNote').hidden=shared;
  $('#aiAccountInput').hidden=!shared;
  $('#aiAccountInput').required=shared;
  if(!shared)$('#aiAccountInput').value='';
  else requestAnimationFrame(()=>$('#aiAccountInput').focus());
  validateAccount();
}
$('#sharedAccount').addEventListener('change',syncSharedAccount);
$('#aiAccountInput').addEventListener('input',validateAccount);
/* 目前的 AI 工具帳號文字；共用帳號於執行紀錄視窗與列印加註「（多人共用帳號）」，讓執行人員知道要開通給多人使用。 */
function currentAiAccount(){const shared=$('#sharedAccount').checked,v=(shared?$('#aiAccountInput').value:$('#applicantEmailNote').textContent).trim();return v?(shared?v+'（多人共用帳號）':v):''}
$('#applicant').onchange=fillPersonInfo;

/* 預估費用：USD 由系統依方案月費 × 使用月數計算；新臺幣由申請人依「臺灣銀行即期賣出匯率」自行換算並填寫，金額核決以申請人填寫的新臺幣金額判斷。 */
function ntdValue(){const v=$('#estimateNtd').value;return v===''?0:Number(v)}
function ntdText(){const v=$('#estimateNtd').value;return v===''?'—':Number(v).toLocaleString('zh-TW')}
function planMonthlyFee(){const checked=$$('.plan-option:checked')[0];if(!checked)return 0;if(checked.value==='other')return Number($('#planOtherPrice').value||0);return Number(checked.value)}
function syncGeneralManagerStage(ntd){
  const stage=$('#generalManagerStage');
  if(!stage)return;
  const required=ntd>=100001;
  stage.className='approval-stage '+(required?'pending':'skipped');
  stage.querySelector('.stage-status').className='stage-status'+(required?' pending':'');
  stage.querySelector('.stage-status').textContent=required?'待前序完成':'不需簽核';
  stage.querySelector('.stage-person').textContent=required?'簽核者：總經理':'';
}
function syncEstimate(){
  const fee=planMonthlyFee(),months=Number($('#duration').value||0),total=fee*months;
  $('#estimateCost').textContent='USD '+(total?String(total):'0');
  syncGeneralManagerStage(ntdValue());
}
function syncPlanOther(){const other=$$('.plan-option:checked')[0]?.value==='other';$('#planOtherFields').classList.toggle('hidden',!other)}
$$('input[name=plan]').forEach(x=>x.addEventListener('change',()=>{syncPlanOther();syncEstimate()}));
$('#planOtherPrice').addEventListener('input',syncEstimate);
$('#duration').addEventListener('input',syncEstimate);
$('#estimateNtd').addEventListener('input',syncEstimate);
syncPlanOther();syncEstimate();

function syncApplyItemFields(){
  const isStop=selectedApplyItem()==='stop';
  $('#durationField').classList.toggle('hidden',isStop);
  $('#estimateField').classList.toggle('hidden',isStop);
  $('#estimateNtd').required=!isStop;
  $('#attachmentPanel').classList.toggle('hidden',isStop);
  $('#benefitPanel').classList.toggle('hidden',isStop);
  $('#riskPanel').classList.toggle('hidden',isStop);
  $('#duration').required=!isStop;
  $('#benefitRequirement').textContent=isStop?'停用時，預計節省工時與預計產生成效皆為非必填。':'首次使用、續用或升級時，「預計節省工時」與「預計產生成效」至少擇一填寫。';
  validateExpectedBenefit();
}
$$('input[name=applyItem]').forEach(x=>x.addEventListener('change',syncApplyItemFields));

/* 「預計節省工時」共節省計算：頻率下拉選單（每週／每月／依專案）文字帶入結果列，
   目前工時／預期導入後工時任一未填時顯示「—」佔位，避免顯示 0 或 NaN 造成誤解。 */
const hoursFreqLabel={week:'每週',month:'每月',project:'依專案'};
function syncHoursSaved(){
  $('#hoursSavedFreq').textContent=hoursFreqLabel[$('#saveFreq').value]||'每週';
  const before=$('#hoursBefore').value,after=$('#hoursAfter').value;
  $('#hoursSaved').textContent=(before===''||after==='')?'—':String(Number(before)-Number(after));
}
$('#saveFreq').addEventListener('change',syncHoursSaved);
$('#hoursBefore').addEventListener('input',syncHoursSaved);
$('#hoursAfter').addEventListener('input',syncHoursSaved);
syncHoursSaved();

function validateExpectedBenefit(){
  const stop=selectedApplyItem()==='stop',before=$('#hoursBefore').value,after=$('#hoursAfter').value,benefit=$('#benefit').value.trim();
  const hoursComplete=before!==''&&after!=='';
  const hoursValid=hoursComplete&&Number(before)>=Number(after);
  const negative=hoursComplete&&Number(before)<Number(after);
  const valid=stop||(!negative&&(hoursValid||benefit!==''));
  $('#benefit').setCustomValidity(valid?'':negative?'預計導入後工時不得大於目前工時。':'首次使用、續用或升級時，請完整填寫預計節省工時，或填寫預計產生成效。');
  return valid;
}
['hoursBefore','hoursAfter','benefit'].forEach(id=>$('#'+id).addEventListener('input',validateExpectedBenefit));

function syncRiskNote(){
  const anyYes=$$('input[name=risk1]:checked,input[name=risk2]:checked').some(x=>x.value==='yes'),field=$('#riskNoteField'),textarea=$('#riskNote');
  field.classList.toggle('hidden',!anyYes);
  textarea.required=anyYes;
  if(!anyYes)textarea.value='';
}
$$('input[name=risk1],input[name=risk2]').forEach(x=>x.addEventListener('change',syncRiskNote));syncRiskNote();

const loginUser=document.body.dataset.eipUser||'—';
let executionRecord={executor:loginUser,date:'2026/09/22',note:'已完成 AI 工具帳號開通，並通知申請人。'};
function renderExecutionSummary(record){$('#executorView').textContent=record.executor;$('#executionDateView').textContent=record.date;$('#executionNoteView').textContent=record.note}

const approvalOpinions=[{stage:'課級主管',person:'示範員工06 (T045)',status:'approved',statusText:'已核准',opinion:''},{stage:'部級主管',person:'陳大華 (B123)',status:'approved',statusText:'已核准',opinion:'請確認資料使用範圍是否涉及客戶個資。'}];
function renderOpinionSummary(){
  const withOpinion=approvalOpinions.filter(o=>o.opinion&&o.opinion.trim()),rows=$('#opinionRows'),empty=$('#opinionEmpty');
  if(withOpinion.length){
    rows.hidden=false;empty.hidden=true;
    rows.innerHTML=withOpinion.map(o=>`<article><div><b>${o.stage}</b><span>${o.person}</span><span class="stage-status ${o.status}">${o.statusText}</span></div><p>${o.opinion}</p></article>`).join('');
  }else{
    rows.hidden=true;empty.hidden=false;
  }
}
renderOpinionSummary();

/* Demo 範例：非新增情境預設帶入新臺幣預估費用，避免查看／簽核畫面金額欄空白 */
let sampleNtdLoaded=false;
function loadSampleNtd(){if(sampleNtdLoaded||mode.value==='new')return;sampleNtdLoaded=true;if(!ReasonEditor.filled())ReasonEditor.set('為提升日常文件整理、會議紀錄與資料分析的效率，申請使用此 AI 工具。');if($('#estimateNtd').value==='')$('#estimateNtd').value='2350';syncEstimate()}
function applyMode(){
  loadSampleNtd();
  const v=mode.value,readonly=['view','viewOwn','voided','approve','execute','done'].includes(v),done=v==='done',executed=['view','done'].includes(v),wasReturned=v==='edit';
  $$('.control').forEach(x=>{if(x!==mode&&!x.closest('#executionModal'))x.disabled=readonly});
  ReasonEditor.lock(readonly);
  $('#editActions').classList.toggle('view-only',readonly);
  copyBtn.hidden=v!=='edit';
  editPrintBtn.hidden=v!=='edit';
  opinionSummary.hidden=!readonly;
  $('#approveActions').classList.toggle('view-only',v!=='approve');
  $('#executeActions').classList.toggle('view-only',v!=='execute');
  $('#doneActions').classList.toggle('view-only',v!=='done');
  viewActions.classList.toggle('view-only',!['view','viewOwn','voided'].includes(v));
  executionPanel.classList.toggle('view-only',!executed);
  executionSummary.hidden=!executed;
  editExecutionBtn.hidden=!done;
  if(executed)renderExecutionSummary(executionRecord);
  const no=params.get('no');
  $('#docNo').textContent=v==='new'?'尚未產生單號':no||'CBS-IAI-2026-00006';
  $('#submitDate').textContent=v==='new'?'申請日期：送出簽核後由系統回寫':'申請日期：2026/09/19';
  routePanel.hidden=v==='new';
  returnAlert.hidden=!wasReturned;
  roundSummary.hidden=!wasReturned;
  roundBadge.textContent='目前送審輪次：1';
  if(v!=='new'){routeBody.classList.add('route-collapsed');routeToggle.textContent='查看'}
}
mode.onchange=applyMode;mode.value=params.get('mode')||'new';if(![...mode.options].some(x=>x.value===mode.value))mode.value='new';fillPersonInfo();applyMode();syncApplyItemFields();
$('#historyLink').onclick=()=>{historyModal.hidden=false};
$$('[data-close-history]').forEach(x=>x.onclick=()=>{historyModal.hidden=true});
function selectedApplyItem(){return $('input[name=applyItem]:checked')?.value||'new'}
function openExecutionModal(prefill){
  const checkedPlan=$('.plan-option:checked');
  $('#executionAiAccount').textContent=currentAiAccount()||'—';
  $('#executionPlan').textContent=checkedPlan?.value==='other'?`其他（${$('#planOtherNote').value.trim()||'未填寫'}）`:checkedPlan?.dataset.label||'—';
  $('#executionDuration').textContent=`${$('#duration').value||'—'} 個月`;
  $('#executorInput').value=loginUser;
  $('#executionDateInput').value=prefill?prefill.date.replace(/\//g,'-'):'';
  $('#executionNoteInput').value=prefill?prefill.note:'';
  executionModal.hidden=false;
  requestAnimationFrame(()=>$('#executionDateInput').focus());
}
function closeExecutionModal(){executionModal.hidden=true}
$('#completeBtn').onclick=e=>{e.preventDefault();openExecutionModal(null)};
editExecutionBtn.onclick=()=>openExecutionModal(executionRecord);
$$('[data-close-execution]').forEach(x=>x.onclick=closeExecutionModal);
$('#executionConfirm').onclick=()=>{
  const executor=loginUser,dateValue=$('#executionDateInput').value,note=$('#executionNoteInput').value.trim();
  if(!dateValue||!note){alert('請填寫執行日期與執行內容。');return}
  if(params.get('voided')==='1'){closeExecutionModal();alert('此單已作廢，無法回填執行完成。');return}
  const wasExecuting=mode.value==='execute';
  executionRecord={executor,date:dateValue.replace(/-/g,'/'),note};
  closeExecutionModal();
  alert(wasExecuting?'已回填執行完成，執行狀態更新為「已執行」。':'已更新執行紀錄。');
  if(!wasExecuting)renderExecutionSummary(executionRecord);
};
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!historyModal.hidden)historyModal.hidden=true;if(!executionModal.hidden)executionModal.hidden=true});
routeToggle.onclick=()=>{const opening=routeBody.classList.contains('route-collapsed');routeBody.classList.toggle('route-collapsed');routeToggle.textContent=opening?'收合':'查看'};
$('#submitBtn').onclick=e=>{e.preventDefault();validateAccount();if(!form.reportValidity())return;if(!ReasonEditor.filled()){alert('請填寫原因／用途。');ReasonEditor.focus();return}$('#docNo').textContent='CBS-IAI-2026-00007';$('#submitDate').textContent='申請日期：'+new Date().toLocaleDateString('zh-TW');alert('已送出簽核，系統已回寫申請日期與申請單號。')};
if(params.get('copy')&&params.get('copy')!=='0'){mode.value='new';applyMode();$('#docNo').textContent='尚未產生單號';$('#submitDate').textContent='申請日期：送出簽核後由系統回寫'}

/* 內容頁列印：比照《雲端服務與資源申請》cloud-resource-detail.js 的 buildPrintView() 既有作法，
   於 beforeprint 時把畫面上目前的欄位值帶入畫面外的 #printSheet（定義在 ai-tool-print.css，
   僅列印時顯示），輸出單欄報表版面；版面依使用者提供之《AI工具使用申請表》（表單編號 ITF-4）
   列印樣式參考製作。簽核表依設計規範「列印版」固定五欄，含簽核意見（2026-12-28 起，取代 ICS-019 不列簽核意見的做法）。「執行紀錄」已比照
   雲端服務與資源申請 ICS-014 的「執行時間／執行內容／執行者」三欄慣例調整資料模型（見下方
   executionRecord／executionModal），故列印表格三欄皆有實際資料可帶入，不再是固定「—」。 */
function radioLabelText(name){
  const checked=document.querySelector(`input[name="${name}"]:checked`);
  return checked?checked.closest('label').textContent.trim():'—';
}
function textOrDash(el){const v=el&&el.value!==undefined?el.value:el&&el.textContent;return v&&v.trim()?v.trim():'—'}
function planText(){
  const checked=$$('.plan-option:checked')[0];
  if(!checked)return'—';
  if(checked.value==='other'){
    const note=textOrDash($('#planOtherNote')),price=$('#planOtherPrice').value;
    return`其他（${note}），每月費用：${price?`USD ${price}／月`:'未填寫'}`;
  }
  return`${checked.dataset.label}，每月花費：USD ${checked.value}／月`;
}
function hoursSavedText(){
  const freq=hoursFreqLabel[$('#saveFreq').value]||'每週',before=$('#hoursBefore').value,after=$('#hoursAfter').value;
  if(before===''&&after==='')return`${freq}；尚未填寫工時`;
  return`${freq}；目前工時 ${before||'—'} 小時，預計導入後 ${after||'—'} 小時，共節省 ${$('#hoursSaved').textContent} 小時`;
}
function buildPrintView(){
  $('#printCompany').textContent=$('#companySelect').selectedOptions[0].text;
  $('#printDocNo').textContent=$('#docNo').textContent;
  $('#printApplicantName').textContent=$('#applicant').selectedOptions[0].text.trim();
  {const d=$('#submitDate').textContent.replace(/^申請日期：/,'');$('#printApplyDate').textContent=/回寫/.test(d)?'—':d}
  $('#printApplicantUnit').textContent=textOrDash($('#applicantUnit')).split('／').pop();
  $('#printAiAccount').textContent=currentAiAccount()||'—';
  $('#printApplyItem').textContent=radioLabelText('applyItem');
  $('#printPlan').textContent=planText();
  const isStop=selectedApplyItem()==='stop';
  $('#printBenefitTable').hidden=isStop;
  $('#printRiskTable').hidden=isStop;
  $('#printDuration').textContent=isStop?'—':`${$('#duration').value} 個月`;
  $('#printCost').textContent=isStop?'—':`NT$ ${ntdText()}（${$('#estimateCost').textContent}）`;
  ReasonEditor.fillPrint($('#printReason'));
  $('#printHoursSaved').textContent=hoursSavedText();
  $('#printBenefit').textContent=textOrDash($('#benefit'));
  $('#printRisk1').textContent=radioLabelText('risk1');
  $('#printRisk2').textContent=radioLabelText('risk2');
  const riskField=$('#riskNoteField');
  $('#printRiskNote').textContent=riskField.classList.contains('hidden')?'—':textOrDash($('#riskNote'));
  const stages=[...document.querySelectorAll('.approval-stage')];
  const opinionByStage=Object.fromEntries(approvalOpinions.map(item=>[item.stage,item.opinion]));
  $('#printApprovalRows').innerHTML=stages.filter(el=>el.querySelector('.stage-status').textContent.trim()!=='不需簽核').map(el=>{
    const title=(el.querySelector('.stage-title').childNodes[0]?.textContent||'').replace(/^[①-⑩]\s*/,'').trim();
    const status=el.querySelector('.stage-status').textContent.trim();
    const person=(el.querySelector('.stage-person').textContent||'').replace(/^簽核者：/,'').trim()||'—';
    return`<tr><td>${title}</td><td>${person}</td><td>${status}</td><td>${(el.querySelector('time')?.textContent.match(/\d{4}[/-]\d{2}[/-]\d{2}/)||['—'])[0].replace(/-/g,'/')}</td><td>${status==='已核准'&&opinionByStage[title]||'—'}</td></tr>`;
  }).join('')||'<tr><td colspan="5">尚未送出簽核</td></tr>';
  const executed=['view','done'].includes(mode.value);
  $('#printExecDate').textContent=executed?executionRecord.date:'—';
  $('#printExecutor').textContent=executed?executionRecord.executor:'—';
  $('#printExecNote').textContent=executed?executionRecord.note:'—';
}
window.addEventListener('beforeprint',buildPrintView);
// 作廢（比照雲端服務與資源申請、系統連線申請）：申請人可在「申請中、簽核中、已退回、已核准且 MIS 尚未執行」時作廢；已執行不可作廢。
(function(){
  if(!window.ClaimVoid)return;
  const ME='示範員工A (T037)',viewBox=$('#viewActions'),editBox=$('#editActions'),routeHead=$('#roundBadge');
  const st=()=>params.get('st')||'簽核中',docNo=()=>params.get('no')||'CBS-IAI-2026-00006';
  const mk=()=>{const b=document.createElement('button');b.type='button';b.className='btn tool-action void-action';b.hidden=true;b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>作廢';return b};
  const btn=mk(),btn2=mk();viewBox.appendChild(btn);editBox.appendChild(btn2);
  const copyLink=viewBox.querySelector('a.tool-action');
  const docTitle=document.querySelector('.ai-basic-title>span');
  let info=null,snap=null;
  const nowTxt=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
  // 離開已作廢情境時，還原作廢前的簽核路線
  const restore=()=>{if(!snap)return;snap.forEach(([el,c,h])=>{el.className=c;el.innerHTML=h});snap=null};
  function sync(){
    const v=mode.value,voided=v==='voided',own=v==='viewOwn';
    $('#voidAlert').hidden=!voided;
    btn.hidden=!own;btn2.hidden=!(v==='edit'&&params.get('st')!=='草稿');
    if(copyLink)copyLink.hidden=voided&&params.get('copy')==='0';
    document.querySelectorAll('.void-badge').forEach(x=>x.remove());
    if(!voided)return;
    const i=info||{reason:params.get('reason')||'改由其他方式處理，不需要此申請。',time:params.get('at')||'2026/09/25 11:20',by:ME,from:params.get('from')||'簽核中'};
    if(docTitle)docTitle.insertAdjacentHTML('beforeend','<span class="void-badge">已作廢</span>');
    $('#voidReasonText').textContent=i.reason;$('#voidWhoText').textContent=i.by+'　'+i.time;
    routeHead.textContent='狀態：已作廢';
    const stages=[...document.querySelectorAll('#routeBody .approval-stage')];
    if(!snap)snap=stages.map(el=>[el,el.className,el.innerHTML]);
    // 作廢前已核准：必經關卡全部視為已核准（「不需簽核」的條件式關卡維持略過）；其餘未完成關卡標示已作廢
    if(i.from==='已核准')stages.forEach(el=>{if(el.classList.contains('skipped'))return;el.className='approval-stage approved';const s=el.querySelector('.stage-status');s.className='stage-status approved';s.textContent='已核准'});
    stages.forEach(el=>{if(el.classList.contains('skipped')||el.classList.contains('approved'))return;el.className='approval-stage voided';
      const s=el.querySelector('.stage-status');s.className='stage-status voided';s.textContent='已作廢';
      el.querySelector('.stage-person').textContent='申請人已作廢，流程終止'});
    routePanel.hidden=false;
  }
  function openVoid(){
    const raw=mode.value==='edit'?'已退回':st(),no=docNo(),approved=raw==='尚未執行'||raw==='已核准';
    const s=approved?'已核准':raw;
    ClaimVoid.open({no,status:s,statusText:approved?'已核准（尚未執行）':s,label:'AI 工具使用申請',blockers:ClaimVoid.blockersOf(no),
      warn:'此單已核准，作廢前請先與 MIS 確認尚未開始開通或異動 AI 工具帳號。',
      extraNote:approved?'具執行權限的 MIS 人員在「執行管理」會看到此單標示為「已作廢」，無法再回報執行完成。':'',
      onConfirm(reason){
        info={reason,time:nowTxt(),by:ME,from:s};
        params.set('no',no);mode.value='voided';history.replaceState(null,'','?mode=voided&no='+encodeURIComponent(no));
        applyMode();sync();ClaimVoid.toast('AI 工具使用申請 '+no+' 已作廢。');
      }});
  }
  btn.addEventListener('click',openVoid);btn2.addEventListener('click',openVoid);
  mode.onchange=()=>{info=null;restore();applyMode();sync()};
  sync();
})();
