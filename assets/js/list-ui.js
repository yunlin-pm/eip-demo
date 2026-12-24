/* 列表頁共用操作（做法與 RD 的 Odoo 列表一致，規則見 docs/規格文件/EIP_表單申請簽核.md「列表頁共用規則」）
   1. 進階篩選：.field.is-adv 預設收合；每個列表各自記住上次的展開狀態；收合時顯示已填幾個條件。
   2. 頁籤筆數：該頁籤的全部筆數，不受查詢條件影響。使用各列表頁既有的 tab 變數與 filtered()。
   3. 分頁文字：沒有分頁程式的列表（.pager[data-one-page]）顯示「1-筆數 / 筆數」。
   本檔要放在各列表頁自己的程式之後載入。 */
(function(){
  var filters=document.querySelector('main .filters'),count=document.querySelector('#count,#resultCount');
  var FIELD='input:not([type=button]),select';

  /* 進階篩選 */
  function setupAdvanced(){
    if(!filters||!filters.querySelector('.is-adv'))return;
    var actions=filters.querySelector('.filter-actions'),key='eip-list-adv:'+location.pathname.split('/').slice(-2).join('/'),open=false;
    try{open=localStorage.getItem(key)==='1'}catch(e){}
    var btn=document.createElement('button');btn.type='button';btn.className='adv-toggle';
    actions.classList.add('has-adv');actions.insertBefore(btn,actions.firstChild);
    function filled(field){
      return [].some.call(field.querySelectorAll(FIELD),function(el){
        if(el.type==='checkbox')return el.checked;
        return el.value!==''&&!(el.tagName==='SELECT'&&el.value==='all')});
    }
    function hiddenFields(){
      var mobile=matchMedia('(max-width:700px)').matches;
      return [].filter.call(filters.querySelectorAll('.is-adv'+(mobile?',.is-adv-mobile':'')),function(f){return !f.hidden});
    }
    function draw(){
      var n=hiddenFields().filter(filled).length;
      filters.classList.toggle('is-collapsed',!open);
      btn.textContent=open?'收合進階篩選':'進階篩選'+(n?' ('+n+')':'');
      btn.setAttribute('aria-expanded',String(open));
    }
    btn.onclick=function(){open=!open;try{localStorage.setItem(key,open?'1':'0')}catch(e){}draw()};
    ['input','change'].forEach(function(t){filters.addEventListener(t,draw)});
    actions.addEventListener('click',function(e){if(e.target!==btn)setTimeout(draw,0)});
    draw();
  }

  /* 頁籤筆數：暫時清空查詢條件、逐一切換頁籤計算，再還原 */
  function drawTabs(){
    if(typeof tab==='undefined'||typeof filtered!=='function')return;
    var tabs=document.querySelectorAll('.tab[data-tab]');if(!tabs.length)return;
    var els=filters?[].filter.call(filters.querySelectorAll(FIELD),function(el){return !el.closest('[data-not-filter]')}):[];
    var saved=els.map(function(el){return el.type==='checkbox'?el.checked:el.value}),current=tab,n={};
    els.forEach(function(el){if(el.type==='checkbox')el.checked=false;else if(el.tagName==='SELECT')el.selectedIndex=0;else el.value=''});
    try{tabs.forEach(function(b){tab=b.dataset.tab;n[tab]=filtered().length})}
    finally{tab=current;els.forEach(function(el,i){if(el.type==='checkbox')el.checked=saved[i];else el.value=saved[i]})}
    tabs.forEach(function(b){
      var c=b.querySelector('.tab-count');
      if(!c){c=document.createElement('span');c.className='tab-count';b.appendChild(c)}
      c.textContent=n[b.dataset.tab];
    });
    document.querySelectorAll('#mobileTab option').forEach(function(o){
      if(!(o.value in n))return;
      if(!o.dataset.label)o.dataset.label=o.textContent;
      o.textContent=o.dataset.label+' ('+n[o.value]+')';
    });
  }

  function drawPager(){
    var p=document.querySelector('.pager[data-one-page] .pager-count');if(!p||!count)return;
    var n=Number(count.textContent)||0;p.textContent=(n?'1-'+n:'0')+' / '+n;
  }

  setupAdvanced();drawTabs();drawPager();
  /* 列表每次重新查詢都會更新筆數，跟著更新 */
  if(count)new MutationObserver(function(){drawTabs();drawPager()}).observe(count,{childList:true,characterData:true,subtree:true});
})();
