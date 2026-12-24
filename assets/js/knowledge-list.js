/* 內容頁（body.kb-detail）共用本檔的頁籤、查詢區與左側分類；在內容頁操作這些項目時，帶條件回到列表。
   查詢範圍跟著左側分類：所有分類＝全部；選了某分類＝該分類與其下層。
   知識庫：分類瀏覽、搜尋、清單／卡片檢視；依身分顯示「新增知識」「編輯分類」「新增子分類」。 */
(function(){
  const $=s=>document.querySelector(s),P=new URLSearchParams(location.search);
  const S={cat:kbCat(P.get('cat'))&&kbCanView(P.get('cat'))?P.get('cat'):'',tab:P.get('tab')||'all',q:P.get('q')||'',f:['name','body','tag'].includes(P.get('f'))?P.get('f'):'',status:P.get('status')||'',view:P.get('view')||''};
  const DETAIL=document.body.classList.contains('kb-detail'),shown=DETAIL?kbItem(P.get('id')||'KN-2026-0008'):null,on=()=>DETAIL?(shown&&kbItemVisible(shown)?shown.cat:''):S.cat;
  const openSet=new Set();
  const editable=kbEditableCats();
  if(S.tab==='mine'&&!editable.length)S.tab='all';
  function query(){const u=new URLSearchParams();['cat','tab','f','q','status','view'].forEach(k=>{if(S[k]&&!(k==='f'&&!S.q)&&!(k==='tab'&&S.tab==='all'))u.set(k,S[k])});return String(u)}
  function url(){const u=query();history.replaceState(null,'',location.pathname+(u?'?'+u:''))}
  function go(){const u=query();location.href='list.html'+(u?'?'+u:'')}
  const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
  const inTab=x=>S.tab==='mine'?kbCanEdit(x.cat):kbOn(x.cat)&&(S.tab==='fav'?kbIsFav(x.id):x.status==='已發布');
  const base=()=>kb.items.filter(x=>kbItemVisible(x)&&inTab(x));
  /* 查詢欄位：標題＝名稱；內文＝內容說明、文章文字、檔案與連結名稱；Tag；全部＝以上皆查 */
  const FIELD={name:x=>[x.name],body:x=>[x.desc,...x.contents.map(c=>c.type==='article'?plain(c.html):c.name)],tag:x=>x.tags};
  const FLABEL={name:'標題',body:'內文',tag:'Tag'};
  function hit(x){const q=S.q.trim().toLowerCase();if(!q)return true;return(S.f?[S.f]:Object.keys(FIELD)).some(k=>FIELD[k](x).some(t=>String(t).toLowerCase().includes(q)))}
  function found(anyCat){const ids=S.cat&&!anyCat?kbDescend(S.cat):null;
    return base().filter(x=>(!ids||ids.includes(x.cat))&&hit(x)&&(!S.status||x.status===S.status)).sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.updated.localeCompare(a.updated))}
  function tabs(){
    const t=[['all','全部知識'],['fav','我的收藏']];if(editable.length)t.push(['mine','我維護的']);
    $('#tabs').innerHTML=t.map(([k,l])=>`<button type="button" data-tab="${k}"${S.tab===k?' class="active" aria-current="true"':''}>${l}</button>`).join('');
    $('#statusWrap').hidden=S.tab!=='mine';if(S.tab!=='mine'){S.status='';$('#status').value=''}
  }
  function tree(){
    const all=base(),n=id=>{const d=kbDescend(id);return all.filter(x=>d.includes(x.cat)).length};
    const show=c=>kbCanView(c.id)&&(S.tab!=='mine'||kbDescend(c.id).some(i=>kbCanEdit(i)));
    const node=c=>{const kids=kbKids(c.id).filter(show),o=openSet.has(c.id);
      return`<li><div class="kb-node l${kbLevel(c.id)}${on()===c.id?' is-on':''}">${kids.length?`<button type="button" class="kb-tw${o?' is-open':''}" data-tw="${c.id}" aria-expanded="${o}" aria-label="${o?'收合':'展開'}${kbEsc(c.name)}"></button>`:'<span class="kb-tw-none"></span>'}<button type="button" class="kb-name" data-cat="${c.id}"${on()===c.id?' aria-current="true"':''}><span${c.on?'':' class="is-off"'}>${kbEsc(c.name)}${c.on?'':'（停用）'}</span><em>${n(c.id)}</em></button></div>${kids.length&&o?`<ul>${kids.map(node).join('')}</ul>`:''}</li>`};
    $('#tree').innerHTML=`<ul><li><div class="kb-node l1${on()||DETAIL?'':' is-on'}"><span class="kb-tw-none"></span><button type="button" class="kb-name" data-cat=""><span>所有分類</span><em>${all.length}</em></button></div></li>${kbKids(null).filter(show).map(node).join('')}</ul>`;
    $('#q').placeholder=on()?`在「${kbCat(on()).name}」中查詢`:'查詢所有分類';
    $('#sideToggle').textContent='分類：'+(on()?kbPath(on()):'所有分類');
  }
  function head(){
    const c=S.cat&&kbCat(S.cat),canE=c?kbCanEdit(c.id):editable.length>0,canM=c&&kbIsManager(c.id);
    const acts=[];
    if(canM)acts.push('<a class="btn" href="category.html?mode=edit&id='+c.id+'">編輯分類</a>');
    if(canM&&kbOn(c.id)&&kbLevel(c.id)<KB_MAX_LEVEL)acts.push('<a class="btn" href="category.html?mode=new&parent='+c.id+'">＋ 子分類</a>');
    if(canE&&(!c||kbOn(c.id)))acts.push(`<a class="btn primary" href="edit.html?mode=new${c?'&cat='+c.id:''}">＋ 新增知識</a>`);
    const mgr=c?kbChain(c.id)[0].managers:[];
    $('#catHead').innerHTML=`<div class="kb-cathead"><div>${c&&c.parent?`<small class="kb-catpath">${kbEsc(kbPath(c.parent))}</small>`:''}<h2>${c?kbEsc(c.name):'所有分類'}${c&&!kbOn(c.id)?' <span class="kb-status off">已停用</span>':''}</h2>${c&&!kbOn(c.id)?'<p>此分類已停用，只有分類管理者看得到；知識請到「我維護的」查看。</p>':''}${c&&c.desc?`<p>${kbEsc(c.desc)}</p>`:''}${c?`<p class="kb-catmeta">分類管理者：${mgr.map(kbWho).map(kbEsc).join('、')||'—'}${kbCanEdit(c.id)?`<span>閱覽範圍：<b title="${kbEsc(kbScopeText(kbScopeOf(c.id)))}">${kbEsc(kbScopeShort(kbScopeOf(c.id)))}</b></span>`:''}</p>`:''}</div>${acts.length?`<div class="kb-acts">${acts.join('')}</div>`:''}</div>`;
  }
  const link=x=>`detail.html?id=${x.id}${query()?'&'+kbEsc(query()):''}`;
  const star=x=>`<button type="button" class="kb-star${kbIsFav(x.id)?' is-on':''}" data-fav="${x.id}" aria-pressed="${kbIsFav(x.id)}" aria-label="${kbIsFav(x.id)?'取消收藏':'收藏'}：${kbEsc(x.name)}">${kbIsFav(x.id)?'★':'☆'}</button>`;
  const tags=x=>x.tags.map(t=>`<button type="button" class="kb-tag" data-tag="${kbEsc(t)}">${kbEsc(t)}</button>`).join('');
  /* 置頂圖釘：與總覽整合版的公告相同 */
  const pin=x=>x.pin?'<svg class="kb-pin" viewBox="0 0 24 24" role="img" aria-label="置頂"><title>置頂</title><path d="M16 3H8v2l1 1v5l-3 3v2h5v5l1 1 1-1v-5h5v-2l-3-3V6l1-1z"/></svg>':'';
  const marks=x=>(x.status!=='已發布'||S.tab==='mine'?kbStatusTag(x.status):'');
  const listRow=x=>`<li class="kb-row"><div class="kb-row-main"><a href="${link(x)}">${pin(x)}${kbEsc(x.name)}</a>${marks(x)}<p>${kbEsc(x.desc)}</p><div class="kb-row-sub">${tags(x)}</div></div><div class="kb-row-side"><span>${kbEsc(kbCat(x.cat).name)}</span><span>${kbDate(x.updated)}</span><span>${kbEsc(kbPerson(x.owner).name)}</span></div>${star(x)}</li>`;
  const card=x=>`<li class="kb-card"><a class="kb-card-link" href="${link(x)}">${kbArt(x.art)}<strong>${pin(x)}${kbEsc(x.name)}</strong></a>${marks(x)?`<div class="kb-card-marks">${marks(x)}</div>`:''}<p>${kbEsc(x.desc)}</p><div class="kb-card-foot"><span>${kbEsc(kbCat(x.cat).name)}　${kbDate(x.updated)}</span>${star(x)}</div></li>`;
  function results(){
    const r=found(),v=S.view||(S.cat?kbViewOf(S.cat):'list');
    document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('is-on',b.dataset.view===v);b.setAttribute('aria-pressed',b.dataset.view===v)});
    const more=S.cat&&S.q.trim()?found(true).length:0;
    $('#count').innerHTML=(S.q.trim()?`搜尋${S.f?FLABEL[S.f]:''}「${kbEsc(S.q.trim())}」：`:'')+`共 <b>${r.length}</b> 筆`+(more>r.length?`　<button type="button" class="kb-linkbtn" data-allcat>改搜尋所有分類（${more} 筆）</button>`:'');
    const filtered=S.q.trim()||S.status;
    $('#results').innerHTML=r.length?`<ul class="${v==='card'?'kb-cards':'kb-rows'}">${r.map(v==='card'?card:listRow).join('')}</ul>`:`<div class="kb-empty"><p>${filtered?'找不到符合條件的知識。':S.tab==='fav'?'還沒有收藏。按知識右側的 ☆ 就會出現在這裡。':S.tab==='all'&&S.cat&&!kbOn(S.cat)?'分類停用期間，這裡不顯示知識。':'這個分類還沒有知識。'}</p>${filtered?'<button class="btn" type="button" data-clear>清除條件</button>':''}</div>`;
  }
  function draw(){if(DETAIL){go();return}tabs();tree();head();results();url()}
  const reveal=()=>{if(on())kbChain(on()).forEach(c=>openSet.add(c.id))};
  function pick(id){S.cat=id;reveal();S.view='';$('#side').classList.remove('is-open');$('#sideToggle').setAttribute('aria-expanded','false');draw()}
  document.addEventListener('click',e=>{
    const g=s=>e.target.closest(s);let b;
    if(b=g('[data-tw]')){const id=b.dataset.tw;openSet.has(id)?openSet.delete(id):openSet.add(id);tree();return}
    if(b=g('[data-cat]')){pick(b.dataset.cat);return}
    if(b=g('[data-tab]')){S.tab=b.dataset.tab;if(S.tab==='mine'&&S.cat&&!kbCanEdit(S.cat))S.cat='';draw();return}
    if(b=g('[data-fav]')){kbToggleFav(b.dataset.fav);tree();results();return}
    if(b=g('[data-tag]')){S.f=$('#f').value='tag';S.q=$('#q').value=b.dataset.tag;draw();return}
    if(b=g('[data-view]')){S.view=b.dataset.view;results();return}
    if(g('[data-allcat]')){pick('');return}
    if(g('[data-clear]')){S.q=S.f=S.status='';$('#q').value=$('#f').value=$('#status').value='';if(!DETAIL)draw();return}
    if(g('#sideToggle')){const o=$('#side').classList.toggle('is-open');$('#sideToggle').setAttribute('aria-expanded',o);return}
  });
  $('#searchForm').onsubmit=e=>{e.preventDefault();if(DETAIL)S.cat=on();['q','f','status'].forEach(k=>S[k]=$('#'+k).value);draw()};
  $('#q').addEventListener('search',()=>{if(!$('#q').value&&S.q&&!DETAIL){S.q='';draw()}});
  ['q','f','status'].forEach(k=>$('#'+k).value=S[k]);reveal();
  if(DETAIL){tabs();tree()}else{draw();kbInitPage()}
})();
