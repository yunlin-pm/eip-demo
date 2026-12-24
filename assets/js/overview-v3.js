/* 總覽整合版 v3：各區塊只顯示重點，完整內容在「更多」頁。
   筆數：公告 5、營運動態 4、生活誌 1、產業動態 3、大事紀 1。資料與排序沿用各功能既有的資料檔。 */
(function(){
  var $=function(id){return document.getElementById(id)},esc=newsEsc,wk='日一二三四五六';
  var detail=function(n){return 'bibian-news/detail.html?id='+encodeURIComponent(n.id)+'&from=overview'};
  var empty=function(t){return '<p class="v3-empty">'+t+'</p>'};

  /* 今日快訊。假日為 Demo 示意，正式版由假日資料來源同步；各地只顯示今天或 14 天內最近的一筆 */
  var HOLIDAYS={TW:[['2026-12-25','行憲紀念日'],['2027-01-01','元旦'],['2027-02-28','和平紀念日']],JP:[['2027-01-01','元日'],['2027-01-11','成人の日'],['2027-02-11','建国記念の日'],['2027-02-23','天皇誕生日']]};
  var label={TW:'台灣',JP:'日本'},today=NEWS_TODAY;
  var html='<strong>今日快訊</strong><time>'+(today.getMonth()+1)+'/'+today.getDate()+'・星期'+wk[today.getDay()]+'</time>';
  ['TW','JP'].forEach(function(c){
    var h=HOLIDAYS[c].map(function(x){var p=x[0].split('-');return{d:new Date(+p[0],+p[1]-1,+p[2]),n:x[1]}}).filter(function(x){var k=Math.round((x.d-today)/864e5);return k>=0&&k<=14})[0];
    if(!h)return;
    var on=+h.d===+today,when=on?'今天':(h.d.getMonth()+1)+'/'+h.d.getDate();
    html+='<span class="'+c.toLowerCase()+'-info"><i class="'+c.toLowerCase()+'">'+c+'</i>'+when+' '+label[c]+'放假｜'+esc(h.n)+'</span>';
  });
  var ev=newsList('activity').filter(function(n){return n.eventDate&&+n.eventDate===+today})[0];
  if(ev)html+='<a class="company-info" href="'+detail(ev)+'"><i>CBS</i>今日活動｜'+esc(ev.title.replace(/[\u{1F300}-\u{1FAFF}]/gu,''))+'</a>';
  $('v3Today').innerHTML=html;

  /* 公司公告：分類標籤統一灰色；置頂以標題前的圖釘表示 */
  var PIN='<svg class="v3-pin" viewBox="0 0 24 24" role="img" aria-label="置頂"><title>置頂</title><path d="M16 3H8v2l1 1v5l-3 3v2h5v5l1 1 1-1v-5h5v-2l-3-3V6l1-1z"/></svg>';
  $('v3Ann').innerHTML=annSorted().slice(0,5).map(function(r){return '<a href="announcements/detail.html?id='+encodeURIComponent(r.id)+'&from=overview"><div><strong>'+(r.pinned?PIN:'')+annEsc(r.title)+'</strong><small><span class="v3-type">'+annEsc(r.type)+'</span>'+annEsc(r.summary)+'</small></div><time>'+annFmt(r.date).slice(5)+'</time>'+'</a>'}).join('')||empty('目前沒有公告');

  /* 近期營運動態：進行中與即將發生各取，合計 4 筆；進行中最多 2 筆，避免長期活動占滿 */
  var ops=newsList('ops'),on=ops.filter(function(n){return opsGroup(n)==='today'}),soon=ops.filter(function(n){return opsGroup(n)==='soon'});
  var nOn=Math.min(on.length,Math.max(2,4-soon.length)),rows=on.slice(0,nOn).concat(soon.slice(0,4-nOn));
  $('v3Ops').innerHTML=rows.map(function(n){
    var g=opsGroup(n),d=n.startDate,days=Math.round((d-today)/864e5);
    var when=g==='today'?(n.single?'今日':'進行中・至 '+newsFmtShort(n.endDate)):(days===1?'明天':days+' 天後')+(n.single?'':'・至 '+newsFmtShort(n.endDate));
    return '<a class="is-'+g+'" href="'+detail(n)+'"><span class="v3-cal"><i>'+(d.getMonth()+1)+' 月</i><b>'+d.getDate()+'</b></span><div><strong title="'+esc(n.title)+'">'+esc(n.title)+'</strong><small><b>'+when+'</b>　'+esc(n.tag)+'</small></div></a>'}).join('')||empty('目前沒有近期營運動態');

  /* Bibian 生活誌：最新 1 篇大圖 */
  var a=newsForOverview('activity',1)[0];
  $('v3Act').innerHTML=a?'<a class="v3-act" href="'+detail(a)+'">'+(a.cover?'<img src="../'+esc(a.cover)+'" alt=""'+(a.coverPos?' style="object-position:'+esc(a.coverPos)+'"':'')+'>':'')+'<strong>'+esc(a.title)+'</strong><small>'+esc(a.summary)+'</small></a>':empty('目前沒有生活誌內容');

  /* 產業動態：有推薦說明時加一行 💡（單行省略，滑過看全文） */
  $('v3Ind').innerHTML=newsForOverview('industry',3).map(function(n){var rec=newsRecommend(n);return '<a href="'+detail(n)+'"><div><strong>'+esc(n.title)+'</strong><small>'+esc(n.summary)+'</small>'+(rec?'<em title="'+esc(rec)+'"><span aria-hidden="true">💡</span> '+esc(rec)+'</em>':'')+'</div>'+(n.thumb?'<img src="../'+esc(n.thumb)+'" alt="" loading="lazy">':'')+'</a>'}).join('')||empty('目前沒有產業動態');

  /* 公司大事紀：最新 1 筆（MILESTONES 已依日期新到舊排序） */
  var m=MILESTONES[0];
  $('v3Ms').innerHTML=m?'<time>'+m.date.slice(0,7)+'</time><strong>'+esc(m.title)+'</strong><small>'+esc(m.desc)+'</small>':'';
})();
