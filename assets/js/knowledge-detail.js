/* 知識內容（查閱）：顯示在知識庫框架的右側，頁籤、查詢區、左側分類由 knowledge-list.js 處理。同一筆知識可含文章、檔案、連結；有維護權限者顯示「編輯」。無閱覽權限時不透露名稱。 */
(function(){
  const $=s=>document.querySelector(s),P=new URLSearchParams(location.search),id=P.get('id')||'KN-2026-0008',x=kbItem(id);
  P.delete('id');P.delete('role');const back='list.html'+(String(P)?'?'+kbEsc(String(P)):''),keep=String(P)?'&'+kbEsc(String(P)):'';
  const crumb=t=>`<a href="../overview.html">總覽</a>　›　知識與協作　›　<a href="list.html">知識庫</a>${t}`;
  if(!x||!kbItemVisible(x)){
    $('#crumb').innerHTML=crumb('');$('#toolbar').innerHTML='<a class="btn" href="'+back+'">← 返回列表</a>';
    $('#doc').innerHTML='<section class="panel"><div class="kb-empty"><h2>無法查閱此內容</h2><p>這筆知識不存在、已停用，或您沒有閱覽權限。如需查閱，請洽知識庫管理者。</p></div></section>';kbInitPage();return}
  document.title=x.name+'｜Bibian EIP Demo';
  $('#crumb').innerHTML=crumb(kbChain(x.cat).map(c=>`　›　<a href="list.html?cat=${c.id}">${kbEsc(c.name)}</a>`).join(''));
  /* 置頂：只有分類管理者可設定，限已發布；不影響最後更新日期 */
  const canPin=x.status==='已發布'&&kbIsManager(x.cat);
  function bar(){const f=kbIsFav(x.id);$('#toolbar').innerHTML=`<a class="btn" href="${back}">← 返回列表</a><span class="kb-grow"></span><button class="btn" id="fav" type="button" aria-pressed="${f}">${f?'★ 已收藏':'☆ 收藏'}</button>${canPin?`<button class="btn" id="pin" type="button">${x.pin?'取消置頂':'置頂'}</button>`:''}${kbCanEdit(x.cat)?`<a class="btn primary" href="edit.html?mode=edit&id=${x.id}">編輯</a>`:''}`;$('#fav').onclick=()=>{kbToggleFav(x.id);bar();$('#fav').focus();kbToast(kbIsFav(x.id)?'已加入我的收藏':'已取消收藏')};
    if(canPin)$('#pin').onclick=()=>{x.pin=!x.pin;x.history=[{at:KB_TODAY,who:kbMe.code,what:x.pin?'置頂':'取消置頂'},...(x.history||[{at:x.updated,who:x.owner,what:'更新內容'}])];kbSave();kbFlash(x.pin?'已置頂，會顯示在列表最前面':'已取消置頂');location.reload()}}
  const ext=n=>(n.split('.').pop()||'').toUpperCase().slice(0,4);
  const block=c=>c.type==='article'?`<div class="kb-article">${c.html}</div>`:c.type==='file'?`<button type="button" class="kb-res" data-demo="Demo：開啟檔案預覽"><span class="file-thumb">${kbEsc(ext(c.name))}</span><span><b>${kbEsc(c.name)}</b><small>${kbEsc(c.size||'')}</small></span><em>預覽</em></button>`:`<button type="button" class="kb-res" data-demo="Demo：在新分頁開啟 ${kbEsc(c.sys)}"><span class="kb-sys">↗</span><span><b>${kbEsc(c.name)}</b><small>${kbEsc(c.sys)}・開啟時依原系統的權限</small></span><em>開啟</em></button>`;
  /* 依編輯時的順序顯示；相鄰且同形式的檔案、連結合併成一段 */
  const secs=x.contents.reduce((a,c)=>{const l=a[a.length-1];if(l&&l.t===c.type&&c.type!=='article')l.r.push(c);else a.push({t:c.type,r:[c]});return a},[]).map(g=>`<section class="kb-sec">${g.t==='article'?'':`<h3>${kbTypeLabel[g.t]}</h3>`}${g.r.map(block).join('')}</section>`).join('');
  const rel=kb.items.filter(y=>y!==x&&y.status==='已發布'&&kbItemVisible(y)).map(y=>[y,y.tags.filter(t=>x.tags.includes(t)).length+(y.cat===x.cat?1:0)]).filter(r=>r[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,3).map(r=>r[0]);
  /* 基本資訊一行：分類已在路徑與左側顯示，不重複；閱覽範圍只在編輯頁顯示 */
  const info=[['內容聯絡人',`<span title="對內容有疑問時，可聯絡這位同仁">${kbEsc(kbWho(x.owner))}</span>`],['最後更新',kbDate(x.updated)]];
  info.push(['編號',x.id]);
  const hist=(kbCanEdit(x.cat)?[...(x.history||[]),{at:x.updated,who:x.owner,what:x.history?null:'更新內容'}].filter(h=>h.what):[]);
  $('#doc').innerHTML=`${kbOn(x.cat)?'':'<div class="kb-warn">所屬分類已停用，只有分類管理者看得到。</div>'}${x.status==='已發布'?'':`<div class="kb-warn">${x.status==='草稿'?'這是草稿，只有此分類的維護者看得到。':'此內容已停用，不再是現行有效版本，只有此分類的維護者看得到。'}</div>`}<article class="panel kb-body"><header><h2>${kbEsc(x.name)}</h2><p>${kbEsc(x.desc)}</p><div class="kb-row-sub">${x.status!=='已發布'||kbCanEdit(x.cat)?kbStatusTag(x.status):''}${x.tags.map(t=>`<a class="kb-tag" href="list.html?f=tag&q=${encodeURIComponent(t)}">${kbEsc(t)}</a>`).join('')}</div><dl class="kb-meta">${info.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></header>${secs}</article><div class="kb-extra">${rel.length?`<section class="panel"><h2>相關知識</h2><ul class="kb-rel">${rel.map(y=>`<li><a href="detail.html?id=${y.id}${keep}">${kbEsc(y.name)}</a><small>${kbEsc(kbPath(y.cat))}</small></li>`).join('')}</ul></section>`:''}${hist.length?`<section class="panel"><h2>異動紀錄</h2><ul class="kb-rel">${hist.map(h=>`<li><span>${kbEsc(h.what)}</span><small>${kbDate(h.at)}　${kbEsc(kbWho(h.who))}</small></li>`).join('')}</ul></section>`:''}</div>`;
  kbPaintFigures($('#doc'));bar();
  $('#doc').addEventListener('click',e=>{const b=e.target.closest('[data-demo]');if(b)kbToast(b.dataset.demo)});
  kbInitPage();
})();
