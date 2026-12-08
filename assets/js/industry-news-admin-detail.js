/* 產業動態管理－內容頁（沿用近期營運動態管理內容頁，只差欄位）：?id＝編號、?mode=new＝新增。只有「返回」「儲存」。
   欄位差異：沒有內容標籤、事件時間；改為「投稿方式」（貼新聞網址／自行撰稿）、新聞網址（貼網址時必填）、縮圖（選填，可上傳／刪除）、總覽預覽。
   內容：貼新聞網址＝「推薦說明」（選填，顯示在內容頁、原文連結上方）；自行撰稿＝「文章內容」（必填）。
   來源網站名稱由系統抓取網址時自動帶入（og:site_name），不另設欄位；管理者修改網址後，儲存時重新抓取網站名稱（Demo 不模擬）。
   「發佈」選是＝已發佈、選否＝不發佈；投稿第一次改為已發佈時以 Email 通知投稿人；設為不發佈不通知投稿人，「不發佈說明」僅供後台紀錄。
   只有「查詢」權限：全部唯讀、不顯示「儲存」。Demo：頁首「範例資料」切換；無後端，儲存只更新目前畫面。 */
(function(){
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],params=new URLSearchParams(location.search),ROOT='../../';
  const ME='示範員工A(D001)',all=newsAdminList('industry');
  const role=params.get('view')==='query'?'query':'edit';let isNew=params.get('mode')==='new'&&role==='edit';
  let n=isNew?null:(all.find(x=>x.id===params.get('id'))||(role==='query'?all.find(x=>x.status==='已發佈'):all.find(x=>x.status==='投稿待處理'))||all[0]);
  let thumb=null;   // 目前縮圖（資料路徑或上傳後的 blob 網址）
  const MODE_HINT={url:'系統抓取新聞網址的標題、摘要與縮圖；同仁點標題會開啟內容頁，內容頁提供原文連結。',write:'同仁自行撰寫的文章，內容頁顯示完整文章。'};
  // 範例資料切換（Demo）
  const pick=(label,f)=>{const x=all.find(f);return x?`<option value="${x.id}">${label}｜${newsEsc(x.title.slice(0,14))}</option>`:''};
  $('#demoPick').innerHTML='<option value="new">新增（管理者直接新增）</option>'
    +pick('投稿待處理・貼網址',x=>x.status==='投稿待處理'&&x.mode==='url')+pick('投稿待處理・自行撰稿',x=>x.status==='投稿待處理'&&x.mode==='write')
    +pick('已發佈',x=>x.status==='已發佈'&&!x.direct)+pick('已發佈・直接發佈',x=>x.direct)+pick('不發佈',x=>x.status==='不發佈')+'<option value="query">僅查詢權限（唯讀）</option>';
  if(role==='edit'&&!isNew&&![...$('#demoPick').options].some(o=>o.value===n.id))$('#demoPick').insertAdjacentHTML('afterbegin',`<option value="${n.id}">目前：${newsEsc(n.title.slice(0,14))}</option>`);
  $('#demoPick').value=role==='query'?'query':isNew?'new':n.id;
  $('#demoPick').onchange=e=>{const v=e.target.value;location.href=v==='new'?'?mode=new':v==='query'?'?view=query':'?id='+encodeURIComponent(v)};
  $('#companies').innerHTML=Object.keys(NEWS_COMPANIES).map(k=>`<label><input type="checkbox" name="company" value="${k}"> ${NEWS_COMPANIES[k]}</label>`).join('');
  const mode=()=>($('input[name=mode]:checked')||{}).value||'url';
  const pubVal=()=>($('input[name=published]:checked')||{}).value;
  const src=t=>!t?'':/^(blob:|data:|https?:)/.test(t)?t:ROOT+t;
  function syncMode(){
    const m=mode();$('#urlRow').hidden=m!=='url';$('#modeHint').textContent=MODE_HINT[m];
    $('#contentLabel').className=m==='write'?'req':'';$('#contentLabel').textContent=m==='write'?'文章內容':'推薦說明';
    $('#contentHint').textContent=m==='write'?'顯示在同仁端內容頁':'選填・顯示在內容頁原文連結上方，可說明推薦原因';
    $('#content').dataset.placeholder=m==='write'?'請輸入文章內容':'例如：文中提到的做法很適合客服交接班使用，推薦客服與資訊部一起看。';
    syncUrl();
  }
  function syncUrl(){const u=$('#url').value.trim();$('#openUrl').href=u||'#';$('#openUrl').classList.toggle('is-disabled',!u);
    $('#sourceNote').textContent=n&&n.source&&u===n.url?`來源網站：${n.source}（抓取網址時由系統自動帶入）`:'來源網站名稱於儲存時由系統依網址自動帶入。'}
  function syncPub(){$('#noteField').hidden=pubVal()!=='0'}
  function counts(){$('#titleCount').textContent=$('#title').value.length;$('#summaryCount').textContent=$('#summary').value.length}
  function renderThumb(){
    const ro=role!=='edit';
    $('#thumbBox').innerHTML=thumb?`<span class="nw-thumb"><img src="${src(thumb)}" alt="縮圖"></span>`:'<span class="ind-thumb-empty">沒有縮圖</span>';
    $('#thumbActions').hidden=ro;$('#thumbDel').hidden=!thumb;
    document.querySelector('label[for=thumbFile]').textContent=thumb?'更換圖片':'上傳圖片';
    renderPreview();
  }
  function renderPreview(){
    const t=$('#title').value.trim()||'（標題）',m=$('#summary').value.trim()||'（摘要）';
    $('#pv').className='ind-pv'+(thumb?' has-thumb':'');
    $('#pv').innerHTML=`<span class="ind-pv-text"><strong>${newsEsc(t)}</strong><small>${newsEsc(m)}</small></span>${thumb?`<span class="nw-thumb"><img src="${src(thumb)}" alt=""></span>`:''}`;
  }
  function fill(){
    $$('input[name=company]').forEach(x=>x.checked=n?n.companies.includes(x.value):x.value===NEWS_VIEWER_COMPANY);
    $$('input[name=mode]').forEach(r=>r.checked=r.value===(n?n.mode:'url'));
    $('#url').value=n&&n.url||'';
    $('#title').value=n?n.title:'';$('#summary').value=n?n.summary:'';$('#content').innerHTML=n?n.content:'';
    thumb=n?n.thumb:null;
    const pub=!n?'1':n.status==='已發佈'?'1':n.status==='不發佈'?'0':'';
    $$('input[name=published]').forEach(r=>r.checked=r.value===pub);
    $('#note').value=n&&n.note||'';
    syncMode();syncPub();counts();renderThumb();
  }
  function render(){
    document.title=(isNew?'新增產業動態':n.title)+'｜Bibian EIP Demo';
    $('#crumbTitle').textContent=isNew?'新增產業動態':'產業動態內容';
    $('#pageTitle').innerHTML=isNew?'新增產業動態':`產業動態（${n.id}）${naPubTag(n.status)}`;
    $('#metaInfo').textContent=isNew?'編號：儲存後由系統產生':(n.editor?`最後編輯：${n.editor}　${newsFmtTime(n.edited)}`:'尚未處理');
    $('#infoRow').hidden=isNew;
    if(!isNew)$('#statusGrid').innerHTML=`<div><span>投稿人</span><b>${newsEsc(n.author)}</b></div><div><span>投稿時間</span><b>${newsFmtTime(n.submitted)}</b></div><div><span>投稿方式</span><b>${n.mode==='write'?'自行撰稿':'貼新聞網址'}</b></div>${n.direct?'<div><span>發佈方式</span><b class="na-direct-b">投稿直接發佈</b></div>':''}`;
    $('#pendingNote').hidden=!(role==='edit'&&n&&n.status==='投稿待處理');
    $('#saveBtn').hidden=role!=='edit';
    const ro=role!=='edit';
    $$('.ann-rows input,.ann-rows select,.ann-rows textarea').forEach(x=>x.disabled=ro);
    $('#content').contentEditable=String(!ro);$('#editorBar').hidden=ro;
    document.body.classList.toggle('is-readonly',ro);renderThumb();
  }
  function validate(){
    if(!$$('input[name=company]:checked').length)return'請至少勾選一間發佈公司。';
    if(mode()==='url'){const u=$('#url').value.trim();if(!u)return'請填寫新聞網址。';if(!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(u))return'請輸入完整網址（以 http:// 或 https:// 開頭）。'}
    if(!$('#title').value.trim())return'請填寫標題。';
    if(!$('#summary').value.trim())return'請填寫摘要。';
    if(!pubVal())return'請選擇是否發佈。';
    if(mode()==='write'&&!$('#content').textContent.trim())return'請填寫文章內容。';
    return'';
  }
  $('#saveBtn').onclick=()=>{
    const err=validate();if(err){alert(err);return}
    const before=n?n.status:null;
    if(!n){n={id:'IND-2026-0029',cat:'industry',author:ME,submitted:new Date()};all.push(n)}
    n.companies=$$('input[name=company]:checked').map(x=>x.value);
    n.mode=mode();n.url=n.mode==='url'?$('#url').value.trim():'';
    n.title=$('#title').value.trim();n.summary=$('#summary').value.trim();n.content=$('#content').innerHTML;n.thumb=thumb;
    n.status=pubVal()==='1'?'已發佈':'不發佈';n.note=n.status==='不發佈'?$('#note').value.trim():'';
    n.editor=ME;n.edited=new Date();
    const msg=isNew?(n.status==='已發佈'?'已新增並發佈。':'已新增，目前不發佈。'):before==='投稿待處理'?(n.status==='已發佈'?`已發佈，並以 Email 通知投稿人 ${n.author}。`:'已設為不發佈（不會通知投稿人）。'):'已儲存。';
    if(isNew){isNew=false;history.replaceState(null,'','?id='+n.id)}
    render();naToast(msg);
  };
  $$('input[name=mode]').forEach(r=>r.onchange=syncMode);$$('input[name=published]').forEach(r=>r.onchange=syncPub);
  $('#url').oninput=syncUrl;
  $('#openUrl').onclick=e=>{if($('#openUrl').classList.contains('is-disabled'))e.preventDefault()};
  $('#title').oninput=$('#summary').oninput=()=>{counts();renderPreview()};
  $('#thumbFile').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>5*1024*1024){alert('圖片請在 5 MB 以內。');e.target.value='';return}thumb=URL.createObjectURL(f);e.target.value='';renderThumb()};
  $('#thumbDel').onclick=()=>{thumb=null;renderThumb()};
  document.addEventListener('click',e=>{const c=e.target.closest('#editorBar [data-command]');if(!c)return;let v=null;if(c.dataset.command==='createLink'){v=prompt('請輸入連結網址');if(!v)return}document.execCommand(c.dataset.command,false,v);$('#content').focus()});
  fill();render();
})();
