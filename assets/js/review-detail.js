const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const me='陳庭瑋 (T037)',TODAY='2026/12/18';
const STATES=['內部檢視OK','需法務審閱','需內部討論','需詢問對方'];
const DEPTS=[{unit:'代標代購事業本部／代購部',boss:'羅弘奕 (B019)'},{unit:'代標代購事業本部／訂單服務課',boss:'黃少佑 (B136)'},{unit:'代標代購事業本部／客服部',boss:'林家筠 (T038)'}];
const EMPS=[{n:'陳庭瑋 (T037)',u:'人事總務課'},{n:'王曉明 (T021)',u:'客服部'},{n:'林家筠 (T038)',u:'客服部'},{n:'黃少佑 (B136)',u:'訂單服務課'},{n:'羅弘奕 (B019)',u:'代購部'}];
const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sCls=s=>({'內部檢視OK':'s-ok','需法務審閱':'s-law','需內部討論':'s-talk','需詢問對方':'s-ask'}[s]||'');
const srcCls=s=>s==='對方公司回覆'?'src-opp':s==='法務單位'?'src-law':s==='財務單位'?'src-fin':'';
const RESP={none:['尚未回覆','r-none'],opinion:['已提出意見','r-opinion'],ok:['確認無誤','r-ok']};
const MODES={new:'新增（草稿）',edit:'修改草稿',owner:'審閱中－負責人',ownerReady:'審閱中－負責人（全員已確認，可結案）',part:'審閱中－參與者（待我回覆）',partOp:'審閱中－參與者（已提出意見）',partOk:'審閱中－參與者（已確認無誤）',closed:'已結案'};
const q=new URLSearchParams(location.search);let mode=MODES[q.get('mode')]?q.get('mode'):'new';
$('#mode').innerHTML=Object.keys(MODES).map(k=>`<option value="${k}">${MODES[k]}</option>`).join('');$('#mode').value=mode;
$('#mode').onchange=e=>{location.search='?mode='+e.target.value};
const op=(round,src,who,at,text)=>({round,src,who,at,text});
const fixed=()=>[{type:'fin',name:'財務單位',unit:'固定參與',by:'',resp:'none'},{type:'law',name:'法務單位',unit:'固定參與',by:'',resp:'none'}];
function clauses(){return[
 {title:'第 3 條　服務費用與付款',text:'乙方應於每月 10 日前開立前月服務費用之發票，甲方應於收到發票後 60 日內以匯款方式付款。逾期未付者，每逾一日按未付金額千分之一計付遲延利息。',zh:'',state:'需內部討論',ops:[]},
 {title:'第 8 條　契約期間與解約',text:'本契約有效期間自 2027 年 1 月 1 日起至 2027 年 12 月 31 日止。任一方得於 30 日前以書面通知終止本契約，無須說明理由。',zh:'',state:'需法務審閱',ops:[]},
 {title:'第 11 條　損害賠償',text:'乙方因故意或過失致甲方受有損害者，應負賠償責任，賠償總額以最近十二個月已收取之服務費用為上限。',zh:'',state:'需詢問對方',ops:[]},
 {title:'第 15 条　秘密保持',text:'甲及び乙は、本契約の履行に関して知り得た相手方の秘密情報を、第三者に開示又は漏洩してはならない。本条の義務は、本契約終了後も3年間存続する。',zh:'甲方與乙方不得將因履行本契約而知悉之對方機密資訊，向第三人揭露或洩漏。本條義務於契約終了後仍存續三年。',state:'內部檢視OK',ops:[]}]}
function base(){return{no:q.get('no')||'CBS-GRV-2026-00006',status:'審閱中',company:'網家跨境服務股份有限公司',owner:me,name:q.get('name')||'大和物流倉儲與配送服務合約',partner:q.get('partner')||'大和物流股份有限公司',round:1,created:'2026/12/10',closed:'—',parts:fixed(),clauses:clauses(),log:[]}}
function build(m){const R=build0(m);if(R.status!=='草稿'){init(R)}return R}
function init(R){R.clauses.forEach(c=>c.st={});R.parts.forEach(p=>{R.clauses.forEach((c,i)=>{let v='';if(p.resp==='ok'||(p.only&&p.only.includes(i)))v='agree';else if(p.resp==='opinion'){const own=c.ops.some(o=>o.round===R.round&&(o.who===p.name||o.src===p.name));v=own?'opinion':(p.agreeRest?'agree':'')}if(v)c.st[p.name]=v})});R.parts.forEach(p=>p.resp=respOf(R,p))}
function respOf(R,p){const sts=R.clauses.map(c=>(c.st||{})[p.name]);return sts.includes('opinion')?'opinion':(sts.length&&sts.every(v=>v==='agree')?'ok':'none')}
function build0(m){
 const R=base();
 if(m==='new'){R.no='尚未產生單號';R.status='草稿';R.name='';R.partner='';R.created='—';R.clauses=[{title:'',text:'',zh:'',state:'',ops:[]}];return R}
 if(m==='edit'){R.no=q.get('no')||'尚未產生單號';R.status='草稿';R.created='2026/12/17';R.name=q.get('name')||'新創廣告年度廣告刊登合約';R.partner=q.get('partner')||'新創廣告股份有限公司';R.parts.push({type:'dept',name:'羅弘奕 (B019)',unit:'代購部 主管',resp:'none'});R.clauses.forEach(c=>c.state='');R.log=[{at:'2026/12/17 16:20',t:'建立草稿　'+me}];return R}
 const L=R.clauses;
 if(m==='owner'||m==='ownerReady'||m==='closed'){
  R.round=2;R.parts[0].by='蔡雅婷 (F011)';R.parts[1].by='李東海 (B125)';R.parts.push({type:'dept',name:'羅弘奕 (B019)',unit:'代購部 主管',resp:'none'},{type:'emp',name:'黃少佑 (B136)',unit:'訂單服務課',resp:'ok'});
  L[0].ops=[op(1,'財務單位','蔡雅婷 (F011)','2026/12/11 10:20','付款期限 60 日偏長，建議與對方協議縮短為 45 日。'),op(1,'對方公司回覆','對方公司（由 陳庭瑋 登錄）','2026/12/12 15:05','同意縮短為 45 日付款。'),op(2,'財務單位','蔡雅婷 (F011)','2026/12/15 09:40','改為 45 日後無意見。')];
  L[1].ops=[op(1,'法務單位','李東海 (B125)','2026/12/11 14:30','「無須說明理由」之單方終止權對我方不利，建議改為雙方皆須 60 日前通知並載明事由。'),op(1,'對方公司回覆','對方公司（由 陳庭瑋 登錄）','2026/12/12 15:08','可接受 60 日通知，但事由欄請維持彈性。'),op(2,'法務單位','李東海 (B125)','2026/12/15 11:10','事由欄建議以「重大違約」為限，請再與對方確認。')];
  L[2].ops=[op(1,'內部','黃少佑 (B136)','2026/12/11 17:02','賠償上限是否可提高為二十四個月服務費？')];
  L[0].state='內部檢視OK';L[1].state='需詢問對方';L[2].state='內部檢視OK';
  R.parts[0].resp='ok';R.parts[0].at='2026/12/15 09:40';R.parts[1].resp='opinion';R.parts[1].agreeRest=true;R.parts[1].at='2026/12/15 11:10';R.parts[2].only=[0,2,3];R.parts[2].at='2026/12/15 13:00';R.parts[3].at='2026/12/15 14:20';
  R.log=[{at:'2026/12/10 09:00',t:'建立案件　'+me},{at:'2026/12/10 09:30',t:'發送審閱（第 1 輪），共 4 位審閱單位與人員'},{at:'2026/12/11 14:30',t:'法務單位 提出意見（第 8 條）'},{at:'2026/12/12 15:05',t:'登錄對方公司回覆（第 3 條、第 8 條）'},{at:'2026/12/14 09:00',t:'開新一輪（第 2 輪）　'+me}];
  if(m!=='owner'){R.parts[1].resp='ok';R.parts[1].at='2026/12/16 09:50';R.parts[0].resp='ok';R.parts[2].resp='ok';R.parts[2].at='2026/12/16 10:10';R.log.push({at:'2026/12/16 10:30',t:'全部審閱單位與人員確認無誤（第 2 輪）'})}
  if(m==='closed'){R.status='已結案';R.closed='2026/12/16';R.log.push({at:'2026/12/16 11:00',t:'結案　'+me});R.name=q.get('name')||'永信會計師事務所財務簽證服務合約';R.partner=q.get('partner')||'永信會計師事務所'}
  return R}
 R.owner='王曉明 (T021)';R.parts[0].by='蔡雅婷 (F011)';R.parts[0].resp='ok';R.parts[0].at='2026/12/18 09:15';
 R.parts.push({type:'emp',name:me,unit:'人事總務課',resp:'none'});
 R.clauses[0].ops=[op(1,'財務單位','蔡雅婷 (F011)','2026/12/18 09:15','付款條件無意見。')];
 R.log=[{at:'2026/12/18 09:00',t:'建立案件　王曉明 (T021)'},{at:'2026/12/18 09:02',t:'發送審閱（第 1 輪），共 3 位審閱單位與人員'}];
 if(m==='partOp'){R.parts[2].resp='opinion';R.parts[2].at='2026/12/18 10:05';R.clauses[1].ops.push(op(1,'內部',me,'2026/12/18 10:05','建議確認終止後之資料返還與刪除責任。'));R.log.push({at:'2026/12/18 10:05',t:me+' 提出意見（第 8 條）'})}
 if(m==='partOk'){R.parts[2].resp='ok';R.parts[2].at='2026/12/18 10:12';R.log.push({at:'2026/12/18 10:12',t:me+' 確認無誤'})}
 return R}
let R=build(mode);
const isOwner=()=>R.owner===me,myPart=()=>R.parts.find(p=>p.name===me),isDraft=()=>R.status==='草稿',isReview=()=>R.status==='審閱中',isClosed=()=>R.status==='已結案';
const lockedC=c=>!isDraft()&&R.parts.length>0&&R.parts.every(p=>(c.st||{})[p.name]==='agree'),stOf=(c,p)=>(c.st||{})[p.name]||'',lockedN=()=>R.clauses.filter(lockedC).length;
const sync=()=>R.parts.forEach(p=>p.resp=respOf(R,p)),shortN=p=>p.name.replace(/ \(.*\)/,'');
const okCount=()=>R.parts.filter(p=>p.resp==='ok').length,allOk=()=>R.parts.length>0&&okCount()===R.parts.length;
const srcOfMe=()=>{const p=myPart();return p&&p.type==='fin'?'財務單位':p&&p.type==='law'?'法務單位':'內部'};
function now(){const d=new Date(),p=n=>String(n).padStart(2,'0');return TODAY+' '+p(d.getHours())+':'+p(d.getMinutes())}
function log(t){R.log.push({at:now(),t})}
function basicHtml(){
 const ed=isDraft()&&isOwner();
 const row=(l,v,req)=>`<div class="demand-row"><span class="label${req?' req':''}">${l}</span>${v}</div>`;
 const st=v=>`<div class="demand-static">${esc(v)}</div>`;
 return`<section class="panel"><h2><span>合約基本資料</span><small>審閱單號：${esc(R.no)}　${isDraft()?'建立日期：'+(R.created==='—'?'發送審閱後由系統回寫':esc(R.created)):'建立日期：'+esc(R.created)+(isClosed()?'　結案日期：'+esc(R.closed):'')}</small></h2><div class="panel-body">`+
 row('公司',st(R.company))+row('負責人',st(R.owner))+
 row('案件名稱',ed?`<input class="control" data-bind="name" value="${esc(R.name)}" placeholder="例：大和物流倉儲與配送服務合約">`:st(R.name),ed)+
 row('對方簽約公司',ed?`<input class="control" data-bind="partner" value="${esc(R.partner)}" placeholder="請輸入對方簽約公司">`:st(R.partner),ed)+
 (isDraft()?'':row('審閱狀態',st(R.status+'（第 '+R.round+' 輪）')))+
 `</div></section>`}
function opHtml(o){return`<div class="rv-op ${srcCls(o.src)}"><span class="rv-src">${esc(o.src)}</span><b>${esc(o.who)}</b> <span class="rv-meta">${esc(o.at)}</span><p>${esc(o.text)}</p></div>`}
function clauseEditHtml(c,i){return`<div class="rv-erow"><div class="rv-enum">${i+1}</div><div class="rv-ebody"><input class="control" data-ci="${i}" data-f="title" value="${esc(c.title)}" placeholder="條文標題（例：第 3 條　服務費用與付款）"><textarea class="control" data-ci="${i}" data-f="text" placeholder="請貼上條文內容（原文）">${esc(c.text)}</textarea><textarea class="control" data-ci="${i}" data-f="zh" placeholder="中譯（選填；原文非中文時可貼上）">${esc(c.zh)}</textarea></div><button class="rv-link danger" type="button" data-act="delc" data-i="${i}">刪除</button></div>`}
function chipsHtml(c){return`<div class="rv-stances">${R.parts.map(p=>{const v=stOf(c,p);return`<span class="rv-chip ${v||'none'}">${esc(shortN(p))}：${v==='agree'?'同意':v==='opinion'?'有意見':'待表態'}</span>`}).join('')}</div>`}
function clauseViewHtml(c,i){
 const cur=c.ops.filter(o=>o.round===R.round),prev=c.ops.filter(o=>o.round<R.round);
 const lk=lockedC(c),my=myPart(),mySt=my?stOf(c,my):'',canOwner=isReview()&&isOwner()&&!lk,canPart=isReview()&&my&&!lk&&mySt!=='agree',canOp=canOwner||canPart;
 let h=`<article class="rv-clause${lk?' locked':''}" data-ci="${i}"><header><b>${i+1}. ${esc(c.title)}</b><span class="rv-badges">${lk?'<span class="rv-cstate s-lock">已鎖定（全員同意）</span>':''}<span class="rv-cstate ${sCls(c.state)}">${esc(c.state||'尚未標示狀態')}</span></span></header><div class="rv-body">`;
 if(c.editing){h+=`<div class="rv-edit-grid rv-clause-edit"><textarea class="control" data-ci="${i}" data-f="text">${esc(c.text)}</textarea><textarea class="control" data-ci="${i}" data-f="zh" placeholder="中譯（選填）">${esc(c.zh)}</textarea><div><button class="btn primary compact" type="button" data-act="savec" data-i="${i}">儲存條文</button> <button class="btn compact" type="button" data-act="cancelc" data-i="${i}">取消</button></div></div>`}
 else{h+=`<p class="rv-label">條文內容${canOwner?` <button class="rv-link" type="button" data-act="editc" data-i="${i}">修改條文</button>`:''}</p><div class="rv-text">${esc(c.text)}</div>`+(c.zh?`<details class="rv-zh" open><summary>中譯</summary><div class="rv-text">${esc(c.zh)}</div></details>`:'')}
 if(!isDraft())h+=chipsHtml(c);
 if(lk&&isReview())h+='<p class="rv-lockmsg">此條文所有審閱單位與人員皆已同意，已鎖定不可修改。</p>';
 if(prev.length)h+=`<details class="rv-hist"><summary>前幾輪意見（${prev.length}）</summary>${[...new Set(prev.map(o=>o.round))].map(r=>`<div class="rv-round">第 ${r} 輪</div>`+prev.filter(o=>o.round===r).map(opHtml).join('')).join('')}</details>`;
 if(!isDraft()){h+=`<div class="rv-round">第 ${R.round} 輪意見</div>`+(cur.length?cur.map(opHtml).join(''):'<p class="rv-empty">本輪尚無意見</p>')}
 if(isReview()&&my&&!lk&&mySt==='agree')h+='<p class="rv-lockmsg">您已同意此條，待其他審閱單位與人員表態。</p>';
 if(canPart&&mySt!=='opinion')h+=`<div class="rv-agreebar"><button class="btn success compact" type="button" data-act="agreec" data-i="${i}">同意此條</button><span class="rv-note" style="margin:0">無疑問請按「同意此條」；有疑問請於下方新增意見。</span></div>`;
 if(canOp){
  const srcSel=isOwner()&&!myPart()?`<label>來源 <select class="control" data-osrc="${i}"><option>對方公司回覆</option><option>內部確認</option></select></label>`:`<span>以「${esc(srcOfMe())}」身分提出意見</span>`;
  h+=`<div class="rv-opform"><div class="rv-opsrc">${srcSel}<label>更新條文狀態 <select class="control rv-cstate-sel" data-ost="${i}"><option value="">（不變更）</option>${STATES.map(s=>`<option>${s}</option>`).join('')}</select></label></div><textarea class="control" data-otext="${i}" placeholder="${isOwner()&&!myPart()?'登錄對方公司回覆，或內部確認之意見':'請輸入對條文的意見'}"></textarea><button class="btn primary compact" type="button" data-act="addop" data-i="${i}">新增意見</button></div>`}
 return h+'</div></article>'}
function clausesHtml(){
 const ed=isDraft()&&isOwner();
 let h=`<section class="panel"><h2><span>合約條文檢視表</span><small>${ed?'請手動貼上需審閱的條文':'共 '+R.clauses.length+' 則條文'}</small></h2><div class="panel-body rv-pad">`;
 if(ed)h+=`<p class="rv-note">※ 條文內容、中譯請直接貼上（原文非中文者，建議附中譯）。條文狀態於審閱過程中由各單位標示。</p>`+R.clauses.map(clauseEditHtml).join('')+`<div class="rv-addbar"><button class="btn" type="button" data-act="addc">＋ 新增條文</button></div>`;
 else h+=R.clauses.map(clauseViewHtml).join('');
 return h+'</div></section>'}
function partsHtml(){
 const draft=isDraft(),canAdd=isOwner()&&!isClosed();
 let h=`<section class="panel rv-parts"><h2><span>審閱單位與人員</span><small>${draft?'財務單位、法務單位固定審閱，其他由負責人設定':'共 '+R.parts.length+' 位'}</small></h2><p class="rv-sidehead">※ 財務單位、法務單位為固定審閱單位，每案皆須回覆。<br>※ 其他審閱人員由負責人設定，可選部門主管或員工。</p><table class="rv-part"><thead><tr><th>審閱單位／人員</th><th>類型</th>${canAdd&&draft?'<th>操作</th>':''}</tr></thead><tbody>`;
 h+=R.parts.map((p,i)=>{const fx=p.type==='fin'||p.type==='law',tag=fx?'固定審閱單位':p.type==='dept'?'部門主管':'員工';
  return`<tr><td>${esc(p.name)}${p.unit&&!fx?`<small>${esc(p.unit)}</small>`:''}${p.name===me?'<small>（我）</small>':''}</td><td>${tag}</td>${canAdd&&draft?`<td>${fx?'<span class="rv-lock">必填</span>':`<button class="rv-link danger" type="button" data-act="delp" data-i="${i}">移除</button>`}</td>`:''}</tr>`}).join('');
 h+='</tbody></table>';
 if(canAdd)h+=`<div class="rv-add"><select class="control" id="addType"><option value="dept">部門主管</option><option value="emp">員工</option></select><select class="control" id="addTarget"></select><button class="btn compact" type="button" data-act="addp">加入</button></div>`;
 return h+'</section>'}
function routeHtml(){
 if(isDraft())return'';
 const C='①②③④⑤⑥⑦⑧⑨⑩';
 const cards=R.parts.map((p,i)=>{const fx=p.type==='fin'||p.type==='law',cls=p.resp==='ok'?'approved':p.resp==='opinion'?'opinion':'',r=RESP[p.resp];
  const person=fx?(p.by?'回覆人：'+p.by:'單位成員（任一人回覆）'):(p.type==='dept'?p.name+'　'+p.unit:p.name+'　'+p.unit);
  return`<div class="approval-stage ${cls}"><div class="stage-title">${C[i]} ${esc(fx?p.name:p.type==='dept'?'部門主管':'員工')}</div><span class="stage-status ${p.resp==='ok'?'approved':p.resp==='opinion'?'opinion':'pending'}">${r[0]}</span><div class="stage-person">${esc(person)}</div><div class="stage-person">已同意 ${R.clauses.filter(c=>stOf(c,p)==='agree').length}／${R.clauses.length} 則條文</div><time>${esc(p.at||'—')}</time></div>`}).join('');
 const n=R.parts.length,fin=isClosed()?'approved':allOk()?'opinion':'';
 const fc=`<div class="approval-stage ${fin}"><div class="stage-title">${C[n]} 結案</div><span class="stage-status ${isClosed()?'approved':allOk()?'opinion':'pending'}">${isClosed()?'已結案':allOk()?'待負責人結案':'待全員確認'}</span><div class="stage-person">負責人　${esc(R.owner)}</div><time>${isClosed()?esc(R.closed):'—'}</time></div>`;
 return`<section class="panel v2-route-wide"><h2><span class="route-heading"><span>審閱歷程</span><span class="round-badge">目前審閱輪次：${R.round}</span><span class="round-badge rv-count">本輪已確認 ${okCount()}／${R.parts.length}</span><span class="round-badge rv-count">已鎖定 ${lockedN()}／${R.clauses.length} 則條文</span></span><span class="route-actions"><button class="history-link" type="button" data-act="history">歷程紀錄</button></span></h2><div class="body route">${cards+fc}</div></section>`}
function histModal(){return`<div class="audit-backdrop" data-act="closehist"></div><section class="audit-dialog"><header><h2>審閱歷程紀錄（系統紀錄）</h2><button class="audit-close" type="button" data-act="closehist">×</button></header><div class="audit-content">${R.log.length?[...R.log].reverse().map(l=>`<div class="history-row"><time>${esc(l.at)}</time><div>${esc(l.t)}</div></div>`).join(''):'<p class="rv-empty">尚無紀錄</p>'}</div></section>`}
function bannerHtml(){
 if(isDraft())return`<div class="rv-banner draft"><b>草稿</b>　尚未發送審閱。發送後將通知各審閱單位與人員，並進入第 1 輪審閱。</div>`;
 if(isClosed())return`<div class="rv-banner done"><b>已結案</b>　第 ${R.round} 輪所有審閱單位與人員皆已確認無誤（${esc(R.closed)}）。</div>`;
 if(isOwner()){const n=okCount(),t=R.parts.length;return`<div class="rv-banner"><b>第 ${R.round} 輪審閱中</b>　本輪已確認 ${n}／${t}；已鎖定 ${lockedN()}／${R.clauses.length} 則條文。${allOk()?'<span class="rv-hint">全員皆已確認無誤，可按「結案」；若對方公司尚有回覆須再討論，可按「開新一輪」。</span>':'<span class="rv-hint">條文須所有審閱單位與人員皆同意才會鎖定。有意見的條文請修改後由大家重新同意（僅該則重置）；也可按「開新一輪」重置所有未鎖定條文。</span>'}</div>`}
 const p=myPart();if(!p)return'';
 return p.resp==='ok'?`<div class="rv-banner done"><b>您已同意所有條文</b>　待其他審閱單位與人員回覆。如條文有修改，將再通知您表態。</div>`:p.resp==='opinion'?`<div class="rv-banner"><b>您已對部分條文提出意見</b>　負責人修改該條文後，請再次表態；其餘條文仍可逐條同意。</div>`:`<div class="rv-banner"><b>請檢視下列條文（第 ${R.round} 輪）</b><span class="rv-hint">請逐條檢視：無疑問請按條文下方「同意此條」，有疑問請新增意見；也可按上方「全部同意」一次同意尚未表態的條文。全員同意的條文會鎖定。</span></div>`}
function toolbarHtml(){
 const back='<a class="btn" href="list.html">← 返回列表</a>',pr='<button class="btn tool-action" type="button" data-act="print">列印</button>';
 if(isDraft())return back+`<button class="btn" type="button" data-act="save">儲存草稿</button><button class="btn primary" type="button" data-act="send">發送審閱</button>`+(R.no==='尚未產生單號'?'':'<button class="btn danger" type="button" data-act="delcase">刪除草稿</button>');
 if(isClosed())return back+pr+'<a class="btn tool-action" href="detail.html?mode=new">複製為新案件</a>';
 if(isOwner())return back+`<button class="btn" type="button" data-act="newround">開新一輪</button><button class="btn success" type="button" data-act="close">結案</button>`+pr;
 const p=myPart();return back+(p?`<button class="btn primary" type="button" data-act="ok"${p.resp==='ok'?' disabled':''}>全部同意</button>`:'')+pr}
function printHtml(){return`<div class="print-header"><h1>${esc(R.company)}</h1><h2>合約審閱確認與紀錄</h2></div><table class="print-table"><caption>一、案件資訊　審閱單號：${esc(R.no)}</caption><tbody><tr><th>案件名稱</th><td colspan="3">${esc(R.name)}</td></tr><tr><th>對方簽約公司</th><td>${esc(R.partner)}</td><th>負責人</th><td>${esc(R.owner)}</td></tr><tr><th>狀態</th><td>${esc(R.status)}（第 ${R.round} 輪）</td><th>建立／結案日期</th><td>${esc(R.created)}／${esc(R.closed)}</td></tr></tbody></table><table class="print-table"><caption>二、審閱單位與人員</caption><thead><tr><th>單位／人員</th><th>本輪回覆</th></tr></thead><tbody>${R.parts.map(p=>`<tr><td>${esc(p.name)}</td><td>${RESP[p.resp][0]}</td></tr>`).join('')}</tbody></table><table class="print-table"><caption>三、條文與意見</caption><thead><tr><th style="width:22%">條文</th><th>內容與意見</th></tr></thead><tbody>${R.clauses.map((c,i)=>`<tr><td>${i+1}. ${esc(c.title)}<br>${esc(c.state)}</td><td>${esc(c.text)}${c.zh?'<br>中譯：'+esc(c.zh):''}${c.ops.map(o=>`<br>［第 ${o.round} 輪／${esc(o.src)}］${esc(o.who)}：${esc(o.text)}`).join('')}</td></tr>`).join('')}</tbody></table>`}
function fillTargets(){const t=$('#addType');if(!t)return;const f=()=>{$('#addTarget').innerHTML=t.value==='dept'?DEPTS.map(d=>`<option value="${esc(d.boss)}|${esc(d.unit)} 主管">${esc(d.unit)}（${esc(d.boss)}）</option>`).join(''):EMPS.map(e=>`<option value="${esc(e.n)}|${esc(e.u)}">${esc(e.n)}　${esc(e.u)}</option>`).join('')};t.onchange=f;f()}
function render(){
 $('#toolbar').innerHTML=toolbarHtml();$('#banner').innerHTML=bannerHtml();
 $('#routeCol').innerHTML=routeHtml();$('#mainCol').innerHTML=basicHtml()+clausesHtml()+partsHtml();$('#histModal').innerHTML=histModal();$('#printSheet').innerHTML=printHtml();fillTargets()}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.bind){R[t.dataset.bind]=t.value}else if(t.dataset.ci!==undefined&&t.dataset.f){R.clauses[+t.dataset.ci][t.dataset.f]=t.value}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.ci!==undefined&&t.dataset.f==='state')R.clauses[+t.dataset.ci].state=t.value});
function validate(){
 if(!R.name.trim())return'請輸入案件名稱。';if(!R.partner.trim())return'請輸入對方簽約公司。';
 if(!R.clauses.length||R.clauses.some(c=>!c.title.trim()||!c.text.trim()))return'請至少新增一則條文，且每則皆須填寫「條文標題」與「條文內容」。';return''}
const act={
 addc(){R.clauses.push({title:'',text:'',zh:'',state:'',ops:[]});render()},
 delc(b){if(R.clauses.length<2){alert('至少須保留一則條文。');return}R.clauses.splice(+b.dataset.i,1);render()},
 addp(){const [n,u]=$('#addTarget').value.split('|');if(R.parts.some(p=>p.name===n)){alert('此審閱人員已在名單中。');return}R.parts.push({type:$('#addType').value,name:n,unit:u,resp:'none'});sync();if(isReview())log('新增審閱人員：'+n+'（尚未回覆）');render()},
 delp(b){R.parts.splice(+b.dataset.i,1);render()},
 save(){if(!R.name.trim()){alert('儲存草稿至少需填寫案件名稱。');return}if(R.no==='尚未產生單號')R.created=TODAY;alert('草稿已儲存。');log('儲存草稿');render()},
 send(){const m=validate();if(m){alert(m);return}if(!confirm(`確定發送審閱？將通知 ${R.parts.length} 位審閱單位與人員（含固定的財務單位、法務單位），進入第 1 輪。`))return;R.no=R.no==='尚未產生單號'?'CBS-GRV-2026-00008':R.no;R.created=R.created==='—'?TODAY:R.created;R.status='審閱中';R.round=1;R.clauses.forEach(c=>c.state='');R.parts.forEach(p=>{p.resp='none';p.at=''});R.clauses.forEach(c=>c.st={});R.log=[{at:now(),t:'建立案件　'+me},{at:now(),t:'發送審閱（第 1 輪），共 '+R.parts.length+' 位審閱單位與人員'}];mode='owner';alert('已發送審閱，單號：'+R.no+'。');render()},
 delcase(){if(confirm('確定刪除此草稿？刪除後前台將不再顯示。'))location.href='list.html'},
 editc(b){R.clauses[+b.dataset.i].editing=true;render()},cancelc(b){delete R.clauses[+b.dataset.i].editing;render()},
 savec(b){const c=R.clauses[+b.dataset.i];if(!c.text.trim()){alert('條文內容不可空白。');return}delete c.editing;log('修改條文：'+c.title+'（第 '+R.round+' 輪）');c.st={};sync();alert('條文已更新。此條文所有人的表態已重置，需重新同意；其他條文不受影響。');render()},
 addop(b){const i=+b.dataset.i,txt=$(`[data-otext="${i}"]`).value.trim();if(!txt){alert('請輸入意見內容。');return}
  const c=R.clauses[i],st=$(`[data-ost="${i}"]`).value,ownerOnly=isOwner()&&!myPart(),sel=$(`[data-osrc="${i}"]`);
  const src=ownerOnly?(sel.value==='對方公司回覆'?'對方公司回覆':'內部'):srcOfMe(),who=ownerOnly&&src==='對方公司回覆'?'對方公司（由 '+me.replace(/ \(.*/,'')+' 登錄）':me;
  c.ops.push(op(R.round,src,who,now(),txt));if(st)c.state=st;const p=myPart();if(p){c.st=c.st||{};c.st[p.name]='opinion';p.at=now();sync()}
  log((src==='對方公司回覆'?'登錄對方公司回覆':me+' 提出意見')+'（'+c.title.split('　')[0]+'）');render()},
 agreec(b){const c=R.clauses[+b.dataset.i],p=myPart();c.st=c.st||{};c.st[p.name]='agree';p.at=now();sync();log(p.name+' 同意（'+c.title.split('　')[0]+'）'+(lockedC(c)?'，該條文已鎖定':''));render()},
 ok(){const p=myPart();if(R.clauses.some(c=>stOf(c,p)==='opinion')){alert('您對部分條文已提出意見，無法「全部同意」。\n請待負責人修改該條文後再逐條表態，其餘條文可逐條按「同意此條」。');return}if(!confirm('對所有尚未表態的條文表示同意？全員同意的條文將鎖定。'))return;R.clauses.forEach(c=>{if(!lockedC(c)){c.st=c.st||{};c.st[p.name]='agree'}});p.at=now();sync();log(p.name+' 全部同意');render()},
 newround(){if(!confirm(`開新一輪（第 ${R.round+1} 輪）？未鎖定條文的所有表態將重置並通知重新檢視；已全員同意（已鎖定）的條文沿用；前一輪意見會保留於歷程。`))return;R.round++;R.clauses.forEach(c=>{if(!lockedC(c))c.st={}});sync();R.parts.forEach(p=>{if(p.resp!=='ok')p.at=''});log('開新一輪（第 '+R.round+' 輪）　'+me);alert('已開第 '+R.round+' 輪，並通知所有審閱單位與人員。');render()},
 close(){if(!allOk()){alert(`需本輪所有審閱單位與人員皆確認無誤才可結案，目前已確認 ${okCount()}／${R.parts.length}。`);return}if(!confirm('確定結案？結案後無法再新增意見。'))return;R.status='已結案';R.closed=TODAY;log('結案　'+me);render()},
 history(){$('#histModal').hidden=false},closehist(){$('#histModal').hidden=true},
 print(){window.print()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&act[b.dataset.act])act[b.dataset.act](b)});
render();
