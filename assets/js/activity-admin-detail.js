/* 員工活動紀錄管理－內容頁（同仁端名稱：Bibian 生活誌；沿用近期營運動態管理內容頁，只差欄位）：?id＝編號、?mode=new＝新增。只有「返回」「儲存」。
   欄位差異：沒有內容標籤、事件時間；改為「活動日期」（必填）、「活動照片」（選填、可多張，第一張為封面，可上傳／刪除／設為封面）、總覽預覽（同總覽生活誌大卡：封面 16:9＋標題＋摘要）。
   「發佈」選是＝已發佈、選否＝不發佈；投稿第一次改為已發佈時以 Email 通知投稿人；設為不發佈不通知投稿人，「不發佈說明」僅供後台紀錄。
   只有「查詢」權限：全部唯讀、不顯示「儲存」。Demo：頁首「範例資料」切換；示意資料只有封面一張實際照片，其餘以色塊示意；無後端，儲存只更新目前畫面。 */
(function(){
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],params=new URLSearchParams(location.search),ROOT='../../';
  const ME='示範員工A(D001)',all=newsAdminList('activity'),SHOW=12;
  const role=params.get('view')==='query'?'query':'edit';let isNew=params.get('mode')==='new'&&role==='edit';
  let n=isNew?null:(all.find(x=>x.id===params.get('id'))||(role==='query'?all.find(x=>x.status==='已發佈'&&!x.direct):all.find(x=>x.status==='投稿待處理'))||all[0]);
  let photos=[];   // [{src:圖片網址或 null（色塊示意）,name}]
  const pick=(label,f)=>{const x=all.find(f);return x?`<option value="${x.id}">${label}｜${newsEsc(x.title.slice(0,14))}</option>`:''};
  $('#demoPick').innerHTML='<option value="new">新增（管理者直接新增）</option>'
    +pick('投稿待處理',x=>x.status==='投稿待處理')+pick('已發佈',x=>x.status==='已發佈'&&!x.direct&&x.cover)+pick('已發佈・直接發佈',x=>x.direct)+pick('不發佈',x=>x.status==='不發佈')+'<option value="query">僅查詢權限（唯讀）</option>';
  if(role==='edit'&&!isNew&&![...$('#demoPick').options].some(o=>o.value===n.id))$('#demoPick').insertAdjacentHTML('afterbegin',`<option value="${n.id}">目前：${newsEsc(n.title.slice(0,14))}</option>`);
  $('#demoPick').value=role==='query'?'query':isNew?'new':n.id;
  $('#demoPick').onchange=e=>{const v=e.target.value;location.href=v==='new'?'?mode=new':v==='query'?'?view=query':'?id='+encodeURIComponent(v)};
  $('#companies').innerHTML=Object.keys(NEWS_COMPANIES).map(k=>`<label><input type="checkbox" name="company" value="${k}"> ${NEWS_COMPANIES[k]}</label>`).join('');
  const pubVal=()=>($('input[name=published]:checked')||{}).value;
  const iso=d=>d?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`:'';
  const src=t=>!t?'':/^(blob:|data:|https?:)/.test(t)?t:ROOT+t;
  const tile=(p,extra)=>`<span class="nw-cover ${n&&n.tone||''}">${p.src?`<img src="${src(p.src)}" alt="">`:`<span aria-hidden="true">${n&&n.icon||'📷'}</span>`}${extra||''}</span>`;
  function syncPub(){$('#noteField').hidden=pubVal()!=='0'}
  function counts(){$('#titleCount').textContent=$('#title').value.length;$('#summaryCount').textContent=$('#summary').value.length}
  function renderPhotos(){
    const ro=role!=='edit',shown=photos.slice(0,SHOW),more=photos.length-shown.length;
    $('#photos').innerHTML=!photos.length?'<li class="act-photo-empty">尚未上傳照片</li>':shown.map((p,i)=>`<li class="act-photo">${tile(p,i===0?'<b class="act-cover-tag">封面</b>':'')}${ro?'':`<button type="button" class="act-photo-del" data-del="${i}" aria-label="刪除第 ${i+1} 張">×</button>${i?`<button type="button" class="act-photo-cover" data-cover="${i}">設為封面</button>`:''}`}</li>`).join('')+(more>0?`<li class="act-photo act-photo-more"><span>還有 ${more} 張</span></li>`:'');
    $('#photoActions').hidden=ro;
    renderPreview();
  }
  function renderPreview(){
    const t=$('#title').value.trim()||'（標題）',m=$('#summary').value.trim()||'（摘要）',c=photos[0]||{src:null};
    $('#pv').innerHTML=`${tile(c,photos.length>1?`<span class="nw-photos">${photos.length} 張</span>`:'')}<strong>${newsEsc(t)}</strong><small>${newsEsc(m)}</small>`;
  }
  function fill(){
    $$('input[name=company]').forEach(x=>x.checked=n?n.companies.includes(x.value):x.value===NEWS_VIEWER_COMPANY);
    $('#eventDate').value=n?iso(n.eventDate):'';
    $('#title').value=n?n.title:'';$('#summary').value=n?n.summary:'';$('#content').innerHTML=n?n.content:'';
    photos=n?Array.from({length:Math.max(n.photos||0,n.cover?1:0)},(_,i)=>({src:i===0?n.cover:null,name:`照片 ${i+1}`})):[];
    const pub=!n?'1':n.status==='已發佈'?'1':n.status==='不發佈'?'0':'';
    $$('input[name=published]').forEach(r=>r.checked=r.value===pub);
    $('#note').value=n&&n.note||'';
    syncPub();counts();renderPhotos();
  }
  function render(){
    document.title=(isNew?'新增活動紀錄':n.title)+'｜Bibian EIP Demo';
    $('#crumbTitle').textContent=isNew?'新增活動紀錄':'活動紀錄內容';
    $('#pageTitle').innerHTML=isNew?'新增活動紀錄':`活動紀錄（${n.id}）${naPubTag(n.status)}`;
    $('#metaInfo').textContent=isNew?'編號：儲存後由系統產生':(n.editor?`最後編輯：${n.editor}　${newsFmtTime(n.edited)}`:'尚未處理');
    $('#infoRow').hidden=isNew;
    if(!isNew)$('#statusGrid').innerHTML=`<div><span>投稿人</span><b>${newsEsc(n.author)}</b></div><div><span>投稿時間</span><b>${newsFmtTime(n.submitted)}</b></div>${n.direct?'<div><span>發佈方式</span><b class="na-direct-b">投稿直接發佈</b></div>':''}`;
    $('#pendingNote').hidden=!(role==='edit'&&n&&n.status==='投稿待處理');
    $('#saveBtn').hidden=role!=='edit';
    const ro=role!=='edit';
    $$('.ann-rows input,.ann-rows select,.ann-rows textarea').forEach(x=>x.disabled=ro);
    $('#content').contentEditable=String(!ro);$('#editorBar').hidden=ro;
    document.body.classList.toggle('is-readonly',ro);renderPhotos();
  }
  function validate(){
    if(!$$('input[name=company]:checked').length)return'請至少勾選一間發佈公司。';
    if(!$('#eventDate').value)return'請填寫活動日期。';
    if(!$('#title').value.trim())return'請填寫標題。';
    if(!$('#summary').value.trim())return'請填寫摘要。';
    if(!pubVal())return'請選擇是否發佈。';
    if(!$('#content').textContent.trim())return'請填寫內容。';
    return'';
  }
  $('#saveBtn').onclick=()=>{
    const err=validate();if(err){alert(err);return}
    const before=n?n.status:null;
    if(!n){n={id:'ACT-2026-0019',cat:'activity',author:ME,submitted:new Date(),icon:'📷',tone:'blue'};all.push(n)}
    n.companies=$$('input[name=company]:checked').map(x=>x.value);
    const p=$('#eventDate').value.split('-');n.eventDate=new Date(+p[0],+p[1]-1,+p[2]);
    n.title=$('#title').value.trim();n.summary=$('#summary').value.trim();n.content=$('#content').innerHTML;
    n.cover=photos[0]&&photos[0].src||null;n.photos=photos.length;
    n.status=pubVal()==='1'?'已發佈':'不發佈';n.note=n.status==='不發佈'?$('#note').value.trim():'';
    n.editor=ME;n.edited=new Date();
    const msg=isNew?(n.status==='已發佈'?'已新增並發佈。':'已新增，目前不發佈。'):before==='投稿待處理'?(n.status==='已發佈'?`已發佈，並以 Email 通知投稿人 ${n.author}。`:'已設為不發佈（不會通知投稿人）。'):'已儲存。';
    if(isNew){isNew=false;history.replaceState(null,'','?id='+n.id)}
    render();naToast(msg);
  };
  $$('input[name=published]').forEach(r=>r.onchange=syncPub);
  $('#title').oninput=$('#summary').oninput=()=>{counts();renderPreview()};
  $('#photoFile').onchange=e=>{
    const fs=[...e.target.files],big=fs.filter(f=>f.size>5*1024*1024);
    if(big.length)alert(`以下照片超過 5 MB，未加入：\n${big.map(f=>f.name).join('\n')}`);
    fs.filter(f=>f.size<=5*1024*1024).forEach(f=>photos.push({src:URL.createObjectURL(f),name:f.name}));
    e.target.value='';renderPhotos();
  };
  $('#photos').addEventListener('click',e=>{
    const d=e.target.closest('[data-del]'),c=e.target.closest('[data-cover]');
    if(d){photos.splice(+d.dataset.del,1);renderPhotos()}
    if(c){const [x]=photos.splice(+c.dataset.cover,1);photos.unshift(x);renderPhotos()}
  });
  document.addEventListener('click',e=>{const c=e.target.closest('#editorBar [data-command]');if(!c)return;let v=null;if(c.dataset.command==='createLink'){v=prompt('請輸入連結網址');if(!v)return}document.execCommand(c.dataset.command,false,v);$('#content').focus()});
  fill();render();
})();
