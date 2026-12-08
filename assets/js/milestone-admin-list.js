/* 公司大事紀管理－列表：不開放投稿、不設發佈狀態（儲存即顯示，所有公司同仁皆可看到）。
   頁籤：「大事紀」（依日期新到舊，可依分類、年份、關鍵字查詢）、「年度標語」（每個有大事紀的年份一列，可直接填寫並儲存）。
   操作欄：具「編輯」權限＝「編輯」；只有「查詢」權限＝「查看」，並隱藏「新增大事紀」、年度標語改為唯讀、不顯示「儲存年度標語」。
   刪除在內容頁操作。Demo：無後端，儲存與刪除只更新目前畫面（重新整理後還原）；內容頁刪除後帶 ?deleted= 回列表顯示提示，並在本分頁隱藏該筆。 */
(function(){
  const $=s=>document.querySelector(s),params=new URLSearchParams(location.search);
  let role=naRole(),cond={},tab=params.get('tab')==='years'?'years':'list';
  // Demo：內容頁刪除的資料記在這個分頁的 sessionStorage，回列表時不再列出（關閉分頁後還原）
  let gone=[];try{gone=JSON.parse(sessionStorage.getItem('eipDemo:msDeleted')||'[]')}catch(e){}
  const all=MILESTONES.filter(m=>gone.indexOf(m.id)<0);
  const catCls=c=>MILESTONE_CATS[c]||'';
  $('#fCat').insertAdjacentHTML('beforeend',Object.keys(MILESTONE_CATS).map(c=>`<option>${c}</option>`).join(''));
  $('#fYear').insertAdjacentHTML('beforeend',milestoneYears().slice().reverse().map(y=>`<option>${y}</option>`).join(''));
  function readCond(){cond={cat:$('#fCat').value,year:$('#fYear').value,kw:$('#fKeyword').value.trim().toLowerCase()}}
  const data=()=>all.filter(m=>(!cond.cat||m.cat===cond.cat)&&(!cond.year||m.year===+cond.year)&&(!cond.kw||(m.title+(m.desc||'')).toLowerCase().includes(cond.kw))).sort((a,b)=>b.d-a.d);
  const op=()=>role==='edit'?'編輯':'查看';
  const href=m=>`detail.html?id=${encodeURIComponent(m.id)}${role==='edit'?'':'&view=query'}`;
  const cat=m=>`<span class="ms-cat ${catCls(m.cat)}">${newsEsc(m.cat)}</span>`;
  function renderList(){
    const rows=data();$('#count').textContent=rows.length;
    $('#rows').innerHTML=rows.map(m=>`<tr><td class="col-op"><a class="na-op" href="${href(m)}">${op()}</a></td><td class="col-date">${newsFmt(m.d)}</td><td>${cat(m)}</td><td class="col-title"><a href="${href(m)}">${newsEsc(m.title)}</a><small title="${newsEsc(m.desc||'')}">${newsEsc(m.desc||'')}</small></td><td class="col-who">${newsEsc(m.editor)}<small>${newsFmtTime(m.edited)}</small></td></tr>`).join('');
    $('#cards').innerHTML=rows.map(m=>`<a class="mobile-claim-card na-card" href="${href(m)}"><div class="na-card-head">${cat(m)}<span class="na-card-op">${op()} ›</span></div><strong>${newsEsc(m.title)}</strong><dl class="na-card-meta"><dt>日期</dt><dd>${newsFmt(m.d)}</dd><dt>說明</dt><dd>${newsEsc(m.desc||'—')}</dd></dl></a>`).join('');
    $('#empty').hidden=$('#mobileEmpty').hidden=rows.length>0;
  }
  function renderYears(){
    const ro=role!=='edit',ys=milestoneYears().slice().reverse();
    $('#yearRows').innerHTML=ys.map(y=>{const n=all.filter(m=>m.year===y).length,v=MILESTONE_YEARS[y]||'';return`<tr><td class="col-year">${y}</td><td class="col-n">${n} 筆</td><td><input class="control ms-slogan" data-year="${y}" maxlength="10" value="${newsEsc(v)}" placeholder="未填寫" ${ro?'disabled':''}></td><td class="ms-axis-pv" data-pv="${y}">${newsEsc(v||milestoneYearLabel(y))}${v?'':'<small>（未填，顯示最新一筆標題）</small>'}</td></tr>`}).join('');
    $('#yearActions').hidden=ro;
  }
  function render(){
    $('#addBtn').hidden=role!=='edit'||tab!=='list';
    $('#cntList').textContent=all.length;$('#cntYears').textContent=milestoneYears().length;
    document.querySelectorAll('#tabs .tab').forEach(b=>{const on=b.dataset.tab===tab;b.classList.toggle('active',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
    $('#paneList').hidden=tab!=='list';$('#paneYears').hidden=tab!=='years';
    renderList();renderYears();
  }
  $('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;history.replaceState(null,'',tab==='years'?'?tab=years':'?');render()});
  $('#search').onclick=()=>{readCond();renderList()};
  $('#fKeyword').addEventListener('keydown',e=>{if(e.key==='Enter'){readCond();renderList()}});
  $('#clear').onclick=()=>{['#fCat','#fYear','#fKeyword'].forEach(s=>$(s).value='');readCond();renderList()};
  $('#yearRows').addEventListener('input',e=>{const i=e.target.closest('.ms-slogan');if(!i)return;const y=+i.dataset.year,v=i.value.trim();const td=$(`[data-pv="${y}"]`);const f=all.filter(m=>m.year===y).sort((a,b)=>b.d-a.d)[0];td.innerHTML=newsEsc(v||(f?f.title:''))+(v?'':'<small>（未填，顯示最新一筆標題）</small>')});
  $('#saveYears').onclick=()=>{document.querySelectorAll('.ms-slogan').forEach(i=>{const v=i.value.trim();if(v)MILESTONE_YEARS[i.dataset.year]=v;else delete MILESTONE_YEARS[i.dataset.year]});renderYears();naToast('年度標語已儲存。')};
  $('#roleSel').value=role;$('#roleSel').onchange=e=>{role=e.target.value;naSetRole(role);render()};
  readCond();render();
  if(params.get('deleted')){naToast(`已刪除「${params.get('deleted')}」。`);history.replaceState(null,'',location.pathname)}
})();
