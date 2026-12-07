/* 公司大事紀內容頁：資料見 bibian-news-data.js（MILESTONES、MILESTONE_YEARS）。
   上方年份軸：每年一個節點，卡片顯示年度標語（未設定時顯示該年最新事件標題）與事件數；點擊捲動到該年份。最新一年以青色外框強調。
   下方直式時間軸：依年份分組，新到舊；可依分類篩選（全部／重大合作／服務上線／營運里程碑）。網址 #y2026 會直接捲到該年。 */
(function(){
  var $=function(id){return document.getElementById(id)};
  var years=milestoneYears(),cat='全部';
  var yearsEl=$('msYears');yearsEl.style.setProperty('--n',years.length);
  yearsEl.innerHTML=years.map(function(y,i){var latest=i===years.length-1,n=MILESTONES.filter(function(m){return m.year===y}).length;
    return '<a class="ms-node'+(latest?' is-latest':'')+'" href="#y'+y+'"><i class="ms-dot'+(latest?' launch':'')+'"></i><span class="ms-when">'+y+(latest?'・今年':'')+'</span><span class="ms-card"><strong>'+newsEsc(milestoneYearLabel(y))+'</strong><small>'+n+' 件大事</small></span></a>'}).join('');
  var cats=['全部'].concat(Object.keys(MILESTONE_CATS));
  $('msChips').innerHTML=cats.map(function(c){return '<button type="button" class="ms-chip'+(c===cat?' on':'')+'" data-cat="'+c+'" aria-pressed="'+(c===cat)+'">'+c+'</button>'}).join('');
  function render(){
    var rows=MILESTONES.filter(function(m){return cat==='全部'||m.cat===cat});
    $('msCount').textContent='共 '+rows.length+' 件';
    var html='';
    years.slice().reverse().forEach(function(y){
      var ys=rows.filter(function(m){return m.year===y});if(!ys.length)return;
      html+='<section class="ms-year" id="y'+y+'"><h2>'+y+'<small>'+newsEsc(MILESTONE_YEARS[y]||'')+'</small></h2>'+ys.map(function(m){var c=MILESTONE_CATS[m.cat];
        return '<article class="ms-item"><i class="ms-dot '+c+'"></i><div class="ms-item-title">'+newsEsc(m.title)+'<span class="ms-cat '+c+'">'+newsEsc(m.cat)+'</span></div><time>'+m.date+'</time><p>'+newsEsc(m.desc)+'</p></article>'}).join('')+'</section>';
    });
    $('msList').innerHTML=html;$('msEmpty').hidden=rows.length>0;
  }
  $('msChips').addEventListener('click',function(e){var b=e.target.closest('.ms-chip');if(!b)return;cat=b.dataset.cat;
    [].forEach.call(this.children,function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});render()});
  // 點年份：篩選若排除該年就先切回「全部」，再捲動
  yearsEl.addEventListener('click',function(e){var a=e.target.closest('a.ms-node');if(!a)return;e.preventDefault();var id=a.getAttribute('href').slice(1);
    if(!$(id)){cat='全部';[].forEach.call($('msChips').children,function(x){var on=x.dataset.cat==='全部';x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});render()}
    history.replaceState(null,'','#'+id);$(id).scrollIntoView({behavior:'smooth',block:'start'})});
  render();
  if(location.hash&&$(location.hash.slice(1)))setTimeout(function(){$(location.hash.slice(1)).scrollIntoView({block:'start'})},50);
})();
