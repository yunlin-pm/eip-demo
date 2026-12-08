/* Bibian 動態列表頁：?cat=ops｜industry｜activity 切換分類（預設 ops）；資料見 bibian-news-data.js，只列「已刊登」。
   近期營運動態：含已結束的資料（排最後、灰字），欄位：事件時間（單日事件只顯示一天）／狀態／標籤／標題＋摘要／投稿人。
   產業動態：不使用標籤；刊登日期／縮圖（抓不到時不顯示）＋標題＋摘要／來源／投稿人。員工活動紀錄：以照片卡片呈現，不使用標籤（依活動日期新到舊）。
   右上「我要投稿」開啟 news-submit.js 的投稿彈窗並帶入目前分類。 */
(function(){
  const $=s=>document.querySelector(s),params=new URLSearchParams(location.search);
  const cat=NEWS_CATS[params.get('cat')]?params.get('cat'):'ops',C=NEWS_CATS[cat],data=newsList(cat);
  document.title=C.label+'｜Bibian EIP Demo';
  $('#crumbCat').textContent=$('#pageTitle').textContent=C.label;
  $('#pageDesc').textContent=C.desc+'；同仁可投稿，經管理者審核後刊登。';
  $('#submitBtn').dataset.submitCat=cat;
  $('#tabs').innerHTML=NEWS_CAT_ORDER.map(k=>`<a class="tab${k===cat?' active':''}" href="?cat=${k}"${k===cat?' aria-current="page"':''}>${NEWS_CATS[k].label}</a>`).join('');
  $('#mtabs').innerHTML=NEWS_CAT_ORDER.map(k=>`<a class="${k===cat?'active':''}" href="?cat=${k}">${NEWS_CATS[k].label}</a>`).join('');
  // 產業動態推薦說明：有填才顯示一句（💡，單行省略），同總覽
  const rec=n=>{const r=newsRecommend(n);return r?`<em class="nw-rec" title="${newsEsc(r)}"><span aria-hidden="true">💡</span>${newsEsc(r)}</em>`:''};
  $('#catNote').textContent=cat==='ops'?'排序：今天（今日事件、進行中）→ 即將開始 → 已結束；總覽依同樣順序取前 7 筆。':cat==='industry'?'依刊登日期由新到舊排列。':'依活動日期由新到舊排列。';
  $('#count').textContent=data.length;
  const tag=n=>`<span class="nw-tag" data-tag="${newsEsc(n.tag)}">${newsEsc(n.tag)}</span>`;
  const href=n=>`detail.html?id=${encodeURIComponent(n.id)}`;
  const stateCls={'今日':'on','進行中':'on','即將開始':'soon','已結束':'off'};
  const state=n=>`<span class="nw-state ${stateCls[opsState(n)]}">${opsState(n)}</span>`;
  const period=n=>n.single?`${newsFmt(n.startDate)}（單日）`:`${newsFmt(n.startDate)}～${newsFmtShort(n.endDate)}`;
  if(cat==='activity'){
    $('#tableWrap').hidden=true;$('#cards').hidden=true;$('#gallery').hidden=false;
    $('#gallery').innerHTML=data.map(n=>`<a class="nw-gcard" href="${href(n)}"><div class="nw-cover ${n.tone||''}">${n.cover?`<img src="../../${newsEsc(n.cover)}" alt=""${n.coverPos?` style="object-position:${newsEsc(n.coverPos)}"`:''}>`:`<span aria-hidden="true">${n.icon}</span>`}${n.photos>1?`<span class="nw-photos">${n.photos} 張</span>`:''}</div><strong>${newsEsc(n.title)}</strong><p>${newsEsc(n.summary)}</p><div class="nw-gmeta"><time>${newsFmt(n.eventDate)}</time><span>投稿人：${newsEsc(n.author)}</span></div></a>`).join('');
    $('#mobileEmpty').hidden=data.length>0;
    if(!data.length){$('#gallery').hidden=true}
    return;
  }
  const cols=cat==='ops'
    ?`<tr><th class="col-period">事件時間</th><th class="col-state">狀態</th><th class="col-tag">內容標籤</th><th>標題／摘要</th><th class="col-author">投稿人</th></tr>`
    :`<tr><th class="col-date">刊登日期</th><th>標題／摘要</th><th class="col-author">來源</th><th class="col-author">投稿人</th></tr>`;
  $('#thead').innerHTML=cols;
  $('#rows').innerHTML=data.map(n=>{
    const th=n.thumb?`<span class="nw-thumb"><img src="../../${newsEsc(n.thumb)}" alt="" loading="lazy"></span>`:'';
    const title=`<td class="col-title"><div class="nw-titlecell${n.thumb?' has-thumb':''}">${th}<div><a href="${href(n)}">${newsEsc(n.title)}</a><small title="${newsEsc(n.summary)}">${newsEsc(n.summary)}</small>${rec(n)}</div></div></td>`;
    return cat==='ops'
      ?`<tr class="${opsState(n)==='已結束'?'is-ended':''}"><td>${period(n)}</td><td>${state(n)}</td><td>${tag(n)}</td>${title}<td>${newsEsc(n.author)}</td></tr>`
      :`<tr><td>${newsFmt(n.date)}</td>${title}<td>${n.url?newsEsc(n.source||'—'):'自行撰稿'}</td><td>${newsEsc(n.author)}</td></tr>`;
  }).join('');
  $('#cards').innerHTML=data.map(n=>`<a class="mobile-claim-card ann-card nw-card" href="${href(n)}">${cat==='industry'&&n.thumb?`<span class="nw-thumb nw-card-thumb"><img src="../../${newsEsc(n.thumb)}" alt="" loading="lazy"></span>`:''}<div class="ann-card-head">${cat==='ops'?tag(n)+state(n):`<span class="nw-src">${n.url?newsEsc(n.source):'自行撰稿'}</span>`}</div><strong>${newsEsc(n.title)}</strong><p>${newsEsc(n.summary)}</p>${rec(n)}<time>${cat==='ops'?period(n):newsFmt(n.date)}</time></a>`).join('');
  $('#empty').hidden=$('#mobileEmpty').hidden=data.length>0;
})();
