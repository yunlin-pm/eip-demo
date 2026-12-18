function goToOverviewFiltered(kind){window.location.href='overview/list.html?status='+encodeURIComponent(kind)}
function goToPage(page){var routes={overview:'overview.html','admin-form-list':'approvals/list.html','remit-vendor-list':'remittance/vendor-list.html','remit-payroll-list':'remittance/payroll-list.html','my-delegate':'delegates/my-delegate.html','delegate-settings':'delegates/settings.html',profile:'settings/profile.html'};if(routes[page])window.location.href=routes[page]}
function showLoginScreen(){window.location.href='login.html'}
function toggleDropdown(id){var el=document.getElementById(id);if(el)el.classList.toggle('open')}
/* 公司公告：資料與排序規則見 announcement-data.js；總覽最多顯示 5 則，點公告開公告內容頁，「更多 ›」開公告列表頁。 */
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
   三欄同列：近期營運動態最多 7 筆（今日與進行中 → 即將發生 → 已結束補位）；產業動態最多 6 筆；員工活動紀錄 3 筆（第 1 筆大照片、其後 2 筆縮圖列，依活動日期新到舊）；公司大事紀最近 5 筆（由左至右時間遞增，最新在最右）。 */
(function(){
  if(typeof NEWS==='undefined')return;
  var detail=function(n){return 'bibian-news/detail.html?id='+encodeURIComponent(n.id)+'&from=overview'};
  var tag=function(n){return '<span class="nw-tag" data-tag="'+newsEsc(n.tag)+'">'+newsEsc(n.tag)+'</span>'};
  function fill(listId,emptyId,rows,tpl){var el=document.getElementById(listId);if(!el)return;el.innerHTML=rows.map(function(r,i){return tpl(r,i)}).join('');document.getElementById(emptyId).hidden=rows.length>0}
  // 三欄同列：營運動態最多 7 筆、產業動態最多 6 筆（標籤＋日期／標題／摘要）；員工活動（只顯示標題與摘要，不顯示標籤、日期）第一筆為大照片卡，其後 2 筆為縮圖列
  // 近期營運動態（日曆議程）：最多 7 筆，依「今天 → 即將發生 → 已結束」取值（排序見 bibian-news-data.js newsList），由上而下依同樣順序顯示，各組上方有分組標示。
  // 日曆方塊：今天＝綠色、即將發生＝淺藍、已結束＝整塊淡灰；單日事件顯示事件日期，期間事件顯示開始日期。
  (function(){
    var el=document.getElementById('opsList');if(!el)return;
    var rows=newsForOverview('ops',7),wk='日一二三四五六';
    var day=function(d){return newsFmtShort(d)+'（'+wk[d.getDay()]+'）'};
    var when=function(n,g){
      if(g==='today')return n.single?'今日事件':(+n.endDate===+NEWS_TODAY?'進行中・今天結束':'進行中・至 '+newsFmtShort(n.endDate));
      // 即將發生：前面加距今天數（藍字，明天＝「明天」），後面接「單日事件」或「至 MM/DD」
      if(g==='soon'){var dd=Math.round((n.startDate-NEWS_TODAY)/864e5);return '<em class="ag-days">'+(dd===1?'明天':dd+' 天後')+'</em>・'+(n.single?'單日事件':'至 '+newsFmtShort(n.endDate))}
      return '已結束・'+newsFmtShort(n.endDate);
    };
    var cls={today:'is-on',soon:'is-soon',past:'is-past'};
    var item=function(n){
      var g=opsGroup(n),d=n.startDate;
      return '<a class="ag-item '+cls[g]+'" href="'+detail(n)+'"><span class="ag-cal" aria-label="'+newsFmt(d)+'"><i>'+(d.getMonth()+1)+' 月</i><b>'+String(d.getDate()).padStart(2,'0')+'</b></span><span class="ag-body"><strong>'+tag(n)+newsEsc(n.title)+'</strong><small>'+when(n,g)+'</small></span></a>';
    };
    // 分組標示：今日與進行中（綠，右側顯示今天日期）／即將發生（藍）／已結束（灰），各組以標題＋分隔線區隔
    var label={today:'<b>今日與進行中</b><time>'+day(NEWS_TODAY)+'</time>',soon:'<b>即將發生</b>',past:'<b>已結束</b>'},html='',prev='';
    rows.forEach(function(n){var g=opsGroup(n);if(g!==prev){html+=(prev?'</div>':'')+'<div class="ag-group ag-group-'+g+'"><div class="ag-head">'+label[g]+'</div>';prev=g}html+=item(n)});
    if(prev)html+='</div>';
    el.innerHTML=html;
    el.classList.add('ag-list');
    document.getElementById('opsEmpty').hidden=rows.length>0;
  })();
  // 產業動態：顯示標題、摘要，有推薦說明時加一行 💡 推薦說明（不顯示標籤、日期、來源）；有縮圖（自新聞網址抓到的 og:image）時顯示在右側，沒有就只顯示文字
  fill('indList','indEmpty',newsForOverview('industry',6),function(n){
    var rec=newsRecommend(n);   // 推薦說明：有填才顯示一句（單行省略）
    var th=n.thumb?'<span class="nw-thumb"><img src="../'+newsEsc(n.thumb)+'" alt="" loading="lazy"></span>':'';
    return '<a class="nw-item'+(n.thumb?' has-thumb':'')+'" href="'+detail(n)+'"><span class="nw-item-text"><strong>'+newsEsc(n.title)+'</strong><small title="'+newsEsc(n.summary)+'">'+newsEsc(n.summary)+'</small>'+(rec?'<em class="nw-rec" title="'+newsEsc(rec)+'"><span aria-hidden="true">💡</span>'+newsEsc(rec)+'</em>':'')+'</span>'+th+'</a>';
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

/* Demo 身分切換：高階主管展示無待辦；一般同仁還原示範清單。 */
(function(){
  document.addEventListener('DOMContentLoaded',function(){
    const scenario=document.getElementById('nsDemoPerm');
    const list=document.querySelector('.ov-action-list');
    const counts=Array.from(document.querySelectorAll('.ov-action-summary b'));
    if(!scenario||!list)return;
    const rows=Array.from(list.children);
    const initialCounts=counts.map(count=>count.textContent);
    const empty=document.createElement('div');
    empty.className='ann-empty';
    empty.textContent='目前沒有待辦';
    function render(){
      const executive=scenario.value==='1';
      counts.forEach((count,index)=>{
        count.textContent=executive?'0':initialCounts[index];
        count.parentElement.classList.toggle('is-zero',count.textContent==='0');
      });
      list.replaceChildren(...(executive?[empty]:rows));
    }
    scenario.addEventListener('change',render);
    render();
  });
})();
