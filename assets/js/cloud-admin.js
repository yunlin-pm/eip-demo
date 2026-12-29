/* 雲端服務與資源管理：申請待執行／全部執行紀錄／執行頁
   - 權限：「查詢」看兩個頁籤，申請單只能查看；「編輯」另可執行。Demo 以頁首「畫面情境」切換。
   - 申請待執行：來源為雲端服務與資源申請管理「已核准」的表單，預設顯示「尚未執行」，核准日早的在前。
   - 執行：可填多列（資源類型、資源ID、操作、備註）；儲存後申請單改為「已執行」，每一列各寫入一筆執行紀錄。
   - 全部執行紀錄：異動時間為按下「確認執行完成」實際儲存的時間，新到舊。
   - 資源類型管理：有「編輯」權限才顯示；可新增、停用、重新啟用，不能改名或刪除。停用只影響執行時的選單。
   - 執行紀錄儲存後不可修改或刪除。
   - 兩個頁籤都是 20 筆一頁。網址 hash：#pending、#logs、#exec-申請單號。 */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const PAGE=20,ME='示範員工A(T037)',TONE={新增:'a-add',異動:'a-edit',移除:'a-del'};
let db=caLoad(),role='edit',page={p:1,l:1},app=null,draft=[],msg='',query={};
try{role=sessionStorage.getItem(CA_KEY+'Role')||'edit'}catch(e){}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const canEdit=()=>role==='edit';
const ymd=v=>String(v||'').replace(/\D/g,'').slice(0,8);
const inRange=(v,f,t)=>{const d=ymd(v);return(!f||d>=f)&&(!t||d<=t)};
const now=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return`${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`};
const appUrl=no=>`../cloud-resources/detail.html?mode=view&no=${encodeURIComponent(no)}`;
const appLink=no=>`<a class="ca-link" href="${appUrl(no)}" target="_blank" rel="noopener" title="另開分頁查看申請單">${esc(no)}</a>`;
const typeOn=()=>db.types.filter(t=>t.on).map(t=>t.name);
const cut=(s,n)=>s.length>n?s.slice(0,n)+'...':s;
const act=a=>`<span class="ca-act ${TONE[a]}">${esc(a)}</span>`;
const tone=a=>a.exec==='已執行'?'exec-done':'exec-pending';
const goText=a=>a.exec==='尚未執行'&&canEdit()?'執行':'查看';
const opts=(list,v,first)=>`<option value="">${first}</option>`+list.map(x=>`<option${x===v?' selected':''}>${x}</option>`).join('');

/* 查詢條件按「查詢」才套用 */
const FIELDS=['pState','pKeyType','pKeyword','pFrom','pTo','lType','lAct','lKeyType','lKeyword','lFrom','lTo'];
const apply=k=>FIELDS.filter(id=>id[0]===k).forEach(id=>query[id]=$('#'+id).value.trim());
const hit=(vals,type,q)=>!q||String(type==='all'?Object.values(vals).join(' '):vals[type]).toLowerCase().includes(q.toLowerCase());
const pending=()=>db.apps.filter(a=>(!query.pState||a.exec===query.pState)&&hit({no:a.no,owner:a.owner,applicant:a.applicant},query.pKeyType,query.pKeyword)&&inRange(a.approved,ymd(query.pFrom),ymd(query.pTo)))
  .sort((a,b)=>query.pState==='尚未執行'?a.approved.localeCompare(b.approved):b.approved.localeCompare(a.approved));
const logs=()=>db.logs.map((l,i)=>({...l,i})).filter(l=>(!query.lType||l.type===query.lType)&&(!query.lAct||l.act===query.lAct)&&hit({xno:l.xno,rid:l.rid,note:l.note,no:l.no,by:l.by},query.lKeyType,query.lKeyword)&&inRange(l.at,ymd(query.lFrom),ymd(query.lTo)))
  .sort((a,b)=>b.at.localeCompare(a.at)||a.i-b.i);

function paged(k,list){
  const last=Math.max(1,Math.ceil(list.length/PAGE));page[k]=Math.min(page[k],last);
  const from=(page[k]-1)*PAGE,view=list.slice(from,from+PAGE),el=$(`#${k}Pager`);
  el.innerHTML=`<span class="pager-count">${list.length?`${from+1}-${from+view.length}`:'0'} / ${list.length}</span><button type="button" aria-label="上一頁"${page[k]<=1?' disabled':''}>‹</button><button type="button" aria-label="下一頁"${page[k]>=last?' disabled':''}>›</button>`;
  const [prev,next]=el.querySelectorAll('button');
  const go=n=>{page[k]+=n;renderList();$('#viewList .tabs,#viewList .mobile-list-category').scrollIntoView({block:'nearest'})};
  prev.onclick=()=>go(-1);next.onclick=()=>go(1);
  $(`#${k}Count`).textContent=list.length;$(`#${k}Empty`).hidden=!!list.length;
  return view;
}
function renderList(){
  $('#cntPending').textContent=db.apps.filter(a=>a.exec==='尚未執行').length;$('#cntLogs').textContent=db.logs.length;$('#typeBtn').hidden=!canEdit();
  $$('#mobileTab option').forEach(o=>{o.textContent=(o.value==='logs'?'全部執行紀錄':'申請待執行')+` (${$(o.value==='logs'?'#cntLogs':'#cntPending').textContent})`});
  const ps=paged('p',pending()),ls=paged('l',logs());
  $('#pRows').innerHTML=ps.map(a=>`<tr><td><span class="status ${tone(a)}">${a.exec}</span></td><td><a class="row-action" href="#exec-${a.no}">${goText(a)}</a></td><td>${a.no}</td><td>${a.request}／${a.platform}</td><td class="right" title="${esc(a.fee)}">${esc(cut(a.fee,10))}</td><td>${esc(a.owner)}</td><td>${esc(a.applicant)}</td><td>${a.date}</td><td>${a.approved}</td></tr>`).join('');
  $('#pMobile').innerHTML=ps.map(a=>`<a class="mobile-claim-card" href="#exec-${a.no}"><div class="mobile-claim-head"><span class="mobile-status ${tone(a)}">${a.exec}</span></div><strong class="mobile-claim-no">${a.no}</strong><div class="mobile-company">${a.request}／${a.platform}</div><div class="mobile-claim-meta"><span>申請日期：${a.date}</span><span>核准日期：${a.approved}</span><span>權責人：${esc(a.owner)}</span><span>申請人：${esc(a.applicant)}</span></div><div class="mobile-claim-foot">${/^NT\$/.test(a.fee)?`<strong>${esc(a.fee)}</strong>`:`<span>${esc(a.fee)}</span>`}<span>${goText(a)} <b aria-hidden="true">›</b></span></div></a>`).join('');
  $('#lRows').innerHTML=ls.map(l=>`<tr><td>${l.at}</td><td>${l.xno}</td><td>${appLink(l.no)}</td><td>${act(l.act)}</td><td>${esc(l.type)}</td><td class="ca-cut" title="${esc(l.rid)}">${esc(l.rid)}</td><td class="ca-cut ca-memo" title="${esc(l.note)}">${esc(l.note)||'—'}</td><td>${esc(l.by)}</td></tr>`).join('');
  $('#lMobile').innerHTML=ls.map(l=>`<div class="mobile-claim-card"><div class="mobile-claim-head">${act(l.act)}<span>${l.at}</span></div><strong class="mobile-claim-no ca-rid">${esc(l.rid)}</strong><div class="mobile-company">${esc(l.type)}</div><div class="mobile-claim-meta"><span class="full ca-note-text">備註：${esc(l.note)||'—'}</span><span class="full">執行編號：${l.xno}</span><span class="full">申請單號：${appLink(l.no)}</span><span class="full">執行者：${esc(l.by)}</span></div></div>`).join('');
}

/* ---------- 執行頁 ---------- */
const blank=()=>({type:'',rid:'',act:'',note:''});
function renderExec(){
  const todo=app.exec==='尚未執行',edit=todo&&canEdit();
  $('#crumbLast').textContent=(edit?'執行':'查看')+`（${app.no}）`;
  $('#xTitle').textContent='雲端服務與資源申請';$('#xBadge').innerHTML=`<span class="status ${tone(app)}">${app.exec}</span>`;
  $('#xInfo').innerHTML=[['申請單號',appLink(app.no)],['申請項目',`${app.request}／${app.platform}`],['預估費用',esc(app.fee)],['資源權責人',esc(app.owner)],['申請人',esc(app.applicant)],['申請日期／核准日期',`${app.date}／${app.approved}`]].map(([l,v])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join('');
  $('#flash').innerHTML=msg||(todo&&!edit?'<p class="ca-note">您只有「查詢」權限，無法執行。</p>':'');
  $('#xFormPanel').hidden=!edit;$('#xResultPanel').hidden=todo;$('#xErr').hidden=true;
  $('#actions').innerHTML=edit?'<button class="btn primary" id="doneBtn" type="button">執行完成</button>':'';
  if(edit){$('#doneBtn').onclick=openConfirm;drawRows()}
  if(!todo)$('#xResult').innerHTML=`<p class="ca-meta">執行編號：${app.xno}　執行時間：${app.at}　執行者：${esc(app.by)}</p><div class="ca-result"><table><thead><tr><th>資源類型</th><th>資源ID</th><th>操作</th><th>備註</th></tr></thead><tbody>${db.logs.filter(l=>l.no===app.no).map(l=>`<tr><td>${esc(l.type)}</td><td>${esc(l.rid)}</td><td>${act(l.act)}</td><td>${esc(l.note)||'—'}</td></tr>`).join('')}</tbody></table></div>`;
}
function drawRows(){
  $('#xRows').innerHTML=draft.map((r,i)=>`<tr data-i="${i}"><td data-l="資源類型 *"><select class="control" data-k="type" aria-label="第 ${i+1} 列資源類型">${opts(typeOn(),r.type,'請選擇')}</select></td><td data-l="資源ID *"><input class="control" data-k="rid" maxlength="200" value="${esc(r.rid)}" placeholder="請輸入資源ID" aria-label="第 ${i+1} 列資源ID"></td><td data-l="操作 *"><select class="control" data-k="act" aria-label="第 ${i+1} 列操作">${opts(CA_ACTS,r.act,'請選擇')}</select></td><td data-l="備註"><textarea class="control" data-k="note" rows="2" maxlength="200" aria-label="第 ${i+1} 列備註">${esc(r.note)}</textarea></td><td><button class="ca-del" type="button" aria-label="刪除第 ${i+1} 列"${draft.length===1?' disabled title="至少保留一列"':''}>刪除</button></td></tr>`).join('');
}
const onEdit=e=>{const k=e.target.dataset.k;if(!k)return;draft[+e.target.closest('tr').dataset.i][k]=e.target.value;e.target.classList.remove('is-bad')};
$('#xRows').addEventListener('input',onEdit);$('#xRows').addEventListener('change',onEdit);
$('#xRows').addEventListener('click',e=>{if(!e.target.closest('.ca-del'))return;draft.splice(+e.target.closest('tr').dataset.i,1);$('#xErr').hidden=true;drawRows()});
$('#addRow').onclick=()=>{draft.push(blank());drawRows();$('#xRows tr:last-child select').focus()};
function openConfirm(){
  const bad=$$('#xRows .control').filter(el=>el.dataset.k!=='note'&&!el.value.trim());
  $$('#xRows .control').forEach(el=>el.classList.toggle('is-bad',bad.includes(el)));
  $('#xErr').hidden=!bad.length;
  if(bad.length){$('#xErr').textContent='請填寫每一列的資源類型、資源ID、操作；不需要的列請刪除。';bad[0].focus();return}
  $('#cfText').textContent=`${app.no} 將改為「已執行」，並新增 ${draft.length} 筆執行紀錄：`;
  $('#cfList').innerHTML=draft.map(r=>`<li>${act(r.act)} ${esc(r.type)}　<b>${esc(r.rid.trim())}</b></li>`).join('');
  $('#confirmModal').hidden=false;$('#cfOk').focus();
}
const closeModal=()=>{$$('.ca-modal').forEach(m=>m.hidden=true)};
$$('[data-close]').forEach(b=>b.onclick=closeModal);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
$('#cfOk').onclick=()=>{
  if(app.exec!=='尚未執行')return;
  const at=now();app.exec='已執行';app.at=at;app.by=ME;app.xno=caExecNo(db.apps.filter(a=>a.xno).length+1);
  draft.forEach(r=>db.logs.push({xno:app.xno,at,type:r.type,rid:r.rid.trim(),act:r.act,note:r.note.trim(),no:app.no,by:ME}));
  caSave(db);closeModal();msg=`<p class="ca-ok">已執行完成（${app.xno}），新增 ${draft.length} 筆執行紀錄。<a href="#logs">查看全部執行紀錄</a></p>`;
  renderList();renderExec();scrollTo(0,0);
  $('#flash a').onclick=()=>$('#lClear').click(); /* 清除先前的查詢條件，才看得到剛新增的紀錄 */
};

/* ---------- 資源類型管理 ---------- */
/* 查詢條件列出全部類型（含已停用），才查得到舊紀錄 */
function drawTypeFilter(){const v=$('#lType').value;$('#lType').innerHTML='<option value="">全部</option>'+db.types.map(t=>`<option value="${esc(t.name)}">${esc(t.name)}${t.on?'':'（已停用）'}</option>`).join('');$('#lType').value=db.types.some(t=>t.name===v)?v:''}
function drawTypes(){
  const last=typeOn().length===1;
  $('#tyRows').innerHTML=db.types.map((t,i)=>`<tr><td>${esc(t.name)}</td><td><span class="ca-state ${t.on?'approved':'draft'}">${t.on?'使用中':'已停用'}</span></td><td><button class="row-action" type="button" data-t="${i}"${t.on&&last?' disabled title="至少保留一個使用中的類型"':''}>${t.on?'停用':'啟用'}</button></td></tr>`).join('');
}
const typeErr=t=>{$('#tyErr').hidden=!t;$('#tyErr').textContent=t};
$('#typeBtn').onclick=()=>{typeErr('');$('#tyName').value='';drawTypes();$('#typeModal').hidden=false;$('#tyName').focus()};
$('#tyForm').onsubmit=e=>{e.preventDefault();const n=$('#tyName').value.trim();
  if(!n)return typeErr('請輸入資源類型名稱。');
  const same=db.types.find(t=>t.name.toLowerCase()===n.toLowerCase());
  if(same)return typeErr(`「${same.name}」已存在${same.on?'':'，目前為已停用，請直接啟用'}。`);
  db.types.push({name:n,on:true});caSave(db);typeErr('');$('#tyName').value='';drawTypes();drawTypeFilter();$('#tyRows tr:last-child').scrollIntoView({block:'nearest'})};
$('#tyRows').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=db.types[+b.dataset.t];t.on=!t.on;caSave(db);typeErr('');drawTypes();drawTypeFilter()};

/* ---------- 切換畫面、查詢 ---------- */
function route(){
  const h=location.hash.slice(1),no=h.startsWith('exec-')?h.slice(5):'';app=no?db.apps.find(a=>a.no===no):null;
  closeModal();msg='';$('#viewList').hidden=!!app;$('#viewExec').hidden=!app;document.body.classList.toggle('ca-exec',!!app);dispatchEvent(new Event('resize')); /* 內容頁為灰底，固定按鈕列的底色跟著更新 */
  if(app){draft=[blank()];renderExec()}
  else{$('#actions').innerHTML='';const tab=h==='logs'?'logs':'pending';
    $$('.tab').forEach(b=>{const on=b.dataset.tab===tab;b.classList.toggle('active',on);b.setAttribute('aria-selected',on)});
    $('#mobileTab').value=tab;$('#panePending').hidden=tab!=='pending';$('#paneLogs').hidden=tab!=='logs';renderList()}
  scrollTo(0,0);
}
$$('.tab').forEach(b=>b.onclick=()=>{location.hash=b.dataset.tab});$('#mobileTab').onchange=e=>{location.hash=e.target.value};
drawTypeFilter();$('#lAct').innerHTML=opts(CA_ACTS,'','全部');
const DEF={pState:'尚未執行',pKeyType:'all',lKeyType:'all'};
['p','l'].forEach(k=>{
  const search=()=>{apply(k);page[k]=1;renderList()};
  $(`#${k}Search`).onclick=search;
  $(`#${k}Clear`).onclick=()=>{FIELDS.filter(id=>id[0]===k).forEach(id=>$('#'+id).value=DEF[id]||'');search()};
  FIELDS.filter(id=>id[0]===k&&$('#'+id).tagName==='INPUT').forEach(id=>$('#'+id).addEventListener('keydown',e=>{if(e.key==='Enter')search()}));
  apply(k);
});
/* 進階篩選：行為同 list-ui.js（本頁兩個頁籤各有查詢區，因此另外處理） */
{const key='eip-list-adv:cloud-admin/logs';let open=false;try{open=localStorage.getItem(key)==='1'}catch(e){}
 const draw=()=>{const n=$('#lFrom').value||$('#lTo').value?1:0;$('#lFilters').classList.toggle('is-collapsed',!open);$('#lAdv').textContent=open?'收合進階篩選':'進階篩選'+(n?` (${n})`:'');$('#lAdv').setAttribute('aria-expanded',open)};
 $('#lAdv').onclick=()=>{open=!open;try{localStorage.setItem(key,open?'1':'0')}catch(e){}draw()};
 $('#lFilters').addEventListener('input',draw);$('#lClear').addEventListener('click',draw);draw()}
$('#role').value=role;$('#role').onchange=e=>{role=e.target.value;try{sessionStorage.setItem(CA_KEY+'Role',role)}catch(_){}msg='';app?renderExec():renderList()};
$$('[data-reset]').forEach(b=>b.onclick=()=>{db=caSeed();caSave(db);page={p:1,l:1};drawTypeFilter();renderList()});
addEventListener('hashchange',route);route();
}
