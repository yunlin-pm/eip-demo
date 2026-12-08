/* 員工投稿彈窗（示意）：近期營運動態、產業動態、員工活動紀錄共用。
   產業動態不使用內容標籤，先選投稿方式：「貼新聞網址」（網址必填，按「抓取內容」帶入標題、摘要與縮圖，Demo 以示意資料模擬）或「自行撰稿」（內容必填）。
   產業動態下方有「總覽顯示預覽」，以總覽的樣式（左側標題＋摘要、右側縮圖）即時呈現。
   頁面上任何帶 data-submit-cat="ops|industry|activity" 的按鈕都會開啟此彈窗並預先帶入分類。
   送出後狀態為「投稿待處理」，管理者在後台設為發佈才刊登，並以 Email 通知投稿人；
   投稿表單沒有發佈公司欄位：新增時發佈公司自動帶投稿人當下所屬公司（管理者處理時可再調整）。
   具「投稿直接發佈」權限（系統權限群組：企業資訊管理 › 近期營運動態，給老闆或特定高階主管）者投稿近期營運動態時：按鈕為「直接發佈」，送出前的確認視窗可選擇發佈公司（預設所屬公司），確認後直接為已發佈、不需管理者處理。
   Demo 於頁首「投稿身分（Demo）」切換一般同仁／投稿直接發佈，記在瀏覽器；送出成功以彈窗告知（需按「我知道了」關閉）。Demo 不實際寫入資料。 */
(function(){
  if(typeof NEWS_CATS==='undefined')return;
  var catOpts=NEWS_CAT_ORDER.map(function(k){return '<option value="'+k+'">'+NEWS_CATS[k].label+'</option>'}).join('');
  var html='<div class="ns-backdrop" id="nsBackdrop" hidden><div class="ns-dialog" role="dialog" aria-modal="true" aria-labelledby="nsTitle">'
   +'<div class="ns-head"><h2 id="nsTitle">我要投稿</h2><button type="button" class="ns-close" data-ns-close aria-label="關閉">×</button></div>'
   +'<form class="ns-body" id="nsForm" novalidate>'
   +'<p class="ns-note" id="nsNote"></p>'
   +'<div class="ns-row2"><div class="ns-field"><label for="nsCat">投稿分類<i>*</i></label><select id="nsCat">'+catOpts+'</select></div>'
   +'<div class="ns-field" id="nsTagField"><label for="nsTag">內容標籤<i>*</i></label><select id="nsTag"></select><small class="ns-hint" id="nsTagHint"></small></div></div>'
   +'<div class="ns-extra" data-cat="ops"><fieldset class="ns-field ns-when"><legend class="ns-label">事件時間<i>*</i></legend>'
   +'<div class="ns-radios"><label><input type="radio" name="nsWhen" value="single"><span>單日事件</span></label><label><input type="radio" name="nsWhen" value="range" checked><span>期間事件</span></label></div>'
   +'<div class="ns-row2" id="nsWhenRange"><div class="ns-field"><label for="nsStart">開始日期<i>*</i></label><input type="date" id="nsStart"></div><div class="ns-field"><label for="nsEnd">結束日期<i>*</i></label><input type="date" id="nsEnd"></div></div>'
   +'<div class="ns-field" id="nsWhenSingle" hidden><label for="nsDay">事件日期<i>*</i></label><input type="date" id="nsDay" style="max-width:calc(50% - 7px)"></div>'
   +'<small class="ns-err" data-for="nsStart"></small><small class="ns-err" data-for="nsDay"></small>'
   +'<small class="ns-hint" id="nsWhenHint"></small><div class="ns-when-note">系統將依事件日期，自動安排於近期營運動態中顯示。</div></fieldset></div>'
   +'<div class="ns-extra" data-cat="industry"><div class="ns-field"><span class="ns-label" id="nsModeLabel">投稿方式<i>*</i></span><div class="ns-seg" role="radiogroup" aria-labelledby="nsModeLabel"><label><input type="radio" name="nsMode" value="url" checked><span>貼新聞網址</span></label><label><input type="radio" name="nsMode" value="write"><span>自行撰稿</span></label></div></div>'
   +'<div class="ns-field" id="nsUrlField"><label for="nsUrl">新聞網址<i>*</i></label><div class="ns-urlrow"><input id="nsUrl" type="url" placeholder="https://"><button type="button" class="ns-btn" id="nsFetch">抓取內容</button></div><small class="ns-hint">貼上網址後按「抓取內容」，系統會帶入標題、摘要與縮圖，帶入後仍可修改。（Demo 模擬：網址含 noimg 視為抓不到縮圖、含 fail 視為抓取失敗）</small><small class="ns-err" data-for="nsUrl"></small><div class="ns-fetch-msg" id="nsFetchMsg" hidden></div></div></div>'
   +'<div class="ns-field"><label for="nsTitleInput">標題<i>*</i></label><input id="nsTitleInput" maxlength="50" placeholder="最多 50 字"><small class="ns-err" data-for="nsTitleInput"></small></div>'
   +'<div class="ns-field"><label for="nsSummary">摘要<i>*</i></label><input id="nsSummary" maxlength="60" placeholder="顯示在總覽與列表，最多 60 字"><small class="ns-err" data-for="nsSummary"></small></div>'
   +'<div class="ns-preview" id="nsPreview" hidden><span class="ns-pv-label">總覽顯示預覽</span><div class="ns-pv-item" id="nsPvItem"><span class="ns-pv-text"><strong id="nsPvTitle"></strong><small id="nsPvSummary"></small></span></div><small class="ns-pv-note" id="nsPvNote"></small></div>'
   +'<div class="ns-field"><label for="nsContent" id="nsContentLabel">內容<i>*</i></label><textarea id="nsContent" rows="5"></textarea><small class="ns-err" data-for="nsContent"></small></div>'
   +'<div class="ns-extra" data-cat="activity"><div class="ns-field"><label for="nsEventDate">活動日期<i>*</i></label><input type="date" id="nsEventDate" style="max-width:220px"><small class="ns-err" data-for="nsEventDate"></small></div></div>'
   +'<div class="ns-field" id="nsFileField"><label for="nsFiles" id="nsFileLabel">封面圖片／附件</label><label class="ns-upload"><input type="file" id="nsFiles" multiple accept="image/*,.pdf"><span>＋ 選擇檔案</span><em id="nsFileNames">尚未選擇檔案</em></label><ul class="ns-files" id="nsFileList" hidden></ul><small class="ns-hint" id="nsFileHint"></small></div>'
   +'</form>'
   +'<div class="ns-foot"><button type="button" class="ns-btn" data-ns-close>取消</button><button type="submit" form="nsForm" class="ns-btn primary" id="nsSubmitBtn">送出審核</button></div>'
   +'</div></div>'
   +'<div class="ns-backdrop" id="nsDone" hidden><div class="ns-dialog ns-done" role="alertdialog" aria-modal="true" aria-labelledby="nsDoneTitle" aria-describedby="nsDoneMsg">'
   +'<div class="ns-done-icon" aria-hidden="true">✓</div><h2 id="nsDoneTitle">投稿成功，等待審核中！</h2>'
   +'<p id="nsDoneMsg"></p>'
   +'<button type="button" class="ns-btn primary" id="nsDoneOk">我知道了</button></div></div>'
   +'<div class="ns-backdrop" id="nsConfirm" hidden><div class="ns-dialog ns-confirm" role="alertdialog" aria-modal="true" aria-labelledby="nsCfTitle" aria-describedby="nsCfWarn">'
   +'<div class="ns-head"><h2 id="nsCfTitle">確認直接發佈</h2></div>'
   +'<div class="ns-body"><p class="ns-cf-warn" id="nsCfWarn">送出後會<b>直接發佈</b>，不經管理者審核，並依事件日期自動顯示在發佈公司同仁的總覽。請確認以下內容。</p>'
   +'<div class="ns-cf-label">總覽顯示預覽</div><div class="ns-cf-preview" id="nsCfPreview"></div>'
   +'<dl class="ns-cf-list" id="nsCfList"></dl></div>'
   +'<div class="ns-foot"><button type="button" class="ns-btn" id="nsCfBack">返回修改</button><button type="button" class="ns-btn primary ns-btn-go" id="nsCfOk">確認直接發佈</button></div></div></div>';
  document.body.insertAdjacentHTML('beforeend',html);
  var $=function(id){return document.getElementById(id)};
  var bd=$('nsBackdrop'),form=$('nsForm'),lastFocus=null,fetched=null,customThumb=null,files=[];
  var mode=function(){var r=form.querySelector('input[name=nsMode]:checked');return r?r.value:'url'};
  function syncCat(){
    var c=$('nsCat').value;
    $('nsTag').innerHTML=NEWS_CATS[c].tags.map(function(t){return '<option>'+t+'</option>'}).join('');
    tagHint();
    // 摘要顯示位置：近期營運動態總覽只顯示標題，摘要只出現在列表；其他分類總覽與列表都會顯示
    $('nsSummary').placeholder=c==='ops'?'顯示在列表，最多 60 字':'顯示在總覽與列表，最多 60 字';
    syncWhen();
    syncDirect();
    form.querySelectorAll('.ns-extra').forEach(function(x){x.hidden=x.dataset.cat!==c});
    var tags=NEWS_CATS[c].tags;$('nsTagField').hidden=!tags.length;
    // 圖片建議尺寸：總覽大圖為 16:9、縮圖會裁成較窄比例，重要內容請放中間
    $('nsFileHint').innerHTML=c==='activity'
      ?'建議尺寸：橫式 16:9，<b>1600 × 900 px</b>（至少 1200 × 675 px），JPG／PNG，單張 5 MB 以內。<br>人物與文字請放在畫面中間，縮圖會裁掉左右兩側；直式海報建議另做一張橫式版當封面。'
      :c==='industry'?'建議尺寸：橫式 4:3，800 × 600 px 以上，JPG／PNG，5 MB 以內；顯示為總覽右側小縮圖，主體請放在中間。'
      :'建議尺寸：橫式 16:9，1200 × 675 px 以上，JPG／PNG，5 MB 以內。';
    fetched=null;$('nsFetchMsg').hidden=true;
    syncMode();clearErr();
  }
  // 產業動態：依投稿方式切換網址欄位、內容是否必填、圖片欄位說明
  function syncMode(){
    var c=$('nsCat').value,ind=c==='industry',url=ind&&mode()==='url';
    $('nsUrlField').hidden=!url;
    $('nsContentLabel').innerHTML=url?'推薦說明<span class="ns-opt">（選填，例如推薦給哪些單位、重點是什麼）</span>':'內容<i>*</i>';
    $('nsFileLabel').textContent=c==='activity'?'活動照片（可多張，第一張為封面）':ind?(url?'自訂縮圖（選填，抓不到縮圖或想換圖時上傳）':'縮圖（選填，顯示在總覽右側）'):'封面圖片／附件';
    // 近期營運動態不需封面圖片：隱藏上傳欄位並清空已選檔案
    var noFile=c==='ops';$('nsFileField').hidden=noFile;if(noFile&&files.length)files.splice(0).forEach(function(f){if(f.url)URL.revokeObjectURL(f.url)});
    $('nsFiles').accept=ind?'image/*':'image/*,.pdf';$('nsFiles').multiple=!ind;
    if(ind&&files.length>1)files.splice(1).forEach(function(f){if(f.url)URL.revokeObjectURL(f.url)});
    renderFiles();
    renderPreview();
  }
  // 總覽顯示預覽：與總覽產業動態相同樣式（左側標題＋摘要、右側縮圖；沒有縮圖只顯示文字）
  function renderPreview(){
    var ind=$('nsCat').value==='industry',t=$('nsTitleInput').value.trim(),m=$('nsSummary').value.trim();
    $('nsPreview').hidden=!ind||(!t&&!m);if($('nsPreview').hidden)return;
    $('nsPvTitle').textContent=t||'（標題）';$('nsPvSummary').textContent=m||'（摘要）';
    var item=$('nsPvItem'),old=item.querySelector('.nw-thumb');if(old)old.remove();
    var src=customThumb||(mode()==='url'&&fetched&&fetched.thumb?(document.body.dataset.eipRoot||'')+fetched.thumb:null);
    item.classList.toggle('has-thumb',!!src);
    if(src)item.insertAdjacentHTML('beforeend','<span class="nw-thumb"><img src="'+src+'" alt=""></span>');
    $('nsPvNote').textContent=src?'':(mode()==='url'&&fetched?'未抓到縮圖，刊登後只顯示文字；可在下方上傳自訂縮圖。':'沒有縮圖時只顯示文字。');
  }
  // 內容標籤下方顯示涵蓋範圍，協助投稿人選對標籤
  function tagHint(){var d=NEWS_CATS[$('nsCat').value].tagDesc,t=$('nsTag').value;$('nsTagHint').textContent=d&&d[t]?'涵蓋：'+d[t]:''}
  // 近期營運動態「事件時間」：單日事件只填事件日期；期間事件填開始與結束日期
  var WHEN_HINT={single:'適用於系統維護、出貨截止日、規則生效日等單一日期的事件。',range:'適用於行銷活動、倉庫盤點、物流班次調整等具有起迄日期的事件。'};
  function whenMode(){var r=form.querySelector('input[name=nsWhen]:checked');return r?r.value:'range'}
  function syncWhen(){var m=whenMode();$('nsWhenRange').hidden=m!=='range';$('nsWhenSingle').hidden=m!=='single';$('nsWhenHint').textContent=WHEN_HINT[m]}
  // 投稿直接發佈（Demo 權限切換）：適用近期營運動態、產業動態、員工活動紀錄（正式系統依各功能的「投稿直接發佈」權限分別判斷；Demo 以一個切換器示意兩者都有）
  var DIRECT_CATS=['ops','industry','activity'];
  var DP_KEY='eipDemoPerm:direct-publish';
  function hasDirect(){try{return localStorage.getItem(DP_KEY)==='1'}catch(e){return false}}
  function isDirect(){return hasDirect()&&DIRECT_CATS.indexOf($('nsCat').value)>=0}
  function syncDirect(){
    var d=isDirect();
    $('nsSubmitBtn').textContent=d?'直接發佈':'送出審核';
    $('nsNote').textContent=d?'你具有「投稿直接發佈」權限：'+NEWS_CATS[$('nsCat').value].label+'送出後直接發佈，不需管理者處理，發佈公司在送出前確認。':'投稿送出後，會由管理者審核；審核通過才會刊登在總覽與動態頁。管理者可能微調標題或封面照片。';
    $('nsNote').classList.toggle('is-direct',d);
  }
  // 頁首 Demo 切換器（有 Demo 頁首時才加入）
  (function(){var bar=document.querySelector('.demo-preview-bar');if(!bar)return;
    bar.insertAdjacentHTML('beforeend','<label class="demo-scenario">投稿身分（Demo）<select id="nsDemoPerm"><option value="0">一般同仁</option><option value="1">投稿直接發佈（高階主管）</option></select></label>');
    var sel=document.getElementById('nsDemoPerm');sel.value=hasDirect()?'1':'0';
    sel.onchange=function(){try{localStorage.setItem(DP_KEY,sel.value)}catch(e){}};
  })();
  function clearErr(){form.querySelectorAll('.ns-err').forEach(function(e){e.textContent=''});form.querySelectorAll('.is-invalid').forEach(function(e){e.classList.remove('is-invalid')})}
  function err(id,msg){var el=$(id);el.classList.add('is-invalid');form.querySelector('.ns-err[data-for="'+id+'"]').textContent=msg}
  /* 抓取新聞網址（Demo 模擬）：正式系統由後端讀取網頁的 og:title／og:description／og:site_name／og:image；
     抓不到圖片時不顯示縮圖，整個抓取失敗時請投稿人手動填寫標題與摘要。 */
  var DEMO_FETCH={title:'日本電商平台年末商戰開跑，跨境訂單預估成長兩成',summary:'日本各大電商平台年末促銷陸續登場，業者預估海外訂單較去年同期成長約兩成。',thumb:'assets/img/news/ind-market.svg'};
  function fetchMsg(cls,text){var m=$('nsFetchMsg');m.className='ns-fetch-msg '+cls;m.textContent=text;m.hidden=!text}
  function doFetch(){
    var u=$('nsUrl').value.trim();clearErr();
    if(!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(u)){err('nsUrl','請輸入完整網址（以 http:// 或 https:// 開頭）');return}
    fetchMsg('is-loading','抓取中…');$('nsFetch').disabled=true;
    setTimeout(function(){
      $('nsFetch').disabled=false;
      if(/fail/i.test(u)){fetched=null;fetchMsg('is-fail','無法讀取這個網址的內容（網站可能限制存取）。請手動填寫標題與摘要，網址仍會保留為原文連結。');renderPreview();$('nsTitleInput').focus();return}
      fetched={title:DEMO_FETCH.title,summary:DEMO_FETCH.summary,thumb:/noimg/i.test(u)?null:DEMO_FETCH.thumb};
      $('nsTitleInput').value=fetched.title;$('nsSummary').value=fetched.summary;
      fetchMsg('is-ok',fetched.thumb?'已帶入標題、摘要與縮圖，可直接修改。':'已帶入標題與摘要（未抓到縮圖），可直接修改。');
      renderPreview();
    },700);
  }
  $('nsFetch').addEventListener('click',doFetch);
  $('nsUrl').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();doFetch()}});
  /* 直接發佈確認視窗：上方為總覽顯示預覽（近期營運動態＝日曆方塊＋內容標籤＋標題；產業動態＝標題＋摘要＋右側縮圖；員工活動紀錄＝封面＋標題＋摘要），下方列出發佈公司與預計發佈內容 */
  function fmtDay(v){var p=v.split('-');return {m:+p[1],d:p[2],s:p[0]+'/'+p[1]+'/'+p[2]}}
  function openConfirm(){
    var single=whenMode()==='single',a=fmtDay(single?$('nsDay').value:$('nsStart').value),b=single?null:fmtDay($('nsEnd').value);
    var tagV=$('nsTag').value,title=$('nsTitleInput').value.trim(),ind=$('nsCat').value==='industry';
    var row=function(k,v){return '<dt>'+k+'</dt><dd>'+v+'</dd>'};
    var comp='<div class="ns-checks" id="nsCfCompanies">'+Object.keys(NEWS_COMPANIES).map(function(k){return '<label><input type="checkbox" name="nsCfCompany" value="'+k+'"'+(k===NEWS_VIEWER_COMPANY?' checked':'')+'> '+NEWS_COMPANIES[k]+'</label>'}).join('')+'</div><small class="ns-err" id="nsCfCompanyErr"></small>';
    var act=$('nsCat').value==='activity';
    $('nsCfWarn').innerHTML='送出後會<b>直接發佈</b>，不經管理者審核，並'+(ind?'立即顯示在發佈公司同仁的總覽與產業動態列表':act?'立即顯示在發佈公司同仁的總覽與 Bibian 生活誌':'依事件日期自動顯示在發佈公司同仁的總覽')+'。請確認以下內容。';
    // 員工活動紀錄：預覽同總覽生活誌大卡（封面 16:9＋標題＋摘要；第一張照片為封面，沒有照片時以色塊示意）
    if(act){
      var imgs=files.filter(function(f){return f.url}),cov=imgs[0];
      $('nsCfPreview').className='ns-cf-preview is-activity';
      $('nsCfPreview').innerHTML='<span class="nw-cover">'+(cov?'<img src="'+cov.url+'" alt="">':'<span aria-hidden="true">📷</span>')+(imgs.length>1?'<span class="nw-photos">'+imgs.length+' 張</span>':'')+'</span><strong>'+newsEsc(title)+'</strong><small>'+newsEsc($('nsSummary').value.trim())+'</small>';
      var ev=$('nsEventDate').value.replace(/-/g,'/');
      $('nsCfList').innerHTML=row('發佈公司<i>*</i>',comp)+row('活動日期',ev)+row('標題',newsEsc(title))+row('摘要',newsEsc($('nsSummary').value.trim()))+row('活動照片',files.length?files.length+' 個檔案（第一張為封面）':'<span class="ns-cf-none">（未上傳）</span>')+row('內容','<div class="ns-cf-content">'+newsEsc($('nsContent').value.trim())+'</div>');
      $('nsConfirm').hidden=false;setTimeout(function(){$('nsCfOk').focus()},30);return;
    }
    // 產業動態：預覽同總覽產業動態（左側標題＋摘要、右側縮圖），沿用投稿彈窗的預覽
    if(ind){
      renderPreview();var pv=$('nsPvItem').cloneNode(true);pv.removeAttribute('id');pv.querySelectorAll('[id]').forEach(function(x){x.removeAttribute('id')});
      $('nsCfPreview').className='ns-cf-preview is-industry';$('nsCfPreview').innerHTML='';$('nsCfPreview').appendChild(pv);
      var url=mode()==='url',body=$('nsContent').value.trim();
      $('nsCfList').innerHTML=row('發佈公司<i>*</i>',comp)+row('投稿方式',url?'貼新聞網址':'自行撰稿')+(url?row('新聞網址','<span class="ns-cf-url">'+newsEsc($('nsUrl').value.trim())+'</span>'):'')+row('標題',newsEsc(title))+row('摘要',newsEsc($('nsSummary').value.trim()))+row(url?'推薦說明':'內容',body?'<div class="ns-cf-content">'+newsEsc(body)+'</div>':'<span class="ns-cf-none">（未填）</span>');
      $('nsConfirm').hidden=false;setTimeout(function(){$('nsCfOk').focus()},30);return;
    }
    $('nsCfPreview').className='ns-cf-preview';
    $('nsCfPreview').innerHTML='<span class="ns-cf-cal"><i>'+a.m+' 月</i><b>'+a.d+'</b></span><span class="ns-cf-body"><strong><span class="nw-tag" data-tag="'+newsEsc(tagV)+'">'+newsEsc(tagV)+'</span>'+newsEsc(title)+'</strong><small>'+(single?'單日事件':'至 '+b.s.slice(5))+'</small></span>';
    // 發佈公司：只有直接發佈時在此選擇，預設投稿人當下所屬公司（comp 見上方）
    $('nsCfList').innerHTML=row('發佈公司<i>*</i>',comp)+row('事件時間',single?a.s+'（單日事件）':a.s+'～'+b.s)+row('內容標籤',newsEsc(tagV))+row('標題',newsEsc(title))+row('摘要',newsEsc($('nsSummary').value.trim()))+row('內容','<div class="ns-cf-content">'+newsEsc($('nsContent').value.trim())+'</div>');
    $('nsConfirm').hidden=false;setTimeout(function(){$('nsCfOk').focus()},30);
  }
  function closeConfirm(){$('nsConfirm').hidden=true;$('nsTitleInput').focus()}
  // 送出完成：關閉投稿彈窗並顯示結果
  function finish(c){
    close();
    // 送出成功改以彈窗告知（需按「我知道了」關閉），避免投稿人沒注意到
    var direct=isDirect();
    $('nsDoneTitle').textContent=direct?'已直接發佈！':'投稿成功，等待審核中！';
    $('nsDoneMsg').innerHTML=direct?'您的「<b>'+NEWS_CATS[c].label+'</b>」已發佈。<br>'+(c==='industry'?'已顯示在發佈公司同仁的總覽與產業動態列表。':c==='activity'?'已顯示在發佈公司同仁的總覽與 Bibian 生活誌。':'系統會依事件日期，自動顯示在發佈公司同仁的總覽。'):'您已成功提交「<b>'+NEWS_CATS[c].label+'</b>」投稿。<br>審核通過後，您的投稿將正式刊登，系統也會透過 Email 通知您。';
    $('nsDone').hidden=false;document.body.classList.add('ns-open');setTimeout(function(){$('nsDoneOk').focus()},30);
  }
  $('nsCfBack').addEventListener('click',closeConfirm);
  $('nsCfOk').addEventListener('click',function(){
    if(!$('nsConfirm').querySelector('input[name=nsCfCompany]:checked')){$('nsCfCompanyErr').textContent='請至少勾選一間發佈公司';return}
    $('nsConfirm').hidden=true;finish($('nsCat').value)});
  $('nsConfirm').addEventListener('change',function(e){if(e.target.name==='nsCfCompany')$('nsCfCompanyErr').textContent=''});
  $('nsConfirm').addEventListener('click',function(e){if(e.target===this)closeConfirm()});
  window.openNewsSubmit=function(cat){
    form.reset();clearFiles();
    if(cat&&NEWS_CATS[cat])$('nsCat').value=cat;
    syncCat();lastFocus=document.activeElement;bd.hidden=false;document.body.classList.add('ns-open');
    setTimeout(function(){$('nsTitleInput').focus()},30);
  };
  function close(){bd.hidden=true;document.body.classList.remove('ns-open');if(lastFocus)lastFocus.focus()}
  $('nsCat').addEventListener('change',syncCat);
  form.querySelectorAll('input[name=nsWhen]').forEach(function(r){r.addEventListener('change',function(){clearErr();syncWhen()})});
  $('nsTag').addEventListener('change',tagHint);
  form.querySelectorAll('input[name=nsMode]').forEach(function(r){r.addEventListener('change',function(){clearErr();syncMode()})});
  $('nsTitleInput').addEventListener('input',renderPreview);$('nsSummary').addEventListener('input',renderPreview);
  /* 已選檔案清單：每個檔案一列（圖片顯示縮圖，PDF 顯示文件圖示），右側「×」可刪除。
     生活誌可多張，第一張標示「封面」；產業動態只能一張（重新選擇會取代），刪除後預覽改回抓到的縮圖或只顯示文字。 */
  function fmtSize(b){return b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB'}
  function renderFiles(){
    var c=$('nsCat').value,list=$('nsFileList');
    list.hidden=!files.length;
    $('nsFileNames').textContent=files.length?(c==='industry'?'已選擇 1 張，重新選擇會取代':'已選擇 '+files.length+' 個檔案，可繼續新增'):'尚未選擇檔案';
    list.innerHTML=files.map(function(f,i){
      var img=f.url?'<img src="'+f.url+'" alt="">':'<span class="ns-file-doc" aria-hidden="true">PDF</span>';
      var cover=c==='activity'&&i===0?'<span class="ns-file-cover">封面</span>':'';
      return '<li class="ns-file"><span class="ns-file-thumb">'+img+'</span><span class="ns-file-name">'+cover+newsEsc(f.file.name)+'<small>'+fmtSize(f.file.size)+'</small></span><button type="button" class="ns-file-del" data-del="'+i+'" aria-label="刪除 '+newsEsc(f.file.name)+'">×</button></li>';
    }).join('');
    customThumb=c==='industry'&&files[0]&&files[0].url?files[0].url:null;
    renderPreview();
  }
  function clearFiles(){files.forEach(function(f){if(f.url)URL.revokeObjectURL(f.url)});files=[];renderFiles()}
  $('nsFiles').addEventListener('change',function(){
    var picked=[].slice.call(this.files).map(function(f){return {file:f,url:/^image\//.test(f.type)?URL.createObjectURL(f):null}});
    if($('nsCat').value==='industry'){clearFiles();files=picked.slice(0,1)}else{files=files.concat(picked)}
    this.value='';renderFiles();
  });
  $('nsFileList').addEventListener('click',function(e){
    var b=e.target.closest('[data-del]');if(!b)return;
    var i=+b.dataset.del,f=files.splice(i,1)[0];if(f&&f.url)URL.revokeObjectURL(f.url);
    renderFiles();
    var next=$('nsFileList').querySelector('[data-del="'+Math.min(i,files.length-1)+'"]');(next||$('nsFiles')).focus();
  });
  form.addEventListener('input',function(e){if(e.target.classList.contains('is-invalid')){e.target.classList.remove('is-invalid');var m=form.querySelector('.ns-err[data-for="'+e.target.id+'"]');if(m)m.textContent=''}});
  function closeDone(){$('nsDone').hidden=true;document.body.classList.remove('ns-open');if(lastFocus)lastFocus.focus()}
  $('nsDoneOk').addEventListener('click',closeDone);
  $('nsDone').addEventListener('click',function(e){if(e.target===this)closeDone()});
  bd.addEventListener('click',function(e){if(e.target===bd||e.target.closest('[data-ns-close]'))close()});
  document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(!$('nsConfirm').hidden){closeConfirm();return}if(!$('nsDone').hidden)closeDone();else if(!bd.hidden)close()});
  form.addEventListener('submit',function(e){
    e.preventDefault();clearErr();
    var c=$('nsCat').value,ok=true;
    var byUrl=c==='industry'&&mode()==='url';
    if(byUrl){var u=$('nsUrl').value.trim();if(!u){err('nsUrl','請貼上新聞網址');ok=false}else if(!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(u)){err('nsUrl','請輸入完整網址（以 http:// 或 https:// 開頭）');ok=false}}
    (byUrl?['nsTitleInput','nsSummary']:['nsTitleInput','nsSummary','nsContent']).forEach(function(id){if(!$(id).value.trim()){err(id,byUrl?'請先抓取內容，或手動填寫':'此欄位必填');ok=false}});
    if(c==='ops'){if(whenMode()==='single'){if(!$('nsDay').value){err('nsDay','請填寫事件日期');ok=false}}else{var s=$('nsStart').value,t=$('nsEnd').value;if(!s||!t){err('nsStart','請填寫開始與結束日期');if(!s)$('nsStart').classList.add('is-invalid');if(!t)$('nsEnd').classList.add('is-invalid');ok=false}else if(t<s){err('nsStart','結束日期不可早於開始日期');$('nsEnd').classList.add('is-invalid');ok=false}}}
    if(c==='activity'&&!$('nsEventDate').value){err('nsEventDate','請填寫活動日期');ok=false}
    if(!ok){var first=form.querySelector('.is-invalid');if(first)first.focus();return}
    // 投稿直接發佈：先顯示確認視窗（預計發佈內容＋直接發佈提醒），確認後才送出
    if(isDirect()){openConfirm();return}
    finish(c);
  });
  document.addEventListener('click',function(e){var b=e.target.closest('[data-submit-cat]');if(b){e.preventDefault();openNewsSubmit(b.dataset.submitCat)}});
})();
