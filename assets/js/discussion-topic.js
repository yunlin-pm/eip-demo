/* 議題：背景、結論、討論串（回覆、@人員、附件與連結）、相關關鍵事項。結論為文字編輯器，討論中即可更新，完成前必填。 */
(function(){
  const $=s=>document.querySelector(s),t=dsTopic(new URLSearchParams(location.search).get('id')||'T101'),b=t&&dsBoard(t.board);
  if(!t||!dsCanView(b)){$('#topic').innerHTML=dsDenied();dsInit();return}
  document.title=t.name+'｜協作討論｜Bibian EIP Demo';$('#crumbBoard').textContent=b.name;$('#crumbBoard').href='board.html?id='+b.id;$('#crumbNow').textContent=t.name;$('#back').href='board.html?id='+b.id+'&tab=topics';
  let pend=[],replyTo='',editing='';
  function head(){const can=dsCanTopic(t,b);
    $('#acts').innerHTML=can?`<label class="kb-filter">狀態<select id="st">${DS_TSTATUS.map(s=>`<option${s===t.status?' selected':''}>${s}</option>`).join('')}</select></label><a class="btn" href="topic-edit.html?mode=edit&id=${t.id}">編輯議題</a>`:'';
    if(can)$('#st').onchange=change;
    $('#head').innerHTML=(!dsOpen(b)?`<div class="kb-warn">此主板已${b.status}，內容只能查看。</div>`:'')+`<section class="panel kb-body"><header><div class="ds-title"><h1>${kbEsc(t.name)}</h1>${dsTag(t.status)}</div><p>${kbEsc(t.bg)}</p><dl class="kb-meta"><div><dt>主責人</dt><dd>${kbEsc(kbWho(t.owner))}</dd></div><div><dt>預計完成</dt><dd>${dsDue(t)}</dd></div><div><dt>發起人</dt><dd>${kbEsc(kbWho(t.by))}　${t.created.slice(0,10)}</dd></div></dl></header></section>`}
  function change(e){const to=e.target.value,from=t.status,go=()=>{t.status=to;dsLog(b.id,`議題「${t.name}」狀態：${from} → ${to}`,t.id);dsSave();draw();kbToast('已更新狀態')},undo=()=>head();
    e.target.value=from;
    if(to==='已完成'){if(cEdit){dsStop('結論正在編輯中，請先儲存結論。');undo();return}
      if(!dsPlain(t.conclusion))kbDialog({title:'請先填寫結論',ok:'填寫結論',body:'<p>議題完成前要有結論，讓沒有參與討論的人也看得懂。</p>',onOk(){editConcl()}});
      else kbDialog({title:'完成議題',ok:'完成',wide:!!dsCanManage(b),body:`<p>確認結論已是最新內容，議題將改為「已完成」。</p>${dsCanManage(b)?'<div class="kb-f"><label for="ck">同時新增關鍵事項（選填）</label><textarea class="control" id="ck" rows="2" maxlength="100" placeholder="用一句話寫下決議，會顯示在主板總覽"></textarea></div>':''}`,
        onOk(m){const x=m.querySelector('#ck'),v=x?x.value.trim():'';if(v){ds.keys.push({id:dsId('K'),board:b.id,topic:t.id,name:v,status:'已決策',date:DS_TODAY,by:dsMe,logged:true});dsLog(b.id,`新增關鍵事項「${v}」`,t.id)}go()}})}
    else if(from==='已完成')kbDialog({title:'重新開啟議題',ok:'重新開啟',body:'<p>目前的結論會存一份在「先前的結論」，再由您繼續修改。</p>',onOk(){t.old.unshift({text:t.conclusion,at:dsNow(),who:dsMe});go()}});
    else go();undo()}
/* 結論：一個議題一份，討論中即可先寫，隨時更新 */
  let cEdit=false;
  function concl(){const can=dsCanTopic(t,b),has=dsPlain(t.conclusion);
    $('#concl').innerHTML=`<section class="panel ds-panel ds-concl"><h2><span>結論</span>${can&&!cEdit?`<button type="button" class="kb-linkbtn" id="cGo">${has?'編輯':'＋ 填寫結論'}</button>`:''}</h2>${cEdit?`<div class="ds-cedit"><div class="editor"><div class="editor-toolbar"><button type="button" data-cmd="formatBlock" data-val="h3">標題</button><button type="button" data-cmd="formatBlock" data-val="p">內文</button><button type="button" data-cmd="bold" aria-label="粗體"><b>B</b></button><button type="button" data-cmd="insertUnorderedList">• 清單</button><button type="button" data-cmd="insertOrderedList">1. 編號</button><button type="button" id="cTable">表格</button><button type="button" id="cLink">連結</button></div><div class="rich-editor control ds-rich" id="cBox" contenteditable="true" role="textbox" aria-multiline="true" aria-label="結論" data-placeholder="寫下討論結果、原因與後續做法，讓沒有參與討論的人也看得懂">${dsClean(t.conclusion)}</div></div><div class="ds-cbtn"><button class="btn" type="button" id="cCancel">取消</button><button class="btn primary" type="button" id="cSave">儲存結論</button></div></div>`
      :has?`<div class="ds-rich">${dsClean(t.conclusion)}</div>${t.cAt?`<p class="ds-cmeta">最後更新 ${t.cAt}　${kbEsc(kbWho(t.cBy))}</p>`:''}`:`<p class="ds-none">尚未整理結論。</p>`}${t.old.length&&!cEdit?`<details class="ds-old"><summary>先前的結論 ${t.old.length}</summary>${t.old.map(o=>`<div class="ds-rich">${dsClean(o.text)}</div><small>${o.at} 重新開啟　${kbEsc(kbWho(o.who))}</small>`).join('')}</details>`:''}</section>`;
    if(cEdit){const x=$('#cBox');document.execCommand('defaultParagraphSeparator',false,'p');x.focus();
      x.onpaste=e=>{e.preventDefault();const d=e.clipboardData,h=d.getData('text/html');h?document.execCommand('insertHTML',false,dsClean(h)):document.execCommand('insertText',false,d.getData('text/plain'))}}}
  function editConcl(){cEdit=true;concl();$('#concl').scrollIntoView({block:'start'})}
  function saveConcl(){const h=dsClean($('#cBox').innerHTML).replace(/<p>(<br>)?<\/p>/g,''),v=dsPlain(h);
    if(!v&&dsDone(t)){dsStop('已完成的議題要保留結論。如需清空，請先重新開啟議題。');return}
    if(v.length>5000){dsStop(`結論最多 5,000 字，目前 ${v.length} 字。詳細資料請改放附件或連結。`);return}
    cEdit=false;if(h!==dsClean(t.conclusion)){t.conclusion=v?h:'';t.cAt=dsNow();t.cBy=dsMe;dsLog(b.id,`議題「${t.name}」${v?'更新結論':'清空結論'}`,t.id);dsSave();kbToast('已儲存結論')}concl();side()}
  /* 插入表格：放在游標所在段落之後（直接操作節點，避免標題列被瀏覽器拆出表格） */
  function addTable(){const x=$('#cBox'),sel=getSelection();let n=sel.rangeCount&&x.contains(sel.anchorNode)?sel.anchorNode:null;while(n&&n!==x&&n.parentNode!==x)n=n.parentNode;
    const d=document.createElement('div');d.innerHTML='<table><thead><tr><th>項目</th><th>內容</th><th>說明</th></tr></thead><tbody>'+('<tr>'+'<td><br></td>'.repeat(3)+'</tr>').repeat(2)+'</tbody></table><p><br></p>';
    const t0=d.firstChild,c=t0.querySelector('td');if(n&&n!==x)n.after(...d.childNodes);else x.append(...d.childNodes);x.focus();const r=document.createRange();r.setStart(c,0);r.collapse(true);sel.removeAllRanges();sel.addRange(r)}
  /* 插入連結：開視窗前先記住游標位置 */
  function addLink(){const sel=getSelection(),r=sel.rangeCount&&$('#cBox').contains(sel.anchorNode)?sel.getRangeAt(0).cloneRange():null,txt=r?r.toString():'';
    kbDialog({title:'插入連結',ok:'插入',body:`<div class="kb-form"><div class="kb-f"><label for="aT">顯示文字</label><input class="control" id="aT" maxlength="50" value="${kbEsc(txt)}"></div><div class="kb-f"><label for="aU">網址</label><input class="control" id="aU" placeholder="https://"></div></div>`,
      onOk(m,err){const n=m.querySelector('#aT').value.trim(),u=m.querySelector('#aU').value.trim();if(!n||!/^https?:\/\/\S+$/.test(u)){err('請填寫連結的顯示文字與正確網址。');return false}
        setTimeout(()=>{const x=$('#cBox');x.focus();if(r){sel.removeAllRanges();sel.addRange(r)}document.execCommand('insertHTML',false,`<a href="${kbEsc(u)}">${kbEsc(n)}</a>`)},0)}})}
  const mine=p=>p.by===dsMe&&dsCanReply(b)&&!p.gone;
  const post=(p,sub)=>`<div class="ds-post${sub?' is-sub':''}" id="${p.id}"><div class="ds-phead"><b>${kbEsc(kbWho(p.by))}</b>${dsPeople(b).includes(p.by)?'':'<small class="ds-out">非成員</small>'}<small>${p.at}${p.edited&&!p.gone?'（已編輯）':''}</small></div>${p.gone?'<p class="ds-gone">此則內容已由本人刪除。</p>':editing===p.id?`<div class="ds-edit"><textarea class="control" id="ed" rows="4" maxlength="2000" aria-label="編輯內容">${kbEsc(p.text)}</textarea><div><button class="btn" type="button" data-ecancel>取消</button><button class="btn primary" type="button" data-esave="${p.id}">儲存</button></div></div>`:`<p>${dsText(p.text,b)}</p>${ds.docs.filter(d=>d.post===p.id).map(dsDocBtn).join('')}<div class="ds-pact">${dsCanReply(b)?`<button type="button" class="kb-linkbtn" data-re="${p.reply||p.id}" data-who="${p.by}">回覆</button>`:''}${mine(p)?`<button type="button" class="kb-linkbtn" data-ed="${p.id}">編輯</button><button type="button" class="kb-linkbtn is-danger" data-del="${p.id}">刪除</button>`:''}</div>`}</div>`;
  function thread(){const all=dsPosts(t.id),tops=all.filter(p=>!p.reply);
    $('#thread').innerHTML=`<h2><span>討論 ${all.filter(p=>!p.gone).length}</span></h2>${all.length?`<ul class="ds-thread">${tops.map(p=>{const rs=all.filter(r=>r.reply===p.id);return`<li class="ds-thr">${post(p)}${rs.length?`<div class="ds-replies"><small>回覆 ${rs.filter(r=>!r.gone).length}</small>${rs.map(r=>post(r,true)).join('')}</div>`:''}</li>`}).join('')}</ul>`:'<p class="ds-none">還沒有人留言。</p>'}`;
    if(editing)$('#ed').focus()}
  function side(){const ks=ds.keys.filter(k=>k.topic===t.id).sort((x,y)=>y.date.localeCompare(x.date)),dd=ds.docs.filter(d=>d.topic===t.id&&!d.post),lg=ds.log.filter(l=>l.topic===t.id).sort((x,y)=>y.at.localeCompare(x.at)||(y.n||0)-(x.n||0));
    $('#side').innerHTML=`<section class="panel ds-panel"><h2><span>關鍵事項</span>${dsCanManage(b)?'<button type="button" class="kb-linkbtn" id="addKey">＋ 新增</button>':''}</h2>${ks.length?`<ul class="ds-keys">${ks.map(k=>dsKeyRow(k,{noTopic:true,edit:dsCanManage(b)})).join('')}</ul>`:'<p class="ds-none">這個議題還沒有關鍵事項。</p>'}</section>${dd.length?`<section class="panel ds-panel"><h2><span>議題文件</span></h2><div class="ds-docs">${dd.map(dsDocBtn).join('')}</div></section>`:''}${lg.length?`<section class="panel ds-panel ds-tlog"><h2><span>異動紀錄</span></h2><ul class="kb-rel">${lg.map(l=>`<li><span>${kbEsc(l.what.replace(`議題「${t.name}」`,''))}</span><small>${l.at}　${kbEsc(kbWho(l.who))}</small></li>`).join('')}</ul></section>`:''}`}
  function compose(){const c=$('#compose');c.hidden=!dsCanReply(b);
    $('#reTo').hidden=!replyTo;if(replyTo)$('#reTo').firstChild.textContent=`回覆 ${dsWho(dsGet('posts',replyTo).by)} 的留言`;
    $('#pend').innerHTML=pend.map((f,i)=>`<span class="kb-chip">${kbEsc(f.name)}<button type="button" data-pdel="${i}" aria-label="移除 ${kbEsc(f.name)}">×</button></span>`).join('')}
  function draw(){head();if(!cEdit)concl();thread();side();compose()}
  /* @人員：輸入 @ 後列出主板成員 */
  const tx=$('#tx'),menu=$('#atMenu');let act=-1;
  const shut=()=>{menu.hidden=true;act=-1};
  const word=()=>(tx.value.slice(0,tx.selectionStart).match(/@([^\s@]*)$/)||[])[1];
  function show(){const k=word();if(k===undefined){shut();return}const r=dsPeople(b).filter(c=>c!==dsMe&&kbWho(c).toLowerCase().includes(k.toLowerCase())).slice(0,6);if(!r.length){shut();return}menu.innerHTML=r.map(c=>`<button class="mgr-item" type="button" role="option" data-at="${c}">${kbEsc(kbWho(c))}</button>`).join('');menu.hidden=false;act=-1}
  function put(c){const i=tx.selectionStart,a=tx.value.slice(0,i).replace(/@[^\s@]*$/,'@'+dsWho(c)+' ');tx.value=a+tx.value.slice(i);tx.setSelectionRange(a.length,a.length);shut();tx.focus()}
  tx.addEventListener('input',show);tx.addEventListener('blur',()=>setTimeout(shut,120));menu.addEventListener('mousedown',e=>e.preventDefault());
  tx.addEventListener('keydown',e=>{if(menu.hidden||e.isComposing)return;const it=[...menu.children];if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();act=(act+(e.key==='ArrowDown'?1:-1)+it.length)%it.length;it.forEach((x,i)=>x.classList.toggle('active',i===act))}else if(e.key==='Enter'){e.preventDefault();put((it[act]||it[0]).dataset.at)}else if(e.key==='Escape')shut()});
  $('#at').onclick=()=>{tx.focus();const i=tx.selectionStart,a=tx.value.slice(0,i);tx.value=a+(a&&!/\s$/.test(a)?' @':'@')+tx.value.slice(i);const n=tx.value.length-(tx.value.length-i)+(a&&!/\s$/.test(a)?2:1);tx.setSelectionRange(n,n);show()};
  const add=l=>{pend.push(...l);compose()};$('#file').onclick=()=>dsPickFiles(add);$('#link').onclick=()=>dsPickLink(add);
  $('#compose').onsubmit=e=>{e.preventDefault();const v=tx.value.trim();if(!v&&!pend.length){dsStop('請輸入內容，或加入檔案、連結。');return}
    const id=dsId('P');ds.posts.push({id,topic:t.id,by:dsMe,at:dsNow(),text:v,reply:replyTo||undefined});dsAddDocs(pend,{board:b.id,topic:t.id,post:id});
    const n=dsAt(v,b);pend=[];replyTo='';tx.value='';dsSave();draw();document.getElementById(id).scrollIntoView({block:'center'});kbToast('已送出'+dsMail(n))};
  document.addEventListener('click',e=>{const g=s=>e.target.closest(s);let x;
    if(g('#cGo'))editConcl();else if(g('#cCancel')){cEdit=false;concl()}else if(g('#cSave'))saveConcl();
    else if(x=g('#concl [data-cmd]'))document.execCommand(x.dataset.cmd,false,x.dataset.val||null);
    else if(g('#cTable'))addTable();
    else if(g('#cLink'))addLink();
    else if(x=g('[data-re]')){replyTo=x.dataset.re;compose();tx.focus();if(x.dataset.who!==dsMe&&!tx.value&&dsPeople(b).includes(x.dataset.who)){tx.value='@'+dsWho(x.dataset.who)+' '}$('#compose').scrollIntoView({block:'center'})}
    else if(g('#reCancel')){replyTo='';compose()}else if(x=g('[data-at]'))put(x.dataset.at);
    else if(x=g('[data-pdel]')){pend.splice(+x.dataset.pdel,1);compose()}
    else if(x=g('[data-ed]')){editing=x.dataset.ed;thread()}else if(g('[data-ecancel]')){editing='';thread()}
    else if(x=g('[data-esave]')){const p=dsGet('posts',x.dataset.esave),v=$('#ed').value.trim();if(!v&&!ds.docs.some(d=>d.post===p.id)){dsStop('請輸入內容。');return}if(v!==p.text){const was=dsAt(p.text,b),n=dsAt(v,b).filter(c=>!was.includes(c));p.text=v;p.edited=true;dsSave();kbToast('已儲存'+dsMail(n))}editing='';thread()}
    else if(x=g('[data-del]')){const p=dsGet('posts',x.dataset.del),n=ds.docs.filter(d=>d.post===p.id).length;kbDialog({title:'刪除留言',ok:'刪除',body:`<p>確定要刪除這則留言嗎？${n?`附加的 ${n} 份文件也會一併移除。`:''}討論串會顯示「此則內容已由本人刪除」。</p>`,onOk(){p.gone=true;ds.docs=ds.docs.filter(d=>d.post!==p.id);dsLog(b.id,`在「${t.name}」刪除留言`,t.id);dsSave();draw()}})}
    else if(g('#addKey'))dsKeyDialog(b,null,t.id,draw);else if(x=g('[data-kedit]'))dsKeyDialog(b,dsGet('keys',x.dataset.kedit),'',draw)});
  document.addEventListener('mousedown',e=>{if(e.target.closest('#concl .editor-toolbar'))e.preventDefault()});
  draw();dsInit();if(location.hash){const p=document.getElementById(location.hash.slice(1));if(p){p.scrollIntoView({block:'center'});p.classList.add('is-hit')}}
})();
