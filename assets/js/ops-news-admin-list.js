/* 近期營運動態管理－列表（比照公告管理）：
   頁籤：「投稿待處理」（同仁投稿、尚未處理，依投稿時間由舊到新）、「全部」（依投稿時間由新到舊，可用「發佈狀態」篩選已發佈／不發佈／投稿待處理）。
   預設頁籤：有投稿待處理時為「投稿待處理」，否則為「全部」。
   操作欄：具「編輯」權限時，投稿待處理＝「處理」、其他＝「編輯」；只有「查詢」權限時一律為「查看」，且隱藏「新增營運動態」。 */
(function(){
  const $=s=>document.querySelector(s),params=new URLSearchParams(location.search);
  let role=naRole(),cond={};
  const all=newsAdminList('ops'),TABS=['投稿待處理','全部'];
  let tab=TABS.includes(params.get('tab'))?params.get('tab'):(all.some(n=>n.status==='投稿待處理')?'投稿待處理':'全部');
  $('#fCompany').insertAdjacentHTML('beforeend',Object.keys(NEWS_COMPANIES).map(k=>`<option value="${k}">${NEWS_COMPANIES[k]}</option>`).join(''));
  $('#fStatus').insertAdjacentHTML('beforeend',NEWS_PUB_STATES.map(t=>`<option>${t}</option>`).join(''));
  $('#fTag').insertAdjacentHTML('beforeend',NEWS_CATS.ops.tags.map(t=>`<option>${t}</option>`).join(''));
  const ymd=d=>d?d.replace(/-/g,''):'',key=d=>newsFmt(d).replace(/\//g,'');
  function readCond(){cond={company:$('#fCompany').value,status:$('#fStatus').value,tag:$('#fTag').value,state:$('#fState').value,from:ymd($('#fFrom').value),to:ymd($('#fTo').value),kw:$('#fKeyword').value.trim().toLowerCase()}}
  function data(){
    return all.filter(n=>{
      if(tab==='投稿待處理'&&n.status!=='投稿待處理')return false;
      if(tab==='全部'&&cond.status&&n.status!==cond.status)return false;
      if(cond.company&&n.companies.indexOf(cond.company)<0)return false;
      if(cond.tag&&n.tag!==cond.tag)return false;
      if(cond.state&&opsState(n)!==cond.state)return false;
      if(cond.from&&key(n.endDate)<cond.from)return false;   // 事件日期區間：與事件起迄重疊即符合
      if(cond.to&&key(n.startDate)>cond.to)return false;
      if(cond.kw&&!(n.title+n.summary+n.author).toLowerCase().includes(cond.kw))return false;
      return true;
    }).sort((a,b)=>tab==='投稿待處理'?a.submitted-b.submitted:b.submitted-a.submitted);
  }
  const op=n=>role!=='edit'?'查看':n.status==='投稿待處理'?'處理':'編輯';
  const href=n=>`detail.html?id=${encodeURIComponent(n.id)}${role==='edit'?'':'&view=query'}`;
  const tag=n=>`<span class="nw-tag" data-tag="${newsEsc(n.tag)}">${newsEsc(n.tag)}</span>`;
  const who=(name,t)=>name?`${newsEsc(name)}<small>${newsFmtTime(t)}</small>`:'<span class="na-dash">—</span>';
  function render(){
    $('#addBtn').hidden=role!=='edit';
    $('#fStatusField').hidden=tab!=='全部';
    const pending=all.filter(n=>n.status==='投稿待處理').length;
    $('#tabs').innerHTML=TABS.map(t=>{const c=t==='全部'?all.length:pending;return`<button type="button" class="tab${t===tab?' active':''}" data-tab="${t}"${t===tab?' aria-current="page"':''}>${t}<span class="na-count${t==='投稿待處理'&&c?' is-alert':''}">${c}</span></button>`}).join('');
    const rows=data();$('#count').textContent=rows.length;
    $('#rows').innerHTML=rows.map(n=>`<tr><td class="col-op"><a class="na-op${op(n)==='處理'?' is-review':''}" href="${href(n)}">${op(n)}</a></td><td>${naPubTag(n.status)}${n.direct?'<small class="na-direct" title="由具「投稿直接發佈」權限者投稿，送出即發佈">直接發佈</small>':''}</td><td>${naStateTag(n)}</td><td class="col-when">${naWhen(n)}</td><td>${tag(n)}</td><td class="col-title"><a href="${href(n)}">${newsEsc(n.title)}</a><small title="${newsEsc(n.summary)}">${newsEsc(n.summary)}</small></td><td class="col-company" title="${newsEsc(naCompaniesFull(n))}">${newsEsc(naCompanies(n))}</td><td class="col-who">${who(n.author,n.submitted)}</td><td class="col-who">${who(n.editor,n.edited)}</td></tr>`).join('');
    $('#cards').innerHTML=rows.map(n=>`<a class="mobile-claim-card na-card" href="${href(n)}"><div class="na-card-head">${naPubTag(n.status)}${naStateTag(n)}<span class="na-card-op">${op(n)} ›</span></div><strong>${tag(n)}${newsEsc(n.title)}</strong><dl class="na-card-meta"><dt>事件時間</dt><dd>${naWhen(n)}</dd><dt>發佈公司</dt><dd>${newsEsc(naCompanies(n))}</dd><dt>投稿</dt><dd>${newsEsc(n.author)}<span>${newsFmtTime(n.submitted)}</span></dd></dl></a>`).join('');
    $('#empty').hidden=$('#mobileEmpty').hidden=rows.length>0;
  }
  $('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;history.replaceState(null,'','?tab='+encodeURIComponent(tab));render()});
  $('#search').onclick=()=>{readCond();render()};
  $('#fKeyword').addEventListener('keydown',e=>{if(e.key==='Enter'){readCond();render()}});
  $('#clear').onclick=()=>{['#fCompany','#fStatus','#fTag','#fState','#fFrom','#fTo','#fKeyword'].forEach(s=>$(s).value='');readCond();render()};
  $('#roleSel').value=role;$('#roleSel').onchange=e=>{role=e.target.value;naSetRole(role);render()};
  readCond();render();
})();
