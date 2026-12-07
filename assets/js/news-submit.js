/* 員工投稿彈窗（示意）：近期營運動態、產業動態、員工活動紀錄共用。
   產業動態不使用內容標籤：改為貼上新聞網址，按「抓取內容」帶入標題、摘要、來源與縮圖（Demo 以示意資料模擬）。
   頁面上任何帶 data-submit-cat="ops|industry|activity" 的按鈕都會開啟此彈窗並預先帶入分類。
   送出後狀態為「待審核」，管理者審核通過才刊登；Demo 不實際寫入資料，只檢查必填並顯示送出結果。 */
(function(){
  if(typeof NEWS_CATS==='undefined')return;
  var catOpts=NEWS_CAT_ORDER.map(function(k){return '<option value="'+k+'">'+NEWS_CATS[k].label+'</option>'}).join('');
  var html='<div class="ns-backdrop" id="nsBackdrop" hidden><div class="ns-dialog" role="dialog" aria-modal="true" aria-labelledby="nsTitle">'
   +'<div class="ns-head"><h2 id="nsTitle">我要投稿</h2><button type="button" class="ns-close" data-ns-close aria-label="關閉">×</button></div>'
   +'<form class="ns-body" id="nsForm" novalidate>'
   +'<p class="ns-note">投稿送出後，會由管理者審核；審核通過才會刊登在總覽與動態頁。管理者可能微調標題或封面照片。</p>'
   +'<div class="ns-row2"><div class="ns-field"><label for="nsCat">投稿分類<i>*</i></label><select id="nsCat">'+catOpts+'</select></div>'
   +'<div class="ns-field" id="nsTagField"><label for="nsTag">內容標籤<i>*</i></label><select id="nsTag"></select></div></div>'
   +'<div class="ns-extra" data-cat="industry"><div class="ns-field"><label for="nsUrl">新聞網址<i>*</i></label><div class="ns-urlrow"><input id="nsUrl" type="url" placeholder="https://"><button type="button" class="ns-btn" id="nsFetch">抓取內容</button></div><small class="ns-hint">貼上網址後按「抓取內容」，系統會帶入標題、摘要、來源與縮圖，帶入後仍可修改。（Demo 模擬：網址含 noimg 視為抓不到縮圖、含 fail 視為抓取失敗）</small><small class="ns-err" data-for="nsUrl"></small></div>'
   +'<div class="ns-preview" id="nsPreview" hidden></div>'
   +'<div class="ns-field"><label for="nsSource">來源</label><input id="nsSource" placeholder="媒體或網站名稱，抓取後自動帶入"></div></div>'
   +'<div class="ns-field"><label for="nsTitleInput">標題<i>*</i></label><input id="nsTitleInput" maxlength="50" placeholder="最多 50 字"><small class="ns-err" data-for="nsTitleInput"></small></div>'
   +'<div class="ns-field"><label for="nsSummary">摘要<i>*</i></label><input id="nsSummary" maxlength="60" placeholder="顯示在總覽與列表，最多 60 字"><small class="ns-err" data-for="nsSummary"></small></div>'
   +'<div class="ns-field"><label for="nsContent" id="nsContentLabel">內容<i>*</i></label><textarea id="nsContent" rows="5"></textarea><small class="ns-err" data-for="nsContent"></small></div>'
   +'<div class="ns-extra" data-cat="ops"><div class="ns-field"><label>顯示期間<i>*</i></label><div class="ns-range"><input type="date" id="nsStart"><span>～</span><input type="date" id="nsEnd"></div><small class="ns-hint">超過結束日後自動從總覽下架</small><small class="ns-err" data-for="nsStart"></small></div></div>'
   +'<div class="ns-extra" data-cat="activity"><div class="ns-field"><label for="nsEventDate">活動日期<i>*</i></label><input type="date" id="nsEventDate" style="max-width:220px"><small class="ns-err" data-for="nsEventDate"></small></div></div>'
   +'<div class="ns-field" id="nsFileField"><label for="nsFiles" id="nsFileLabel">封面圖片／附件</label><label class="ns-upload"><input type="file" id="nsFiles" multiple accept="image/*,.pdf"><span>＋ 選擇檔案</span><em id="nsFileNames">尚未選擇檔案</em></label></div>'
   +'</form>'
   +'<div class="ns-foot"><button type="button" class="ns-btn" data-ns-close>取消</button><button type="submit" form="nsForm" class="ns-btn primary">送出審核</button></div>'
   +'</div></div><div class="ns-toast" id="nsToast" role="status" hidden></div>';
  document.body.insertAdjacentHTML('beforeend',html);
  var $=function(id){return document.getElementById(id)};
  var bd=$('nsBackdrop'),form=$('nsForm'),lastFocus=null,fetched=null;
  function syncCat(){
    var c=$('nsCat').value;
    $('nsTag').innerHTML=NEWS_CATS[c].tags.map(function(t){return '<option>'+t+'</option>'}).join('');
    form.querySelectorAll('.ns-extra').forEach(function(x){x.hidden=x.dataset.cat!==c});
    var tags=NEWS_CATS[c].tags;$('nsTagField').hidden=!tags.length;
    $('nsContentLabel').innerHTML=c==='industry'?'推薦說明<span class="ns-opt">（選填，例如推薦給哪些單位、重點是什麼）</span>':'內容<i>*</i>';
    $('nsFileLabel').textContent=c==='activity'?'活動照片（可多張，第一張為封面）':c==='industry'?'自訂縮圖（選填，抓不到縮圖或想換圖時上傳）':'封面圖片／附件';
    $('nsPreview').hidden=true;$('nsPreview').innerHTML='';fetched=null;
    clearErr();
  }
  function clearErr(){form.querySelectorAll('.ns-err').forEach(function(e){e.textContent=''});form.querySelectorAll('.is-invalid').forEach(function(e){e.classList.remove('is-invalid')})}
  function err(id,msg){var el=$(id);el.classList.add('is-invalid');form.querySelector('.ns-err[data-for="'+id+'"]').textContent=msg}
  /* 抓取新聞網址（Demo 模擬）：正式系統由後端讀取網頁的 og:title／og:description／og:site_name／og:image；
     抓不到圖片時不顯示縮圖，整個抓取失敗時請投稿人手動填寫標題與摘要。 */
  var DEMO_FETCH={title:'日本電商平台年末商戰開跑，跨境訂單預估成長兩成',summary:'日本各大電商平台年末促銷陸續登場，業者預估海外訂單較去年同期成長約兩成。',source:'示意財經新聞',thumb:'assets/img/news/ind-market.svg'};
  function preview(html){$('nsPreview').innerHTML=html;$('nsPreview').hidden=!html}
  function doFetch(){
    var u=$('nsUrl').value.trim();clearErr();
    if(!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(u)){err('nsUrl','請輸入完整網址（以 http:// 或 https:// 開頭）');return}
    preview('<div class="ns-pv-loading">抓取中…</div>');$('nsFetch').disabled=true;
    setTimeout(function(){
      $('nsFetch').disabled=false;
      if(/fail/i.test(u)){fetched=null;preview('<div class="ns-pv-fail">無法讀取這個網址的內容（網站可能限制存取）。請手動填寫標題與摘要，網址仍會保留為原文連結。</div>');$('nsTitleInput').focus();return}
      var host=u.replace(/^https?:\/\//i,'').split('/')[0];
      fetched={title:DEMO_FETCH.title,summary:DEMO_FETCH.summary,source:DEMO_FETCH.source,thumb:/noimg/i.test(u)?null:DEMO_FETCH.thumb};
      $('nsTitleInput').value=fetched.title;$('nsSummary').value=fetched.summary;$('nsSource').value=fetched.source;
      var root=(document.body.dataset.eipRoot||'');
      preview('<div class="ns-pv-card'+(fetched.thumb?' has-thumb':'')+'">'+(fetched.thumb?'<span class="nw-thumb"><img src="'+root+fetched.thumb+'" alt=""></span>':'')+'<span class="ns-pv-body"><span class="nw-src">'+newsEsc(fetched.source)+'・'+newsEsc(host)+'</span><strong>'+newsEsc(fetched.title)+'</strong><small>'+newsEsc(fetched.summary)+'</small>'+(fetched.thumb?'':'<em>未抓到縮圖，刊登後只顯示文字；可在下方自訂縮圖</em>')+'</span></div><div class="ns-pv-ok">已帶入標題、摘要與來源，可直接修改。</div>');
    },700);
  }
  $('nsFetch').addEventListener('click',doFetch);
  $('nsUrl').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();doFetch()}});
  window.openNewsSubmit=function(cat){
    form.reset();$('nsFileNames').textContent='尚未選擇檔案';
    if(cat&&NEWS_CATS[cat])$('nsCat').value=cat;
    syncCat();lastFocus=document.activeElement;bd.hidden=false;document.body.classList.add('ns-open');
    setTimeout(function(){$('nsTitleInput').focus()},30);
  };
  function close(){bd.hidden=true;document.body.classList.remove('ns-open');if(lastFocus)lastFocus.focus()}
  $('nsCat').addEventListener('change',syncCat);
  $('nsFiles').addEventListener('change',function(){var f=[].slice.call(this.files).map(function(x){return x.name});$('nsFileNames').textContent=f.length?f.join('、'):'尚未選擇檔案'});
  form.addEventListener('input',function(e){if(e.target.classList.contains('is-invalid')){e.target.classList.remove('is-invalid');var m=form.querySelector('.ns-err[data-for="'+e.target.id+'"]');if(m)m.textContent=''}});
  bd.addEventListener('click',function(e){if(e.target===bd||e.target.closest('[data-ns-close]'))close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!bd.hidden)close()});
  form.addEventListener('submit',function(e){
    e.preventDefault();clearErr();
    var c=$('nsCat').value,ok=true;
    if(c==='industry'){var u=$('nsUrl').value.trim();if(!u){err('nsUrl','請貼上新聞網址');ok=false}else if(!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(u)){err('nsUrl','請輸入完整網址（以 http:// 或 https:// 開頭）');ok=false}}
    (c==='industry'?['nsTitleInput','nsSummary']:['nsTitleInput','nsSummary','nsContent']).forEach(function(id){if(!$(id).value.trim()){err(id,c==='industry'?'請先抓取內容，或手動填寫':'此欄位必填');ok=false}});
    if(c==='ops'){var s=$('nsStart').value,t=$('nsEnd').value;if(!s||!t){err('nsStart','請填寫開始與結束日期');ok=false}else if(t<s){err('nsStart','結束日不可早於開始日');ok=false}}
    if(c==='activity'&&!$('nsEventDate').value){err('nsEventDate','請填寫活動日期');ok=false}
    if(!ok){var first=form.querySelector('.is-invalid');if(first)first.focus();return}
    close();
    var toast=$('nsToast');toast.textContent='已送出「'+NEWS_CATS[c].label+'」投稿，狀態：待審核。管理者審核通過後才會刊登。';toast.hidden=false;
    clearTimeout(toast._t);toast._t=setTimeout(function(){toast.hidden=true},4200);
  });
  document.addEventListener('click',function(e){var b=e.target.closest('[data-submit-cat]');if(b){e.preventDefault();openNewsSubmit(b.dataset.submitCat)}});
})();
