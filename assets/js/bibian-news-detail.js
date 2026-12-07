/* Bibian 動態內容頁：?id=動態編號；from=overview 時「回前頁」回總覽，否則回該分類列表。
   上方「範例動態」下拉可切換 Demo 資料。只顯示已刊登的動態。 */
(function(){
  const $=s=>document.querySelector(s),params=new URLSearchParams(location.search);
  const all=NEWS_CAT_ORDER.reduce((a,k)=>a.concat(newsList(k)),[]);
  const n=newsFind(params.get('id'))||(!params.get('id')?all[0]:null);
  $('#demoPick').innerHTML=all.map(x=>`<option value="${x.id}"${n&&x.id===n.id?' selected':''}>${NEWS_CATS[x.cat].label}｜${newsEsc(x.title.slice(0,18))}</option>`).join('');
  $('#demoPick').addEventListener('change',e=>{location.href='?id='+encodeURIComponent(e.target.value)});
  if(!n||n.status!=='已刊登'){$('#article').hidden=true;$('#missing').hidden=false;return}
  const C=NEWS_CATS[n.cat],listHref='list.html?cat='+n.cat;
  $('#crumbList').textContent=C.label;$('#crumbList').href=listHref;
  $('#backBtn').href=params.get('from')==='overview'?'../overview.html':listHref;
  document.title=n.title+'｜Bibian EIP Demo';
  let tags=n.tag?`<span class="nw-tag" data-tag="${newsEsc(n.tag)}">${newsEsc(n.tag)}</span>`:'';
  if(n.cat==='ops'){const s=opsState(n);tags+=`<span class="nw-state ${{'進行中':'on','即將開始':'soon','已結束':'off'}[s]}">${s}</span>`}
  $('#tags').innerHTML=`<span class="nw-tag">${C.label}</span>`+tags;
  $('#title').textContent=n.title;
  const meta=[];
  if(n.cat==='ops')meta.push(`<span><b>顯示期間</b>　${newsFmt(n.startDate)}～${newsFmt(n.endDate)}</span>`);
  if(n.cat==='activity')meta.push(`<span><b>活動日期</b>　${newsFmt(n.eventDate)}</span>`);
  meta.push(`<span><b>刊登日期</b>　${newsFmt(n.date)}</span>`,`<span><b>投稿人</b>　${newsEsc(n.author)}</span>`);
  $('#meta').innerHTML=meta.join('');
  $('#content').innerHTML=n.content; // Demo 內建內容（正式系統需過濾投稿 HTML）
  if(n.cat==='activity'&&n.photos>0){
    $('#photoSec').hidden=false;$('#photoTitle').textContent=n.photos>1?`活動照片（共 ${n.photos} 張）`:'活動照片';
    // 只有 1 張（例如活動海報）時完整顯示，不裁切
    if(n.photos===1&&n.cover){$('#photos').className='nw-photo-single';$('#photos').innerHTML=`<img src="../../${newsEsc(n.cover)}" alt="${newsEsc(n.title)}">`;}
    else{
    const shown=Math.min(n.photos,8);
    $('#photos').innerHTML=Array.from({length:shown},(_,i)=>i===0&&n.cover?`<div class="nw-cover"><img src="../../${newsEsc(n.cover)}" alt="${newsEsc(n.title)}"></div>`:`<div class="nw-cover ${n.tone||''}"><span aria-hidden="true">${n.icon}</span>${i===shown-1&&n.photos>shown?`<span class="nw-photos">＋${n.photos-shown} 張</span>`:''}</div>`).join('');
    }
  }
  // 產業動態：原文卡片（縮圖＋來源＋標題＋網址），內容區為投稿人的推薦說明（沒填就不顯示）
  if(n.cat==='industry'){
    $('#sourceSec').hidden=false;$('#sourceSec').querySelector('h2').textContent='新聞原文';
    $('#source').innerHTML=`<a class="nw-link-card${n.thumb?' has-thumb':''}" href="${newsEsc(n.url)}" target="_blank" rel="noopener noreferrer">${n.thumb?`<span class="nw-thumb"><img src="../../${newsEsc(n.thumb)}" alt=""></span>`:''}<span class="nw-link-body"><span class="nw-src">${newsEsc(n.source)}</span><strong>${newsEsc(n.title)}</strong><small>${newsEsc(n.summary)}</small><em>${newsEsc(n.url)}</em></span><span class="nw-link-go">閱讀原文 ↗</span></a><div class="nw-review-note">Demo 網址為示意（example.com），無法實際開啟</div>`;
    const sec=$('#content').closest('.ann-section');
    if(n.content){sec.insertAdjacentHTML('afterbegin','<h2>推薦說明</h2>')}else{sec.hidden=true}
    $('#article').insertBefore($('#sourceSec'),sec);
  }
})();
