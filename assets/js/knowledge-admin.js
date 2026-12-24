/* 知識庫設定（知識庫管理者）：第一層分類的查詢、排序與成員檢視；新增、編輯在 detail.html（knowledge-category.js）。只顯示人員與筆數，不顯示知識名稱。 */
(function(){
  const $=s=>document.querySelector(s),tops=()=>kbKids(null);
  const members=(c,k)=>[...new Set(kbDescend(c.id).flatMap(i=>kbCat(i)[k]))];
  const orphan=c=>!c.managers.some(m=>(kbPerson(m)||{}).on);
  const mgr=c=>c.managers.map(m=>`<span class="${kbPerson(m).on?'':'kb-gone'}">${kbEsc(kbWho(m))}${kbPerson(m).on?'':'（帳號已停用）'}</span>`).join('、')+(orphan(c)?'<b class="kb-need">需重新指派</b>':'');
  const stat=c=>{const d=kbDescend(c.id),r=kb.items.filter(x=>d.includes(x.cat));return{n:r.length,at:r.map(x=>x.updated).sort().pop()}};
  const st=c=>`<span class="kb-status ${c.on?'live':'off'}">${c.on?'啟用':'停用'}</span>`;
  const ops=c=>`<a class="kb-linkbtn" href="detail.html?mode=edit&id=${c.id}">編輯</a><button type="button" class="kb-linkbtn" data-who="${c.id}">查看成員</button>`;
  const ord=(c,i,n,off)=>off?'—':`<span class="kb-ord"><button type="button" data-mv="-1" data-id="${c.id}" aria-label="${kbEsc(c.name)} 上移"${i?'':' disabled'}>↑</button><button type="button" data-mv="1" data-id="${c.id}" aria-label="${kbEsc(c.name)} 下移"${i<n-1?'':' disabled'}>↓</button></span>`;
  /* 查詢：按「查詢」才套用。有條件時停用排序，避免只看到部分分類而排錯順序 */
  let Q={name:'',mgr:'',scope:'',on:''};
  const has=(v,k)=>String(v).toLowerCase().includes(k.trim().toLowerCase());
  const hit=c=>(!Q.name||has(c.name,Q.name))&&(!Q.mgr||c.managers.some(m=>has(kbWho(m),Q.mgr)))&&(!Q.scope||c.scope.type===Q.scope)&&(!Q.on||(Q.on==='1')===c.on);
  const read=()=>{Q={name:$('#sName').value,mgr:$('#sMgr').value,scope:$('#sScope').value,on:$('#sOn').value};draw()};
  $('#search').onsubmit=e=>{e.preventDefault();read()};
  $('#clear').onclick=()=>{$('#search').reset();read()};
  function draw(){
    const all=tops(),t=all.filter(hit),part=t.length<all.length||Object.values(Q).some(Boolean);
    $('#count').innerHTML=`查詢共 <b>${t.length}</b> 筆`+(part?'　<span class="kb-help is-in">清除查詢條件後才能調整順序</span>':'');
    $('#rows').innerHTML=t.map((c,i)=>{const s=stat(c);return`<tr><td>${ord(c,i,t.length,part)}</td><td class="kb-ops">${ops(c)}</td><td>${st(c)}</td><td><b>${kbEsc(c.name)}</b></td><td>${mgr(c)}</td><td>${members(c,'editors').length} 人</td><td title="${kbEsc(kbScopeText(c.scope))}">${kbEsc(kbScopeShort(c.scope))}</td><td>${s.n}</td><td>${kbDate(s.at)}</td></tr>`}).join('')||'<tr><td colspan="9" class="empty">查無符合條件的分類</td></tr>';
    $('#cards').innerHTML=t.map((c,i)=>{const s=stat(c);return`<article class="kb-admin-card"><header><b>${kbEsc(c.name)}</b>${st(c)}</header><dl class="kb-info"><div><dt>分類管理者</dt><dd>${mgr(c)}</dd></div><div><dt>內容維護者</dt><dd>${members(c,'editors').length} 人</dd></div><div><dt>閱覽範圍</dt><dd>${kbEsc(kbScopeShort(c.scope))}</dd></div><div><dt>知識數</dt><dd>${s.n}（最後更新 ${kbDate(s.at)}）</dd></div></dl><footer>${ops(c)}${ord(c,i,t.length,part)}</footer></article>`}).join('')||'<p class="kb-empty">查無符合條件的分類</p>';
  }
  const names=a=>a.map(kbWho).join('、')||'無';
  function who(c){const all=kbDescend(c.id).map(kbCat);
    kbDialog({title:`${c.name}：成員`,ok:'',cancel:'關閉',wide:true,body:`<dl class="kb-info"><div><dt>分類管理者</dt><dd>${mgr(c)}</dd></div>${all.filter(x=>x.editors.length).map(x=>`<div><dt>內容維護者</dt><dd>${kbEsc(names(x.editors))}<small>${kbEsc(kbPath(x.id))}</small></dd></div>`).join('')}${all.filter(x=>x.scope).map(x=>`<div><dt>閱覽範圍</dt><dd>${kbEsc(kbScopeText(x.scope))}<small>${kbEsc(kbPath(x.id))}</small></dd></div>`).join('')}</dl>`})}
  $('#openLog').onclick=()=>kbOpenLog();
  document.addEventListener('click',e=>{const g=s=>e.target.closest(s);let b;if(b=g('[data-who]'))who(kbCat(b.dataset.who));
    else if(b=g('[data-mv]')){const t=tops(),c=kbCat(b.dataset.id),o=t[t.indexOf(c)+ +b.dataset.mv];if(!o)return;const i=kb.cats.indexOf(c),j=kb.cats.indexOf(o);kb.cats[i]=o;kb.cats[j]=c;kbSave();draw()}});
  draw();kbInitPage();
})();
