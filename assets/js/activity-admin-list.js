/* 員工活動紀錄管理－列表（同仁端名稱：Bibian 生活誌；沿用近期營運動態管理，只差欄位）：
   頁籤：「投稿待處理」（依投稿時間由舊到新）、「全部」（依投稿時間由新到舊，可用「發佈狀態」篩選）。
   預設頁籤：有投稿待處理時為「投稿待處理」，否則為「全部」。
   欄位差異：沒有內容標籤、事件狀態、事件時間；改為「活動日期」、封面縮圖（16:9，沒有照片時以色塊示意）、「照片」張數。
   操作欄：具「編輯」權限時，投稿待處理＝「處理」、其他＝「編輯」；只有「查詢」權限時一律為「查看」，且隱藏「新增活動紀錄」。
   由具「投稿直接發佈」權限者投稿的資料，發佈狀態下方標示「直接發佈」。 */
(function(){
  const $=s=>document.querySelector(s),params=new URLSearchParams(location.search),ROOT='../../';
  let role=naRole(),cond={};
  const all=newsAdminList('activity'),TABS=['投稿待處理','全部'];
  let tab=TABS.includes(params.get('tab'))?params.get('tab'):(all.some(n=>n.status==='投稿待處理')?'投稿待處理':'全部');
  $('#fCompany').insertAdjacentHTML('beforeend',Object.keys(NEWS_COMPANIES).map(k=>`<option value="${k}">${NEWS_COMPANIES[k]}</option>`).join(''));
  $('#fStatus').insertAdjacentHTML('beforeend',NEWS_PUB_STATES.map(t=>`<option>${t}</option>`).join(''));
  const ymd=d=>d?d.replace(/-/g,''):'',key=d=>newsFmt(d).replace(/\//g,'');
  function readCond(){cond={company:$('#fCompany').value,status:$('#fStatus').value,from:ymd($('#fFrom').value),to:ymd($('#fTo').value),kw:$('#fKeyword').value.trim().toLowerCase()}}
  function data(){
    return all.filter(n=>{
      if(tab==='投稿待處理'&&n.status!=='投稿待處理')return false;
      if(tab==='全部'&&cond.status&&n.status!==cond.status)return false;
      if(cond.company&&n.companies.indexOf(cond.company)<0)return false;
      if(cond.from&&key(n.eventDate)<cond.from)return false;
      if(cond.to&&key(n.eventDate)>cond.to)return false;
      if(cond.kw&&!(n.title+n.summary+n.author).toLowerCase().includes(cond.kw))return false;
      return true;
    }).sort((a,b)=>tab==='投稿待處理'?a.submitted-b.submitted:b.submitted-a.submitted);
  }
  const op=n=>role!=='edit'?'查看':n.status==='投稿待處理'?'處理':'編輯';
  const href=n=>`detail.html?id=${encodeURIComponent(n.id)}${role==='edit'?'':'&view=query'}`;
  const who=(name,t)=>name?`${newsEsc(name)}<small>${newsFmtTime(t)}</small>`:'<span class="na-dash">—</span>';
  const cover=n=>`<span class="nw-cover act-mini ${n.tone||''}">${n.cover?`<img src="${ROOT+newsEsc(n.cover)}" alt=""${n.coverPos?` style="object-position:${newsEsc(n.coverPos)}"`:''}>`:`<span aria-hidden="true">${n.icon||'📷'}</span>`}</span>`;
  const photos=n=>n.photos?`${n.photos} 張`:'<span class="na-dash">—</span>';
  const direct=n=>n.direct?'<small class="na-direct" title="由具「投稿直接發佈」權限者投稿，送出即發佈">直接發佈</small>':'';
  function render(){
    $('#addBtn').hidden=role!=='edit';
    $('#fStatusField').hidden=tab!=='全部';
    const pending=all.filter(n=>n.status==='投稿待處理').length;
    $('#tabs').innerHTML=TABS.map(t=>{const c=t==='全部'?all.length:pending;return`<button type="button" class="tab${t===tab?' active':''}" data-tab="${t}"${t===tab?' aria-current="page"':''}>${t}<span class="na-count${t==='投稿待處理'&&c?' is-alert':''}">${c}</span></button>`}).join('');
    const rows=data();$('#count').textContent=rows.length;
    $('#rows').innerHTML=rows.map(n=>`<tr><td class="col-op"><a class="na-op${op(n)==='處理'?' is-review':''}" href="${href(n)}">${op(n)}</a></td><td>${naPubTag(n.status)}${direct(n)}</td><td class="col-date">${newsFmt(n.eventDate)}</td><td class="col-title"><div class="ind-titlecell">${cover(n)}<div><a href="${href(n)}">${newsEsc(n.title)}</a><small title="${newsEsc(n.summary)}">${newsEsc(n.summary)}</small></div></div></td><td class="col-photos">${photos(n)}</td><td class="col-company" title="${newsEsc(naCompaniesFull(n))}">${newsEsc(naCompanies(n))}</td><td class="col-who">${who(n.author,n.submitted)}</td><td class="col-who">${who(n.editor,n.edited)}</td></tr>`).join('');
    $('#cards').innerHTML=rows.map(n=>`<a class="mobile-claim-card na-card" href="${href(n)}"><div class="na-card-head">${naPubTag(n.status)}<span class="na-card-op">${op(n)} ›</span></div><strong>${newsEsc(n.title)}</strong><dl class="na-card-meta"><dt>活動日期</dt><dd>${newsFmt(n.eventDate)}</dd><dt>照片</dt><dd>${photos(n)}</dd><dt>發佈公司</dt><dd>${newsEsc(naCompanies(n))}</dd><dt>投稿</dt><dd>${newsEsc(n.author)}<span>${newsFmtTime(n.submitted)}</span></dd></dl></a>`).join('');
    $('#empty').hidden=$('#mobileEmpty').hidden=rows.length>0;
  }
  $('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;history.replaceState(null,'','?tab='+encodeURIComponent(tab));render()});
  $('#search').onclick=()=>{readCond();render()};
  $('#fKeyword').addEventListener('keydown',e=>{if(e.key==='Enter'){readCond();render()}});
  $('#clear').onclick=()=>{['#fCompany','#fStatus','#fFrom','#fTo','#fKeyword'].forEach(s=>$(s).value='');readCond();render()};
  $('#roleSel').value=role;$('#roleSel').onchange=e=>{role=e.target.value;naSetRole(role);render()};
  readCond();render();
})();
