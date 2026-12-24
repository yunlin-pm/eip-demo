/* 主板：總覽、議題、文件、歷程。總覽讓主管不必讀完討論串就能掌握待決策、進度與結論。 */
(function(){
  const $=s=>document.querySelector(s),P=new URLSearchParams(location.search),b=dsBoard(P.get('id')||'B1');
  if(!dsCanView(b)){$('#board').innerHTML=dsDenied();dsInit();return}
  const S={tab:['topics','docs','log'].includes(P.get('tab'))?P.get('tab'):'overview',ts:P.get('ts')||'',mine:false,tq:'',dq:'',dt:'',star:false};
  document.title=b.name+'｜協作討論｜Bibian EIP Demo';$('#crumbNow').textContent=b.name;
  const sec=(h,body,act='')=>`<section class="panel ds-panel"><h2><span>${h}</span>${act}</h2>${body}</section>`,none=t=>`<p class="ds-none">${t}</p>`;
  function head(){
    $('#head').innerHTML=`<div class="kb-cathead"><div><div class="ds-title"><h1>${kbEsc(b.name)}</h1>${dsTag(b.status)}${dsStar(b)}</div><p class="kb-catmeta">${b.cat}<span>主板管理者：${b.managers.map(kbWho).map(kbEsc).join('、')}</span><span><button type="button" class="kb-linkbtn" id="who">成員 ${dsPeople(b).length} 人</button></span></p></div><div class="kb-acts">${dsIsMgr(b)?`<a class="btn" href="edit.html?mode=edit&id=${b.id}">主板設定</a>`:''}${dsCanJoin(b)?`<a class="btn primary" href="topic-edit.html?mode=new&board=${b.id}">＋ 新增議題</a>`:''}</div></div>`
      +(!dsOpen(b)?`<div class="kb-warn">此主板已${b.status}，內容只能查看。${dsIsMgr(b)?'如需繼續討論，請到「主板設定」把狀態改回進行中。':''}</div>`:!dsIsMember(b)?`<div class="kb-warn">您不是此主板的成員，目前以「${dsRole.label}」權限查看${dsRole.all==='reply'?'，可以回覆討論':'，不能回覆'}。</div>`:'');
    $('#tabs').innerHTML=[['overview','總覽'],['topics',`議題 ${dsTopics(b.id).length}`],['docs',`文件 ${ds.docs.filter(d=>d.board===b.id).length}`],['log','歷程']].map(([k,l])=>`<button type="button" data-tab="${k}"${S.tab===k?' class="active" aria-current="true"':''}>${l}</button>`).join('')}
  const order=(a,c)=>dsLate(c)-dsLate(a)||(a.due||'9')  .localeCompare(c.due||'9');
  function overview(){const ts=dsTopics(b.id),keys=ds.keys.filter(k=>k.board===b.id).sort((x,y)=>y.date.localeCompare(x.date)),ask=keys.filter(k=>k.status==='待決策'),did=keys.filter(k=>k.status==='已決策');
    const open=ts.filter(t=>!dsDone(t)&&t.status!=='暫緩').sort(order),stars=ds.docs.filter(d=>d.board===b.id&&d.star),e={edit:dsCanManage(b),noTag:true};
    const ul=a=>`<ul class="ds-keys">${a.map(k=>dsKeyRow(k,e)).join('')}</ul>`;
    return`<div class="ds-stats" role="group" aria-label="議題狀態">${DS_TSTATUS.map(s=>`<button type="button" data-ts="${s}"><b>${ts.filter(t=>t.status===s).length}</b>${s}</button>`).join('')}</div>
    <div class="ds-cols"><div>${sec('關鍵事項',(ask.length?`<h3 class="ds-sub">待決策 ${ask.length}</h3>${ul(ask)}`:'')+(did.length?`<h3 class="ds-sub">已決策 ${did.length}</h3>${ul(did)}`:'')+(keys.length?'':none('還沒有關鍵事項。')),dsCanManage(b)?'<button type="button" class="kb-linkbtn" id="addKey">＋ 新增</button>':'')}
      ${sec('未完成議題',open.length?`<ul class="ds-tl">${open.slice(0,5).map(t=>`<li><div>${dsTag(t.status)}<a href="topic.html?id=${t.id}">${kbEsc(t.name)}</a></div><small>${kbEsc(dsWho(t.owner))}　預計完成 ${dsDue(t)}</small></li>`).join('')}</ul>`:none('沒有未完成的議題。'),'<button type="button" class="kb-linkbtn" data-tab="topics">全部議題</button>')}</div>
    <div>${sec('基本資訊',`<dl class="kb-info"><div><dt>背景</dt><dd>${kbEsc(b.bg)||'—'}</dd></div><div><dt>目標</dt><dd>${kbEsc(b.goal)||'—'}</dd></div><div><dt>專案時程</dt><dd>${b.plan?`<a href="${kbEsc(b.plan.url)}" target="_blank" rel="noopener">${kbEsc(b.plan.name)} ↗</a>`:'未設定'}</dd></div><div><dt>建立日期</dt><dd>${kbDate(b.created)}</dd></div></dl>`)}
      ${sec('重要文件',stars.length?`<div class="ds-docs">${stars.map(dsDocBtn).join('')}</div>`:none('還沒有標記重要文件。'),'<button type="button" class="kb-linkbtn" data-tab="docs">全部文件</button>')}
      ${sec('近期動態',`<ul class="kb-rel">${dsHistory(b.id).slice(0,5).map(hist).join('')}</ul>`,'<button type="button" class="kb-linkbtn" data-tab="log">完整歷程</button>')}</div></div>`}
  const hist=l=>`<li>${l.topic&&dsTopic(l.topic)?`<a class="ds-plain" href="topic.html?id=${l.topic}">${kbEsc(l.what)}</a>`:`<span>${kbEsc(l.what)}</span>`}<small>${l.at}　${kbEsc(kbWho(l.who))}</small></li>`;
  function topics(){return`<form class="kb-find" id="tf"><select id="ts" aria-label="狀態"><option value="">全部狀態</option>${DS_TSTATUS.map(s=>`<option${S.ts===s?' selected':''}>${s}</option>`).join('')}</select><input id="tq" type="search" aria-label="議題名稱" placeholder="查詢議題名稱" value="${kbEsc(S.tq)}"><label class="kb-filter"><input type="checkbox" id="tm"${S.mine?' checked':''}> 我負責的</label><button class="btn" type="button" data-tclear>清除</button><button class="btn primary" type="submit">查詢</button></form><div id="tl"></div>`}
  /* 清單上的結論摘要：略過小標題，取前 200 字 */
  const brief=t=>(dsPlain(String(t.conclusion).replace(/<h3>[\s\S]*?<\/h3>/gi,' '))||dsPlain(t.conclusion)).slice(0,200);
  function topicRows(){const q=S.tq.trim().toLowerCase(),r=dsTopics(b.id).filter(t=>(!S.ts||t.status===S.ts)&&(!q||t.name.toLowerCase().includes(q))&&(!S.mine||t.owner===dsMe)).map(t=>[t,dsTopicUpdated(t)]).sort((x,y)=>dsDone(x[0])-dsDone(y[0])||y[1].localeCompare(x[1]));
    $('#tl').innerHTML=`<p class="ds-count">共 <b>${r.length}</b> 個議題</p>`+(r.length?`<ul class="ds-topics">${r.map(([t,at])=>`<li><div class="ds-tmain">${dsTag(t.status)}<a href="topic.html?id=${t.id}" title="${kbEsc(t.name)}">${kbEsc(t.name)}</a>${brief(t)?`<span class="ds-clip" title="${kbEsc(brief(t))}">結論：${kbEsc(brief(t))}</span>`:''}</div><dl class="kb-meta"><div><dt>主責人</dt><dd>${kbEsc(dsWho(t.owner))}</dd></div><div><dt>預計完成</dt><dd>${dsDue(t)}</dd></div><div><dt>更新</dt><dd>${at.slice(0,10)}</dd></div></dl></li>`).join('')}</ul>`:none(S.ts||q||S.mine?'找不到符合條件的議題。':'還沒有議題。'))}
  function docs(){return`<form class="kb-find" id="df"><select id="dt" aria-label="類型"><option value="">全部類型</option><option value="file"${S.dt==='file'?' selected':''}>檔案</option><option value="link"${S.dt==='link'?' selected':''}>連結</option></select><input id="dq" type="search" aria-label="文件名稱" placeholder="查詢文件名稱" value="${kbEsc(S.dq)}"><label class="kb-filter"><input type="checkbox" id="dstar"${S.star?' checked':''}> 只看重要文件</label><button class="btn" type="button" data-dclear>清除</button><button class="btn primary" type="submit">查詢</button></form><div id="dl"></div>`}
  function docRows(){const q=S.dq.trim().toLowerCase(),r=ds.docs.filter(d=>d.board===b.id&&(!S.dt||d.type===S.dt)&&(!S.star||d.star)&&(!q||(d.name+' '+(d.file||'')).toLowerCase().includes(q))).sort((x,y)=>!!y.star-!!x.star||y.at.localeCompare(x.at));
    $('#dl').innerHTML=`<div class="ds-bar"><p class="ds-count">共 <b>${r.length}</b> 份文件</p>${dsCanJoin(b)?'<div class="kb-addrow"><button class="btn" type="button" id="addFile">＋ 檔案</button><button class="btn" type="button" id="addLink">＋ 連結</button></div>':''}</div>`+(r.length?`<ul class="ds-doclist">${r.map(d=>{const t=d.topic&&dsTopic(d.topic);return`<li>${dsDocBtn(d)}<div class="ds-docmeta"><span>來源：${t?`<a href="topic.html?id=${t.id}${d.post?'#'+d.post:''}">${d.post?'討論':'議題'}「${kbEsc(t.name)}」</a>`:'主板'}</span><span>${kbEsc(dsWho(d.by))}　${d.at.slice(0,10)}</span><span>${d.star?'<b class="ds-imp">重要</b>':''}${dsCanManage(b)?`<button type="button" class="kb-linkbtn" data-imp="${d.id}">${d.star?'取消重要':'標為重要'}</button>`:''}${dsOpen(b)&&(dsIsMgr(b)||(d.by===dsMe&&dsIsMember(b)))?`<button type="button" class="kb-linkbtn" data-dedit="${d.id}">編輯</button><button type="button" class="kb-linkbtn is-danger" data-ddel="${d.id}">移除</button>`:''}</span></div></li>`}).join('')}</ul>`:none(q||S.dt||S.star?'找不到符合條件的文件。':'還沒有文件。'))+(dsCanJoin(b)?`<small class="kb-help">單一檔案最大 ${DS_MAX} MB。議題與討論中的附件會自動列在這裡。</small>`:'')}
  function draw(){head();const m=$('#body');
    if(S.tab==='overview')m.innerHTML=overview();else if(S.tab==='topics'){m.innerHTML=topics();topicRows();$('#tf').onsubmit=e=>{e.preventDefault();S.ts=$('#ts').value;S.tq=$('#tq').value;S.mine=$('#tm').checked;topicRows()}}
    else if(S.tab==='docs'){m.innerHTML=docs();docRows();$('#df').onsubmit=e=>{e.preventDefault();S.dt=$('#dt').value;S.dq=$('#dq').value;S.star=$('#dstar').checked;docRows()}}
    else m.innerHTML=`<section class="panel ds-panel ds-logs"><ul class="kb-rel">${dsHistory(b.id).map(hist).join('')}</ul></section>`;
    history.replaceState(null,'',`board.html?id=${b.id}${S.tab==='overview'?'':'&tab='+S.tab}`)}
  const added=l=>{if(!l.length)return;dsAddDocs(l,{board:b.id});dsSave();draw();kbToast('已加入文件')};
  document.addEventListener('click',e=>{const g=s=>e.target.closest(s);let x;
    if(x=g('[data-tab]')){S.tab=x.dataset.tab;S.ts='';draw();window.scrollTo(0,0)}
    else if(x=g('[data-ts]')){S.tab='topics';S.ts=x.dataset.ts;S.tq='';S.mine=false;draw()}
    else if(x=g('[data-fav]')){dsToggleFav(x.dataset.fav);head()}
    else if(g('#who'))kbDialog({title:'主板成員',ok:'',cancel:'關閉',body:`<dl class="kb-info"><div><dt>主板管理者</dt><dd>${b.managers.map(kbWho).map(kbEsc).join('、')}</dd></div><div><dt>參與成員</dt><dd>${b.members.map(kbWho).map(kbEsc).join('、')||'—'}</dd></div></dl>${dsIsMgr(b)?'<p class="kb-help">新增或移除成員請到「主板設定」。</p>':''}`});
    else if(g('#addKey')){if(!dsTopics(b.id).length)dsStop('請先新增議題。關鍵事項需要有來源議題，才能回頭查看討論。');else dsKeyDialog(b,null,'',draw)}
    else if(x=g('[data-kedit]'))dsKeyDialog(b,dsGet('keys',x.dataset.kedit),'',draw);
    else if(g('[data-tclear]')){S.ts=S.tq='';S.mine=false;draw()}else if(g('[data-dclear]')){S.dt=S.dq='';S.star=false;draw()}
    else if(g('#addFile'))dsPickFiles(added);else if(g('#addLink'))dsPickLink(added);
    else if(x=g('[data-imp]')){const d=dsGet('docs',x.dataset.imp);d.star=!d.star;dsLog(b.id,`${d.star?'標記':'取消'}重要文件「${d.name}」`,d.topic);dsSave();docRows()}
    else if(x=g('[data-dedit]'))dsDocEdit(b,dsGet('docs',x.dataset.dedit),docRows);
    else if(x=g('[data-ddel]')){const d=dsGet('docs',x.dataset.ddel);kbDialog({title:'移除文件',ok:'移除',body:`<p>確定要移除「${kbEsc(d.name)}」嗎？移除後討論中也看不到這份文件，歷程會留下紀錄。</p>`,onOk(){ds.docs=ds.docs.filter(y=>y!==d);dsLog(b.id,`移除文件「${d.name}」`,d.topic);dsSave();draw();kbToast('已移除文件')}})}});
  draw();dsInit();
})();
