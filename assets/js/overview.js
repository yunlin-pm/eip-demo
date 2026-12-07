function goToOverviewFiltered(kind){window.location.href='overview/list.html?status='+encodeURIComponent(kind)}
function goToPage(page){var routes={overview:'overview.html','admin-form-list':'approvals/list.html','remit-vendor-list':'remittance/vendor-list.html','remit-payroll-list':'remittance/payroll-list.html','my-delegate':'delegates/my-delegate.html','delegate-settings':'delegates/settings.html',profile:'settings/profile.html'};if(routes[page])window.location.href=routes[page]}
function showLoginScreen(){window.location.href='login.html'}
function toggleDropdown(id){var el=document.getElementById(id);if(el)el.classList.toggle('open')}
/* 公司公告：資料與排序規則見 announcement-data.js；總覽最多顯示 5 則，點公告開公告內容頁，「更多公告」開公告列表頁。 */
(function(){
  var list=document.getElementById('annList');if(!list||typeof ANNOUNCEMENTS==='undefined')return;
  var rows=annSorted().slice(0,5);
  list.innerHTML=rows.map(function(r){
    return '<a class="ann-item'+(r.pinned?' is-pinned':'')+'" href="announcements/detail.html?id='+encodeURIComponent(r.id)+'&from=overview"><time>'+annFmt(r.date)+'</time><div class="ann-body"><div class="ann-line"><span class="ann-type '+ANN_TYPES[r.type]+'">'+annEsc(r.type)+'</span><strong>'+annEsc(r.title)+'</strong></div><small title="'+annEsc(r.summary)+'">'+annEsc(r.summary)+'</small></div><span class="ann-badges">'+(r.pinned?'<span class="ann-pin">置頂</span>':'')+'</span></a>';
  }).join('');
  document.getElementById('annEmpty').hidden=rows.length>0;
})();
/* 我的待辦：要處理的卡片（待我簽核、退回待處理）數字大於 0 時加強顯示，為 0 時改為灰色並顯示「目前沒有待辦」 */
document.querySelectorAll('.task-action').forEach(function(c){var n=parseInt(c.querySelector('.card-number').textContent,10)||0;c.classList.toggle('has-items',n>0);c.classList.toggle('is-zero',n===0);c.querySelector('.task-hint').textContent=n>0?'':'目前沒有待辦'});
/* Bibian 動態與公司大事紀（資料見 bibian-news-data.js）：
   三欄同列：近期營運動態最多 5 筆（只顯示進行中＋即將開始）；產業動態最多 5 筆；員工活動紀錄 3 筆（第 1 筆大照片、其後 2 筆縮圖列，依活動日期新到舊）；公司大事紀最近 5 筆（由左至右時間遞增，最新在最右）。 */
(function(){
  if(typeof NEWS==='undefined')return;
  var detail=function(n){return 'bibian-news/detail.html?id='+encodeURIComponent(n.id)+'&from=overview'};
  var tag=function(n){return '<span class="nw-tag" data-tag="'+newsEsc(n.tag)+'">'+newsEsc(n.tag)+'</span>'};
  function fill(listId,emptyId,rows,tpl){var el=document.getElementById(listId);if(!el)return;el.innerHTML=rows.map(function(r,i){return tpl(r,i)}).join('');document.getElementById(emptyId).hidden=rows.length>0}
  // 三欄同列：營運動態、產業動態各最多 5 筆（標籤＋日期／標題／摘要）；員工活動（只顯示標題與摘要，不顯示標籤、日期）第一筆為大照片卡，其後 2 筆為縮圖列
  // 近期營運動態（時間軸）：左側為開始日、中間為時間軸節點、右側為內容；「今天」分隔進行中（上）與即將開始（下）。
  // 進行中＝實心綠點＋「剩 N 天」；即將開始＝空心橘點＋「N 天後開始」；不再顯示狀態標籤。
  (function(){
    var el=document.getElementById('opsList');if(!el)return;
    var rows=newsForOverview('ops',5),DAY=86400000,wk='日一二三四五六';
    var diff=function(d){return Math.round((d-NEWS_TODAY)/DAY)};
    var item=function(n){
      var on=opsState(n)==='進行中',left=on?diff(n.endDate)+1:diff(n.startDate);
      var hint=on?(left<=1?'今天最後一天':'剩 '+left+' 天'):(left===1?'明天開始':left+' 天後開始');
      return '<a class="tl-item '+(on?'is-on':'is-soon')+'" href="'+detail(n)+'"><span class="tl-date"><b>'+newsFmtShort(n.startDate)+'</b><small>～'+newsFmtShort(n.endDate)+'</small></span><span class="tl-dot" aria-hidden="true"></span><span class="tl-body"><span class="nw-item-meta">'+tag(n)+'<span class="tl-hint">'+hint+'</span></span><strong>'+newsEsc(n.title)+'</strong><small title="'+newsEsc(n.summary)+'">'+newsEsc(n.summary)+'</small></span></a>';
    };
    var on=rows.filter(function(n){return opsState(n)==='進行中'}),soon=rows.filter(function(n){return opsState(n)!=='進行中'});
    var today='<div class="tl-today"><span class="tl-date"><b>今天</b></span><span class="tl-dot" aria-hidden="true"></span><span class="tl-today-line">'+newsFmtShort(NEWS_TODAY)+'（'+wk[NEWS_TODAY.getDay()]+'）</span></div>';
    el.innerHTML=rows.length?on.map(item).join('')+today+soon.map(item).join(''):'';
    el.classList.add('tl-list');
    document.getElementById('opsEmpty').hidden=rows.length>0;
  })();
  // 產業動態：只顯示標題與摘要（不顯示標籤、日期、來源）；有縮圖（自新聞網址抓到的 og:image）時顯示在右側，沒有就只顯示文字
  fill('indList','indEmpty',newsForOverview('industry',5),function(n){
    var th=n.thumb?'<span class="nw-thumb"><img src="../'+newsEsc(n.thumb)+'" alt="" loading="lazy"></span>':'';
    return '<a class="nw-item'+(n.thumb?' has-thumb':'')+'" href="'+detail(n)+'"><span class="nw-item-text"><strong>'+newsEsc(n.title)+'</strong><small title="'+newsEsc(n.summary)+'">'+newsEsc(n.summary)+'</small></span>'+th+'</a>';
  });
  var cover=function(n){return n.cover?'<img src="../'+newsEsc(n.cover)+'" alt=""'+(n.coverPos?' style="object-position:'+newsEsc(n.coverPos)+'"':'')+'>':'<span aria-hidden="true">'+n.icon+'</span>'};
  var count=function(n){return n.photos>1?'<span class="nw-photos">'+n.photos+' 張</span>':''};
  fill('actList','actEmpty',newsForOverview('activity',3),function(n,i){
    if(i===0)return '<a class="act-feature" href="'+detail(n)+'"><div class="nw-cover '+(n.tone||'')+'">'+cover(n)+count(n)+'</div><strong>'+newsEsc(n.title)+'</strong><small>'+newsEsc(n.summary)+'</small></a>';
    return '<a class="act-row" href="'+detail(n)+'"><div class="nw-cover '+(n.tone||'')+'">'+cover(n)+'</div><div><strong>'+newsEsc(n.title)+'</strong><small>'+newsEsc(n.summary)+'</small></div></a>';
  });
  var axis=document.getElementById('msAxis');
  if(axis&&typeof MILESTONES!=='undefined'){
    var rows=MILESTONES.slice(0,5).reverse();
    axis.style.setProperty('--n',rows.length);
    axis.innerHTML=rows.map(function(m,i){var latest=i===rows.length-1,c=MILESTONE_CATS[m.cat];
      return '<a class="ms-node'+(latest?' is-latest':'')+'" href="milestones/list.html#y'+m.year+'"><i class="ms-dot '+c+'"></i><span class="ms-when">'+m.date.slice(0,7)+(latest?'・最新':'')+'</span><span class="ms-card"><strong>'+newsEsc(m.title)+'</strong><small>'+newsEsc(m.cat)+'</small></span></a>'}).join('');
  }
})();
