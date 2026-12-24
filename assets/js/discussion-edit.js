/* 新增／設定主板（edit.html）與新增／編輯議題（topic-edit.html）共用 */
(function(){
  const $=s=>document.querySelector(s),P=new URLSearchParams(location.search),isNew=P.get('mode')!=='edit',TOPIC=!!$('#owner');
  const names=a=>a.map(kbWho).join('、');
  const deny=(h,p)=>{$('#denied').innerHTML=`<section class="panel"><div class="kb-empty"><h2>${h}</h2><p>${p}</p><a class="btn" href="list.html">返回協作討論</a></div></section>`;dsInit()};
  if(TOPIC){
    const t=isNew?null:dsTopic(P.get('id')),b=dsBoard(isNew?P.get('board'):t&&t.board);
    if(!b||!dsCanView(b)||(isNew?!dsCanJoin(b):!dsCanTopic(t,b)))return deny('無法編輯議題','只有主板成員可以發起議題；編輯限發起人、主責人與主板管理者。');
    $('#form').hidden=false;const ti=isNew?'新增議題':'編輯議題';$('#pageTitle').textContent=$('#crumbNow').textContent=ti;document.title=ti+'｜Bibian EIP Demo';
    $('#crumbBoard').textContent=$('#bname').textContent=b.name;$('#crumbBoard').href='board.html?id='+b.id;$('#back').href=t?'topic.html?id='+t.id:'board.html?id='+b.id+'&tab=topics';
    if(t){$('#name').value=t.name;$('#bg').value=t.bg;$('#due').value=t.due}
    const own=kbPeoplePicker($('#owner'),{label:'主責人',single:true,sel:t?[t.owner]:[],ok:p=>dsPeople(b).includes(p.code)});
    $('#save').onclick=()=>{const v={name:$('#name').value.trim(),bg:$('#bg').value.trim(),owner:own.get()[0],due:$('#due').value};
      if(!v.name)return dsStop('請填寫議題名稱。');if(dsTopics(b.id).some(x=>x!==t&&x.name===v.name))return dsStop('此主板已有相同名稱的議題。');if(!v.bg)return dsStop('請填寫背景。');if(!v.owner)return dsStop('請選擇主責人。');if(!dsPeople(b).includes(v.owner))return dsStop(`主責人 ${kbWho(v.owner)} 已不是主板成員，請重新選擇。`);
      let id=t&&t.id,msg='已儲存';
      if(t){const c=[];if(t.name!==v.name)c.push(`名稱：${t.name} → ${v.name}`);if(t.bg!==v.bg)c.push('修改背景');if(t.owner!==v.owner){c.push(`主責人：${dsWho(t.owner)} → ${dsWho(v.owner)}`);msg='已儲存'+dsMail([v.owner])}if(t.due!==v.due)c.push(`預計完成日：${kbDate(t.due)} → ${kbDate(v.due)}`);Object.assign(t,v);if(c.length)dsLog(b.id,`議題「${t.name}」${c.join('；')}`,t.id)}
      else{id=dsId('T');ds.topics.push({id,board:b.id,...v,status:'待處理',conclusion:'',old:[],by:dsMe,created:dsNow()});msg='已新增議題'+dsMail([v.owner])}
      dsSave();kbFlash(msg);location.href='topic.html?id='+id};
    dsInit();return}
  const b=isNew?null:dsBoard(P.get('id'));
  if(isNew?!dsRole.create:!b||!dsIsMgr(b))return deny(isNew?'無法新增主板':'無法設定主板',isNew?'您沒有「新增主板」的權限。如需開新主板，請洽主管或專案負責人。':'只有主板管理者可以設定。');
  $('#form').hidden=false;const ti=isNew?'新增主板':'主板設定';$('#pageTitle').textContent=$('#crumbNow').textContent=ti;document.title=ti+'｜Bibian EIP Demo';
  $('#cat').innerHTML='<option value="">請選擇</option>'+DS_CATS.map(c=>`<option>${c}</option>`).join('');$('#st').innerHTML=DS_BSTATUS.map(s=>`<option>${s}</option>`).join('');
  if(b){$('#back').href='board.html?id='+b.id;$('#name').value=b.name;$('#cat').value=b.cat;$('#bg').value=b.bg;$('#goal').value=b.goal;$('#st').value=b.status;$('#stRow').hidden=false;if(b.plan){$('#pname').value=b.plan.name;$('#purl').value=b.plan.url}}
  let mem;const mgr=kbPeoplePicker($('#managers'),{label:'主板管理者',sel:b?b.managers:[dsMe]});
  mem=kbPeoplePicker($('#members'),{label:'參與成員',sel:b?b.members:[],ok:p=>!mgr.get().includes(p.code)});
  $('#save').onclick=()=>{const managers=mgr.get(),v={name:$('#name').value.trim(),cat:$('#cat').value,bg:$('#bg').value.trim(),goal:$('#goal').value.trim(),status:b?$('#st').value:'進行中',managers:[...managers],members:mem.get().filter(c=>!managers.includes(c))},pn=$('#pname').value.trim(),pu=$('#purl').value.trim();
    if(!v.name)return dsStop('請填寫主板名稱。');if(ds.boards.some(x=>x!==b&&x.name===v.name))return dsStop('已有相同名稱的主板。');if(!v.cat)return dsStop('請選擇分類。');if(!v.bg)return dsStop('請填寫背景。');if(!v.goal)return dsStop('請填寫目標。');
    if(!managers.some(c=>(kbPerson(c)||{}).on))return dsStop('請至少指派一位啟用中的主板管理者。');
    if((pn||pu)&&(!pn||!/^https?:\/\/\S+$/.test(pu)))return dsStop('請填寫專案時程的顯示名稱與正確網址。');v.plan=pn?{name:pn,url:pu}:null;
    const was=b?dsPeople(b):[dsMe],now=[...v.managers,...v.members],add=now.filter(c=>!was.includes(c)),out=was.filter(c=>!now.includes(c));
    const owns=b?dsTopics(b.id).filter(t=>out.includes(t.owner)&&!dsDone(t)):[];if(owns.length)return dsStop(`${names([...new Set(owns.map(t=>t.owner))])} 仍是未完成議題的主責人（${owns.map(t=>t.name).join('、')}），請先更換主責人再移除。`);
    const go=()=>{let id=b&&b.id;const L=[];
      if(b){[['主板名稱','name'],['分類','cat'],['主板狀態','status']].forEach(([l,k])=>{if(b[k]!==v[k])L.push(`${l}：${b[k]} → ${v[k]}`)});if(b.bg!==v.bg||b.goal!==v.goal)L.push('修改背景或目標');if(JSON.stringify(b.plan)!==JSON.stringify(v.plan))L.push(v.plan?`專案時程：${v.plan.name}`:'移除專案時程');if(names(b.managers)!==names(v.managers))L.push(`主板管理者：${names(b.managers)} → ${names(v.managers)}`);
        if(add.length)L.push('加入成員：'+names(add));if(out.length)L.push('移除成員：'+names(out));Object.assign(b,v)}
      else{id=dsId('B');ds.boards.push({id,...v,created:DS_TODAY});L.push('建立主板')}
      L.forEach(x=>dsLog(id,x));dsSave();kbFlash((b?'已儲存':'已新增主板')+dsMail(add));location.href=now.includes(dsMe)?'board.html?id='+id:'list.html'},ask=[];
    if(b&&b.status!==v.status&&!dsOpen(v))ask.push(`<p>主板改為「${v.status}」後，所有人只能查看，不能再新增議題或回覆。${v.status==='封存'?'主板也不會列在列表，須以狀態「封存」查詢。':''}需要時可由主板管理者改回。</p>`);
    if(out.length)ask.push(`<p>移除後，${kbEsc(names(out))} 就看不到此主板。他們過去的留言與紀錄會保留。</p>`);
    if(b&&!v.managers.includes(dsMe))ask.push('<p>您不再是主板管理者，儲存後無法再修改主板設定。</p>');
    if(ask.length)kbDialog({title:'確認變更',body:ask.join(''),ok:'確認',onOk:go});else go()};
  dsInit();
})();
