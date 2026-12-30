/* 沒有手機卡片的管理列表：手機寬度依表格內容自動產生卡片（一筆一張），表格重畫時同步更新。
   用法：在 .table-wrap 加上 data-card-title（標題欄名），可再加 data-card-tag（標籤欄）、data-card-sub（標題旁的編號欄）、data-card-hide（手機不顯示的欄，逗號分隔）。
   名稱為「操作」「帳號操作」「刪除」的欄位固定放在卡片最下方。本檔放在各列表頁自己的程式之後載入。 */
(function(){
  var ACTIONS=['操作','帳號操作','刪除'];
  document.querySelectorAll('.table-wrap[data-card-title]').forEach(function(wrap){
    var body=wrap.querySelector('tbody'),d=wrap.dataset;
    var heads=[].map.call(wrap.querySelectorAll('thead th'),function(th){return th.textContent.trim()});
    var hide=(d.cardHide||'').split(',');
    var box=document.createElement('div');box.className='auto-cards';wrap.after(box);
    function html(td){return td?(td.title?td.title.replace(/&/g,'&amp;').replace(/</g,'&lt;'):td.innerHTML):''}
    function draw(){
      box.innerHTML=[].map.call(body.rows,function(tr){
        if(tr.cells.length!==heads.length)return '<p class="auto-card-empty">'+tr.textContent+'</p>';
        var at=function(name){return name?tr.cells[heads.indexOf(name)]:null};
        var rows=heads.map(function(h,i){
          if(!h||[d.cardTitle,d.cardTag,d.cardSub].concat(ACTIONS,hide).indexOf(h)>=0)return '';
          return '<div><dt>'+h+'</dt><dd>'+html(tr.cells[i])+'</dd></div>'}).join('');
        var acts=ACTIONS.map(function(a){var c=at(a);return c&&c.querySelector('a,button')?c.innerHTML.replace(/\u3000/g,''):''}).join('');
        return '<article class="auto-card"><header><b>'+html(at(d.cardTitle))+'</b>'+(d.cardSub?'<small>'+html(at(d.cardSub))+'</small>':'')+(d.cardTag?html(at(d.cardTag)):'')+'</header><dl>'+rows+'</dl>'+(acts?'<footer>'+acts+'</footer>':'')+'</article>'}).join('');
    }
    draw();new MutationObserver(draw).observe(body,{childList:true,subtree:true,characterData:true});
  });
})();
