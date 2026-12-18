const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const me='陳庭瑋 (T037)',TODAY='2026/12/18';
const STATES=['內部檢視OK','需法務審閱','需內部討論','需詢問對方'];
const DEPTS=[{unit:'代標代購事業本部／代購部',boss:'羅弘奕 (B019)'},{unit:'代標代購事業本部／訂單服務課',boss:'黃少佑 (B136)'},{unit:'代標代購事業本部／客服部',boss:'林家筠 (T038)'}];
const EMPS=[{n:'陳庭瑋 (T037)',u:'人事總務課'},{n:'王曉明 (T021)',u:'客服部'},{n:'林家筠 (T038)',u:'客服部'},{n:'黃少佑 (B136)',u:'訂單服務課'},{n:'羅弘奕 (B019)',u:'代購部'}];
const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sCls=s=>({'內部檢視OK':'s-ok','需法務審閱':'s-law','需內部討論':'s-talk','需詢問對方':'s-ask'}[s]||'');
const srcCls=s=>s==='對方公司回覆'?'src-opp':s==='法務單位'?'src-law':s==='財務單位'?'src-fin':'';
const RESP={none:['尚未回覆','r-none'],opinion:['已提出意見','r-opinion'],ok:['確認無誤','r-ok']};
const SCENARIOS=[
 {group:'我是合約負責人',items:[
  ['new','新增案件（尚未建立）','你正在建立新案件。請先填寫基本資料並按「儲存基本資料」，儲存後才能按「＋新增輪次」建立 V1 審閱草稿。'],
  ['edit','草稿（V1 尚未發送）','案件已建立，V1 還在草稿。請按「編輯」，上傳合約檔案、貼上條文、設定審閱人員後發送審閱；不需要時可按「刪除」刪掉草稿。'],
  ['ownerWait','審閱中（等待審閱人員回覆）','V1 已發送，部分審閱人員還沒完成。你可以查看進度，並進入輪次頁登錄對方公司回覆。審閱中不能新增輪次（會提示「尚有審閱中的資料，無法新增輪次」）；若要提前結束，可按該輪的「停止審閱」。'],
  ['ownerStopped','審閱已停止（可新增輪次）','你已停止 V1 審閱，審閱人員不能再審閱此輪，已送出的意見保留。現在可以按「＋新增輪次」，修訂條文後重新發送。'],
  ['owner','審閱完成－有意見','V2 所有人都已完成，其中 1 位提出意見。請按「＋新增輪次」修訂條文並發送下一輪；最後一輪須為「審閱完成－無異議」才能結案。'],
  ['ownerReady','審閱完成－無異議（可結案）','最新一輪所有審閱人員都無異議，且最後一筆不是草稿，可以按「結案」。'],
  ['ownerAborted','終止審閱（案件已終止）','你已終止整個案件的審閱：審閱中的輪次一併停止，尚未發送的草稿輪次移除；案件只能查看，不能再新增輪次或結案。'],
  ['closed','已結案','案件已結案，只能查看，不能再新增輪次。']]},
 {group:'我是被指定的審閱人員（負責人是別人）',items:[
  ['part','待我審閱（我還沒表態）','你被指定審閱 V1。請逐條選「無異議」或「提出意見」並確認送出，或按「全部無異議」一次完成。'],
  ['partOp','我已完成審閱（有提出意見）','你已完成審閱，其中第 8 條提出意見。等負責人修訂並發送下一輪後，再重新審閱。'],
  ['partOk','我已完成審閱（全部無異議）','你已對所有條文表示無異議，等待其他審閱人員完成。']]},
 {group:'與案件無關的人（具「查看全部案件」權限）',items:[
  ['allView','全部案件－唯讀查詢','你不是負責人，也不是審閱人員，因系統權限具「合約審閱管理－查看全部案件」而能查看，只能唯讀，不能新增輪次、審閱或結案。']]}];
const MODES=Object.fromEntries(SCENARIOS.flatMap(g=>g.items.map(x=>[x[0],x[1]])));
const q=new URLSearchParams(location.search);let mode=MODES[q.get('mode')]?q.get('mode'):'new';
$('#mode').innerHTML=SCENARIOS.map(g=>`<optgroup label="${g.group}">${g.items.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</optgroup>`).join('');$('#mode').value=mode;
$('#mode').onchange=e=>{location.search='?mode='+e.target.value};
const op=(round,src,who,at,text)=>({round,src,who,at,text});
const fixed=()=>[{type:'fin',name:'財務單位',unit:'固定參與',by:'',resp:'none'},{type:'law',name:'法務單位',unit:'固定參與',by:'',resp:'none'}];
function clauses(){return[
 {title:'第 3 條　服務費用與付款',text:'乙方應於每月 10 日前開立前月服務費用之發票，甲方應於收到發票後 60 日內以匯款方式付款。逾期未付者，每逾一日按未付金額千分之一計付遲延利息。',zh:'',state:'需內部討論',ops:[]},
 {title:'第 8 條　契約期間與解約',text:'本契約有效期間自 2027 年 1 月 1 日起至 2027 年 12 月 31 日止。任一方得於 30 日前以書面通知終止本契約，無須說明理由。',zh:'',state:'需法務審閱',ops:[]},
 {title:'第 11 條　損害賠償',text:'乙方因故意或過失致甲方受有損害者，應負賠償責任，賠償總額以最近十二個月已收取之服務費用為上限。',zh:'',state:'需詢問對方',ops:[]},
 {title:'第 15 条　秘密保持',text:'甲及び乙は、本契約の履行に関して知り得た相手方の秘密情報を、第三者に開示又は漏洩してはならない。本条の義務は、本契約終了後も3年間存続する。',zh:'甲方與乙方不得將因履行本契約而知悉之對方機密資訊，向第三人揭露或洩漏。本條義務於契約終了後仍存續三年。',state:'內部檢視OK',ops:[]}]}
function base(){return{no:q.get('no')||'CBS-GRV-2026-00006',status:'審閱中',language:'foreign',company:'網家跨境服務股份有限公司',owner:me,description:'洽談日本倉儲與配送服務合作，確認服務範圍、付款條件、解約及損害賠償等約定。',name:q.get('name')||'大和物流倉儲與配送服務合約',partner:q.get('partner')||'大和物流股份有限公司',round:1,created:'2026/12/10',closed:'—',parts:fixed(),clauses:clauses(),log:[]}}
function build(m){const R=build0(m);if(R.status!=='草稿'){init(R)}return R}
function init(R){R.clauses.forEach(c=>c.st={});R.parts.forEach(p=>{R.clauses.forEach((c,i)=>{let v='';if(p.resp==='ok'||(p.only&&p.only.includes(i)))v='agree';else if(p.resp==='opinion'){const own=c.ops.some(o=>o.round===R.round&&(o.who===p.name||o.src===p.name));v=own?'opinion':(p.agreeRest?'agree':'')}if(v)c.st[p.name]=v})});R.parts.forEach(p=>p.resp=respOf(R,p))}
function respOf(R,p){const sts=R.clauses.map(c=>(c.st||{})[p.name]);return sts.includes('opinion')?'opinion':(sts.length&&sts.every(v=>v==='agree')?'ok':'none')}
function build0(m){
 const R=base();
 if(m==='new'){R.language='zh';R.no='尚未產生單號';R.status='草稿';R.name='';R.partner='';R.description='';R.created='—';R.clauses=[{title:'',text:'',zh:'',state:'',ops:[]}];return R}
 if(m==='edit'){R.no=q.get('no')||'尚未產生單號';R.status='草稿';R.created='2026/12/17';R.name=q.get('name')||'新創廣告年度廣告刊登合約';R.partner=q.get('partner')||'新創廣告股份有限公司';R.description='洽談年度廣告刊登合作，確認刊登內容、費用與雙方責任。';R.parts.push({type:'dept',name:'羅弘奕 (B019)',unit:'代購部 主管',resp:'none'});R.clauses.forEach(c=>c.state='');R.log=[{at:'2026/12/17 16:20',t:'建立草稿　'+me}];return R}
 const L=R.clauses;
 if(m==='owner'||m==='ownerReady'||m==='closed'){
  R.round=2;R.parts[0].by='蔡雅婷 (F011)';R.parts[1].by='李東海 (B125)';R.parts.push({type:'dept',name:'羅弘奕 (B019)',unit:'代購部 主管',resp:'none'},{type:'emp',name:'黃少佑 (B136)',unit:'訂單服務課',resp:'ok'});
  L[0].ops=[op(1,'財務單位','蔡雅婷 (F011)','2026/12/11 10:20','付款期限 60 日偏長，建議與對方協議縮短為 45 日。'),op(1,'對方公司回覆','對方公司（由 陳庭瑋 登錄）','2026/12/12 15:05','同意縮短為 45 日付款。'),op(2,'財務單位','蔡雅婷 (F011)','2026/12/15 09:40','改為 45 日後無意見。')];
  L[1].ops=[op(1,'法務單位','李東海 (B125)','2026/12/11 14:30','「無須說明理由」之單方終止權對我方不利，建議改為雙方皆須 60 日前通知並載明事由。'),op(1,'對方公司回覆','對方公司（由 陳庭瑋 登錄）','2026/12/12 15:08','可接受 60 日通知，但事由欄請維持彈性。'),op(2,'法務單位','李東海 (B125)','2026/12/15 11:10','事由欄建議以「重大違約」為限，請再與對方確認。')];
  L[2].ops=[op(1,'內部','黃少佑 (B136)','2026/12/11 17:02','賠償上限是否可提高為二十四個月服務費？')];
  L[0].text=L[0].text.replace('60 日','45 日');L[0].state='內部檢視OK';L[1].state='需詢問對方';L[2].state='內部檢視OK';
  R.parts[0].resp='ok';R.parts[0].at='2026/12/15 09:40';R.parts[1].resp='opinion';R.parts[1].agreeRest=true;R.parts[1].at='2026/12/15 11:10';R.parts[2].only=[0,1,2,3];R.parts[2].at='2026/12/15 13:00';R.parts[3].at='2026/12/15 14:20';
  R.log=[{at:'2026/12/10 09:00',t:'建立案件　'+me},{at:'2026/12/10 09:30',t:'發送審閱（第 1 輪），共 4 位審閱單位與人員'},{at:'2026/12/11 14:30',t:'法務單位 提出意見（第 8 條）'},{at:'2026/12/12 15:05',t:'登錄對方公司回覆（第 3 條、第 8 條）'},{at:'2026/12/14 09:00',t:'發送第 2 輪審閱　'+me}];
  if(m!=='owner'){R.parts[1].resp='ok';R.parts[1].at='2026/12/16 09:50';R.parts[0].resp='ok';R.parts[2].resp='ok';R.parts[2].at='2026/12/16 10:10';R.log.push({at:'2026/12/16 10:30',t:'全部審閱單位與人員確認無誤（第 2 輪）'})}
  if(m==='closed'){R.status='已結案';R.closed='2026/12/16';R.log.push({at:'2026/12/16 11:00',t:'結案　'+me});R.name=q.get('name')||'永信會計師事務所財務簽證服務合約';R.partner=q.get('partner')||'永信會計師事務所';R.description='委託會計師事務所提供年度財務簽證服務。'}
  return R}
 R.owner=q.get('owner')||(m==='ownerWait'||m==='ownerStopped'||m==='ownerAborted'?me:m==='partOp'||m==='allView'?'林家筠 (T038)':'王曉明 (T021)');R.parts[0].by='蔡雅婷 (F011)';R.parts[0].resp='ok';R.parts[0].at='2026/12/18 09:15';
 if(m==='ownerWait'||m==='ownerStopped'||m==='ownerAborted')R.parts.push({type:'dept',name:'羅弘奕 (B019)',unit:'代購部 主管',resp:'none'});else if(m!=='allView')R.parts.push({type:'emp',name:me,unit:'人事總務課',resp:'none'});
 R.clauses[0].ops=[op(1,'財務單位','蔡雅婷 (F011)','2026/12/18 09:15','付款條件無意見。')];
 R.log=[{at:'2026/12/18 09:00',t:'建立案件　'+R.owner},{at:'2026/12/18 09:02',t:'發送審閱（第 1 輪），共 '+R.parts.length+' 位審閱單位與人員'}];
 if(m==='partOp'){R.parts[2].resp='opinion';R.parts[2].agreeRest=true;R.parts[2].at='2026/12/18 10:05';R.clauses[1].ops.push(op(1,'內部',me,'2026/12/18 10:05','建議確認終止後之資料返還與刪除責任。'));R.log.push({at:'2026/12/18 10:05',t:me+' 提出意見（第 8 條）'})}
 if(m==='partOk'){R.parts[2].resp='ok';R.parts[2].at='2026/12/18 10:12';R.log.push({at:'2026/12/18 10:12',t:me+' 確認無誤'})}
 return R}
let caseData=build(mode);caseData.saved=mode!=='new';
let R=caseData,reviewTab='reader',selectedClause=0,view='case',activeRecord=null;
const roundRecords=[];
let clauseSequence=0;
function assignClauseIds(data){data.clauses.forEach(c=>{if(!c.id)c.id='clause-'+(++clauseSequence)})}
assignClauseIds(caseData);
function sampleContractFile(data,number,source=data.clauses){
 const content=[data.name,'合約審閱示範文件（條文節錄） V'+number,...source.map(c=>c.title+'\n'+c.text+(data.language==='foreign'&&c.zh?'\n中譯：'+c.zh:''))].join('\n\n');
 return {name:data.name+'_V'+number+'.txt',url:URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}))};
}
function makeFile(file){return {name:file.name,url:URL.createObjectURL(file)}}
function latestSent(){return roundRecords.filter(r=>r.sentAt).at(-1)||null}
function draftRecord(){return roundRecords.find(r=>!r.sentAt)||null}
function currentContractFile(){return activeRecord?.file||latestSent()?.file||draftRecord()?.file||null}
function reviewResult(data,p){
 const results=data.clauses.map(c=>(c.st||{})[p.name]);
 if(!results.length||results.some(v=>!v))return 'none';
 return results.includes('opinion')?'opinion':'ok';
}
function roundSummary(record){
 const total=record.data.parts.length,results=record.data.parts.map(p=>reviewResult(record.data,p));
 const opinions=results.filter(x=>x==='opinion').length,ok=results.filter(x=>x==='ok').length;
 return {total,opinions,ok,done:opinions+ok};
}
function markRoundComplete(record,at=nowSeconds()){
 if(record?.sentAt&&!record.completedAt&&!record.stopped){const result=roundSummary(record);if(result.total&&result.done===result.total)record.completedAt=at;}
}
function versionLink(file){return file?`<a class="rv-version-link" href="${esc(file.url)}" target="_blank" rel="noopener" download="${esc(file.name)}">${esc(file.name)}</a>`:'—';}
function nowSeconds(){return now()+':'+String(new Date().getSeconds()).padStart(2,'0')}
function copyData(data){return JSON.parse(JSON.stringify(data))}
if(caseData.status==='草稿'){
 if(mode==='edit')roundRecords.push({number:1,data:copyData(caseData),file:sampleContractFile(caseData,1),sentAt:'',completedAt:''});
}else{
 if(caseData.round>1){
  const first=copyData(caseData);first.round=1;first.status='審閱中';
  const source=clauses();
  first.clauses=source.map((c,i)=>({...c,id:caseData.clauses[i].id,ops:caseData.clauses[i].ops.filter(o=>o.round===1),st:Object.fromEntries(first.parts.map(p=>[p.name,p.name==='財務單位'&&i===0||p.name==='法務單位'&&i===1||p.name==='黃少佑 (B136)'&&i===2?'opinion':'agree']))}));
  first.parts.forEach(p=>p.resp=respOf(first,p));
  roundRecords.push({number:1,data:first,file:sampleContractFile(first,1),sentAt:'2026/12/10 09:30:00',completedAt:'2026/12/12 16:30:00'});
 }
 const record={number:caseData.round,data:caseData,file:sampleContractFile(caseData,caseData.round),sentAt:caseData.round===2?'2026/12/14 09:00:00':caseData.created+' 09:02:00',completedAt:''};
 roundRecords.push(record);
 markRoundComplete(record,caseData.round===2?'2026/12/16 10:30:00':caseData.created+' 10:30:00');
 if(mode==='ownerStopped'){record.stopped=true;record.stoppedAt='2026/12/18 11:00:00';caseData.log.push({at:'2026/12/18 11:00',t:'停止 V1 審閱　'+me})}
 if(mode==='ownerAborted'){record.stopped=true;record.stoppedAt='2026/12/18 11:00:00';caseData.aborted=true;caseData.abortedAt='2026/12/18';caseData.abortReason=q.get('reason')||'客戶取消合作，不再需要審閱此合約。';caseData.log.push({at:'2026/12/18 11:00',t:'終止審閱（原因：'+caseData.abortReason+'）　'+me})}
}
function roundAction(record){
 if(!record.sentAt)return '編輯';
 const reviewer=record.data.parts.find(p=>p.name===me);
 return record===latestSent()&&!record.completedAt&&!record.stopped&&!isEnded()&&reviewer&&reviewResult(record.data,reviewer)==='none'?'編輯':'查看';
}
function roundStatus(record){
 if(!record)return ['草稿','draft'];
 if(!record.sentAt)return ['草稿','draft'];
 if(record.stopped)return ['停止審閱','stopped'];
 if(record.completedAt)return roundSummary(record).opinions?['審閱完成－有意見','opinion']:['審閱完成－無異議','done'];
 return ['審閱中','reviewing'];
}
const lastRecord=()=>roundRecords.at(-1)||null;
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
function caseStatus(){return isClosed()?'已結案':caseData.aborted?'終止審閱':'未結案'}
function roundStatusHtml(record){const st=roundStatus(record);return `<span class="rv-round-status ${st[1]}">${st[0]}</span>`}
function roundsHtml(){
 const canAdd=caseData.owner===me&&!isEnded(),draft=draftRecord();
 const rows=[...roundRecords].reverse().map(record=>{
  const s=roundSummary(record);
  return `<tr><td><b>V${record.number}</b></td><td>${roundStatusHtml(record)}</td><td>${versionLink(record.file)}</td><td>${record.sentAt?s.done+'/'+s.total:'—'}</td><td>${record.sentAt?s.opinions+' 位有意見，'+s.ok+' 位無異議':'—'}</td><td><div class="rv-row-actions"><button class="rv-link" type="button" data-act="openround" data-round="${record.number}">${roundAction(record)}</button></div></td><td>${esc(record.sentAt||'—')}</td><td>${esc(record.completedAt||(record.stopped?'停止於 '+record.stoppedAt:'—'))}</td><td>${canAdd&&!record.sentAt?`<button class="rv-link danger" type="button" data-act="delrow" data-round="${record.number}">刪除</button>`:''}${canAdd&&record.sentAt&&!record.completedAt&&!record.stopped?`<button class="rv-link danger" type="button" data-act="stoprow" data-round="${record.number}">停止審閱</button>`:''}</td></tr>`;
 }).join('');
 return `<section class="panel rv-versions"><h2><span>合約審閱紀錄</span>${canAdd?`<button class="btn primary compact" type="button" data-act="addround"${draft?' disabled':''}>＋ 新增輪次</button>`:''}</h2><div class="rv-progress-scroll"><table class="rv-version-table rv-round-table"><thead><tr><th>審閱版本</th><th>狀態</th><th>合約檔案</th><th>審閱進度</th><th>審閱結果</th><th>操作</th><th>送出審閱時間</th><th>完成審閱時間</th><th>刪除／停止審閱</th></tr></thead><tbody>${rows||`<tr><td colspan="9" class="rv-round-empty">${caseData.aborted?'案件已終止，無審閱輪次紀錄。':caseData.saved?'尚未建立審閱輪次，請按「＋新增輪次」。':'請先儲存基本資料，才能新增審閱輪次。'}</td></tr>`}</tbody></table></div></section>`;
}
function roundFileHtml(){
 const file=currentContractFile(),editable=view==='draftRound';
 return `<section class="panel rv-versions"><h2><span>V${activeRecord.number} 合約檔案</span>${editable?`<label class="btn compact rv-upload">${file?'更換合約檔案':'上傳合約檔案'}<input id="contractFileInput" type="file" accept=".pdf,.doc,.docx,.odt,.txt"></label>`:''}</h2><div class="rv-round-file">${file?`<div class="rv-file">${versionLink(file)}${editable?'<button type="button" class="rv-link danger" data-act="removefile">移除</button>':''}</div>`:'<span class="rv-empty">尚未檢附合約檔案</span>'}</div>${editable&&activeRecord.number>1?'<p class="rv-version-note">可沿用前一輪合約檔案，或上傳本輪修訂版本。</p>':''}</section>`;
}
function openRound(record){
 if(!record)return;
 if(!record.sentAt&&record.number===1){for(const field of ['name','partner','company','description','owner','no','created'])record.data[field]=caseData[field];}
 activeRecord=record;R=record.data;view=record.sentAt?'round':'draftRound';reviewTab='reader';selectedClause=0;
 const my=R.parts.find(p=>p.name===me);
 const next=R.clauses.findIndex(c=>my?(c.st||{})[my.name]!=='agree':R.parts.some(p=>(c.st||{})[p.name]==='opinion'));
 if(next>=0)selectedClause=next;
}
function openCase(){view='case';activeRecord=null;R=caseData;}
const requestedRound=Number(q.get('round'));
if(requestedRound)openRound(roundRecords.find(r=>r.number===requestedRound));
else if(mode.startsWith('part'))openRound(latestSent());
const isOwner=()=>caseData.owner===me,myPart=()=>R.parts.find(p=>p.name===me),isDraft=()=>R.status==='草稿',isReview=()=>view==='round'&&activeRecord===latestSent()&&!activeRecord?.completedAt&&!activeRecord?.stopped&&!isEnded(),isClosed=()=>caseData.status==='已結案',isEnded=()=>caseData.status==='已結案'||!!caseData.aborted;
const reviewingNow=()=>roundRecords.some(r=>r.sentAt&&!r.completedAt&&!r.stopped),canPartialEdit=()=>view==='case'&&isOwner()&&!isEnded()&&!isDraft()&&!reviewingNow();
let basicBase={company:caseData.company,name:caseData.name,partner:caseData.partner,description:caseData.description};
const lockedC=c=>!isDraft()&&R.parts.length>0&&R.parts.every(p=>(c.st||{})[p.name]==='agree'),stOf=(c,p)=>(c.st||{})[p.name]||'',lockedN=()=>R.clauses.filter(lockedC).length;
const sync=()=>R.parts.forEach(p=>p.resp=respOf(R,p)),shortN=p=>p.name.replace(/ \(.*\)/,'');

const ownerUnit=()=>EMPS.find(e=>e.n===R.owner)?.u||'—';
const accountCompanies=()=>{const code=me.match(/\(([A-Z]\d+)\)/)?.[1];const account=typeof employees!=='undefined'?employees.find(e=>e.code===code):null;return account?[...new Set(account.orgs.map(o=>o.company))]:['網家跨境服務股份有限公司'];};

const okCount=()=>R.parts.filter(p=>p.resp==='ok').length,allOk=()=>R.parts.length>0&&okCount()===R.parts.length;
const srcOfMe=()=>{const p=myPart();return p&&p.type==='fin'?'財務單位':p&&p.type==='law'?'法務單位':'內部'};
function now(){const d=new Date(),p=n=>String(n).padStart(2,'0');return TODAY+' '+p(d.getHours())+':'+p(d.getMinutes())}
function log(t){R.log.push({at:now(),t})}
function basicHtml(){
 const ed=(isDraft()&&isOwner())||canPartialEdit(),pe=canPartialEdit(),ep=ed;
 const row=(l,v,req)=>`<div class="demand-row"><span class="label${req?' req':''}">${l}</span>${v}</div>`;
 const st=v=>`<div class="demand-static">${esc(v)}</div>`;
 return`<section class="panel"><h2><span>合約基本資料</span><small>審閱單號：${esc(R.no)}　${isDraft()?'建立日期：'+(R.created==='—'?'發送審閱後由系統回寫':esc(R.created)):'建立日期：'+esc(R.created)+(isClosed()?'　結案日期：'+esc(R.closed):caseData.aborted?'　終止日期：'+esc(caseData.abortedAt):'')}</small></h2><div class="panel-body">`+
 row('合約負責人',st(R.owner),ed)+row('所屬單位',st(ownerUnit()),ed)+
 row('我方簽約公司',ed?`<select class="control" data-bind="company">${accountCompanies().map(c=>`<option value="${esc(c)}"${R.company===c?' selected':''}>${esc(c)}</option>`).join('')}</select>`:st(R.company),ed)+
 row('案件名稱',ep?`<input class="control" data-bind="name" value="${esc(R.name)}" placeholder="例：大和物流倉儲與配送服務合約">`:st(R.name),ep)+
 row('對方簽約公司',ed?`<input class="control" data-bind="partner" value="${esc(R.partner)}" placeholder="請輸入對方簽約公司">`:st(R.partner),ed)+
 row('合約說明',ep?`<textarea class="control rv-description" data-bind="description" rows="3" placeholder="請簡述合約內容及目的">${esc(R.description)}</textarea>`:st(R.description),ep)+
 (caseData.saved?row('案件狀態',st(caseStatus())):'')+(caseData.aborted?row('終止原因',st(caseData.abortReason)):'')+
 (!isDraft()&&isOwner()&&!isEnded()&&view==='case'?`<p class="rv-sidehead">${pe?'※ 目前沒有審閱中的輪次，可修改基本資料（例如更正公司名稱），儲存後會寫入歷程紀錄。':'※ 審閱中不能修改基本資料；停止審閱或審閱完成後才可修改。'}</p>`:'')+
 `</div></section>`}
function opHtml(o){return`<div class="rv-op ${srcCls(o.src)}"><div class="rv-op-head"><span class="rv-src">${esc(o.src)}</span><b>${esc(o.who)}</b>${o.decision?`<span class="rv-decision ${o.decision}">${o.decision==='agree'?'無異議':'提出意見'}</span>`:''}<time class="rv-meta">${esc(o.at)}</time></div><p>${esc(o.text)}</p></div>`}
function priorClauseOpinions(c){const old=latestSent()?.data.clauses.find(item=>item.id===c.id);const opinions=old?.ops.filter(o=>o.round===latestSent().number)||[];return opinions.length?`<details class="rv-hist"><summary>上一輪審閱意見（${opinions.length}）</summary>${opinions.map(opHtml).join('')}</details>`:'';}
function clauseEditHtml(c,i){return`<div class="rv-erow"><div class="rv-enum">${i+1}</div><div class="rv-ebody"><input class="control" data-ci="${i}" data-f="title" value="${esc(c.title)}" placeholder="條文標題（例：第 3 條　服務費用與付款）"><textarea class="control" data-ci="${i}" data-f="text" placeholder="請貼上條文內容（原文）">${esc(c.text)}</textarea>${R.language==='foreign'?`<textarea class="control" data-ci="${i}" data-f="zh" placeholder="中譯（選填）">${esc(c.zh)}</textarea>`:''}${priorClauseOpinions(c)}</div><button class="rv-link danger" type="button" data-act="delc" data-i="${i}">刪除</button></div>`}
function stancesHtml(c){
 const agreed=R.parts.filter(p=>stOf(c,p)==='agree').length;
 return `<details class="rv-stance-detail"><summary>審閱人員表態（${agreed}／${R.parts.length} 已同意）</summary><table class="rv-stance-table"><tbody>${R.parts.map(p=>{const v=stOf(c,p);return `<tr><td>${esc(p.name)}</td><td class="rv-stance-${v||'none'}">${v==='agree'?'無異議':v==='opinion'?'有意見':'待表態'}</td></tr>`}).join('')}</tbody></table></details>`;
}
function clauseStatus(c){
 if(lockedC(c))return '已確認';
 const hasOpinion=R.parts.some(p=>stOf(c,p)==='opinion');
 if(hasOpinion)return c.state&&c.state!=='內部檢視OK'?c.state:'有待確認事項';
 return c.state&&c.state!=='內部檢視OK'?c.state:R.parts.some(p=>stOf(c,p)==='agree')?'審閱中':'待審閱';
}
function documentClauseHtml(c,i){
 const active=i===selectedClause;
 return `<article id="rv-doc-clause-${i}" class="rv-doc-clause${active?' active':''}"><div class="rv-doc-clause-head"><button type="button" class="rv-doc-title" data-act="pickclause" data-i="${i}"${active?' aria-current="true"':''}>${esc(c.title)}</button></div><div class="rv-doc-text">${esc(c.text)}</div>${R.language==='foreign'&&c.zh?`<div class="rv-doc-translation"><span>中文譯文</span><div>${esc(c.zh)}</div></div>`:''}</article>`;
}
function discussionHtml(c,i){
 const cur=c.ops.filter(o=>o.round===R.round),prev=c.ops.filter(o=>o.round<R.round);
 const lk=lockedC(c),my=myPart(),mySt=my?stOf(c,my):'',canOwner=isReview()&&isOwner()&&!my,canPart=isReview()&&my&&reviewResult(R,my)==='none'&&!lk&&mySt!=='agree';
 let h=`<div class="rv-discussion-title"><h3>${esc(c.title)}</h3><span class="rv-cstate ${lk?'s-lock':sCls(c.state)}">${esc(clauseStatus(c))}</span></div>`;
 if(canPart){
  h+=`<div class="rv-response-form"><fieldset class="rv-response-choices"><legend>我的審閱結果</legend><label><input type="radio" name="response-${i}" data-response="${i}" value="agree"${mySt==='opinion'?' disabled':''}> 無異議</label><label><input type="radio" name="response-${i}" data-response="${i}" value="opinion"${mySt==='opinion'?' checked':''}> 提出意見</label></fieldset><textarea class="control" data-response-text="${i}" placeholder="${mySt==='opinion'?'請輸入意見內容':'請輸入意見（無異議可留白）'}"></textarea><div class="rv-response-actions"><button class="btn primary compact" type="button" data-act="submitreview" data-i="${i}">確認送出</button></div>${mySt==='opinion'?'<p class="rv-response-note">已提出意見，待負責人修訂並發送下一輪後可再次確認。</p>':''}</div>`;
 }else if(my&&isReview()&&mySt==='agree'){
  h+='<div class="rv-my-result">您的審閱結果：無異議</div>';
 }
 if(canOwner){
  h+=`<div class="rv-opform rv-owner-response"><div class="rv-opsrc"><label>來源 <select class="control" data-osrc="${i}"><option>對方公司回覆</option><option>內部確認</option></select></label><label>條文狀態 <select class="control rv-cstate-sel" data-ost="${i}"><option value="">（不變更）</option>${STATES.map(s=>`<option>${s}</option>`).join('')}</select></label></div><textarea class="control" data-otext="${i}" placeholder="登錄對方公司回覆或內部意見"></textarea><button class="btn primary compact" type="button" data-act="addop" data-i="${i}">新增意見</button></div>`;
 }
 h+=`<div class="rv-section-heading rv-round-heading"><h3>本輪次審閱意見</h3><span class="rv-round-current">第 ${R.round} 輪</span></div>`;
 h+=cur.length?cur.map(opHtml).join(''):'<p class="rv-comment-empty">本輪尚無意見</p>';
 if(prev.length)h+=`<details class="rv-hist"><summary>歷次審閱意見（${prev.length}）</summary>${[...new Set(prev.map(o=>o.round))].reverse().map(r=>`<div class="rv-round">第 ${r} 輪</div>`+prev.filter(o=>o.round===r).map(opHtml).join('')).join('')}</details>`;
 h+=stancesHtml(c);
 if(c.roundHistory?.length)h+=`<details class="rv-hist"><summary>歷次條文與表態紀錄（${c.roundHistory.length}）</summary>${[...c.roundHistory].reverse().map(item=>`<div class="rv-history-revision"><b>第 ${item.round} 輪・V${item.version}</b><p>${esc(item.text)}</p>${R.language==='foreign'&&item.zh?`<p>中譯：${esc(item.zh)}</p>`:''}<ul>${Object.entries(item.stances).map(([name,result])=>`<li>${esc(name)}：${result==='agree'?'無異議':result==='opinion'?'提出意見':'待表態'}</li>`).join('')}</ul></div>`).join('')}</details>`;
 if(lk&&isReview())h+='<p class="rv-lockmsg">全員同意，條文已鎖定。</p>';
 return h;
}
function readerHtml(){
 const i=selectedClause,c=R.clauses[i];
 return `<div class="rv-reader"><aside class="rv-contents"><h3>條文目錄</h3><nav aria-label="條文目錄">${R.clauses.map((item,j)=>`<button type="button" data-act="pickclause" data-i="${j}"${j===i?' class="active" aria-current="true"':''}><span>${esc(item.title)}</span><i class="${lockedC(item)?'done':'waiting'}" title="${esc(clauseStatus(item))}" aria-hidden="true"></i></button>`).join('')}</nav></aside><div class="rv-paper-scroll" id="rvPaperScroll"><div class="rv-paper"><h3>${esc(R.name)}</h3><p class="rv-paper-caption">${R.language==='foreign'?'外文合約':'中文合約'} · V${activeRecord?.number||R.round} · 第 ${R.round} 輪審閱</p>${R.clauses.map(documentClauseHtml).join('')}</div></div><aside class="rv-reader-discussion"><div class="rv-reader-heading"><h3>審閱意見</h3><span>${i+1}／${R.clauses.length}</span></div>${c?discussionHtml(c,i):''}</aside></div>`;
}
function matrixHtml(){
 const total=R.clauses.length,done=lockedN(),pending=total-done;
 const states={agree:['✓','無異議'],opinion:['!','有意見'],none:['◷','待表態']};
 const headings=R.parts.map(p=>`<th scope="col">${esc(shortN(p))}</th>`).join('');
 const rows=R.clauses.map((c,i)=>`<tr><th scope="row"><button type="button" class="rv-link" data-act="pickclause" data-i="${i}">${esc(c.title)}</button></th>${R.parts.map(p=>{const key=stOf(c,p)||'none',state=states[key];return `<td><span class="rv-matrix-status ${key}" title="${state[1]}" aria-label="${state[1]}">${state[0]}</span></td>`}).join('')}<td><span class="rv-cstate ${lockedC(c)?'s-lock':sCls(c.state)}">${esc(clauseStatus(c))}</span></td></tr>`).join('');
 return `<div class="rv-matrix-area"><div class="rv-matrix-stats"><div>合約條文<strong>${total}</strong></div><div>已確認<strong class="confirmed">${done}</strong></div><div>待處理<strong>${pending}</strong></div></div><div class="rv-matrix-bar" aria-label="已確認 ${done} 則，共 ${total} 則"><span style="width:${total?100*done/total:0}%"></span></div><div class="rv-progress-scroll"><table class="rv-matrix"><thead><tr><th scope="col">條文</th>${headings}<th scope="col">審閱狀態</th></tr></thead><tbody>${rows}</tbody></table></div><div class="rv-matrix-legend">${Object.entries(states).map(([key,s])=>`<span><span class="rv-matrix-status ${key}">${s[0]}</span> ${s[1]}</span>`).join('')}</div>${routeHtml()}</div>`;
}
function clausesHtml(){
 const ed=isDraft()&&isOwner();
 if(ed)return `<section class="panel"><h2><span>合約條文檢視表</span><small>${activeRecord.number>1?'依前一輪條文修訂':'請逐條貼上需審閱的條文'}</small></h2><div class="panel-body rv-pad"><fieldset class="rv-language"><legend>合約語言</legend><label><input type="radio" name="contractLanguage" value="zh"${R.language==='zh'?' checked':''}> 中文合約</label><label><input type="radio" name="contractLanguage" value="foreign"${R.language==='foreign'?' checked':''}> 外文合約</label></fieldset><p class="rv-note">※ ${activeRecord.number>1?'請確認並修訂前一輪條文':'請依合約順序貼上各條文'}${R.language==='foreign'?'，外文原文可附中文譯文':''}。條文狀態於審閱過程中由各單位標示。</p>${R.clauses.map(clauseEditHtml).join('')}<div class="rv-addbar"><button class="btn" type="button" data-act="addc">＋ 新增條文</button></div></div></section>`;
 return `<section class="panel rv-workspace" id="reviewWorkspace"><h2><span>合約條文審閱</span><small>已確認 ${lockedN()}／${R.clauses.length} 則條文</small></h2><div class="rv-workspace-nav"><div role="tablist" aria-label="合約審閱檢視"><button type="button" role="tab" aria-selected="${reviewTab==='reader'}" class="${reviewTab==='reader'?'active':''}" data-act="reviewtab" data-tab="reader">條文審閱</button><button type="button" role="tab" aria-selected="${reviewTab==='matrix'}" class="${reviewTab==='matrix'?'active':''}" data-act="reviewtab" data-tab="matrix">審閱總覽</button></div><button class="history-link" type="button" data-act="history">審閱歷程</button></div>${reviewTab==='reader'?readerHtml():matrixHtml()}</section>`;
}
function partsHtml(){
 const draft=isDraft(),canAdd=isOwner()&&!isEnded();
 let h=`<section class="panel rv-parts"><h2><span>審閱單位與人員</span><small>${draft?'財務單位、法務單位固定審閱，其他由負責人設定':'共 '+R.parts.length+' 位'}</small></h2><p class="rv-sidehead">※ 財務單位、法務單位為固定審閱單位，每案皆須回覆。<br>※ 其他審閱人員由負責人設定，可選部門主管或員工。</p><table class="rv-part"><thead><tr><th>審閱單位／人員</th><th>類型</th>${canAdd&&draft?'<th>操作</th>':''}</tr></thead><tbody>`;
 h+=R.parts.map((p,i)=>{const fx=p.type==='fin'||p.type==='law',tag=fx?'固定審閱單位':p.type==='dept'?'部門主管':'員工';
  return`<tr><td>${esc(p.name)}${p.unit&&!fx?`<small>${esc(p.unit)}</small>`:''}${p.name===me?'<small>（我）</small>':''}</td><td>${tag}</td>${canAdd&&draft?`<td>${fx?'<span class="rv-lock">必填</span>':`<button class="rv-link danger" type="button" data-act="delp" data-i="${i}">移除</button>`}</td>`:''}</tr>`}).join('');
 h+='</tbody></table>';
 if(canAdd)h+=`<div class="rv-add"><select class="control" id="addType"><option value="dept">部門主管</option><option value="emp">員工</option></select><select class="control" id="addTarget"></select><button class="btn compact" type="button" data-act="addp">加入</button></div>`;
 return h+'</section>'}
function routeHtml(){
 if(isDraft())return'';
 const rows=R.parts.map(p=>{
  const fixed=p.type==='fin'||p.type==='law',r=RESP[p.resp];
  const person=fixed?(p.by||'單位成員（任一人回覆）'):p.unit;
  const agreed=R.clauses.filter(c=>stOf(c,p)==='agree').length;
  return `<tr><td><b>${esc(p.name)}</b><small>${esc(person)}</small></td><td>${agreed}／${R.clauses.length}</td><td><span class="rv-resp ${r[1]}">${r[0]}</span></td><td>${esc(p.at||'—')}</td></tr>`;
 }).join('');
 return `<section class="panel rv-parts rv-progress-panel"><h2><span>審閱進度 <small class="rv-progress-sub">第 ${R.round} 輪　已確認 ${okCount()}／${R.parts.length}</small></span><button class="history-link" type="button" data-act="history">歷程紀錄</button></h2><div class="rv-progress-scroll"><table class="rv-part rv-progress-table"><thead><tr><th>審閱單位／人員</th><th>同意進度</th><th>狀態</th><th>最後回覆時間</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
}
function histModal(){return`<div class="audit-backdrop" data-act="closehist"></div><section class="audit-dialog"><header><h2>審閱歷程紀錄（系統紀錄）</h2><button class="audit-close" type="button" data-act="closehist">×</button></header><div class="audit-content">${R.log.length?[...R.log].reverse().map(l=>`<div class="history-row"><time>${esc(l.at)}</time><div>${esc(l.t)}</div></div>`).join(''):'<p class="rv-empty">尚無紀錄</p>'}</div></section>`}
function bannerHtml(){
 if(view==='case'&&!caseData.saved)return `<div class="rv-banner draft"><b>請先儲存基本資料</b>　填寫合約基本資料並按上方「儲存基本資料」後，才能新增審閱輪次、上傳合約檔案與貼上條文。</div>`;
 if(view==='case'&&caseData.aborted)return `<div class="rv-banner draft"><b>案件已終止審閱</b>　負責人已於 ${esc(caseData.abortedAt)} 終止審閱；案件只能查看，不能再新增輪次或結案。<br>終止原因：${esc(caseData.abortReason)}</div>`;
 if(view==='case')return '';
 if(view==='draftRound')return `<div class="rv-banner draft"><b>V${activeRecord.number} 審閱草稿</b>　請確認合約檔案、審閱人員及條文內容後發送。</div>`;
 const s=roundSummary(activeRecord);
 if(activeRecord.stopped)return `<div class="rv-banner draft"><b>V${activeRecord.number} 已停止審閱</b>　負責人已於 ${esc(activeRecord.stoppedAt)} 停止審閱；已送出的意見保留，不能再審閱此輪。</div>`;
 if(activeRecord.completedAt)return `<div class="rv-banner done"><b>V${activeRecord.number} ${roundStatus(activeRecord)[0]}</b>　${s.opinions} 位有意見，${s.ok} 位無異議。${isOwner()&&s.opinions?'請返回案件，新增下一輪並修訂相關條文。':''}</div>`;
 if(activeRecord!==latestSent()||isEnded())return `<div class="rv-banner done"><b>V${activeRecord.number} 審閱紀錄</b>　唯讀查看。</div>`;
 if(myPart()&&reviewResult(R,myPart())!=='none')return `<div class="rv-banner done"><b>您已完成本輪審閱</b>　等待其他審閱人員完成。</div>`;
 return `<div class="rv-banner"><b>V${activeRecord.number} 審閱中</b>　審閱進度 ${s.done}／${s.total}${myPart()?'，請逐條確認無異議或提出意見。':''}</div>`;
}
function toolbarHtml(){
 const back='<a class="btn" href="list.html">← 返回列表</a>',pr='<button class="btn tool-action" type="button" data-act="print">列印</button>';
 if(view==='case'){
  const abortBtn=caseData.saved?'<button class="btn danger" type="button" data-act="abort">終止審閱</button>':'';
  if(caseData.status==='草稿'&&isOwner()&&!isEnded())return back+'<button class="btn primary" type="button" data-act="save">儲存基本資料</button>'+abortBtn;
  if(isOwner()&&!isEnded())return back+(canPartialEdit()?'<button class="btn" type="button" data-act="save">儲存基本資料</button>':'')+abortBtn+`<button class="btn success" type="button" data-act="close"${roundStatus(lastRecord())[0]==='審閱完成－無異議'?'':' disabled title="最後一輪須為「審閱完成－無異議」才可結案"'}>結案</button>`;
  return back;
 }
 const caseBack='<button class="btn" type="button" data-act="backcase">← 返回案件</button>';
 if(view==='draftRound')return caseBack+'<button class="btn" type="button" data-act="save">儲存草稿</button><button class="btn primary" type="button" data-act="send">發送審閱</button><button class="btn danger" type="button" data-act="delround">刪除輪次草稿</button>';
 const p=myPart();
 return caseBack+(isReview()&&p&&reviewResult(R,p)==='none'?'<button class="btn primary" type="button" data-act="ok">全部無異議</button>':'')+pr;
}
function printHtml(){return`<div class="print-header"><h1>${esc(R.company)}</h1><h2>合約審閱確認與紀錄</h2></div><table class="print-table"><caption>一、案件資訊　審閱單號：${esc(R.no)}</caption><tbody><tr><th>案件名稱</th><td colspan="3">${esc(R.name)}</td></tr><tr><th>對方簽約公司</th><td>${esc(R.partner)}</td><th>合約負責人／單位</th><td>${esc(R.owner)}／${esc(ownerUnit())}</td></tr><tr><th>我方簽約公司</th><td colspan="3">${esc(R.company)}</td></tr><tr><th>合約說明</th><td colspan="3">${esc(R.description)}</td></tr><tr><th>合約檔案</th><td colspan="3">${esc(currentContractFile()?.name||'—')}</td></tr><tr><th>狀態</th><td>${esc(R.status)}（第 ${R.round} 輪）</td><th>建立／結案日期</th><td>${esc(R.created)}／${esc(R.closed)}</td></tr></tbody></table><table class="print-table"><caption>二、審閱單位與人員</caption><thead><tr><th>單位／人員</th><th>本輪回覆</th></tr></thead><tbody>${R.parts.map(p=>`<tr><td>${esc(p.name)}</td><td>${RESP[p.resp][0]}</td></tr>`).join('')}</tbody></table><table class="print-table"><caption>三、條文與意見</caption><thead><tr><th style="width:22%">條文</th><th>內容與意見</th></tr></thead><tbody>${R.clauses.map((c,i)=>`<tr><td>${i+1}. ${esc(c.title)}<br>${esc(c.state)}</td><td>${esc(c.text)}${R.language==='foreign'&&c.zh?'<br>中譯：'+esc(c.zh):''}${c.ops.map(o=>`<br>［第 ${o.round} 輪／${esc(o.src)}］${esc(o.who)}：${esc(o.text)}`).join('')}</td></tr>`).join('')}</tbody></table>`}
function fillTargets(){const t=$('#addType');if(!t)return;const f=()=>{$('#addTarget').innerHTML=t.value==='dept'?DEPTS.map(d=>`<option value="${esc(d.boss)}|${esc(d.unit)} 主管">${esc(d.unit)}（${esc(d.boss)}）</option>`).join(''):EMPS.map(e=>`<option value="${esc(e.n)}|${esc(e.u)}">${esc(e.n)}　${esc(e.u)}</option>`).join('')};t.onchange=f;f()}
function render(){
 markRoundComplete(latestSent());
 const previousPaperScroll=$('#rvPaperScroll')?.scrollTop||0;
 $('#toolbar').innerHTML=toolbarHtml();$('#banner').innerHTML=bannerHtml();$('#routeCol').innerHTML='';
 $('#crumb').innerHTML='<a href="../overview.html">總覽</a>　›　表單申請／簽核　›　行政相關表單　›　<a href="list.html">合約審閱管理</a>　›　'+(view==='draftRound'?'<a href="javascript:void(0)" data-act="backcase">合約審閱內容</a>　›　新增合約審閱輪次':'合約審閱內容');
 if(view==='case')$('#mainCol').innerHTML=basicHtml()+roundsHtml();
 else $('#mainCol').innerHTML=`<div class="rv-round-title"><h1>${esc(R.name)} <span>V${activeRecord.number}</span></h1>${activeRecord.sentAt?`<small>送出：${esc(activeRecord.sentAt)}　${activeRecord.stopped?'停止：'+esc(activeRecord.stoppedAt):'完成：'+esc(activeRecord.completedAt||'—')}</small>`:''}</div>`+roundFileHtml()+(view==='draftRound'?partsHtml():'')+clausesHtml();
 $('#histModal').innerHTML=histModal();$('#printSheet').innerHTML=printHtml();fillTargets();
 const paper=$('#rvPaperScroll');if(paper)paper.scrollTop=previousPaperScroll;
}
document.addEventListener('input',e=>{
 const t=e.target;if(!isOwner())return;
 if(t.dataset.bind){if(isDraft()||canPartialEdit())R[t.dataset.bind]=t.value;return}
 if(!isDraft())return;
 if(t.dataset.ci!==undefined&&t.dataset.f)R.clauses[+t.dataset.ci][t.dataset.f]=t.value;
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.response!==undefined){const field=$(`[data-response-text="${t.dataset.response}"]`);if(field){field.placeholder=t.value==='opinion'?'請輸入意見內容':'補充意見（選填）';field.setAttribute('aria-required',String(t.value==='opinion'));}return;}
 if(t.name==='contractLanguage'&&view==='draftRound'&&isOwner()){R.language=t.value;render();return;}
 if(t.id==='contractFileInput'&&view==='draftRound'&&isOwner()&&t.files[0]){activeRecord.file=makeFile(t.files[0]);render();return;}
});
function validateBasic(data){
 if(!data.name.trim())return '請輸入案件名稱。';
 if(!accountCompanies().includes(data.company))return '請選擇我方簽約公司。';
 if(!data.partner.trim())return '請輸入對方簽約公司。';
 if(!data.description.trim())return '請填寫合約說明。';
 return '';
}
function validate(){
 const error=validateBasic(R);if(error)return error;
 if(!activeRecord?.file)return '請檢附本輪需審閱的合約檔案。';
 if(!R.clauses.length||R.clauses.some(c=>!c.title.trim()||!c.text.trim()))return '請至少新增一則條文，且每則皆須填寫「條文標題」與「條文內容」。';
 return '';
}
const act={
 backcase(){openCase();render()},
 openround(b){const record=roundRecords.find(r=>r.number===Number(b.dataset.round));if(record){openRound(record);render();}},
 addround(){
  if(!isOwner()||isEnded())return;
  if(!caseData.saved){alert('請先儲存基本資料，再新增審閱輪次。');return;}
  const existing=draftRecord();if(existing){openRound(existing);render();return;}
  if(roundRecords.some(r=>r.sentAt&&!r.completedAt&&!r.stopped)){alert('尚有審閱中的資料，無法新增輪次。');return;}
  const error=validateBasic(caseData);if(error){alert(error);return;}
  const previous=latestSent(),number=previous?previous.number+1:1;
  const data=copyData(previous?previous.data:caseData);
  data.status='草稿';data.round=number;
  if(previous){data.clauses=data.clauses.map(c=>({id:c.id,title:c.title,text:c.text,zh:c.zh,state:'',ops:[],st:{}}));data.parts.forEach(p=>{p.resp='none';p.at='';});}
  const record={number,data,file:previous?.file||null,sentAt:'',completedAt:''};
  roundRecords.push(record);openRound(record);render();
 },
 delrow(b){const r=roundRecords.find(x=>x.number===Number(b.dataset.round));if(!r||r.sentAt||!isOwner())return;if(!confirm('確定刪除 V'+r.number+' 草稿？刪除後無法復原。'))return;roundRecords.splice(roundRecords.indexOf(r),1);render()},
 stoprow(b){const r=roundRecords.find(x=>x.number===Number(b.dataset.round));if(!r||!r.sentAt||r.completedAt||r.stopped||!isOwner())return;if(!confirm('確定停止 V'+r.number+' 審閱？\n停止後審閱人員不能再審閱此輪，已送出的意見會保留；之後可新增輪次。'))return;r.stopped=true;r.stoppedAt=nowSeconds();const e={at:now(),t:'停止 V'+r.number+' 審閱　'+me};r.data.log.push(e);if(r.data!==caseData)caseData.log.push(e);render()},
 delround(){
  if(view!=='draftRound'||!isOwner()||!confirm('確定刪除本輪草稿？'))return;
  roundRecords.splice(roundRecords.indexOf(activeRecord),1);openCase();render();
 },
 reviewtab(b){reviewTab=b.dataset.tab;render();if(reviewTab==='reader')scrollToClause()},
 pickclause(b){selectedClause=Number(b.dataset.i);reviewTab='reader';render();scrollToClause();},
 removefile(){if(view!=='draftRound'||!isOwner())return;activeRecord.file=null;render()},
 addc(){R.clauses.push({id:'clause-'+(++clauseSequence),title:'',text:'',zh:'',state:'',ops:[]});render()},
 delc(b){if(R.clauses.length<2){alert('至少須保留一則條文。');return}R.clauses.splice(+b.dataset.i,1);render()},
 addp(){const [n,u]=$('#addTarget').value.split('|');if(R.parts.some(p=>p.name===n)){alert('此審閱人員已在名單中。');return}R.parts.push({type:$('#addType').value,name:n,unit:u,resp:'none'});render()},
 delp(b){R.parts.splice(+b.dataset.i,1);render()},
 save(){if(view==='case'&&!isDraft()){if(!canPartialEdit())return;const error=validateBasic(R);if(error){alert(error);return}const changed=[];[['company','我方簽約公司'],['name','案件名稱'],['partner','對方簽約公司'],['description','合約說明']].forEach(([k,l])=>{if(R[k]!==basicBase[k])changed.push(l)});if(!changed.length){alert('基本資料沒有異動。');return}roundRecords.forEach(r=>{['company','name','partner','description'].forEach(k=>{r.data[k]=R[k]})});basicBase={company:R.company,name:R.name,partner:R.partner,description:R.description};log('修改基本資料（'+changed.join('、')+'）　'+me);render();alert('基本資料已儲存。');return}
  if(view==='case'){const error=validateBasic(R);if(error){alert(error);return}caseData.saved=true;if(R.created==='—')R.created=TODAY;render();alert(roundRecords.length?'基本資料已儲存。':'基本資料已儲存。請按「＋新增輪次」，建立 V1 並上傳合約檔案、貼上條文、設定審閱人員。');return}
 if(!R.name.trim()){alert('請輸入案件名稱。');return}if(R.created==='—')R.created=TODAY;const result=view==='case'?'基本資料已儲存。':'輪次草稿已儲存。';openCase();render();alert(result)},
 send(){
  if(view!=='draftRound'||!isOwner())return;
  const error=validate();if(error){alert(error);return;}
  const previous=latestSent();
  if(previous&&!previous.completedAt&&!previous.stopped){alert('尚有審閱中的資料，無法發送本輪。');return;}
  if(!confirm(`確定發送 V${activeRecord.number} 審閱？將通知 ${R.parts.length} 位審閱人員。`))return;
  const number=activeRecord.number;
  R.no=R.no==='尚未產生單號'?'CBS-GRV-2026-00008':R.no;R.created=R.created==='—'?TODAY:R.created;R.status='審閱中';R.round=number;
  R.clauses.forEach(c=>{
   const prior=previous?.data.clauses.find(old=>old.id===c.id);
   const unchanged=prior&&prior.title===c.title&&prior.text===c.text&&prior.zh===c.zh;
   const agreed=unchanged&&previous.data.parts.every(p=>(prior.st||{})[p.name]==='agree');
   c.st=agreed?Object.fromEntries(R.parts.filter(p=>(prior.st||{})[p.name]==='agree').map(p=>[p.name,'agree'])):{};
  });
  R.parts.forEach(p=>{p.at='';p.resp=respOf(R,p);});
  activeRecord.sentAt=nowSeconds();activeRecord.data=R;caseData=R;
  log('發送 V'+number+' 審閱，共 '+R.parts.length+' 位審閱人員');
  markRoundComplete(activeRecord);
  alert('已發送本輪審閱。');openCase();render();
 },
 addop(b){
  const i=+b.dataset.i,c=R.clauses[i];
  if(!isReview()||!isOwner()||myPart())return;
  const txt=$(`[data-otext="${i}"]`).value.trim();if(!txt){alert('請輸入意見內容。');return}
  const st=$(`[data-ost="${i}"]`).value,sel=$(`[data-osrc="${i}"]`);
  const src=sel.value==='對方公司回覆'?'對方公司回覆':'內部',who=src==='對方公司回覆'?'對方公司（由 '+me.replace(/ \(.*/,'')+' 登錄）':me;
  c.ops.push(op(R.round,src,who,now(),txt));if(st)c.state=st;
  log((src==='對方公司回覆'?'登錄對方公司回覆':me+' 提出意見')+'（'+c.title+'）');render();
 },
 submitreview(b){
  const i=+b.dataset.i,c=R.clauses[i],p=myPart();
  if(!isReview()||!p||reviewResult(R,p)!=='none'||lockedC(c)||stOf(c,p)==='agree')return;
  const choice=$(`input[name="response-${i}"]:checked`)?.value;
  if(!choice){alert('請選擇「無異議」或「提出意見」。');return;}
  if(stOf(c,p)==='opinion'&&choice==='agree'){alert('請待負責人修訂並發送下一輪後再確認。');return;}
  const text=$(`[data-response-text="${i}"]`).value.trim();
  if(choice==='opinion'&&!text){alert('請輸入意見內容。');return;}
  const label=choice==='agree'?'無異議':'提出意見';
  if(!confirm('確定送出本條文審閱結果「'+label+'」？'))return;
  const entry=op(R.round,srcOfMe(),me,now(),text||label);entry.decision=choice;
  c.ops.push(entry);c.st=c.st||{};c.st[p.name]=choice;p.at=entry.at;sync();
  log(p.name+' '+label+'（'+c.title+'）'+(lockedC(c)?'，該條文已鎖定':''));
  render();
 },
 ok(){const p=myPart();if(R.clauses.some(c=>stOf(c,p)==='opinion')){alert('您對部分條文已提出意見，無法「全部無異議」。\n請待負責人修訂並發送下一輪後再逐條表態，其餘條文可逐條選擇「無異議」。');return}if(!confirm('對所有尚未表態的條文表示同意？全員同意的條文將鎖定。'))return;R.clauses.forEach(c=>{if(!lockedC(c)&&stOf(c,p)!=='agree'){c.st=c.st||{};c.st[p.name]='agree';const entry=op(R.round,srcOfMe(),me,now(),'無異議');entry.decision='agree';c.ops.push(entry);}});p.at=now();sync();log(p.name+' 全部同意');render()},
 abort(){
  if(!isOwner()||isEnded()||!caseData.saved)return;
  askAbortReason(caseData.partner,caseData.name,reason=>{
   const at=nowSeconds();roundRecords.forEach(r=>{if(r.sentAt&&!r.completedAt&&!r.stopped){r.stopped=true;r.stoppedAt=at}});
   for(let i=roundRecords.length-1;i>=0;i--)if(!roundRecords[i].sentAt)roundRecords.splice(i,1);
   caseData.aborted=true;caseData.abortedAt=TODAY;caseData.abortReason=reason;openCase();log('終止審閱（原因：'+reason+'）　'+me);render();
  });
 },
 close(){
  if(!isOwner()||isEnded())return;
  if(roundStatus(lastRecord())[0]!=='審閱完成－無異議'){alert('最後一輪須為「審閱完成－無異議」才可結案。');return;}
  if(!confirm('確定結案？結案後不可新增輪次。'))return;
  caseData.status='已結案';caseData.closed=TODAY;openCase();log('結案　'+me);render();
 },
 history(){$('#histModal').hidden=false},closehist(){$('#histModal').hidden=true},
 print(){window.print()}};
function scrollToClause(){const paper=$('#rvPaperScroll'),clause=$('#rv-doc-clause-'+selectedClause);if(paper&&clause){paper.scrollTop+=clause.getBoundingClientRect().top-paper.getBoundingClientRect().top-16;}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&act[b.dataset.act])act[b.dataset.act](b)});
render();
