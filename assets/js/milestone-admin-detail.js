/* 公司大事紀管理－內容頁：?id＝編號、?mode=new＝新增。按鈕：「返回」「刪除」（只在編輯既有資料時顯示）「儲存」。
   不開放投稿、不設發佈狀態：儲存後即顯示在總覽與公司大事紀內容頁。刪除前跳出確認視窗，刪除後無法復原，回到列表。
   只有「查詢」權限：全部唯讀、不顯示「刪除」「儲存」。Demo：頁首「範例資料」可切換新增／編輯／僅查詢；無後端。 */
(function(){
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],params=new URLSearchParams(location.search);
  const ME='示範員工A(D001)';
  const role=params.get('view')==='query'?'query':'edit';let isNew=params.get('mode')==='new'&&role==='edit';
  let m=isNew?null:(MILESTONES.find(x=>x.id===params.get('id'))||MILESTONES[0]);
  $('#demoPick').innerHTML='<option value="new">新增大事紀</option>'+MILESTONES.slice(0,4).map(x=>`<option value="${x.id}">編輯｜${newsEsc(x.title.slice(0,14))}</option>`).join('')+'<option value="query">僅查詢權限（唯讀）</option>';
  if(role==='edit'&&!isNew&&![...$('#demoPick').options].some(o=>o.value===m.id))$('#demoPick').insertAdjacentHTML('afterbegin',`<option value="${m.id}">目前：${newsEsc(m.title.slice(0,14))}</option>`);
  $('#demoPick').value=role==='query'?'query':isNew?'new':m.id;
  $('#demoPick').onchange=e=>{const v=e.target.value;location.href=v==='new'?'?mode=new':v==='query'?'?view=query':'?id='+encodeURIComponent(v)};
  $('#cats').innerHTML=Object.keys(MILESTONE_CATS).map(c=>`<label><input type="radio" name="cat" value="${c}"> <i class="ms-dot ${MILESTONE_CATS[c]}"></i>${c}</label>`).join('');
  const catVal=()=>($('input[name=cat]:checked')||{}).value||'';
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  function counts(){$('#titleCount').textContent=$('#title').value.length;$('#descCount').textContent=$('#desc').value.length}
  function preview(){
    const c=catVal(),d=$('#date').value?$('#date').value.replace(/-/g,'/'):'YYYY/MM/DD';
    $('#pv').innerHTML=`<i class="ms-dot ${MILESTONE_CATS[c]||''}"></i><div><span class="ms-pv-when">${d}${c?`<span class="ms-cat ${MILESTONE_CATS[c]}">${c}</span>`:''}</span><strong>${newsEsc($('#title').value.trim()||'（標題）')}</strong>${$('#desc').value.trim()?`<small>${newsEsc($('#desc').value.trim())}</small>`:''}</div>`;
  }
  function fill(){
    $('#date').value=m?iso(m.d):'';
    $$('input[name=cat]').forEach(r=>r.checked=m?r.value===m.cat:false);
    $('#title').value=m?m.title:'';$('#desc').value=m?(m.desc||''):'';
    counts();preview();
  }
  function render(){
    document.title=(isNew?'新增大事紀':m.title)+'｜Bibian EIP Demo';
    $('#crumbTitle').textContent=isNew?'新增大事紀':'大事紀內容';
    $('#pageTitle').textContent=isNew?'新增大事紀':`大事紀（${m.id}）`;
    $('#metaInfo').textContent=isNew?'編號：儲存後由系統產生':`最後編輯：${m.editor}　${newsFmtTime(m.edited)}`;
    const ro=role!=='edit';
    $('#saveBtn').hidden=ro;$('#delBtn').hidden=ro||isNew;
    $$('.ann-rows input,.ann-rows textarea').forEach(x=>x.disabled=ro);
    document.body.classList.toggle('is-readonly',ro);
  }
  function validate(){
    if(!$('#date').value)return'請填寫日期。';
    if(!catVal())return'請選擇分類。';
    if(!$('#title').value.trim())return'請填寫標題。';
    return'';
  }
  $('#saveBtn').onclick=()=>{
    const err=validate();if(err){alert(err);return}
    if(!m){m={id:'MS-0012'};MILESTONES.push(m)}
    const p=$('#date').value.split('-');m.date=p.join('/');m.d=new Date(+p[0],+p[1]-1,+p[2]);m.year=+p[0];
    m.cat=catVal();m.title=$('#title').value.trim();m.desc=$('#desc').value.trim();m.editor=ME;m.edited=new Date();
    const msg=isNew?'已新增大事紀，已顯示在總覽與公司大事紀。':'已儲存。';
    if(isNew){isNew=false;history.replaceState(null,'','?id='+m.id)}
    render();naToast(msg);
  };
  // 刪除：確認視窗（無法復原）→ 回列表並提示
  const closeDel=()=>{$('#delConfirm').hidden=true;$('#delBtn').focus()};
  $('#delBtn').onclick=()=>{$('#delMsg').innerHTML=`確定要刪除「<b>${newsEsc(m.title)}</b>」（${newsFmt(m.d)}）嗎？<br>刪除後會從總覽與公司大事紀內容頁移除，<b>無法復原</b>。`;$('#delConfirm').hidden=false;setTimeout(()=>$('#delCancel').focus(),30)};
  $('#delCancel').onclick=closeDel;
  $('#delConfirm').addEventListener('click',e=>{if(e.target===e.currentTarget)closeDel()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#delConfirm').hidden)closeDel()});
  $('#delOk').onclick=()=>{try{const g=JSON.parse(sessionStorage.getItem('eipDemo:msDeleted')||'[]');g.push(m.id);sessionStorage.setItem('eipDemo:msDeleted',JSON.stringify(g))}catch(e){}location.href='list.html?deleted='+encodeURIComponent(m.title)};
  $$('input[name=cat]').forEach(r=>r.onchange=preview);
  $('#date').oninput=preview;$('#title').oninput=$('#desc').oninput=()=>{counts();preview()};
  fill();render();
})();
