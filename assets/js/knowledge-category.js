/* 分類的新增／編輯頁，兩頁共用：
   知識庫設定 › 第一層分類（knowledge-admin/detail.html，知識庫管理者）：名稱、說明、分類管理者、閱覽範圍、啟用狀態。
   知識庫 › 編輯分類、子分類（knowledge/category.html，分類管理者）：?mode=new&parent= 或 ?mode=edit&id=。第一層的名稱、管理者與閱覽範圍只在知識庫設定修改。 */
(function(){
  const $=s=>document.querySelector(s),P=new URLSearchParams(location.search),ADMIN=!!$('#managers'),isNew=P.get('mode')!=='edit';
  const c=isNew?null:kbCat(P.get('id')),parent=isNew?(ADMIN?null:kbCat(P.get('parent'))):(c&&c.parent?kbCat(c.parent):null),top=!parent;
  const title=ADMIN?(isNew?'新增第一層分類':'編輯第一層分類'):(isNew?'新增子分類':'編輯分類');
  $('#crumbNow').textContent=$('#pageTitle').textContent=title;document.title=title+'｜Bibian EIP Demo';
  const deny=(h,t)=>{$('#denied').innerHTML=`<section class="panel"><div class="kb-empty"><h2>${h}</h2><p>${t}</p><a class="btn" href="list.html">返回列表</a></div></section>`;kbInitPage()};
  if(ADMIN){if(!isNew&&(!c||c.parent)){deny('找不到分類','此分類不存在或已刪除。');return}}
  else{const at=isNew?parent:c;if(!at||!kbIsManager(at.id)||!kbCanView(at.id)){deny('無法設定分類','只有此分類的管理者可以設定。');return}
    if(isNew&&kbLevel(parent.id)>=KB_MAX_LEVEL){deny('無法新增子分類',`分類最多 ${KB_MAX_LEVEL} 層。`);return}}
  $('#form').hidden=false;
  /* 內容維護者須進得了上層（第一層則為本分類的閱覽範圍），否則找不到自己維護的分類 */
  const canKeep=p=>parent?kbInScope(parent.id,p):kbScopeHas(c.scope,p);
  /* 設為指定人員時，另外也看得到的人：分類管理者、上層帶下來的與本分類的內容維護者 */
  function also(sel){const seen=new Set(sel),out=[],add=(k,t)=>{if(!seen.has(k)&&(kbPerson(k)||{}).on&&kbInScope(parent.id,kbPerson(k))){seen.add(k);out.push(`${kbWho(k)}（${t}）`)}},ch=kbChain(parent.id);
    ch.forEach(x=>x.managers.forEach(k=>add(k,'分類管理者')));ch.forEach(x=>x.editors.forEach(k=>add(k,'上層的內容維護者')));(editors?editors.get():c?c.editors:[]).forEach(k=>add(k,'內容維護者'));return out}
  let managers,editors;
  const up=parent?kbScopeOf(parent.id):null,
    scope=ADMIN?kbScopePicker($('#scope'),c?c.scope:null):parent?kbSubScopePicker($('#scope'),c?c.scope:null,up,also):{read:()=>({scope:c.scope})};
  $('#name').value=c?c.name:'';$('#desc').value=c?c.desc:'';
  if(ADMIN){managers=kbPeoplePicker($('#managers'),{label:'分類管理者',sel:c?c.managers:[]});}
  else{
    $('#back').href='list.html?cat='+(c||parent).id;
    if(parent)$('#up').textContent=kbPath(parent.id);else{$('#upRow').hidden=true;$('#name').disabled=true;$('#scope').innerHTML=`<b class="kb-static">${kbEsc(kbScopeText(c.scope))}</b>`;$('#nameNote').textContent='第一層分類的名稱、分類管理者與閱覽範圍，由知識庫管理者在「知識庫設定」維護。'}
    editors=kbPeoplePicker($('#editors'),{label:'內容維護者',sel:c?c.editors:[],ok:canKeep,onChange:()=>{if(editors&&scope.refresh)scope.refresh()}});
    $('#view').innerHTML=(parent?`<option value="">沿用上層（${kbViewOf(parent.id)==='card'?'卡片':'清單'}）</option>`:'')+'<option value="list">清單</option><option value="card">卡片</option>';$('#view').value=c&&c.view||(parent?'':'list');
    if(c&&parent)$('#onRow').hidden=false;
  }
  if(c&&!ADMIN){$('#openLog').hidden=false;$('#openLog').onclick=()=>kbOpenLog(c.id)}
  if(c){$(`[name=on][value="${c.on?1:0}"]`).checked=true;if(ADMIN||parent)$('#del').hidden=false}
  const names=a=>a.map(kbWho).join('、')||'無';
  const up1=parent?kbPath(parent.id)+' › ':'',log=(type,id,name,changes)=>{if(changes.length)kb.log.unshift({time:KB_TODAY.replaceAll('-','/')+' '+new Date().toTimeString().slice(0,8),who:kbMe.code,type,at:[...(parent?kbChain(parent.id).map(x=>x.id):[]),id],name:up1+name,changes})};
  /* 子分類沿用上層時記為「與上層相同」 */
  const scopeLog=s=>s?kbScopeText(s):'與上層相同';
  const stop=t=>kbDialog({title:'尚未完成',body:`<p>${kbEsc(t)}</p>`,ok:'知道了',cancel:''});
  $('#save').onclick=()=>{
    const name=$('#name').value.trim(),desc=$('#desc').value.trim();
    if(!name)return stop('請填寫分類名稱。');
    if(kbKids(parent&&parent.id).some(x=>x!==c&&x.name===name))return stop(top?'已有相同名稱的第一層分類。':'同一層已有相同名稱的分類。');
    if(ADMIN&&!managers.get().some(k=>(kbPerson(k)||{}).on))return stop('請至少指派一位啟用中的分類管理者。');
    const s=scope.read();if(s.err)return stop(s.err);
    const v={name,desc,scope:s.scope};
    if(ADMIN){v.managers=managers.get();}else{v.editors=editors.get();const out=v.editors.filter(k=>(kbPerson(k)||{}).on&&!canKeep(kbPerson(k)));if(out.length)return stop(`內容維護者 ${names(out)} 不在${parent?'上層':'本分類'}的閱覽範圍內，請移除。`);v.view=$('#view').value||null}
    v.on=c&&!ADMIN&&!parent?c.on:$('[name=on]:checked').value==='1';
    const a=c?kbScopeText(kbScopeOf(c.id)):'',b=kbScopeText(s.scope||up);
    const go=()=>{let id=c&&c.id,msg='已儲存',mail='';
      if(!c)id='N'+Date.now();
      const st=x=>x?'啟用':'停用',people=ADMIN?['分類管理者','managers']:['內容維護者','editors'],cur=[['分類名稱',c&&c.name,name],['說明',c&&c.desc,desc],[people[0],c&&names(c[people[1]]),names(v[people[1]])],['閱覽範圍',c&&scopeLog(c.scope),scopeLog(v.scope)],['啟用狀態',c&&st(c.on),st(v.on)]];
      if(!c)log('新增',id,name,cur.filter(x=>x[2]&&x[2]!=='無').map(x=>[x[0],'',x[2]]));
      else{log('修改',id,name,cur.filter(x=>(x[1]||'')!==(x[2]||'')).map(x=>[x[0],x[1]||'（空白）',x[2]||'（空白）']));
        }
      /* 通知信 H01 寄新任、H02 寄被移除的管理者；沒有變動的人與停用帳號不寄 */
      if(ADMIN&&v.on){const old=c?c.managers:[],on=a=>a.filter(k=>(kbPerson(k)||{}).on),add=on(v.managers.filter(k=>!old.includes(k))),out=on(old.filter(k=>!v.managers.includes(k)));mail=[add.length?'新任管理者 '+names(add):'',out.length?'原管理者 '+names(out):''].filter(Boolean).join('、')}
      if(c)Object.assign(c,v);else{kb.cats.push({id,parent:parent?parent.id:null,managers:[],editors:[],view:top?'list':null,on:true,...v});msg=ADMIN?'已新增第一層分類':'已新增子分類'}
      kbSave();kbFlash(msg+(mail?`，並寄 Email 通知${mail}（示意）`:''));location.href='list.html'+(ADMIN?'':'?cat='+id)};
    const off=c&&c.on&&!v.on,n=c?kbInside(c.id):null,ask=[];
    if(off)ask.push(`<p>停用「${kbEsc(c.name)}」後，底下 ${n.cats} 個子分類、${n.items} 筆知識，閱覽者和內容維護者都看不到。資料會保留，可再啟用。</p>`);
    if(c&&a!==b)ask.push(`<p>此分類與下層分類的閱覽對象會一起改變。</p>${kbDiff(a,b)}`);
    if(ask.length)kbDialog({title:off?'確認停用分類':'確認變更閱覽範圍',body:ask.join(''),ok:off?'確認停用':'確認變更',onOk:go});else go()};
  /* 刪除：只有空的分類可刪（沒有子分類、沒有任何狀態的知識）；否則請改用停用 */
  $('#del').onclick=()=>{const n=kbInside(c.id);
    if(n.cats||n.items){kbDialog({title:'無法刪除',body:`<p>「${kbEsc(c.name)}」底下還有 ${n.cats} 個子分類、${n.items} 筆知識（含草稿與已停用），請先移走或刪除。</p><p>如果只是不想讓同仁看到，請改用「停用」。</p>`,ok:'知道了',cancel:''});return}
    kbDialog({title:'刪除分類',body:`<p>確定要刪除「${kbEsc(c.name)}」嗎？刪除後無法從畫面復原，系統會保留資料供追查。</p>`,ok:'刪除',onOk(){
      log('刪除',c.id,c.name,[['分類名稱',c.name,''],ADMIN?['分類管理者',names(c.managers),'']:['內容維護者',names(c.editors),''],['閱覽範圍',scopeLog(c.scope),'']]);
      kb.cats=kb.cats.filter(x=>x!==c);kbSave();kbFlash('已刪除分類');location.href='list.html'+(ADMIN?'':'?cat='+parent.id)}})};
  kbInitPage();
})();
