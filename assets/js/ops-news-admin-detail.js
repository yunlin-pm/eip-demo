/* 近期營運動態管理－內容頁（比照公告管理內容頁）：?id＝編號、?mode=new＝新增。只有「返回」「儲存」。
   「發佈」選是＝已發佈、選否＝不發佈；同仁投稿（投稿待處理）的「發佈」預設不選，管理者確認內容與發佈公司後選擇再儲存。
   投稿第一次改為已發佈時，以 Email 通知投稿人；設為不發佈不通知投稿人（2026-12-08 決策），「不發佈說明」（選填）僅供後台紀錄。
   只有「查詢」權限：全部唯讀、不顯示「儲存」。
   Demo：頁首「範例資料」可切換新增／投稿待處理／已發佈／不發佈，以及「僅查詢權限」（?view=query，以已發佈資料唯讀呈現）；無後端，儲存只更新目前畫面（重新整理後還原）。 */
(function(){
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],params=new URLSearchParams(location.search);
  const ME='示範員工A(D001)',all=newsAdminList('ops');
  const role=params.get('view')==='query'?'query':'edit';let isNew=params.get('mode')==='new'&&role==='edit';
  let n=isNew?null:(all.find(x=>x.id===params.get('id'))||(role==='query'?all.find(x=>x.status==='已發佈'):all.find(x=>x.status==='投稿待處理'))||all[0]);
  const iso=d=>d?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`:'';
  const toDate=v=>{const p=v.split('-');return new Date(+p[0],+p[1]-1,+p[2])};
  const WHEN_HINT={single:'適用於系統維護、出貨截止日、規則生效日等單一日期的事件。',range:'適用於行銷活動、倉庫盤點、物流班次調整等具有起迄日期的事件。'};
  // 範例資料切換（Demo）
  $('#demoPick').innerHTML='<option value="new">新增（管理者直接新增）</option>'+NEWS_PUB_STATES.map(s=>{const x=all.find(a=>a.status===s);return x?`<option value="${x.id}">${s}｜${newsEsc(x.title.slice(0,14))}</option>`:''}).join('')+'<option value="query">僅查詢權限（唯讀）</option>';
  // 從列表開啟的資料不在範例選項中時，補一個「目前：」選項
  if(role==='edit'&&!isNew&&![...$('#demoPick').options].some(o=>o.value===n.id))$('#demoPick').insertAdjacentHTML('afterbegin',`<option value="${n.id}">目前：${newsEsc(n.title.slice(0,14))}</option>`);
  $('#demoPick').value=role==='query'?'query':isNew?'new':n.id;
  $('#demoPick').onchange=e=>{const v=e.target.value;location.href=v==='new'?'?mode=new':v==='query'?'?view=query':'?id='+encodeURIComponent(v)};
  $('#companies').innerHTML=Object.keys(NEWS_COMPANIES).map(k=>`<label><input type="checkbox" name="company" value="${k}"> ${NEWS_COMPANIES[k]}</label>`).join('');
  $('#tag').innerHTML='<option value="">請選擇</option>'+NEWS_CATS.ops.tags.map(t=>`<option>${t}</option>`).join('');
  const whenMode=()=>($('input[name=when]:checked')||{}).value||'range';
  const pubVal=()=>($('input[name=published]:checked')||{}).value;
  function syncWhen(){const m=whenMode();$('#rangeDates').hidden=m!=='range';$('#singleDate').hidden=m!=='single';$('#whenHint').textContent=WHEN_HINT[m]}
  function syncPub(){$('#noteField').hidden=pubVal()!=='0'}
  function tagHint(){const d=NEWS_CATS.ops.tagDesc[$('#tag').value];$('#tagHint').textContent=d?'涵蓋：'+d:''}
  function counts(){$('#titleCount').textContent=$('#title').value.length;$('#summaryCount').textContent=$('#summary').value.length}
  function fill(){
    $$('input[name=company]').forEach(x=>x.checked=n?n.companies.includes(x.value):x.value===NEWS_VIEWER_COMPANY);
    $('#tag').value=n?n.tag:'';tagHint();
    $$('input[name=when]').forEach(r=>r.checked=r.value===(n&&n.single?'single':'range'));
    $('#start').value=n?iso(n.startDate):'';$('#end').value=n?iso(n.endDate):'';$('#day').value=n&&n.single?iso(n.startDate):'';
    $('#title').value=n?n.title:'';$('#summary').value=n?n.summary:'';$('#content').innerHTML=n?n.content:'';
    const pub=!n?'1':n.status==='已發佈'?'1':n.status==='不發佈'?'0':'';
    $$('input[name=published]').forEach(r=>r.checked=r.value===pub);
    $('#note').value=n&&n.note||'';
    syncWhen();syncPub();counts();
  }
  function render(){
    document.title=(isNew?'新增營運動態':n.title)+'｜Bibian EIP Demo';
    $('#crumbTitle').textContent=isNew?'新增營運動態':'營運動態內容';
    $('#pageTitle').innerHTML=isNew?'新增營運動態':`營運動態（${n.id}）${naPubTag(n.status)}`;
    $('#metaInfo').textContent=isNew?'編號：儲存後由系統產生':(n.editor?`最後編輯：${n.editor}　${newsFmtTime(n.edited)}`:'尚未處理');
    $('#infoRow').hidden=isNew;
    if(!isNew)$('#statusGrid').innerHTML=`<div><span>投稿人</span><b>${newsEsc(n.author)}</b></div><div><span>投稿時間</span><b>${newsFmtTime(n.submitted)}</b></div><div><span>事件狀態</span><b>${naStateTag(n)}</b></div>${n.direct?'<div><span>發佈方式</span><b class="na-direct-b">投稿直接發佈</b></div>':''}`;
    $('#pendingNote').hidden=!(role==='edit'&&n&&n.status==='投稿待處理');
    $('#saveBtn').hidden=role!=='edit';
    const ro=role!=='edit';
    $$('.ann-rows input,.ann-rows select,.ann-rows textarea').forEach(x=>x.disabled=ro);
    $('#content').contentEditable=String(!ro);$('#editorBar').hidden=ro;
    document.body.classList.toggle('is-readonly',ro);
  }
  function validate(){
    if(!$$('input[name=company]:checked').length)return'請至少勾選一間發佈公司。';
    if(!$('#tag').value)return'請選擇內容標籤。';
    if(whenMode()==='single'){if(!$('#day').value)return'請填寫事件日期。'}
    else{if(!$('#start').value||!$('#end').value)return'請填寫開始日期與結束日期。';if($('#end').value<$('#start').value)return'結束日期不可早於開始日期。'}
    if(!$('#title').value.trim())return'請填寫標題。';
    if(!$('#summary').value.trim())return'請填寫摘要。';
    if(!pubVal())return'請選擇是否發佈。';
    if(!$('#content').textContent.trim())return'請填寫內容。';
    return'';
  }
  $('#saveBtn').onclick=()=>{
    const err=validate();if(err){alert(err);return}
    const before=n?n.status:null;
    if(!n){n={id:'OPS-2026-0025',cat:'ops',author:ME,submitted:new Date()};all.push(n)}
    n.companies=$$('input[name=company]:checked').map(x=>x.value);
    n.tag=$('#tag').value;n.single=whenMode()==='single';
    n.startDate=toDate(n.single?$('#day').value:$('#start').value);n.endDate=n.single?new Date(n.startDate):toDate($('#end').value);
    n.title=$('#title').value.trim();n.summary=$('#summary').value.trim();n.content=$('#content').innerHTML;
    n.status=pubVal()==='1'?'已發佈':'不發佈';n.note=n.status==='不發佈'?$('#note').value.trim():'';
    n.editor=ME;n.edited=new Date();
    const msg=isNew?(n.status==='已發佈'?'已新增並發佈。':'已新增，目前不發佈。'):before==='投稿待處理'?(n.status==='已發佈'?`已發佈，並以 Email 通知投稿人 ${n.author}。`:'已設為不發佈（不會通知投稿人）。'):'已儲存。';
    if(isNew){isNew=false;history.replaceState(null,'','?id='+n.id)}
    render();naToast(msg);
  };
  $('#tag').onchange=tagHint;$$('input[name=when]').forEach(r=>r.onchange=syncWhen);$$('input[name=published]').forEach(r=>r.onchange=syncPub);
  $('#title').oninput=$('#summary').oninput=counts;
  document.addEventListener('click',e=>{const c=e.target.closest('#editorBar [data-command]');if(!c)return;let v=null;if(c.dataset.command==='createLink'){v=prompt('請輸入連結網址');if(!v)return}document.execCommand(c.dataset.command,false,v);$('#content').focus()});
  fill();render();
})();
