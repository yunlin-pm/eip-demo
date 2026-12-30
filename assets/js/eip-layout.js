(function(){
  const modules={
    overview:{label:'總覽',href:'pages/overview.html'},
    forms:{label:'表單申請／簽核',href:'pages/approvals/list.html',sections:[
      {id:'admin',label:'行政相關表單',items:[{id:'claims',label:'請款單管理',href:'pages/approvals/list.html'},{id:'purchases',label:'採購請購單管理 (執行管理)',href:'pages/purchases/list.html'},{id:'purchases-lite',label:'採購請購單管理',href:'pages/purchases-lite/list.html'},{id:'travels',label:'國外出差申請管理',href:'pages/travels/list.html'},{id:'travel-expenses',label:'國外出差請款單管理',href:'pages/travel-expenses/list.html'},{id:'memos',label:'簽呈單管理',href:'pages/memos/list.html'},{id:'seals',label:'公司印鑑申請管理',href:'pages/seals/list.html'},{id:'contract-reviews',label:'合約審閱管理',href:'pages/contract-reviews/list.html'},{id:'contracts',label:'合約送審申請管理',href:'pages/contracts/list.html'},{id:'vq-apply',label:'虛擬卡額度申請管理',href:'pages/virtual-quota-apply/list.html'}]},
      {id:'info',label:'資訊相關表單',items:[{id:'cloud',label:'雲端服務與資源申請管理',href:'pages/cloud-resources/list.html'},{id:'cloud-permission',label:'雲端權限申請管理',href:'pages/cloud-permissions/list.html'},{id:'system-connection',label:'系統連線申請管理',href:'pages/system-connections/list.html'},{id:'eip-permission',label:'EIP 權限申請管理',href:'pages/eip-permissions/list.html'},{id:'ai-tool',label:'AI 工具使用申請管理',href:'pages/ai-tools/list.html'},{id:'requirement',label:'系統需求單管理',href:'pages/requirements/list.html'}]},
      {id:'all-records',label:'全部表單紀錄',href:'pages/all-records/list.html',always:true},
      {id:'delegate',label:'代理人設定',items:[{id:'delegate-settings',label:'人員代理設定',href:'pages/delegates/settings.html'},{id:'my-delegate',label:'我的代理人',href:'pages/delegates/my-delegate.html'}]}
    ]},
    collab:{label:'知識與協作',href:'pages/knowledge/list.html',sections:[
      {id:'discussion',label:'協作討論',href:'pages/discussion/list.html',always:true},
      {id:'knowledge',label:'知識庫',href:'pages/knowledge/list.html',always:true}
    ]},
    specialist:{label:'專員作業',href:'pages/yahoo-accounts/list.html',sections:[
      {id:'yahoo-account',label:'Yahoo API 帳號管理',href:'pages/yahoo-accounts/list.html'}
    ]},
    'it-ops':{label:'資訊作業',href:'pages/ai-accounts/list.html',sections:[
      {id:'sys-resource',label:'系統資源管理',items:[{id:'cloud-admin',label:'雲端服務與資源管理',href:'pages/cloud-admin/list.html'}]},
      {id:'ai-account',label:'AI工具帳號管理',href:'pages/ai-accounts/list.html'}
    ]},
    finance:{label:'財務作業',href:'pages/remittance/vendor-list.html',sections:[
      {id:'vendor',label:'廠商匯款資料',href:'pages/remittance/vendor-list.html'},
      {id:'payroll',label:'員工帳戶資料',href:'pages/remittance/payroll-list.html'},
      {id:'vq-ledger',label:'虛擬信用卡帳務明細',href:'pages/virtual-quota/finance.html'}
    ]},
    'biz-ops':{label:'企業營運管理',href:'pages/virtual-cards/list.html',sections:[
      {id:'virtual-card',label:'公司虛擬信用卡管理（單據版）',href:'pages/virtual-cards/list.html'},
      {id:'virtual-quota',label:'公司虛擬信用卡管理（額度版）',href:'pages/virtual-quota/list.html'}
    ]},
    announcement:{label:'企業資訊管理',href:'pages/announcement-admin/list.html',sections:[
      {id:'announcement-admin',label:'公告管理',href:'pages/announcement-admin/list.html'},
      {id:'company-timeline',label:'公司大事紀',href:'pages/milestone-admin/list.html'},
      {id:'ops-news',label:'近期營運動態',href:'pages/ops-news-admin/list.html'},
      {id:'industry-news',label:'產業動態管理',href:'pages/industry-news-admin/list.html'},
      {id:'activity-log',label:'員工活動紀錄',href:'pages/activity-admin/list.html'},
      {id:'knowledge-admin',label:'知識庫設定',href:'pages/knowledge-admin/list.html',always:true}
    ]},
    organization:{label:'組織員工管理',href:'pages/organization/list.html',sections:[
      {id:'organization',label:'組織管理',href:'pages/organization/list.html'},
      {id:'employees',label:'員工管理',href:'pages/employees/list.html'},
      {id:'permission-groups',label:'系統權限群組管理',href:'pages/permission-groups/list.html'},
      {id:'signoff-groups',label:'簽核資格群組管理',href:'pages/signoff-groups/list.html'},
      {id:'company-features',label:'公司功能開放管理',href:'pages/company-features/list.html'}
    ]},
    personal:{label:'個人專區',href:'pages/virtual-cards/my-list.html',sections:[
      {id:'my-delegate',label:'我的簽核代理人',href:'pages/delegates/my-delegate.html'},
      {id:'my-virtual-card',label:'我的虛擬卡（單據版）',href:'pages/virtual-cards/my-list.html'},
      {id:'my-virtual-quota',label:'我的虛擬卡（額度版）',href:'pages/virtual-quota/my-list.html'},
      {id:'my-submissions',label:'我的投稿',href:'pages/my-submissions/list.html'},
      {id:'meeting-room',label:'會議室預約',href:'pages/meeting-rooms/index.html'},
      {id:'profile',label:'個人資料維護',href:'pages/settings/profile.html'}
    ]}
  };
  const root=(document.body.dataset.eipRoot||'').replace(/\\/g,'/');
  const href=path=>root+path;
  const moduleId=document.body.dataset.eipModule||'overview';
  const activeL2=document.body.dataset.eipL2||'';
  const activeL3=document.body.dataset.eipL3||'';
  const allowed=(document.body.dataset.eipSections||'').split(',').map(x=>x.trim()).filter(Boolean);
  const user=document.body.dataset.eipUser||'示範員工A (T037)';
  const current=modules[moduleId]||modules.overview;
  /* Logo 與平台名稱列只在總覽首頁（pages/overview.html 及 overview-*.html 各版本）顯示，其他頁面不顯示 */
  const isHome=/\/overview(-[\w-]+)?(\.html)?$/.test(location.pathname);
  const header=document.getElementById('eipAppHeader');
  const store={get(k){try{return window.localStorage.getItem(k)}catch(e){return null}},set(k,v){try{window.localStorage.setItem(k,v)}catch(e){}}};
  const ICON_PIN='<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M9.6 1.2l5.2 5.2-1.1 1.1-.9-.3-2.6 2.6.2 2.6-1 1L6.5 10.6 2.3 14.8 1.2 13.7l4.2-4.2L2.7 6.8l1-1 2.6.2 2.6-2.6-.3-.9z"/></svg>';
  const ICON_CLOSE='<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M3 3l10 10M13 3L3 13"/></svg>';
  const ICON_MENU='<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M1 1.5h16M1 7h16M1 12.5h16"/></svg>';
  /* 樹狀選單資料：L1＝模組；L2＝分類（有 items 時可展開 L3，否則直接連結）；L3＝功能頁 */
  function treeHtml(){
    return Object.entries(modules).map(([id,m])=>{
      const isCur=id===moduleId;
      if(!m.sections||!m.sections.length){
        return '<div class="eip-nav-l1"><a class="eip-nav-row eip-nav-l1-row'+(isCur?' is-current':'')+'"'+(isCur?' aria-current="page"':'')+' href="'+href(m.href)+'">'+m.label+'</a></div>';
      }
      const secs=m.sections.filter(s=>s.soon||s.always||!isCur||!allowed.length||allowed.includes(s.id)).map(s=>{
        if(s.soon){return '<span class="eip-nav-row eip-nav-l2-row is-soon" aria-disabled="true" title="尚未開放">'+s.label+'</span>'}
        if(!s.items||!s.items.length){
          const on=isCur&&s.id===activeL2;
          return '<a class="eip-nav-row eip-nav-l2-row'+(on?' is-current':'')+'"'+(on?' aria-current="page"':'')+' href="'+href(s.href)+'">'+s.label+'</a>';
        }
        const openL2=isCur&&s.id===activeL2;
        const items=s.items.map(i=>{const on=isCur&&i.id===activeL3;return '<a class="eip-nav-row eip-nav-l3-row'+(on?' is-current':'')+'"'+(on?' aria-current="page"':'')+' href="'+href(i.href)+'">'+i.label+'</a>'}).join('');
        return '<div class="eip-nav-group eip-nav-l2" data-key="'+id+'/'+s.id+'" data-default-open="'+(openL2?1:0)+'"><button class="eip-nav-row eip-nav-l2-row eip-nav-toggle" type="button" aria-expanded="false"><span class="eip-nav-chev" aria-hidden="true"></span>'+s.label+'</button><div class="eip-nav-children">'+items+'</div></div>';
      }).join('');
      return '<div class="eip-nav-group eip-nav-l1" data-key="'+id+'" data-default-open="'+(isCur?1:0)+'"><button class="eip-nav-row eip-nav-l1-row eip-nav-toggle'+(isCur?' is-current-module':'')+'" type="button" aria-expanded="false"><span class="eip-nav-chev" aria-hidden="true"></span>'+m.label+'</button><div class="eip-nav-children">'+secs+'</div></div>';
    }).join('');
  }
  if(header){
    header.className='eip-app-header';
    header.innerHTML='<div class="eip-app-topbar"><button class="eip-app-navbtn" type="button" aria-label="開啟選單" aria-controls="eipSideNav">'+ICON_MENU+'</button><div class="eip-app-module">'+current.label+'</div><div class="eip-app-company" id="eipCompany"></div><div class="eip-app-profile"><button class="eip-app-profile-trigger" type="button">Hi '+user+' <span class="eip-app-caret">▼</span></button><div class="eip-app-dropdown align-right"><a href="'+href('pages/meeting-rooms/index.html')+'">會議室預約</a><a href="'+href('pages/settings/profile.html')+'">個人資料維護</a><a href="'+href('pages/login.html')+'">登出</a></div></div></div>'+(isHome?'<div class="eip-app-brandbar"><img class="eip-app-brand-logo" src="'+href('assets/img/bibian-logo.svg')+'" alt="Bibian"><strong class="eip-app-brand-name">Bibian EIP 比比昂企業資訊入口平台</strong></div>':'');
    const nav=document.createElement('aside');
    nav.id='eipSideNav';nav.className='eip-side-nav';nav.setAttribute('aria-label','功能選單');
    nav.innerHTML='<div class="eip-side-head"><strong>選單</strong><span class="eip-side-tools"><button class="eip-side-pin" type="button" aria-label="釘選選單" aria-pressed="false" title="釘選選單">'+ICON_PIN+'</button><button class="eip-side-close" type="button" aria-label="關閉選單" title="關閉選單">'+ICON_CLOSE+'</button></span></div><nav class="eip-side-tree">'+treeHtml()+'</nav>';
    const backdrop=document.createElement('div');backdrop.className='eip-nav-backdrop';
    document.body.appendChild(nav);document.body.appendChild(backdrop);
    const body=document.body,pinBtn=nav.querySelector('.eip-side-pin'),navBtn=header.querySelector('.eip-app-navbtn');
    const wide=()=>window.matchMedia('(min-width:1200px)').matches;
    const saved=store.get('eipNavPinned');
    let pinned=saved===null?true:saved==='1';
    let open=false;
    function barH(){const bar=document.querySelector('.demo-preview-bar');if(!bar)return 0;const r=bar.getBoundingClientRect();return Math.max(0,Math.round(r.bottom))}
    function place(){/* 固定在示意列下方（示意列為 sticky，取其目前底緣） */nav.style.top=barH()+'px'}
    function apply(){
      const dock=pinned&&wide();
      body.classList.toggle('eip-nav-pinned',dock);
      body.classList.toggle('eip-nav-open',!dock&&open);
      nav.classList.toggle('is-visible',dock||open);
      pinBtn.setAttribute('aria-pressed',dock?'true':'false');
      pinBtn.title=dock?'取消釘選（收合為抽屜）':'釘選選單';
      pinBtn.setAttribute('aria-label',pinBtn.title);
      pinBtn.classList.toggle('is-on',dock);
      pinBtn.hidden=!wide();
      navBtn.hidden=dock;
      navBtn.setAttribute('aria-expanded',(dock||open)?'true':'false');
      place();
    }
    /* 展開狀態：本頁所在的分類預設展開，使用者展開／收合的結果記在瀏覽器 */
    let openSet=null;try{openSet=JSON.parse(store.get('eipNavOpen')||'null')}catch(e){openSet=null}
    nav.querySelectorAll('.eip-nav-group').forEach(g=>{
      const key=g.dataset.key,forced=g.dataset.defaultOpen==='1'||g.querySelector('.is-current');
      const isOpen=forced||(openSet&&openSet.indexOf(key)>=0);
      g.classList.toggle('is-open',!!isOpen);g.querySelector(':scope>.eip-nav-toggle').setAttribute('aria-expanded',isOpen?'true':'false');
    });
    function saveOpen(){const keys=[...nav.querySelectorAll('.eip-nav-group.is-open')].map(g=>g.dataset.key);store.set('eipNavOpen',JSON.stringify(keys))}
    nav.addEventListener('click',e=>{
      const t=e.target.closest('.eip-nav-toggle');if(!t)return;
      const g=t.parentElement,on=!g.classList.contains('is-open');
      g.classList.toggle('is-open',on);t.setAttribute('aria-expanded',on?'true':'false');saveOpen();
    });
    pinBtn.addEventListener('click',()=>{if(!wide())return;pinned=!pinned;store.set('eipNavPinned',pinned?'1':'0');open=false;apply()});
    nav.querySelector('.eip-side-close').addEventListener('click',()=>{if(pinned&&wide()){pinned=false;store.set('eipNavPinned','0')}open=false;apply()});
    navBtn.addEventListener('click',e=>{e.stopPropagation();open=!open;apply()});
    backdrop.addEventListener('click',()=>{open=false;apply()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){open=false;apply();navBtn.focus()}});
    /* 內嵌在其他頁面（如匯款資料的舊版嵌入頁）時，選單與標題列連結一律在最上層視窗開啟，避免巢狀出現兩條 Demo 返回列 */
    if(window.self!==window.top){document.querySelectorAll('.eip-side-nav a[href],#eipAppHeader a[href]').forEach(l=>{l.target='_top'})}
    window.addEventListener('resize',apply);window.addEventListener('scroll',place,{passive:true});
    apply();
  }
  const footer=document.getElementById('eipAppFooter');
  if(footer){footer.className='eip-app-footer';footer.textContent='Copyright © PChome Bibian Inc. All Rights Reserved.'}
  document.addEventListener('click',e=>{const trigger=e.target.closest('.eip-app-profile-trigger');document.querySelectorAll('.eip-app-profile.open').forEach(x=>{if(!trigger||x!==trigger.parentElement)x.classList.remove('open')});if(trigger){trigger.parentElement.classList.toggle('open');e.stopPropagation();}});
})();

/* 麵包屑：最後一段（目前頁）加粗 */
(function(){
  function mark(){
    document.querySelectorAll('main .breadcrumb,main .crumb').forEach(function(bar){
      var last=bar.lastChild;
      if(!last||last.nodeType!==3||bar.querySelector('.crumb-now'))return;
      var i=last.nodeValue.lastIndexOf('›');if(i<0)return;
      var m=last.nodeValue.slice(i+1).match(/^(\s*)(.*\S)\s*$/);if(!m)return;
      var now=document.createElement('span');now.className='crumb-now';now.textContent=m[2];
      last.nodeValue=last.nodeValue.slice(0,i+1)+m[1];bar.appendChild(now);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mark);else mark();
})();
/* 查看情境判斷：內容頁的欄位全部停用時，加上 body.eip-viewing，由 eip-layout.css 呈現為純文字 */
(function(){
  var FIELD='main .control:is(input,select,textarea):not([type=checkbox],[type=radio],[type=file],[type=hidden])';
  var queued=false;
  function update(){
    queued=false;
    var on=0,off=0;
    document.querySelectorAll(FIELD).forEach(function(el){
      if(el.closest('dialog,[role=dialog]')||!el.getClientRects().length)return;
      if(el.disabled)off++;else on++;
      var empty=el.disabled&&!el.value;
      /* 文字太長被截斷時，滑過可看完整內容 */
      if(el.disabled&&el.value&&el.scrollWidth>el.clientWidth+1){if(!el.title){el.title=el.value;el.dataset.eipTitle='1'}}
      else if(el.dataset.eipTitle){el.removeAttribute('title');delete el.dataset.eipTitle}
      if(el.classList.contains('eip-empty')!==empty)el.classList.toggle('eip-empty',empty);
    });
    var viewing=off>0&&on===0;
    if(document.body.classList.contains('eip-viewing')!==viewing)document.body.classList.toggle('eip-viewing',viewing);
  }
  function queue(){if(!queued){queued=true;setTimeout(update,0)}}
  function start(){
    var main=document.querySelector('main');if(!main||!main.querySelector('.control'))return;
    new MutationObserver(queue).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','hidden','class']});
    document.addEventListener('change',queue);update();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* 捲動時固定的元素：桌機內容頁按鈕列、桌機列表表頭、手機底部按鈕列（樣式見 eip-layout.css） */
(function(){
  var root=document.documentElement,visible=function(el){return el.getClientRects().length>0},mobile=matchMedia('(max-width:700px)');

  /* 固定位置要在 Demo 預覽列下方，才不會被蓋住 */
  function stickyTop(){
    var bar=document.querySelector('.demo-preview-bar');
    return bar&&getComputedStyle(bar).position==='sticky'?bar.offsetHeight:0;
  }
  function measure(){
    root.style.setProperty('--eip-sticky-top',stickyTop()+'px');
    root.style.setProperty('--eip-page-bg',getComputedStyle(document.body).backgroundColor);
  }

  /* 手機底部按鈕列：把上方按鈕列的主要按鈕顯示在底部，點擊時觸發原按鈕。
     「返回」與列印、複製、作廢（.tool-action）留在上方。 */
  function actionBar(){
    var tools=document.querySelector('main .toolbar,.memo-page>.toolbar,body.kb-edit .kb-toolbar'),own=document.querySelector('.v2-form-actions');
    if(!tools&&!own)return;
    var bar=document.createElement('div'),queued=false,last='';bar.className='eip-action-bar';bar.hidden=true;document.body.appendChild(bar);
    function draw(){
      queued=false;
      if(own){
        own.classList.remove('is-empty');
        own.classList.toggle('is-empty',![].some.call(own.querySelectorAll('button,a'),visible));
      }
      if(!tools)return;
      var all=[].slice.call(tools.querySelectorAll('.btn'));
      all.forEach(function(b){b.classList.remove('eip-in-bar')});
      var main=all.filter(function(b){return !b.classList.contains('tool-action')&&!/^←/.test(b.textContent.trim())&&visible(b)});
      /* 有些頁面用按鈕的 id 設定顏色，所以要把實際顏色帶到底部按鈕 */
      var look=main.map(function(b){var s=getComputedStyle(b);return [s.backgroundColor,s.borderColor,s.color]});
      if(mobile.matches)main.forEach(function(b){b.classList.add('eip-in-bar')});
      var sign=main.map(function(b){return b.className+b.innerHTML+b.disabled}).join('|')+mobile.matches;
      if(sign===last)return;last=sign;
      bar.innerHTML='';
      main.forEach(function(b,i){
        var c=document.createElement('button');c.type='button';c.className=b.className.replace('eip-in-bar','').trim();c.innerHTML=b.innerHTML;c.disabled=!!b.disabled;
        c.style.backgroundColor=look[i][0];c.style.borderColor=look[i][1];c.style.color=look[i][2];
        c.onclick=function(){b.click()};bar.appendChild(c);
      });
      bar.hidden=!main.length||!mobile.matches;
      document.body.classList.toggle('eip-has-action-bar',!bar.hidden);
      if(!bar.hidden)root.style.setProperty('--eip-bar-h',bar.offsetHeight+'px');
    }
    var watch=new MutationObserver(queue);
    function observe(){[tools,own].forEach(function(el){if(el)watch.observe(el,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class','style','disabled']})})}
    function run(){watch.disconnect();draw();observe()}
    function queue(){if(!queued){queued=true;setTimeout(run,0)}}
    run();mobile.addEventListener('change',queue);addEventListener('resize',queue);
  }

  /* 桌機列表表頭：表格可左右捲動，不能直接用 position:sticky，改在表頭捲出畫面時顯示一份固定的表頭 */
  function tableHead(wrap){
    var table=wrap.querySelector('table');if(!table||!table.tHead)return;
    var box=document.createElement('div'),frame=0;box.hidden=true;box.setAttribute('aria-hidden','true');document.querySelector('main').appendChild(box);
    function build(){
      var head=table.tHead,copy=table.cloneNode(false),clone=head.cloneNode(true),from=head.querySelectorAll('th'),to=clone.querySelectorAll('th');
      box.className=wrap.className+' eip-table-head';copy.removeAttribute('id');
      clone.querySelectorAll('[id]').forEach(function(el){el.removeAttribute('id')});
      from.forEach(function(th,i){to[i].style.boxSizing='border-box';to[i].style.width=th.getBoundingClientRect().width+'px'});
      copy.style.width=copy.style.minWidth=table.getBoundingClientRect().width+'px';
      copy.appendChild(clone);box.innerHTML='';box.appendChild(copy);
      var a=head.querySelectorAll('input'),b=clone.querySelectorAll('input');a.forEach(function(el,i){b[i].checked=el.checked;b[i].tabIndex=-1});
      clone.querySelectorAll('button,a').forEach(function(el){el.tabIndex=-1});
    }
    function update(rebuild){
      frame=0;
      var top=stickyTop(),r=wrap.getBoundingClientRect(),h=table.tHead.getBoundingClientRect().height,show=!mobile.matches&&visible(wrap)&&r.top<top&&r.bottom>top+h;
      if(!show){box.hidden=true;return}
      if(box.hidden||rebuild===true){box.hidden=false;build()}
      box.style.top=top+'px';box.style.left=r.left+'px';box.style.width=r.width+'px';box.scrollLeft=wrap.scrollLeft;
    }
    function later(){if(!frame)frame=requestAnimationFrame(update)}
    addEventListener('scroll',later,{passive:true});wrap.addEventListener('scroll',later,{passive:true});
    addEventListener('resize',function(){update(true)});
    new MutationObserver(function(){if(!box.hidden)update(true)}).observe(wrap,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','style']});
    table.addEventListener('change',function(){if(!box.hidden)setTimeout(update,0,true)});
    /* 固定表頭上的全選、排序等操作，轉給原本的表頭 */
    box.addEventListener('click',function(e){
      var i=[].indexOf.call(box.querySelectorAll('thead *'),e.target),el=table.tHead.querySelectorAll('*')[i];
      if(!el)return;e.preventDefault();el.click();setTimeout(update,0,true);
    });
  }

  function start(){
    measure();addEventListener('resize',measure);actionBar();
    if(/\/list\.html$/.test(location.pathname))document.querySelectorAll('main .table-wrap').forEach(tableHead);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
// 列印版：已作廢的單據在最上方印出紅框（版面規則見設計規範「列印版」）
window.addEventListener('beforeprint',()=>{
  const sheet=document.querySelector('.print-sheet'),role=document.querySelector('.demo-scenario select');if(!sheet)return;
  let box=sheet.querySelector('.print-void');
  if(role?.value!=='voided'){box?.remove();return}
  if(!box){box=document.createElement('div');box.className='print-void';box.textContent='已作廢（本單已由申請人作廢，簽核流程終止）';sheet.prepend(box)}
});

/* Header 公司選單（規則照 RD 的 Odoo 公司切換）
   一家公司：不顯示。多家：可勾選；深色底為主要公司；預設全勾，選擇保留 1 天。
   Demo 只做 Header 的外觀與操作，各頁列表不跟著篩選。
   Demo 以預覽列的「登入帳號」切換兩種情況，員工管理的公司選項共用同一個設定（window.EIP_LOGIN）。 */
(function(){
  var CBS='網家跨境服務股份有限公司',BBN='比比昂株式會社';
  var SCENARIOS={single:{label:'只屬於網家跨境',companies:[CBS]},multi:{label:'屬於網家跨境、比比昂',companies:[CBS,BBN]}};
  var KEY='eipDemoLogin1',PREF='eipDemoCompany1',DAY=24*60*60*1000;
  function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  var scenario=SCENARIOS[get(KEY)]?get(KEY):'single';
  window.EIP_LOGIN={companies:function(){return SCENARIOS[scenario].companies.slice()}};
  var box=document.getElementById('eipCompany'),picked=[];
  function load(){
    var all=window.EIP_LOGIN.companies(),p=null;
    try{p=JSON.parse(get(PREF)||'null')}catch(e){}
    var kept=p&&Array.isArray(p.list)&&Date.now()-p.ts<DAY?p.list.filter(function(c){return all.indexOf(c)>=0}):[];
    picked=kept.length?kept:all;
  }
  function save(){set(PREF,JSON.stringify({list:picked,ts:Date.now()}))}
  function draw(open){
    if(!box)return;
    var all=window.EIP_LOGIN.companies();
    if(all.length<2){box.innerHTML='';return}
    box.innerHTML='<button class="eip-app-company-trigger" type="button" aria-haspopup="true" aria-expanded="'+!!open+'">'+picked[0]+' <span class="eip-app-caret">▼</span></button><div class="eip-app-company-menu"'+(open?'':' hidden')+'>'+all.map(function(c,i){
      var on=picked.indexOf(c)>=0,main=c===picked[0];
      return '<div class="eip-app-company-row'+(main?' is-main':'')+'"><label><input type="checkbox" data-i="'+i+'"'+(on?' checked':'')+(on&&picked.length===1?' disabled title="至少保留一家公司"':'')+' aria-label="顯示'+c+'的資料"></label><button type="button" data-main="'+i+'"'+(main?' aria-current="true"':'')+'>'+c+'</button></div>'}).join('')+'</div>';
  }
  function isOpen(){var m=box&&box.querySelector('.eip-app-company-menu');return !!m&&!m.hidden}
  if(box){
    box.addEventListener('click',function(e){
      if(e.target.closest('.eip-app-company-trigger')){draw(!isOpen());box.querySelector('.eip-app-company-trigger').focus();return}
      var b=e.target.closest('[data-main]');if(!b)return;
      var c=window.EIP_LOGIN.companies()[b.dataset.main];
      /* 只勾一家時點別家＝換過去；勾多家時＝改成主要公司，其他保留 */
      picked=picked.length===1?[c]:[c].concat(picked.filter(function(x){return x!==c}));save();draw(false);
    });
    box.addEventListener('change',function(e){
      var i=e.target.dataset.i;if(i===undefined)return;
      var c=window.EIP_LOGIN.companies()[i];
      if(e.target.checked)picked.push(c);else picked=picked.filter(function(x){return x!==c});
      save();draw(true);var n=box.querySelector('input[data-i="'+i+'"]');if(n)n.focus();
    });
    document.addEventListener('click',function(e){if(isOpen()&&!e.composedPath().includes(box))draw(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen()){draw(false);box.querySelector('.eip-app-company-trigger').focus()}});
  }
  var bar=document.querySelector('.demo-preview-bar');
  /* 內容頁已有自己的情境選單，不再加；總覽是入口，兩個都放 */
  if(box&&bar&&(!bar.querySelector('.demo-scenario')||/\/overview\.html$/.test(location.pathname))){
    var lab=document.createElement('label');lab.className='demo-scenario';
    lab.innerHTML='登入帳號<select id="loginScenario">'+Object.keys(SCENARIOS).map(function(k){return '<option value="'+k+'">'+SCENARIOS[k].label+'</option>'}).join('')+'</select>';
    bar.appendChild(lab);var sel=lab.querySelector('select');sel.value=scenario;
    sel.addEventListener('change',function(){scenario=sel.value;set(KEY,scenario);load();draw(false);document.dispatchEvent(new CustomEvent('eip-login-change'))});
  }
  load();draw(false);
})();
