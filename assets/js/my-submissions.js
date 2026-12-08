/* 個人專區 › 我的投稿：列出登入者自己投稿的近期營運動態、產業動態、Bibian 生活誌（依投稿時間新到舊）。
   狀態以同仁的角度顯示：投稿待處理＝「審核中」、已發佈、不發佈；不發佈說明為後台紀錄，這裡不顯示。
   已發佈：標題以新分頁開啟同仁端內容頁；審核中／不發佈：標題開啟「投稿內容」視窗（唯讀）。
   具「投稿直接發佈」權限者的投稿一送出即為已發佈。 */
(function(){
  const $=s=>document.querySelector(s),ME='示範員工A(D001)',params=new URLSearchParams(location.search);
  const LABEL={'投稿待處理':'審核中','已發佈':'已發佈','不發佈':'不發佈'};
  const mine=NEWS.filter(n=>n.author===ME).sort((a,b)=>b.submitted-a.submitted);
  const TABS=['全部','審核中','已發佈','不發佈'];
  let tab=TABS.includes(params.get('tab'))?params.get('tab'):'全部',cond={};
  $('#fCat').insertAdjacentHTML('beforeend',NEWS_CAT_ORDER.map(k=>`<option value="${k}">${NEWS_CATS[k].label}</option>`).join(''));
  const st=n=>LABEL[n.status];
  const tagOf=n=>`<span class="na-pub ${NA_PUB_CLS[n.status]}">${LABEL[n.status]}</span>`;
  // 發佈時間：已發佈＝刊登日（直接發佈為投稿時間）
  const pubTime=n=>n.status!=='已發佈'?'—':n.direct?newsFmtTime(n.submitted):(n.edited?newsFmtTime(n.edited):newsFmt(n.date));
  function readCond(){cond={cat:$('#fCat').value,kw:$('#fKeyword').value.trim().toLowerCase()}}
  function data(){return mine.filter(n=>(tab==='全部'||st(n)===tab)&&(!cond.cat||n.cat===cond.cat)&&(!cond.kw||(n.title+n.summary).toLowerCase().includes(cond.kw)))}
  const titleLink=n=>n.status==='已發佈'?`<a href="../bibian-news/detail.html?id=${encodeURIComponent(n.id)}" target="_blank" rel="noopener">${newsEsc(n.title)}</a>`:`<a href="#" data-view="${n.id}">${newsEsc(n.title)}</a>`;
  function render(){
    $('#tabs').innerHTML=TABS.map(t=>{const c=t==='全部'?mine.length:mine.filter(n=>st(n)===t).length;return`<button type="button" class="tab${t===tab?' active':''}" data-tab="${t}"${t===tab?' aria-current="page"':''}>${t}<span class="na-count">${c}</span></button>`}).join('');
    const rows=data();$('#count').textContent=rows.length;
    $('#rows').innerHTML=rows.map(n=>`<tr><td class="col-time">${newsFmtTime(n.submitted)}</td><td>${NEWS_CATS[n.cat].label}</td><td class="col-title">${titleLink(n)}<small title="${newsEsc(n.summary)}">${newsEsc(n.summary)}</small></td><td>${tagOf(n)}${n.direct?'<small class="na-direct">直接發佈</small>':''}</td><td class="col-time">${pubTime(n)}</td></tr>`).join('');
    $('#cards').innerHTML=rows.map(n=>`<div class="mobile-claim-card na-card"><div class="na-card-head">${tagOf(n)}<span class="mine-cat">${NEWS_CATS[n.cat].label}</span></div><strong>${titleLink(n)}</strong><dl class="na-card-meta"><dt>投稿時間</dt><dd>${newsFmtTime(n.submitted)}</dd><dt>發佈時間</dt><dd>${pubTime(n)}</dd></dl></div>`).join('');
    $('#empty').hidden=$('#mobileEmpty').hidden=rows.length>0;
  }
  // 投稿內容視窗（審核中／不發佈）
  const view=$('#mineView');
  function openView(n){
    $('#mvTitle').textContent='投稿內容';
    const row=(k,v)=>`<dt>${k}</dt><dd>${v}</dd>`;
    let extra='';
    if(n.cat==='ops')extra=row('內容標籤',newsEsc(n.tag))+row('事件時間',naWhen(n));
    if(n.cat==='industry'&&n.url)extra=row('新聞網址',newsEsc(n.url));
    if(n.cat==='activity')extra=row('活動日期',newsFmt(n.eventDate));
    $('#mvBody').innerHTML=`<p class="ns-note">${n.status==='投稿待處理'?'管理者處理中，發佈後會以 Email 通知你。':'管理者決定不發佈這則投稿，不會顯示在總覽。'}</p><dl class="ns-cf-list">${row('狀態',tagOf(n))+row('投稿分類',NEWS_CATS[n.cat].label)+row('投稿時間',newsFmtTime(n.submitted))+extra+row('標題',newsEsc(n.title))+row('摘要',newsEsc(n.summary))+row('內容',`<div class="mine-content">${n.content}</div>`)}</dl>`;
    view.hidden=false;document.body.classList.add('ns-open');
  }
  function closeView(){view.hidden=true;document.body.classList.remove('ns-open')}
  view.addEventListener('click',e=>{if(e.target===view||e.target.closest('[data-mv-close]'))closeView()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!view.hidden)closeView()});
  document.addEventListener('click',e=>{const a=e.target.closest('[data-view]');if(!a)return;e.preventDefault();openView(mine.find(n=>n.id===a.dataset.view))});
  $('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;history.replaceState(null,'','?tab='+encodeURIComponent(tab));render()});
  $('#search').onclick=()=>{readCond();render()};
  $('#fKeyword').addEventListener('keydown',e=>{if(e.key==='Enter'){readCond();render()}});
  $('#clear').onclick=()=>{$('#fCat').value='';$('#fKeyword').value='';readCond();render()};
  readCond();render();
})();
