// 手機明細卡片（設計規範「明細列」）：把表頭文字寫到每一格，手機版由 line-cards.css 排成一筆一張卡片。
// 用法：<table data-line-cards="connection">，新增、刪除列後會自動補上標題。
(()=>{
  document.querySelectorAll('table[data-line-cards]').forEach(table=>{
    const heads=[...table.tHead.rows[0].cells].map(th=>({text:th.textContent.replace(/\s+/g,' ').trim(),req:th.classList.contains('req')||!!th.querySelector('.req')}));
    const body=table.tBodies[0];
    const mark=()=>[...body.rows].forEach(row=>[...row.cells].forEach((td,i)=>{
      const h=heads[i];if(!h||!h.text||td.dataset.cardLabel===h.text)return;
      td.dataset.cardLabel=h.text;if(h.req||td.querySelector('[required]'))td.dataset.cardReq='1';
    }));
    mark();new MutationObserver(mark).observe(body,{childList:true});
  });
})();
