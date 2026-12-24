/* 新增／編輯知識：?mode=new&cat= 或 ?mode=edit&id=。只能選有維護權限的分類；移動分類若改變閱覽對象，先確認。 */
(function(){
  const $=s=>document.querySelector(s),P=new URLSearchParams(location.search),isNew=P.get('mode')!=='edit',src=isNew?null:kbItem(P.get('id'));
  /* 停用的分類不列出；編輯時，文章原本所在的分類即使停用仍保留 */
  const cats=kbEditableCats().filter(c=>kbOn(c.id)||(src&&src.cat===c.id));
  $('#crumbNow').textContent=isNew?'新增知識':'編輯知識';
  if(!cats.length||(!isNew&&(!src||!kbCanEdit(src.cat)||!kbItemVisible(src)))){$('#denied').innerHTML='<section class="panel"><div class="kb-empty"><h1>無法編輯</h1><p>您沒有此分類的維護權限。如需協助維護，請洽該分類的管理者。</p><a class="btn" href="list.html">返回知識庫</a></div></section>';kbInitPage();return}
  $('#form').hidden=false;
  const want=P.get('cat'),x=src?JSON.parse(JSON.stringify(src)):{cat:cats.some(c=>c.id===want)?want:'',name:'',desc:'',tags:[],art:null,owner:kbMe.code,status:'草稿',contents:[{type:'article',html:''}]};
  const ordered=[];(function walk(p){kbKids(p).forEach(c=>{if(cats.includes(c))ordered.push(c);walk(c.id)})})(null);
  $('#cat').innerHTML='<option value="">請選擇</option>'+ordered.map(c=>`<option value="${c.id}">${kbEsc(kbPath(c.id))}${kbOn(c.id)?'':'（已停用）'}</option>`).join('');
  const owner=kbPeoplePicker($('#owner'),{label:'內容聯絡人',sel:[x.owner],single:true});
  $('#pageTitle').textContent=isNew?'新增知識':'編輯知識';$('#meta').innerHTML=isNew?'編號：儲存後由系統產生':`${x.id}　${kbStatusTag(x.status)}　最後更新：${kbDate(x.updated)}`;
  $('#back').href=isNew?'list.html'+(x.cat?'?cat='+x.cat:''):'detail.html?id='+x.id;
  $('#name').value=x.name;$('#cat').value=x.cat;$('#desc').value=x.desc;
  if(x.status==='已發布'){$('#publish').textContent='儲存並發布';$('#saveDraft').hidden=true;$('#disable').hidden=false}
  if(x.status==='已停用'){$('#publish').textContent='重新發布';$('#saveDraft').textContent='儲存'}
  function note(){const c=$('#cat').value;$('#catNote').innerHTML=c?`閱覽範圍：<b>${kbEsc(kbScopeText(kbScopeOf(c)))}</b>（依分類設定）`:'誰看得到，由分類決定。'}
  $('#cat').onchange=note;note();
  function tags(){$('#tags').innerHTML=x.tags.map((t,i)=>`<span class="kb-tag">${kbEsc(t)}<button type="button" data-deltag="${i}" aria-label="移除 ${kbEsc(t)}">×</button></span>`).join('')}
  /* Tag 建議清單：列出已有的 Tag（依使用筆數），沒有相同名稱時才出現「新增」；大小寫不同視為同一個，沿用已有的寫法 */
  const same=(a,b)=>a.toLowerCase()===b.toLowerCase(),tIn=$('#tagInput'),tMenu=$('#tagMenu');let tAct=-1;
  const tCount=t=>kb.items.filter(i=>kbItemVisible(i)&&i.tags.includes(t)).length;
  const tShut=()=>{tMenu.hidden=true;tAct=-1;tIn.setAttribute('aria-expanded','false')};
  function addTag(t){t=t.trim();if(!t)return;t=kbAllTags().find(a=>same(a,t))||t;if(!x.tags.some(a=>same(a,t)))x.tags.push(t);tIn.value='';tShut();tags()}
  function tShow(){const k=tIn.value.trim(),all=kbAllTags(),r=all.filter(t=>!x.tags.includes(t)&&t.toLowerCase().includes(k.toLowerCase())).slice(0,8),had=x.tags.some(t=>same(t,k));
    tMenu.innerHTML=r.map(t=>`<button class="mgr-item" type="button" role="option" data-addtag="${kbEsc(t)}">${kbEsc(t)}<small>${tCount(t)} 筆</small></button>`).join('')+(had?'<div class="mgr-empty">已加入這個 Tag</div>':k&&!all.some(t=>same(t,k))?`<button class="mgr-item is-new" type="button" role="option" data-addtag="${kbEsc(k)}">＋ 新增「${kbEsc(k)}」</button>`:r.length?'':'<div class="mgr-empty">沒有其他可選的 Tag</div>');
    tMenu.hidden=false;tAct=-1;tIn.setAttribute('aria-expanded','true')}
  tIn.addEventListener('click',()=>{if(tMenu.hidden)tShow()});tIn.addEventListener('input',tShow);
  tIn.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==tIn)tShut()},0));
  tMenu.addEventListener('mousedown',e=>e.preventDefault());
  tIn.addEventListener('keydown',e=>{if(e.isComposing)return;const it=[...tMenu.querySelectorAll('.mgr-item')];
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(tMenu.hidden){tShow();return}if(it.length){tAct=(tAct+(e.key==='ArrowDown'?1:-1)+it.length+(tAct<0&&e.key==='ArrowUp'?1:0))%it.length;it.forEach((b,i)=>b.classList.toggle('active',i===tAct));it[tAct].scrollIntoView({block:'nearest'})}}
    else if(e.key==='Enter'){e.preventDefault();addTag(it[tAct]?it[tAct].dataset.addtag:tIn.value)}
    else if(e.key==='Escape'||e.key==='Tab')tShut()});
  $('#tagAdd').onclick=()=>{addTag(tIn.value);tIn.focus()};
  /* 封面：上傳 JPG／PNG（2 MB 以內）。Demo 無後端，縮小後暫存於瀏覽器分頁 */
  function covers(){$('#coverView').innerHTML=kbArt(x.art,'cover')+(x.art?'':'<small>預設圖示</small>');$('#coverPick').textContent=x.art?'更換圖片':'上傳圖片';$('#coverDel').hidden=!x.art}
  const coverErr=t=>{$('#coverErr').textContent=t;$('#coverErr').hidden=!t};
  $('#coverPick').onclick=()=>$('#coverFile').click();
  $('#coverDel').onclick=()=>{x.art=null;coverErr('');covers();$('#coverPick').focus()};
  $('#coverFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
    if(!['image/jpeg','image/png'].includes(f.type)){coverErr('只能上傳 JPG 或 PNG 圖片。');return}
    if(f.size>2*1048576){coverErr('圖片超過 2 MB，請縮小後再上傳。');return}
    const u=URL.createObjectURL(f),im=new Image();
    im.onload=()=>{const k=Math.min(1,800/im.naturalWidth,800/im.naturalHeight),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);x.art=c.toDataURL('image/jpeg',.82);coverErr('');covers()};
    im.onerror=()=>{URL.revokeObjectURL(u);coverErr('無法讀取這張圖片，請換一張。')};im.src=u};
  /* 內容區塊 */
  const SYS=['Google Docs','Google Sheets','GitHub','Figma','其他'];
  function sync(){document.querySelectorAll('[data-block]').forEach(b=>{const c=x.contents[+b.dataset.block];if(!c)return;if(c.type==='article'){const e=b.querySelector('.rich-editor').cloneNode(true);e.querySelectorAll('.kb-art').forEach(a=>a.remove());c.html=e.innerHTML}if(c.type==='link'){c.sys=b.querySelector('[data-k=sys]').value;c.name=b.querySelector('[data-k=name]').value.trim();c.url=b.querySelector('[data-k=url]').value.trim()}})}
  function blocks(){
    $('#blocks').innerHTML=x.contents.map((c,i)=>`<div class="kb-block" data-block="${i}"><div class="kb-block-head"><b>${kbTypeLabel[c.type]}</b><button type="button" class="kb-linkbtn is-danger" data-delblock="${i}">移除</button></div>${c.type==='article'?`<div class="editor"><div class="editor-toolbar"><button type="button" data-cmd="bold" aria-label="粗體"><b>B</b></button><button type="button" data-cmd="formatBlock" data-val="h3">標題</button><button type="button" data-cmd="insertUnorderedList">• 清單</button><button type="button" data-cmd="insertOrderedList">1. 編號</button><button type="button" data-img>插入圖片</button></div><div class="rich-editor control" contenteditable="true" role="textbox" aria-multiline="true" aria-label="文章內容" data-placeholder="請輸入文章內容">${c.html}</div></div>`:c.type==='file'?`<div class="kb-res is-static"><span class="file-thumb">${kbEsc((c.name.split('.').pop()||'').toUpperCase().slice(0,4))}</span><span><b>${kbEsc(c.name)}</b><small>${kbEsc(c.size||'')}</small></span></div>`:`<div class="kb-linkform"><select class="control" data-k="sys" aria-label="來源系統">${SYS.map(s=>`<option${s===c.sys?' selected':''}>${s}</option>`).join('')}</select><input class="control" data-k="name" maxlength="50" placeholder="顯示名稱" aria-label="顯示名稱" value="${kbEsc(c.name)}"><input class="control" data-k="url" placeholder="https://" aria-label="網址" value="${kbEsc(c.url)}"></div><small class="kb-help">EIP 只保存連結，開啟時仍依原系統的權限。</small>`}</div>`).join('')||'<p class="kb-help">還沒有內容，請從下方加入文章、檔案或連結。</p>';
    kbPaintFigures($('#blocks'));$('#blocks').querySelectorAll('figure').forEach(f=>f.contentEditable='false')}
  document.addEventListener('click',e=>{const g=s=>e.target.closest(s);let b;
    if(b=g('[data-deltag]')){x.tags.splice(+b.dataset.deltag,1);tags()}
    else if(b=g('[data-addtag]')){addTag(b.dataset.addtag);tIn.focus()}
    else if(b=g('[data-add]')){sync();const t=b.dataset.add;
      if(t==='file'){const i=document.createElement('input');i.type='file';i.multiple=true;i.onchange=()=>{const all=[...i.files],big=all.filter(f=>f.size>20*1048576);if(big.length)kbDialog({title:'檔案太大',body:`<p>單一檔案最大 20 MB，以下檔案未加入：</p><p>${big.map(f=>kbEsc(f.name)).join('、')}</p>`,ok:'知道了',cancel:''});all.filter(f=>!big.includes(f)).forEach(f=>x.contents.push({type:'file',name:f.name,size:f.size>1048576?(f.size/1048576).toFixed(1)+' MB':Math.max(1,Math.round(f.size/1024))+' KB'}));blocks()};i.click();return}
      x.contents.push(t==='article'?{type:t,html:''}:{type:t,sys:'Google Docs',name:'',url:''});blocks();const l=[...document.querySelectorAll('[data-block]')].pop();(l.querySelector('.rich-editor')||l.querySelector('[data-k=name]')).focus()}
    else if(b=g('[data-delblock]')){sync();x.contents.splice(+b.dataset.delblock,1);blocks()}
    else if(b=g('[data-cmd]')){document.execCommand(b.dataset.cmd,false,b.dataset.val||null)}
    else if(b=g('[data-img]')){const ed=b.closest('.editor').querySelector('.rich-editor');ed.insertAdjacentHTML('beforeend','<figure data-art="box"><figcaption>圖片說明（示意）</figcaption></figure><p><br></p>');kbPaintFigures(ed);const f=[...ed.querySelectorAll('figure')].pop();f.contentEditable='false'}
  });
  document.addEventListener('mousedown',e=>{if(e.target.closest('[data-cmd]'))e.preventDefault()});
  function collect(){sync();x.name=$('#name').value.trim();x.cat=$('#cat').value;x.desc=$('#desc').value.trim();x.owner=owner.get()[0];}
  const text=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.trim()||d.querySelector('figure')};
  function check(full){
    if(!x.name)return'請填寫名稱。';if(!x.cat)return'請選擇分類。';if(!full)return'';
    if(!x.desc)return'請填寫內容說明。';
    x.contents=x.contents.filter(c=>c.type!=='article'||text(c.html));
    if(!x.contents.length)return'請至少加入一項內容（文章、檔案或連結）。';
    const l=x.contents.find(c=>c.type==='link'&&(!c.name||!/^https?:\/\/\S+$/.test(c.url)));if(l)return'請填寫連結的顯示名稱與正確網址。';return''}
  function save(status,what){
    collect();const m=check(status==='已發布');blocks();if(m){kbDialog({title:'尚未完成',body:`<p>${m}</p>`,ok:'知道了',cancel:''});return}
    const go=()=>{x.history=[{at:KB_TODAY,who:kbMe.code,what},...(src?(src.history||[{at:src.updated,who:src.owner,what:'更新內容'}]):[])];x.updated=KB_TODAY;x.status=status;if(status!=='已發布')x.pin=false;/* 停用時取消置頂 */
      if(isNew){const n=Math.max(...kb.items.map(i=>+i.id.slice(-4)))+1;x.id='KN-2026-'+String(n).padStart(4,'0');kb.items.push(x)}else kb.items[kb.items.indexOf(src)]=x;
      kbSave();kbFlash(status==='草稿'?'已儲存草稿':status==='已停用'?(what==='停用'?'已停用，閱覽者將看不到此內容':'已儲存'):'已發布');location.href='detail.html?id='+x.id};
    if(src&&src.cat!==x.cat){const a=kbScopeText(kbScopeOf(src.cat)),b=kbScopeText(kbScopeOf(x.cat));if(a!==b){kbDialog({title:'確認移動分類',body:`<p>移到「${kbEsc(kbPath(x.cat))}」後，看得到這筆知識的人會改變。</p>${kbDiff(a,b)}`,ok:'確認移動',onOk:go});return}}
    go()}
  /* 已停用的知識儲存後仍為已停用，不會變回草稿 */
  $('#saveDraft').onclick=()=>x.status==='已停用'?save('已停用','更新內容'):save('草稿',isNew?'建立草稿':'儲存草稿');
  $('#publish').onclick=()=>save('已發布',x.status==='已發布'?'更新內容':x.status==='已停用'?'重新發布':'發布');
  $('#disable').onclick=()=>kbDialog({title:'停用知識',body:'<p>停用後閱覽者就看不到這筆知識，維護者仍可在「我維護的」找到並重新發布。</p>',ok:'停用',onOk(){save('已停用','停用')}});
  if(src&&kbCanDelete(src)){$('#delete').hidden=false;$('#delete').onclick=()=>kbDialog({title:'刪除知識',body:`<p>確定要刪除「${kbEsc(src.name)}」嗎？刪除後所有人都看不到，也無法從畫面復原；系統會保留資料供追查。</p>`,ok:'刪除',onOk(){kbDeleteItem(src);kbFlash('已刪除知識');location.href='list.html?tab=mine&cat='+src.cat}})}
  tags();covers();blocks();kbInitPage();
})();
