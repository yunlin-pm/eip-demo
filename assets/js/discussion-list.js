/* 主板列表：我參與的／我管理的／全部主板。沒有關鍵字時列出主板；有關鍵字時跨主板查找主板、議題、討論、關鍵事項、文件，只查看得到的主板。 */
(function(){
  const $=s=>document.querySelector(s),P=new URLSearchParams(location.search);
  const S={tab:P.get('tab')||(dsRole.all?'all':'join'),q:P.get('q')||'',f:P.get('f')||'',cat:P.get('cat')||'',st:P.get('st')||''};
  const TABS=[['join','我參與的'],['mine','我管理的']];if(dsRole.all)TABS.push(['all','全部主板']);if(!TABS.some(t=>t[0]===S.tab))S.tab='join';
  if(dsRole.create)$('#newBoard').hidden=false;
  const inTab=(b,t=S.tab)=>t==='mine'?dsIsMgr(b):t==='join'?dsIsMember(b):dsCanView(b);
  const boards=()=>ds.boards.filter(b=>inTab(b)&&(!S.cat||b.cat===S.cat)&&(S.st?b.status===S.st:b.status!=='封存')).map(b=>({b,at:dsUpdated(b.id)})).sort((x,y)=>dsIsFav(y.b.id)-dsIsFav(x.b.id)||y.at.localeCompare(x.at));
  const nums=b=>{const t=dsTopics(b.id);return{open:t.filter(x=>!dsDone(x)&&x.status!=='暫緩').length,late:t.filter(dsLate).length,ask:ds.keys.filter(k=>k.board===b.id&&k.status==='待決策').length}};
  const mark=(t,q)=>{const i=t.toLowerCase().indexOf(q.toLowerCase());return i<0?kbEsc(t):kbEsc(t.slice(0,i))+'<mark>'+kbEsc(t.slice(i,i+q.length))+'</mark>'+kbEsc(t.slice(i+q.length))};
  const clip=(t,q)=>{const i=Math.max(0,t.toLowerCase().indexOf(q.toLowerCase())-24);return(i?'…':'')+t.slice(i,i+90)+(t.length>i+90?'…':'')};
  function find(q){const out=[],has=t=>String(t||'').toLowerCase().includes(q.toLowerCase()),on=k=>!S.f||S.f===k;
    boards().forEach(({b,at})=>{const add=(type,name,href,text,where,d)=>out.push({type,name,href,text,where:[b.name,where].filter(Boolean).join(' › '),d});
      if(on('board')&&(has(b.name)||has(b.bg)||has(b.goal)))add('主板',b.name,'board.html?id='+b.id,has(b.bg)?b.bg:has(b.goal)?b.goal:b.bg,'',at);
      dsTopics(b.id).forEach(t=>{const h='topic.html?id='+t.id;
        if(on('topic')&&(has(t.name)||has(t.bg)||has(dsPlain(t.conclusion))))add('議題',t.name,h,has(dsPlain(t.conclusion))?'結論：'+dsPlain(t.conclusion):t.bg,'',dsTopicUpdated(t));
        if(on('post'))dsPosts(t.id).filter(p=>!p.gone&&has(p.text)).forEach(p=>add('討論',`${dsWho(p.by)}的${p.reply?'回覆':'留言'}`,h+'#'+p.id,p.text,t.name,p.at))});
      if(on('key'))ds.keys.filter(k=>k.board===b.id&&has(k.name)).forEach(k=>add('關鍵事項',k.name,'topic.html?id='+k.topic,k.status,'',kbDate(k.date)));
      if(on('doc'))ds.docs.filter(d=>d.board===b.id&&(has(d.name)||has(d.file))).forEach(d=>add('文件',d.name,d.topic?'topic.html?id='+d.topic+(d.post?'#'+d.post:''):'board.html?id='+b.id+'&tab=docs',d.type==='file'?d.file:d.sys,d.topic?dsTopic(d.topic).name:'',d.at))});
    return out.sort((a,b)=>b.d.localeCompare(a.d))}
  function draw(){
    $('#tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" data-tab="${k}"${S.tab===k?' class="active" aria-current="true"':''}>${l}</button>`).join('');
    const u=new URLSearchParams();['tab','q','f','cat','st'].forEach(k=>{if(S[k])u.set(k,S[k])});history.replaceState(null,'',location.pathname+'?'+u);
    const q=S.q.trim();
    if(q){const r=find(q);$('#count').innerHTML=`搜尋「${kbEsc(q)}」：共 <b>${r.length}</b> 筆`;
      $('#results').innerHTML=r.length?`<ul class="ds-hits">${r.map(x=>`<li><span class="ds-kind">${x.type}</span><div><a href="${x.href}">${mark(x.name,q)}</a><p>${mark(clip(x.text,q),q)}</p><small>${x.type==='主板'?'':kbEsc(x.where)+'　'}${x.d.slice(0,10)}</small></div></li>`).join('')}</ul>`:'<div class="kb-empty"><p>找不到符合條件的內容。</p><button class="btn" type="button" data-clear>清除條件</button></div>';return}
    const r=boards();$('#count').innerHTML=`共 <b>${r.length}</b> 個主板`+(S.st?'':'<span class="kb-help is-in">　不含封存</span>');
    const cell=(b,n)=>({open:`${n.open}${n.late?`<b class="ds-late">（逾期 ${n.late}）</b>`:''}`,ask:n.ask?`<b class="ds-ask">${n.ask}</b>`:'0',mgr:b.managers.map(dsWho).map(kbEsc).join('、')});
    $('#results').innerHTML=r.length?`<div class="table-wrap"><table class="ds-table"><thead><tr><th><span class="ds-sr">關注</span></th><th>狀態</th><th>主板</th><th>分類</th><th>主板管理者</th><th>未完成議題</th><th>待決策</th><th>最後更新</th></tr></thead><tbody>${r.map(({b,at})=>{const c=cell(b,nums(b));return`<tr><td>${dsStar(b)}</td><td>${dsTag(b.status)}</td><td><a href="board.html?id=${b.id}"><b>${kbEsc(b.name)}</b></a>${S.tab==='all'&&!dsIsMember(b)?'<small class="ds-out">未加入</small>':''}<p>${kbEsc(b.goal)}</p></td><td>${b.cat}</td><td>${c.mgr}</td><td>${c.open}</td><td>${c.ask}</td><td>${at.slice(0,10)}</td></tr>`}).join('')}</tbody></table></div>
      <div class="ds-cards">${r.map(({b,at})=>{const c=cell(b,nums(b));return`<article class="kb-admin-card"><header><a href="board.html?id=${b.id}">${kbEsc(b.name)}</a>${dsStar(b)}</header><div class="ds-cardbody"><div>${dsTag(b.status)}　${b.cat}</div><p>${kbEsc(b.goal)}</p><dl class="kb-meta"><div><dt>未完成議題</dt><dd>${c.open}</dd></div><div><dt>待決策</dt><dd>${c.ask}</dd></div><div><dt>管理者</dt><dd>${c.mgr}</dd></div><div><dt>更新</dt><dd>${at.slice(0,10)}</dd></div></dl></div></article>`}).join('')}</div>`
      :`<div class="kb-empty"><p>${S.cat||S.st?'找不到符合條件的主板。':S.tab==='mine'?'您目前沒有管理的主板。':'您還沒有加入任何主板。加入主板請洽主板管理者。'}</p>${S.cat||S.st?'<button class="btn" type="button" data-clear>清除條件</button>':''}</div>`}
  const put=()=>['q','f','cat','st'].forEach(k=>$('#'+k).value=S[k]);
  $('#find').onsubmit=e=>{e.preventDefault();['q','f','cat','st'].forEach(k=>S[k]=$('#'+k).value);draw()};
  document.addEventListener('click',e=>{let b;if(b=e.target.closest('[data-tab]')){S.tab=b.dataset.tab;draw()}else if(b=e.target.closest('[data-fav]')){dsToggleFav(b.dataset.fav);draw()}else if(e.target.closest('[data-clear]')){S.q=S.f=S.cat=S.st='';put();draw()}});
  put();draw();dsInit();
})();
