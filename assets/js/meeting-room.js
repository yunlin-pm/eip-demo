(() => {
  const $ = id => document.getElementById(id);
  const rooms = ['6F-1', '6F-2', '9F-1', '9F-2', '9F-3'];try{const saved=JSON.parse(localStorage.getItem('eipMeetingRooms'));if(Array.isArray(saved)&&saved.length)rooms.splice(0,rooms.length,...saved.map(r=>r.replace("6F-1(大)","6F-1").replace("6F-2(小)","6F-2")));}catch{}
  const roomDefaults=()=>Object.fromEntries(rooms.map((r,i)=>[r,{company:'網家跨境服務股份有限公司',floor:r.slice(0,1),capacity:[12,4,8,4,4][i]||4,manager:'',note:'',enabled:true}]));
  let deletedRooms=[];try{deletedRooms=JSON.parse(localStorage.getItem('eipMeetingRoomsDeleted')||'[]');}catch{}
  let roomInfo=roomDefaults();try{roomInfo={...roomInfo,...JSON.parse(localStorage.getItem('eipMeetingRoomInfo')||'{}')};}catch{}
  if(roomInfo['6F-1(大)']){roomInfo['6F-1']=roomInfo['6F-1(大)'];delete roomInfo['6F-1(大)'];}
  if(roomInfo['6F-2(小)']){roomInfo['6F-2']=roomInfo['6F-2(小)'];delete roomInfo['6F-2(小)'];}
  const roomEnabled=r=>roomInfo[r]?.enabled!==false;
  const filterLabel=r=>r.replace(/\((?:大|小)\)$/,"")+" ("+roomInfo[r]?.capacity+"人)";
  const ME = '示範使用者';
  const loginName=document.body.dataset.eipUser||'陳庭瑋 (T037)';
  const employeeCode=loginName.match(/\(([A-Z]\d+)\)/)?.[1];
  const employee=employees.find(e=>e.code===employeeCode && e.status==='啟用');
  const accountCompanies=[...new Set((employee?.orgs||[]).map(org=>org.company).filter(Boolean))];
  $('calendarCompany').replaceChildren(...accountCompanies.map(company=>new Option(company,company)));
  $('calendarCompany').disabled=accountCompanies.length<2;
  const selectedCompanyRooms=()=>rooms.filter(room=>accountCompanies.includes($('calendarCompany').value)&&roomInfo[room]?.company===$('calendarCompany').value);
  const key = 'eipMeetingRoomDemo1';
  const pad = n => String(n).padStart(2, '0');
  const dateKey = d => [d.getFullYear(), pad(d.getMonth()+1), pad(d.getDate())].join('-');
  const parse = s => new Date(s+'T12:00:00');
  const shift = (s,n) => { const d=parse(s); d.setDate(d.getDate()+n); return dateKey(d); };
  const minutes = s => Number(s.slice(0,2))*60+Number(s.slice(3));
  const time = n => pad(Math.floor(n/60))+':'+pad(n%60);
  $('start').innerHTML=Array.from({length:20},(_,i)=>'<option>'+time(540+i*30)+'</option>').join('');
  $('end').innerHTML=Array.from({length:20},(_,i)=>'<option>'+time(570+i*30)+'</option>').join('');
  $('start').onchange=()=>{const start=minutes($('start').value);[...$('end').options].forEach(o=>o.disabled=minutes(o.value)<=start);if(minutes($('end').value)<=start)$('end').value=time(start+30);};
  const escape = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid = () => globalThis.crypto?.randomUUID?.() || String(Date.now())+Math.random();
  const today = dateKey(new Date());
  let current = today, editing = null, agendaMonth=today.slice(0,7);
  const seed = ['專案進度會議','人事例會','技術例會','跨部門討論','工作安排'].map((title,i)=>({id:'seed'+i,series:'seed'+i,title,room:rooms[i],date:today,start:['10:00','09:30','11:00','14:00','15:00'][i],end:['11:00','10:30','12:00','15:30','16:00'][i],owner:i===4?ME:'示範同仁',repeat:'none'}));
  let bookings;
  try { bookings=JSON.parse(localStorage.getItem(key)) || seed; } catch { bookings=seed; }
  const oldRooms = {"6F-2(小)":"6F-2","6F-1(大)":"6F-1",'6F 大會議室':'6F-1','6F 小會議室':'6F-2','9F 大會議室1':'9F-1','9F 小會議室2':'9F-2','9F 小會議室3':'9F-3'};
  bookings.forEach(b=>{b.room=oldRooms[b.room]||b.room;});
  const shortExamples=[{id:'short-demo-1',series:'short-demo-1',title:'每日站會',room:rooms[0],date:today,start:'09:00',end:'09:30',owner:'示範同仁',repeat:'none'},{id:'short-demo-2',series:'short-demo-2',title:'工作進度確認',room:rooms[2],date:today,start:'13:30',end:'14:00',owner:ME,repeat:'none'}];
  if(!bookings.some(b=>b.id==='short-demo-1')&&!localStorage.getItem(key+'-short-seeded')){
    shortExamples.forEach(b=>{if(!bookings.some(x=>x.date===b.date&&x.room===b.room&&x.start<b.end&&x.end>b.start))bookings.push(b);});
    try{localStorage.setItem(key+'-short-seeded','1');localStorage.setItem(key,JSON.stringify(bookings));}catch{}
  }
  if(!bookings.some(b=>b.id==='past-demo-1217')){
    bookings.push({id:'past-demo-1217',series:'past-demo-1217',title:'跨部門週會',room:'6F-1',date:'2026-12-17',start:'14:00',end:'15:00',owner:ME,repeat:'none',attendees:'示範參與者 (test@example.com)',description:'過期預約查看示範'});
  }
  const agendaSamples=[[-4,'部門例會','09:30','10:30',0],[-2,'專案需求確認','14:00','15:00',2],[0,'晨間站會','09:30','10:00',1],[0,'供應商會議','11:00','12:00',0],[0,'需求討論','15:30','16:30',2],[1,'專案追蹤','10:00','11:00',3],[3,'行政協調','14:00','15:00',4],[7,'月度工作會議','11:00','12:00',1],[15,'年度規劃','09:30','10:30',0],[25,'進度回顧','13:00','14:00',2]];
  if(!localStorage.getItem(key+'-agenda-v1')){
    agendaSamples.forEach(([offset,title,start,end,i],n)=>{const date=shift(today,offset),room=rooms[i];
      if(room&&!bookings.some(b=>b.date===date&&b.room===room&&b.start<end&&b.end>start))bookings.push({id:'agenda-seed-'+n,series:'agenda-seed-'+n,title,date,room,start,end,owner:ME,repeat:'none'});
    });
    try{localStorage.setItem(key+'-agenda-v1','1');localStorage.setItem(key,JSON.stringify(bookings));}catch{}
  }
  const discussion=bookings.find(b=>b.date==='2026-12-18'&&b.title==='需求討論'&&b.owner===ME);
  if(!localStorage.getItem(key+'-discussion-participants')){
    const participants=['林家筠 (test02@japan-import.com.tw)','王曉明 (test03@japan-import.com.tw)','李東海 (test04@japan-import.com.tw)'].join('\n');
    if(discussion)discussion.attendees=participants;
    else if(!bookings.some(b=>b.date==='2026-12-18'&&b.room==='9F-1'&&b.start<'16:30'&&b.end>'15:30'))bookings.push({id:'discussion-1218',series:'discussion-1218',title:'需求討論',room:'9F-1',date:'2026-12-18',start:'15:30',end:'16:30',owner:ME,repeat:'none',attendees:participants,description:'會議室預約需求與操作流程討論'});
    try{localStorage.setItem(key+'-discussion-participants','1');localStorage.setItem(key,JSON.stringify(bookings));}catch{}
  }
  if(MeetingDemoMembership.addSample(bookings,rooms.filter(roomEnabled))){try{localStorage.setItem(MeetingDemoMembership.marker,'1');localStorage.setItem(key,JSON.stringify(bookings));}catch{}}
  // Cancelled samples remain visible only in the person's meeting history.
  if(!localStorage.getItem(key+'-cancelled-v1')){
    const sampleRows=[
      {id:'cancelled-demo-own',title:'教育訓練討論',date:shift(today,1),room:rooms[0],start:'14:00',end:'15:00',cancelledByOwner:true,cancelledBy:loginName.split(' (')[0],cancelReason:'會議改期'},
      {id:'cancelled-demo-other',title:'行政作業確認',date:shift(today,2),room:rooms[1],start:'10:00',end:'11:00',cancelledByOwner:false,cancelledBy:'林家筠',cancelReason:'會議室臨時調度'}
    ];
    sampleRows.filter(b=>b.room&&!bookings.some(existing=>existing.id===b.id)).forEach(b=>bookings.push({...b,series:b.id,owner:ME,repeat:'none',cancelledAt:new Date().toISOString()}));
    try{localStorage.setItem(key+'-cancelled-v1','1');localStorage.setItem(key,JSON.stringify(bookings));}catch{}
  }
  function persist(){try{localStorage.setItem(key,JSON.stringify(bookings));}catch{}}
  const companyRooms=()=>rooms.filter(r=>roomInfo[r]?.company===$('companyFilter').value);
  function options(){return selectedCompanyRooms().filter(roomEnabled).map(r=>'<option>'+escape(r)+'</option>').join('');}
  $('room').innerHTML=options();
  renderRoomFilters();
  function renderRoomFilters(){
    const available=selectedCompanyRooms();
    $('roomFilterOptions').innerHTML=available.length?'<label><input type="checkbox" id="allRooms" checked> 全選</label>'+available.map(r=>'<label><input type="checkbox" value="'+escape(r)+'" checked> '+escape(filterLabel(r))+'</label>').join(''):'<span>此公司尚無會議室</span>';
    $('newBooking').disabled=!available.some(roomEnabled);
  }
  const roomChecks=()=>[...$('roomFilterOptions').querySelectorAll('input[value]')];
  const chosenRooms=()=>roomChecks().filter(x=>x.checked).map(x=>x.value);
  function render(){
    $('date').value=current;
    const week=$('view').value==='week';
    const first=current;
    const days=week?Array.from({length:7},(_,i)=>shift(first,i)):[first];
    const selected=chosenRooms();
    const columns=days.flatMap(date=>selected.map(room=>({date,room})));
    $('dateLabel').textContent='週'+['日','一','二','三','四','五','六'][parse(current).getDay()];
    const grid=document.createElement('div');grid.className='mr-grid mr-week';
    const occupiedDays=new Set(bookings.filter(b=>!b.cancelledAt&&selected.includes(b.room)).map(b=>b.date));grid.style.gridTemplateColumns='100px '+columns.map(({date})=>week&&!occupiedDays.has(date)?'minmax(74px,1fr)':'minmax(128px,1.5fr)').join(' ');
    grid.innerHTML='<div class="mr-heading mr-time-head" style="grid-column:1;grid-row:'+'1 / span 2'+'">時間</div>';
    const offset=3;
    days.forEach((date,i)=>{const group=document.createElement('div');group.className='mr-day-head'+([0,6].includes(parse(date).getDay())?' mr-holiday':'');group.style.gridColumn=(2+i*selected.length)+'/span '+selected.length;group.textContent=date+' '+new Intl.DateTimeFormat('zh-TW',{weekday:'long'}).format(parse(date));if([0,6].includes(parse(date).getDay())){const tag=document.createElement('span');tag.className='mr-holiday-tag';tag.textContent='假日';group.append(tag);}grid.append(group);});
    for(let i=0;i<20;i++){const x=document.createElement('div');x.className='mr-time';x.style.gridArea=(i+offset)+'/1';x.textContent=time(540+i*30)+'–'+time(570+i*30);grid.append(x);}
    columns.forEach(({date,room},i)=>{
      const col=i+2,head=document.createElement('div');head.className='mr-heading';head.style.gridColumn=col;head.style.gridRow=2;
      head.textContent=room;if(!roomEnabled(room)){const label=document.createElement("small");label.textContent="關閉預約";head.append(label);}grid.append(head);
      for(let slot=0;slot<20;slot++){const b=document.createElement('button');b.className='mr-slot'+([0,6].includes(parse(date).getDay())?' mr-holiday-slot':'');b.style.gridArea=(slot+offset)+'/'+col;b.title=date+' '+room+' '+time(540+slot*30);b.setAttribute('aria-label',b.title);const elapsed=isSlotOver(date,time(540+slot*30));b.disabled=!roomEnabled(room)||elapsed;if(!roomEnabled(room)){b.classList.add('mr-room-closed');b.title='關閉預約';}else if(elapsed){b.classList.add('mr-slot-past');b.title='已過去的時段';}b.onclick=()=>open(null,date,room,time(540+slot*30));grid.append(b);}
      bookings.filter(b=>!b.cancelledAt&&b.date===date&&b.room===room).forEach(b=>{
        const el=document.createElement('button');el.className='mr-event'+(b.owner===ME?' own':'')+(isPast(b)?' mr-event-past':'');
        const row=(minutes(b.start)-540)/30+offset,span=(minutes(b.end)-minutes(b.start))/30;
        el.style.gridArea=row+'/'+col+'/span '+span;if(span===1)el.classList.add('mr-event-short');else el.classList.add('mr-event-wrap');el.innerHTML='<strong>'+escape(b.title)+'</strong><small>'+escape(b.start+'–'+b.end+' · '+b.owner)+'</small>';
        el.title=b.title+' '+b.start+'–'+b.end+(isPast(b)?'（已結束）':'');el.onclick=()=>viewBooking(b);grid.append(el);
      });
    });
    if(selected.length)$('grid').replaceChildren(grid);else $('grid').innerHTML='<div class="mr-no-rooms">此公司尚無會議室。</div>';
    const mine=bookings.filter(b=>MeetingDemoMembership.includes(b)&&(selectedCompanyRooms().includes(b.room)||(accountCompanies.includes($('calendarCompany').value)&&!rooms.includes(b.room)&&deletedRooms.some(d=>d.name===b.room&&d.company===$('calendarCompany').value)))&&b.date.startsWith(agendaMonth)).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
    const groups=[...new Set(mine.map(b=>b.date))];
    $('mineRows').replaceChildren(...groups.map(date=>{
      const group=document.createElement('section');group.className='mr-agenda-day';group.dataset.date=date;
      const day=document.createElement('div');day.className='mr-agenda-date'+(date===today?' is-today':'');
      day.innerHTML='<strong>'+escape(date.replaceAll('-','/'))+'</strong><span>週'+['日','一','二','三','四','五','六'][parse(date).getDay()]+'</span>';
      const list=document.createElement('div');list.className='mr-agenda-events';
      mine.filter(b=>b.date===date).forEach(b=>{
        const row=document.createElement('div');row.className='mr-agenda-event'+(isPast(b)?' is-past':'')+(b.cancelledAt?' is-cancelled':'');
        row.innerHTML='<span class="mr-agenda-dot"></span><span class="mr-agenda-time">'+escape(b.start+' – '+b.end)+'</span><span class="mr-agenda-room">'+escape(b.room)+'</span><button type="button" class="mr-agenda-title">'+'<span class="mr-membership-tag '+(b.owner===ME?'is-owner':'is-participant')+'">'+(b.owner===ME?'預約人':'參與者')+'</span><span class="mr-agenda-name" title="'+escape(b.title)+'">'+escape(b.title)+'</span></button>';
        if(b.cancelledAt){const note=document.createElement('div');note.className='mr-cancel-note';note.textContent=cancelLabel(b)+'｜取消原因：'+(b.cancelReason||'—');row.append(note);}
        row.querySelector('button').onclick=()=>viewBooking(b);row.onclick=e=>{if(!e.target.closest('button'))viewBooking(b);};list.append(row);
      });group.append(day,list);return group;
    }));
    if(!mine.length)$('mineRows').innerHTML='<div class="mr-no-rooms">目前沒有會議</div>';
  }

  const canManage=()=>['room','admin'].includes($('mrRole').value);
  const canCancelOthers=()=>['hr','admin'].includes($('mrRole').value);
  const isPast=b=>new Date(b.date+"T"+b.end+":00")<=new Date();
  const isElapsed=(date,start)=>new Date(date+'T'+start+':00')<new Date();
  const isSlotOver=(date,start)=>new Date(date+'T'+start+':00').getTime()+30*60000<=Date.now();
  const cancelLabel=b=>b.cancelledByOwner&&b.owner===ME?'本人取消':(b.cancelledBy||'員工')+'取消';
  const canEdit=b=>!b||!b.cancelledAt&&!isPast(b)&&b.owner===ME;
  const canCancel=b=>!!b&&!b.cancelledAt&&!isPast(b)&&(b.owner===ME||canCancelOthers());
  $('mrRole').onchange=()=>{$('manageRooms').hidden=!canManage();};
  function saveRooms(){try{localStorage.setItem('eipMeetingRooms',JSON.stringify(rooms));localStorage.setItem('eipMeetingRoomInfo',JSON.stringify(roomInfo));localStorage.setItem('eipMeetingRoomsDeleted',JSON.stringify(deletedRooms));}catch{}}
  function requestRoomDelete(i){
    if(!canManage())return;
    const name=rooms[i],info=roomInfo[name];if(!name||!info)return;
    const title=$('roomDeleteTitle'),body=$('roomDeleteBody'),confirmBtn=$('roomDeleteConfirm');
    const open=bookings.filter(b=>!b.cancelledAt&&b.room===name&&!isPast(b)).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
    confirmBtn.hidden=true;confirmBtn.onclick=null;
    if(info.enabled!==false){
      title.textContent='無法刪除會議室';
      body.innerHTML='<p>會議室「'+escape(name)+'」目前為啟用狀態。請先將會議室狀態改為「關閉」，才能刪除。</p>';
    }else if(open.length){
      title.textContent='無法刪除會議室';
      body.innerHTML='<p>會議室「'+escape(name)+'」尚有 <b>'+open.length+'</b> 筆未結束的預約，請先取消這些預約後再刪除。</p><ul class="mr-room-del-list">'+open.slice(0,5).map(b=>'<li><span>'+escape(b.date.replaceAll('-','/')+' '+b.start+'–'+b.end)+'</span><strong>'+escape(b.title)+'</strong><em>預約人：'+escape(b.owner===ME?loginName:b.owner)+'</em></li>').join('')+'</ul>'+(open.length>5?'<p class="mr-room-del-more">另有 '+(open.length-5)+' 筆未列出。</p>':'')+'<p class="mr-room-del-hint">預約人可自行取消；具「取消他人預約」權限者可代為取消。取消後再按一次「刪除」，系統會重新檢查。</p>';
    }else{
      title.textContent='確認刪除會議室';
      body.innerHTML='<p>確認刪除會議室「'+escape(name)+'」？刪除後無法復原。已結束與已取消的歷史預約仍會保留。</p>';
      confirmBtn.hidden=false;
      confirmBtn.onclick=()=>{
        if(bookings.some(b=>!b.cancelledAt&&b.room===name&&!isPast(b))){$('roomDeleteDialog').close();requestRoomDelete(rooms.indexOf(name));return;}
        const idx=rooms.indexOf(name);if(idx<0)return;
        rooms.splice(idx,1);deletedRooms.push({name,company:info.company});delete roomInfo[name];
        persist();saveRooms();rebuildRooms();renderRooms();$('roomEditor').hidden=true;$('roomDeleteDialog').close();toast('已刪除會議室 '+name);
      };
    }
    $('roomDeleteDialog').showModal();
  }
  $('roomDeleteClose').onclick=$('roomDeleteBack').onclick=()=>$('roomDeleteDialog').close();
  function rebuildRooms(){
    const currentRoom=$('room').value;$('room').innerHTML=options();if(selectedCompanyRooms().includes(currentRoom))$('room').value=currentRoom;
    renderRoomFilters();
    render();
  }
  function renderRooms(){
    $('roomRows').innerHTML='<div class="mr-room-admin-table"><table><thead><tr><th>會議室名稱</th><th>公司</th><th>容納人數</th><th>開放方式</th><th>目前狀態</th><th>預約數</th><th>操作</th></tr></thead><tbody>'+rooms.map((name,i)=>{if(!companyRooms().includes(name))return "";
      const r=roomInfo[name];return '<tr><td>'+escape(name)+'</td><td>'+escape(r.company)+'</td><td>'+escape(r.capacity)+'</td><td>長期開放</td><td>'+ (r.enabled?'啟用':'關閉預約')+'</td><td>'+bookings.filter(b=>!b.cancelledAt&&b.room===name&&!isPast(b)).length+'</td><td><button type="button" data-room-edit="'+i+'">編輯</button> <button type="button" class="mr-room-del-btn" data-room-del="'+i+'">刪除</button></td></tr>';
    }).join('')+'</tbody></table></div>';
    $('roomRows').querySelectorAll('[data-room-edit]').forEach(b=>b.onclick=()=>editRoom(Number(b.dataset.roomEdit)));
    $('roomRows').querySelectorAll('[data-room-del]').forEach(b=>b.onclick=()=>requestRoomDelete(Number(b.dataset.roomDel)));
  }
  function editRoom(i){
    if(!canManage())return;
    const old=rooms[i],r=old?roomInfo[old]:{company:'網家跨境服務股份有限公司',floor:'',capacity:4,manager:'',note:'',enabled:true};
    $('roomEditor').hidden=false;
    $('roomEditor').innerHTML='<h3>'+(old?'編輯會議室':'新增會議室')+'</h3><div class="mr-fields"><label>會議室名稱 <b>*</b><input id="roomName" value="'+escape(old||'')+'"></label><label>公司 <b>*</b><select id="roomCompany"'+(old?' disabled':'')+'>'+['網家跨境服務股份有限公司','比比昂株式會社','空中補給股份有限公司'].map(c=>'<option'+(r.company===c?' selected':'')+'>'+escape(c)+'</option>').join('')+'</select></label><label>容納人數<input type="number" min="1" id="roomCapacity" value="'+escape(r.capacity)+'"></label><label>開放方式<input value="長期開放" disabled></label></div><div class="mr-fields"><label>會議室狀態<select id="roomStatus"><option value="enabled"'+(r.enabled?' selected':'')+'>啟用（可接受預約）</option><option value="closed"'+(!r.enabled?' selected':'')+'>關閉</option></select><small class="mr-end-hint">關閉時，不影響既有預約。</small></label><label>備註<input id="roomNote" value="'+escape(r.note)+'" placeholder="選填"></label></div><div class="mr-room-admin-toolbar"><button type="button" id="roomEditCancel">取消</button><button type="button" class="mr-primary" id="roomEditSave">儲存</button></div>';
    $('roomEditCancel').onclick=()=>$('roomEditor').hidden=true;
    $('roomEditSave').onclick=()=>{
      if(!canManage())return;const name=$('roomName').value.trim(),company=old?r.company:$('roomCompany').value.trim(),capacity=Number($('roomCapacity').value);
      if(!name||!company||!Number.isInteger(capacity)||capacity<1||rooms.some((x,j)=>x===name&&j!==i)){toast('請填寫完整資料，會議室名稱不得重複');return;}
      if(old){rooms[i]=name;bookings.forEach(b=>{if(b.room===old)b.room=name;});if(old!==name)delete roomInfo[old];}else rooms.push(name);
      roomInfo[name]={company,capacity,note:$('roomNote').value,enabled:$('roomStatus').value==='enabled'};
      persist();saveRooms();rebuildRooms();renderRooms();$('roomEditor').hidden=true;
    };
  }
  $('manageRooms').onclick=()=>{if(canManage()){$('roomEditor').hidden=true;renderRooms();$('roomManagement').showModal();}};
  $('roomClose').onclick=()=>$('roomManagement').close();
  $('addRoom').onclick=()=>editRoom(-1);
  let viewed=null;
  function viewBooking(b){
    viewed=b;
    const repeat=({none:'不重複',daily:'每日',weekly:'每週',monthly:'每月',custom:'自訂'})[b.repeat]||'不重複';
    const rows=[['日期',b.date],['時段',b.start+'–'+b.end],['會議室',b.room],['預約人',b.owner===ME?loginName:b.owner],['重複週期',repeat],...(MeetingDemoMembership.includes(b)?[['會議參與者',b.attendees||'—']]:[]),['會議說明',b.description||'—'],...(b.cancelledAt?[['取消資訊',cancelLabel(b)],['取消原因',b.cancelReason||'—']]:[])];
    $('bookingSummary').innerHTML='<div class="mr-summary-title">'+escape(b.title)+(b.cancelledAt?'<span class="mr-past-tag">已取消</span>':isPast(b)?'<span class="mr-past-tag">已結束</span>':'')+'</div><dl class="mr-summary">'+rows.map(([k,v])=>'<dt>'+escape(k)+'</dt><dd>'+escape(v)+(k==='會議參與者'&&b.attendees?'<button type="button" id="copyViewAttendees" class="mr-copy-link">複製名單</button>':'')+'</dd>').join('')+'</dl>';
    if($('copyViewAttendees'))$('copyViewAttendees').onclick=()=>copyAttendees(b.attendees);$('viewEdit').hidden=!canEdit(b);$('viewDelete').hidden=!canCancel(b);$('bookingView').showModal();
  }
  $('viewClose').onclick=$('viewCancel').onclick=()=>$('bookingView').close();
  $('viewEdit').onclick=()=>{$('bookingView').close();open(viewed);};
  let cancellationIds=new Set();
  function requestCancellation(ids){
    const targets=bookings.filter(b=>ids.has(b.id)&&canCancel(b));
    if(!targets.length)return;
    cancellationIds=new Set(targets.map(b=>b.id));
    const other=targets.some(b=>b.owner!==ME);
    $('cancelBookingNotice').textContent='即將取消 '+targets.length+' 筆會議。'+(other?'取消後將寄送通知信給原預約者及執行取消的員工。':'自行取消預約時，系統不會額外寄送取消通知信。');
    $('cancelBookingReason').value='';
    $('cancelReasonCount').textContent='0 / 30 字';
    $('cancelBookingDialog').showModal();
  }
  $('cancelDialogClose').onclick=$('cancelDialogBack').onclick=()=>$('cancelBookingDialog').close();
  $('title').oninput=()=>{$('titleCount').textContent=$('title').value.length+' / 30 字'};
  $('cancelBookingReason').oninput=()=>$('cancelReasonCount').textContent=$('cancelBookingReason').value.length+' / 30 字';
  $('cancelBookingForm').onsubmit=e=>{
    e.preventDefault();
    const reason=$('cancelBookingReason').value.trim();
    if(reason.length>30)return;
    const targets=bookings.filter(b=>cancellationIds.has(b.id)&&canCancel(b));
    if(!targets.length){$('cancelBookingDialog').close();return;}
    const other=targets.some(b=>b.owner!==ME),cancelledAt=new Date().toISOString();
    targets.forEach(b=>Object.assign(b,{cancelledAt,cancelledBy:loginName.split(' (')[0],cancelledByOwner:b.owner===ME,cancelReason:reason}));
    persist();$('cancelBookingDialog').close();
    if($('bookingView').open)$('bookingView').close();
    if($('booking').open)$('booking').close();
    render();
    toast(other?'已取消預約，已模擬通知原預約者及取消人員。':'已取消預約，未額外寄送通知信。');
  };
  $('viewDelete').onclick=()=>{if(canCancel(viewed))requestCancellation(new Set([viewed.id]));};
  const people=[{name:'陳庭瑋',email:'test01@japan-import.com.tw'},{name:'林家筠',email:'test02@japan-import.com.tw'},{name:'王曉明',email:'test03@japan-import.com.tw'},{name:'李東海',email:'test04@japan-import.com.tw'},{name:'曹圭賢',email:'test05@japan-import.com.tw'},{name:'李赫宰',email:'test06@japan-import.com.tw'}];
  let attendees=[];
  function attendeeLabel(p){return p.name+' ('+p.email+')';}
  function renderAttendees(){
    $('attendees').value=attendees.map(attendeeLabel).join('\n');
    $('attendeeSelected').replaceChildren(...attendees.map(p=>{const chip=document.createElement('div');chip.className='mr-attendee-chip';chip.textContent=attendeeLabel(p);const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','移除 '+p.name);remove.onclick=()=>{attendees=attendees.filter(a=>a.email!==p.email);renderAttendees();};chip.append(remove);return chip;}));
  }
  function suggest(){
    const query=$('attendeeSearch').value.trim().toLowerCase();
    const matches=people.filter(p=>!attendees.some(a=>a.email===p.email)&&(!query||p.name.includes(query)||p.email.toLowerCase().includes(query)));
    $('attendeeSuggestions').replaceChildren(...matches.map(p=>{const button=document.createElement('button');button.type='button';button.textContent=attendeeLabel(p);button.onclick=()=>{attendees.push(p);$('attendeeSearch').value='';$('attendeeSuggestions').hidden=true;renderAttendees();};return button;}));
    $('attendeeSuggestions').hidden=!matches.length;
  }
  async function copyAttendees(value){
    if(!value){toast('尚未選擇會議參與者');return;}
    try{await navigator.clipboard.writeText(value);toast('已複製會議參與者名單');}
    catch{const input=document.createElement('textarea');input.value=value;document.body.append(input);input.select();const ok=document.execCommand('copy');input.remove();toast(ok?'已複製會議參與者名單':'無法複製，請手動選取名單');}
  }
  $('copyAttendees').onclick=()=>copyAttendees($('attendees').value);
  $('attendeeSearch').oninput=$('attendeeSearch').onfocus=suggest;
  $('attendeeSearch').onkeydown=e=>{if(e.key==='Escape')$('attendeeSuggestions').hidden=true;if(e.key==='Enter'){e.preventDefault();$('attendeeSuggestions').querySelector('button')?.click();}};
  document.addEventListener('click',e=>{if(!e.target.closest('.mr-attendee-search'))$('attendeeSuggestions').hidden=true;});
  function updateEndLimit(){
    const start=$('bookingDate').value;
    if(!start)return;
    $('until').min=start;$('until').max=shift(start,180);
    if(!$('until').value||$('until').value<start)$('until').value=shift(start,30);
    if($('until').value>$('until').max)$('until').value=$('until').max;
  }
  function updateRepeatLabels(){
    const date=$('bookingDate').value;
    if(!date)return;
    const d=parse(date),day=d.getDay();
    $('repeat').querySelector('[value="weekly"]').textContent='每週'+['日','一','二','三','四','五','六'][day];
    $('repeat').querySelector('[value="monthly"]').textContent='每月 '+d.getDate()+' 日';
  }
  function recurrenceUI(){
    updateEndLimit();updateRepeatLabels();const repeat=$('repeat').value;
    $('recurrence').hidden=repeat==='none';$('intervalField').hidden=repeat!=='custom';
    $('until').required=repeat!=='none';
  }
  function defaultStart(date){
    if(date!==today)return '09:00';
    const now=new Date(),next=(Math.floor((now.getHours()*60+now.getMinutes())/30)+1)*30;
    return time(Math.max(540,Math.min(next,1110)));
  }
  function open(b,date=current,room=selectedCompanyRooms()[0],start=defaultStart(date)){
    editing=b;const own=canEdit(b);$('editSyncHint').hidden=!b||!own;$('save').textContent=b?'儲存異動':'確認預約';

    $('bookingForm').reset();$('bookingOwner').value=b&&b.owner!==ME?b.owner:loginName;$('modalTitle').textContent=b?(own?'編輯預約':'查看預約'):'新增預約';
    $('title').value=b?.title||'';$('titleCount').textContent=$('title').value.length+' / 30 字';$('room').innerHTML=selectedCompanyRooms().filter(r=>roomEnabled(r)||r===b?.room).map(r=>'<option>'+escape(r)+'</option>').join('');$('room').value=b?.room||(selectedCompanyRooms().includes(room)&&roomEnabled(room)?room:selectedCompanyRooms().find(roomEnabled)||'');$('bookingDate').value=b?.date||date;
    $('start').value=b?.start||start;$('end').value=b?.end||time(Math.min(minutes(start)+60,1140));
    $('repeat').value=b?.repeat||'none';$('interval').value=b?.interval||2;
    $('until').value=b?.until||shift(date,30);
    attendees=(b?.attendees||'').split(/\n|,/).filter(Boolean).map(s=>{const m=s.match(/^(.*?)\s*\(([^)]+)\)$/);return m?{name:m[1].trim(),email:m[2]}:{name:s,email:s};});renderAttendees();$('attendeeSearch').value='';$('attendeeSuggestions').hidden=true;$('description').value=b?.description||'';$('notify').checked=b?.notify??true;
    $('scopeField').hidden=!b||b.repeat==='none'||!own;$('scope').value=$('scopeField').hidden?'one':'';
    $('deleteBooking').hidden=!b||!own;$('save').hidden=!own;$('errors').hidden=true;if(b&&own&&!roomEnabled(b.room))error('選擇的會議室已經關閉，請更換會議室');
    [...$('bookingForm').querySelectorAll('input,select,textarea')].forEach(el=>el.disabled=!own||el.id==='bookingOwner');
    $('attendeeSearch').closest('.mr-attendees').hidden=!!b&&b.owner!==ME;recurrenceUI();$('booking').showModal();
  }
  function selectedIds(){if(!editing)return new Set();const scope=$('scope').value;return new Set(bookings.filter(b=>!b.cancelledAt&&(b.id===editing.id||scope!=='one'&&!isPast(b)&&b.series===editing.series&&(scope==='all'||b.date>=editing.date))).map(b=>b.id));}
  function datesFor(date,kind){
    if(kind==='none')return [date];
    const byDate=true, until=$('until').value;
    if(byDate&&(!until||until<date))throw Error('結束日期不得早於開始日期。');if(until>shift(date,180))throw Error('結束日期不得超過起始日期加 180 天。');
    
    const days=[parse(date).getDay()];
    if(['weekly','custom'].includes(kind)&&!days.length)throw Error('請至少選擇一個重複星期。');
    const interval=kind==='custom'?+$('interval').value:1;
    if(!Number.isInteger(interval)||interval<1||interval>12)throw Error('週期間隔須為 1～12 週。');
    const output=[];const anchor=parse(date),firstWeek=shift(date,-((anchor.getDay()+6)%7));
    for(let i=0;i<=3650;i++){
      const d=shift(date,i),obj=parse(d);if(byDate&&d>until)break;
      const week=Math.floor((parse(d)-parse(firstWeek))/604800000);
      const match=kind==='daily'||kind==='monthly'&&obj.getDate()===anchor.getDate()||['weekly','custom'].includes(kind)&&week%interval===0&&days.includes(obj.getDay());
      if(match){output.push(d);}
    }
    if(!output.length)throw Error('無法完成指定週期，請縮短預約期間。');return output;
  }
  function error(message){$('errors').textContent=message;$('errors').hidden=false;}
  function toast(message){$('toast').textContent=message;$('toast').hidden=false;setTimeout(()=>$('toast').hidden=true,3500);}
  $('bookingForm').onsubmit=e=>{
    e.preventDefault();$('errors').hidden=true;
    const title=$('title').value.trim(),date=$('bookingDate').value,start=$('start').value,end=$('end').value,room=$('room').value;
    if(title.length>30){error('會議名稱最多 30 字。');return;}
    if(!title||minutes(start)<540||minutes(end)>1140||minutes(end)<=minutes(start)||minutes(start)%30||minutes(end)%30){error('請輸入會議名稱，並選擇 09:00～19:00 內有效的 30 分鐘時段。');return;}
    if(!selectedCompanyRooms().includes(room)){error('請選擇目前公司可使用的會議室。');return;}
    if(editing&&!$('scopeField').hidden&&!$('scope').value){error('請選擇編輯範圍');$('scope').focus();return;}
    const repeat=$('repeat').value,ids=selectedIds(),scope=$('scope').value;if(!roomEnabled(room)){error(editing?'選擇的會議室已經關閉，請更換會議室':'此會議室已關閉預約，請改選其他會議室。');return;}
    let dates;
    try {
      if(editing&&scope==='one')dates=[date];
      else if(editing&&editing.repeat!=='none'&&repeat===editing.repeat&&scope!=='one'){
        const delta=Math.round((parse(date)-parse(editing.date))/86400000);
        dates=bookings.filter(b=>ids.has(b.id)).map(b=>shift(b.date,delta));
      }else dates=datesFor(date,repeat);
    }catch(e){error(e.message);return;}
    if(editing&&scope!=='one')dates=dates.filter(d=>!bookings.some(b=>b.cancelledAt&&b.series===editing.series&&b.date===d));
    if(!dates.length){error('沒有可異動的預約時段。');return;}
    if(dates.some(d=>isSlotOver(d,start)&&!bookings.some(b=>ids.has(b.id)&&b.date===d&&b.room===room&&b.start===start&&!isElapsed(d,end)))){error('已過去的時間不可新增或變更預約，請調整時段。');return;}
    const results=dates.map(d=>({date:d,conflicts:bookings.filter(b=>!b.cancelledAt&&!ids.has(b.id)&&b.date===d&&b.room===room&&start<b.end&&end>b.start)}));
    const available=results.filter(r=>!r.conflicts.length).map(r=>r.date);
    const blocked=results.filter(r=>r.conflicts.length);
    const series=editing?.series||uid();
    const snapshot=available.map(d=>({id:uid(),series,title,room,date:d,start,end,owner:editing?.owner||ME,repeat:editing&&scope==='one'?editing.repeat:repeat,interval:+$('interval').value,until:$('until').value,untilType:'date',weekdays:[parse(date).getDay()],attendees:editing&&editing.owner!==ME?editing.attendees:$('attendees').value,description:$('description').value,notify:$('notify').checked,meet:$('notify').checked}));
    function complete(){
      bookings=bookings.filter(b=>!ids.has(b.id)).concat(snapshot);
      persist();current=date;$('booking').close();render();
      const message='成功預約 '+available.length+' 筆'+(blocked.length?'，'+blocked.length+' 筆因時段衝突未建立。':'。');
      $('resultTitle').textContent='預約完成';
      $('resultBody').innerHTML='<div class="mr-result-count ok">'+escape(message)+'</div>'+(snapshot[0]?.notify?'<p>已模擬發送 Google Calendar 會議通知並建立 Google Meet 連結。</p>':'');
      $('resultConfirm').hidden=true;$('resultBack').textContent='關閉';$('resultBack').onclick=()=>$('bookingResult').close();
      if(!$('bookingResult').open)$('bookingResult').showModal();
    }
    if(editing&&!blocked.length){
      const label=({one:'僅此次會議',future:'此次及後續會議',all:'所有重複會議'})[scope];
      $('resultTitle').textContent='確認儲存異動？';
      $('resultBody').innerHTML='<p>本次異動將同步更新會議室預約'+(editing.notify||$('notify').checked?'及 Google Calendar 會議資訊':'')+'。</p><div class="mr-result-count">異動範圍：'+escape(label)+'<br>影響筆數：'+snapshot.length+' 筆</div>';
      $('resultConfirm').hidden=false;$('resultConfirm').textContent='確認異動';$('resultConfirm').onclick=complete;
      $('resultBack').textContent='返回編輯';$('resultBack').onclick=()=>$('bookingResult').close();$('bookingResult').showModal();return;
    }
    if(!blocked.length&&repeat==='none'){complete();return;}
    $('resultTitle').textContent='預約結果確認';
    $('resultBody').innerHTML='<div class="mr-result-summary"><div class="mr-result-count ok">可預約 <b>'+available.length+'</b> 筆</div><div class="mr-result-count conflict">時段衝突 <b>'+blocked.length+'</b> 筆</div></div><div class="mr-result-table"><table><thead><tr><th>日期</th><th>時段</th><th>預約檢查</th></tr></thead><tbody>'+results.map(r=>'<tr><td>'+escape(r.date)+'</td><td>'+escape(start+'–'+end)+'</td><td class="'+(r.conflicts.length?'conflict':'ok')+'">'+(r.conflicts.length?'衝突：'+r.conflicts.map(b=>escape(b.start+'–'+b.end+' '+b.title)).join('<br>'):'可預約')+'</td></tr>').join('')+'</tbody></table></div>';
    const partialAllowed=!editing||!blocked.length;
    $('resultConfirm').hidden=!available.length||!partialAllowed;
    $('resultConfirm').textContent='預約可用時段（'+available.length+' 筆）';
    $('resultConfirm').onclick=complete;
    $('resultBack').textContent='返回調整';$('resultBack').onclick=()=>$('bookingResult').close();
    if(editing&&blocked.length)$('resultBody').insertAdjacentHTML('beforeend','<p class="mr-error">編輯既有預約時，請先排除衝突再儲存。</p>');
    $('bookingResult').showModal();
  };
  $('resultClose').onclick=()=>$('bookingResult').close();
  $('deleteBooking').onclick=()=>{if(!editing||!canEdit(editing))return;if(!$('scopeField').hidden&&!$('scope').value){error('請選擇編輯範圍');$('scope').focus();return;}requestCancellation(selectedIds());};
  $('repeat').onchange=recurrenceUI;
  $('bookingDate').onchange=()=>{updateEndLimit();updateRepeatLabels();};
  $('newBooking').onclick=()=>open(null,current,chosenRooms().find(roomEnabled)||selectedCompanyRooms().find(roomEnabled));
  $('calendarCompany').onchange=()=>{rebuildRooms();if(!$('mine').hidden&&agendaMonth===today.slice(0,7))locateToday();};
  $('close').onclick=$('cancel').onclick=()=>$('booking').close();
  $('prev').onclick=()=>{current=shift(current,$('view').value==='week'?-7:-1);render();};
  $('next').onclick=()=>{current=shift(current,$('view').value==='week'?7:1);render();};
  $('companyFilter').onchange=()=>{$('roomEditor').hidden=true;renderRooms();};
  $('today').onclick=()=>{current=today;render();};$('date').onchange=()=>{if($('date').value){current=$('date').value;render();}};
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const mine=b.dataset.view==='mine';$('mine').hidden=!mine;$('calendar').hidden=mine;if(!mine)$('view').value=b.dataset.view;document.querySelectorAll('[data-view]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',String(x===b));});render();if(mine&&agendaMonth===today.slice(0,7))locateToday();});
  $('roomFilterOptions').onchange=e=>{if(e.target.id==='allRooms'){roomChecks().forEach(x=>x.checked=e.target.checked)}if(!chosenRooms().length){e.target.checked=true;if(!chosenRooms().length)roomChecks().forEach(x=>x.checked=true);toast('至少保留一間會議室');} const n=chosenRooms().length;$('allRooms').checked=n===roomChecks().length;$('allRooms').indeterminate=n>0&&n<roomChecks().length;render();};
  function locateToday(){
    const groups=[...$('mineRows').querySelectorAll('.mr-agenda-day')];
    const target=groups.find(g=>g.dataset.date>=today)||groups.at(-1);
    if(target)target.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  function changeAgendaMonth(step){
    const d=parse(agendaMonth+'-01');d.setMonth(d.getMonth()+step);agendaMonth=dateKey(d).slice(0,7);
    $('agendaMonth').value=agendaMonth;render();
  }
  $('agendaMonth').value=agendaMonth;
  $('agendaMonth').onchange=()=>{if($('agendaMonth').value){agendaMonth=$('agendaMonth').value;render();}};
  $('agendaToday').onclick=()=>{agendaMonth=today.slice(0,7);$('agendaMonth').value=agendaMonth;render();locateToday();};
  $('agendaPrev').onclick=()=>changeAgendaMonth(-1);
  $('agendaNext').onclick=()=>changeAgendaMonth(1);
  if(new URLSearchParams(location.search).get("tab")==="mine")document.querySelector('[data-view="mine"]').click();
  render();
})();
