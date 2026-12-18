(() => {
  const $ = id => document.getElementById(id);
  const rooms = ['6F-1(大)', '6F-2(小)', '9F-1', '9F-2', '9F-3'];
  const ME = '示範使用者';
  const key = 'eipMeetingRoomDemo1';
  const pad = n => String(n).padStart(2, '0');
  const dateKey = d => [d.getFullYear(), pad(d.getMonth()+1), pad(d.getDate())].join('-');
  const parse = s => new Date(s+'T12:00:00');
  const shift = (s,n) => { const d=parse(s); d.setDate(d.getDate()+n); return dateKey(d); };
  const minutes = s => Number(s.slice(0,2))*60+Number(s.slice(3));
  const time = n => pad(Math.floor(n/60))+':'+pad(n%60);
  const escape = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid = () => globalThis.crypto?.randomUUID?.() || String(Date.now())+Math.random();
  const today = dateKey(new Date());
  let current = today, editing = null;
  const seed = ['專案進度會議','人事例會','技術例會','跨部門討論','工作安排'].map((title,i)=>({id:'seed'+i,series:'seed'+i,title,room:rooms[i],date:today,start:['10:00','09:30','11:00','14:00','15:00'][i],end:['11:00','10:30','12:00','15:30','16:00'][i],owner:i===4?ME:'示範同仁',repeat:'none'}));
  let bookings;
  try { bookings=JSON.parse(localStorage.getItem(key)) || seed; } catch { bookings=seed; }
  const oldRooms = {'6F 大會議室':'6F-1(大)','6F 小會議室':'6F-2(小)','9F 大會議室1':'9F-1','9F 小會議室2':'9F-2','9F 小會議室3':'9F-3'};
  bookings.forEach(b=>{b.room=oldRooms[b.room]||b.room;});
  const shortExamples=[{id:'short-demo-1',series:'short-demo-1',title:'每日站會',room:rooms[0],date:today,start:'09:00',end:'09:30',owner:'示範同仁',repeat:'none'},{id:'short-demo-2',series:'short-demo-2',title:'工作進度確認',room:rooms[2],date:today,start:'13:30',end:'14:00',owner:ME,repeat:'none'}];
  if(!bookings.some(b=>b.id==='short-demo-1')&&!localStorage.getItem(key+'-short-seeded')){
    shortExamples.forEach(b=>{if(!bookings.some(x=>x.date===b.date&&x.room===b.room&&x.start<b.end&&x.end>b.start))bookings.push(b);});
    try{localStorage.setItem(key+'-short-seeded','1');localStorage.setItem(key,JSON.stringify(bookings));}catch{}
  }
  function persist(){try{localStorage.setItem(key,JSON.stringify(bookings));}catch{}}
  function options(){return rooms.map(r=>'<option>'+escape(r)+'</option>').join('');}
  $('room').innerHTML=options();
  $('roomFilterOptions').innerHTML='<label><input type="checkbox" id="allRooms" checked> 全選</label>'+rooms.map(r=>'<label><input type="checkbox" value="'+escape(r)+'" checked> '+escape(r)+'</label>').join('');
  const roomChecks=()=>[...$('roomFilterOptions').querySelectorAll('input[value]')];
  const chosenRooms=()=>roomChecks().filter(x=>x.checked).map(x=>x.value);
  $('weekdayOptions').innerHTML=['日','一','二','三','四','五','六'].map((d,i)=>'<label><input type="checkbox" value="'+i+'"> '+d+'</label>').join('');
  const weekChecks=()=>[...$('weekdayOptions').querySelectorAll('input')];
  function render(){
    $('date').value=current;
    const week=$('view').value==='week';
    const first=current;
    const days=week?Array.from({length:7},(_,i)=>shift(first,i)):[first];
    const selected=chosenRooms();
    const columns=days.flatMap(date=>selected.map(room=>({date,room})));
    $('dateLabel').textContent='週'+['日','一','二','三','四','五','六'][parse(current).getDay()];
    const grid=document.createElement('div');grid.className='mr-grid mr-week';
    const occupiedDays=new Set(bookings.filter(b=>selected.includes(b.room)).map(b=>b.date));grid.style.gridTemplateColumns='100px '+columns.map(({date})=>week&&!occupiedDays.has(date)?'minmax(74px,1fr)':'minmax(128px,1.5fr)').join(' ');
    grid.innerHTML='<div class="mr-heading mr-time-head" style="grid-column:1;grid-row:'+'1 / span 2'+'">時間</div>';
    const offset=3;
    days.forEach((date,i)=>{const group=document.createElement('div');group.className='mr-day-head'+([0,6].includes(parse(date).getDay())?' mr-holiday':'');group.style.gridColumn=(2+i*selected.length)+'/span '+selected.length;group.textContent=date+' '+new Intl.DateTimeFormat('zh-TW',{weekday:'long'}).format(parse(date));if([0,6].includes(parse(date).getDay())){const tag=document.createElement('span');tag.className='mr-holiday-tag';tag.textContent='假日';group.append(tag);}grid.append(group);});
    for(let i=0;i<20;i++){const x=document.createElement('div');x.className='mr-time';x.style.gridArea=(i+offset)+'/1';x.textContent=time(540+i*30)+'–'+time(570+i*30);grid.append(x);}
    columns.forEach(({date,room},i)=>{
      const col=i+2,head=document.createElement('div');head.className='mr-heading';head.style.gridColumn=col;head.style.gridRow=2;
      head.textContent=room;grid.append(head);
      for(let slot=0;slot<20;slot++){const b=document.createElement('button');b.className='mr-slot'+([0,6].includes(parse(date).getDay())?' mr-holiday-slot':'');b.style.gridArea=(slot+offset)+'/'+col;b.title=date+' '+room+' '+time(540+slot*30);b.setAttribute('aria-label',b.title);b.onclick=()=>open(null,date,room,time(540+slot*30));grid.append(b);}
      bookings.filter(b=>b.date===date&&b.room===room).forEach(b=>{
        const el=document.createElement('button');el.className='mr-event'+(b.owner===ME?' own':'');
        const row=(minutes(b.start)-540)/30+offset,span=(minutes(b.end)-minutes(b.start))/30;
        el.style.gridArea=row+'/'+col+'/span '+span;if(span===1)el.classList.add('mr-event-short');el.innerHTML='<strong>'+escape(b.title)+'</strong><small>'+escape(b.start+'–'+b.end+' · '+b.owner)+'</small>';
        el.title=b.title+' '+b.start+'–'+b.end;el.onclick=()=>open(b);grid.append(el);
      });
    });
    $('grid').replaceChildren(grid);
    const mine=bookings.filter(b=>b.owner===ME).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
    $('mineRows').replaceChildren(...mine.map(b=>{const tr=document.createElement('tr');tr.innerHTML='<td>'+escape(b.date+' '+b.start+'–'+b.end)+'</td><td>'+escape(b.title)+'</td><td>'+escape(b.room)+'</td><td>'+escape(({none:'單次',daily:'每日',weekly:'每週',monthly:'每月',custom:'自訂'})[b.repeat]||'單次')+'</td><td><button>查看／編輯</button></td>';tr.querySelector('button').onclick=()=>open(b);return tr;}));
    if(!mine.length)$('mineRows').innerHTML='<tr><td colspan="5">目前沒有預約</td></tr>';
  }
  function recurrenceUI(){
    const repeat=$('repeat').value;
    $('recurrence').hidden=repeat==='none';$('intervalField').hidden=repeat!=='custom';$('weekdays').hidden=!['weekly','custom'].includes(repeat);
    $('countField').hidden=$('untilType').value!=='count';$('untilField').hidden=$('untilType').value!=='date';
  }
  function open(b,date=current,room=rooms[0],start='09:00'){
    editing=b;const own=!b||b.owner===ME;
    $('bookingForm').reset();$('modalTitle').textContent=b?(own?'編輯預約':'查看預約'):'新增預約';
    $('title').value=b?.title||'';$('room').value=b?.room||room;$('bookingDate').value=b?.date||date;
    $('start').value=b?.start||start;$('end').value=b?.end||time(minutes(start)+30);
    $('repeat').value=b?.repeat||'none';$('interval').value=b?.interval||2;$('count').value=b?.count||4;
    $('until').value=b?.until||shift(date,30);$('untilType').value=b?.untilType||'count';
    weekChecks().forEach(x=>x.checked=(b?.weekdays||[parse(b?.date||date).getDay()]).includes(+x.value));
    $('attendees').value=b?.attendees||'';$('description').value=b?.description||'';$('notify').checked=b?.notify??true;$('meet').checked=b?.meet??false;
    $('scopeField').hidden=!b||b.repeat==='none'||!own;$('scope').value='one';
    $('deleteBooking').hidden=!b||!own;$('save').hidden=!own;$('errors').hidden=true;
    [...$('bookingForm').querySelectorAll('input,select,textarea')].forEach(el=>el.disabled=!own);
    recurrenceUI();$('booking').showModal();
  }
  function selectedIds(){if(!editing)return new Set();const scope=$('scope').value;return new Set(bookings.filter(b=>b.id===editing.id||scope!=='one'&&b.series===editing.series&&(scope==='all'||b.date>=editing.date)).map(b=>b.id));}
  function datesFor(date,kind){
    if(kind==='none')return [date];
    const count=+$('count').value, byDate=$('untilType').value==='date', until=$('until').value;
    if(byDate&&(!until||until<date))throw Error('結束日期不得早於開始日期。');
    if(!byDate&&(!Number.isInteger(count)||count<1||count>52))throw Error('重複次數須為 1～52。');
    const days=weekChecks().filter(x=>x.checked).map(x=>+x.value);
    if(['weekly','custom'].includes(kind)&&!days.length)throw Error('請至少選擇一個重複星期。');
    const interval=kind==='custom'?+$('interval').value:1;
    if(!Number.isInteger(interval)||interval<1||interval>12)throw Error('週期間隔須為 1～12 週。');
    const output=[];const anchor=parse(date),firstWeek=shift(date,-((anchor.getDay()+6)%7));
    for(let i=0;i<=3650;i++){
      const d=shift(date,i),obj=parse(d);if(byDate&&d>until)break;
      const week=Math.floor((parse(d)-parse(firstWeek))/604800000);
      const match=kind==='daily'||kind==='monthly'&&obj.getDate()===anchor.getDate()||['weekly','custom'].includes(kind)&&week%interval===0&&days.includes(obj.getDay());
      if(match){output.push(d);if(!byDate&&output.length===count)break;if(output.length>52)throw Error('單次預約最多建立 52 筆。');}
    }
    if(!output.length||!byDate&&output.length!==count)throw Error('無法完成指定週期，請縮短預約期間。');return output;
  }
  function error(message){$('errors').textContent=message;$('errors').hidden=false;}
  function toast(message){$('toast').textContent=message;$('toast').hidden=false;setTimeout(()=>$('toast').hidden=true,3500);}
  $('bookingForm').onsubmit=e=>{
    e.preventDefault();$('errors').hidden=true;
    const title=$('title').value.trim(),date=$('bookingDate').value,start=$('start').value,end=$('end').value,room=$('room').value;
    if(!title||minutes(start)<540||minutes(end)>1140||minutes(end)<=minutes(start)||minutes(start)%30||minutes(end)%30){error('請輸入會議名稱，並選擇 09:00～19:00 內有效的 30 分鐘時段。');return;}
    const repeat=$('repeat').value,ids=selectedIds(),scope=$('scope').value;
    let dates;
    try {
      if(editing&&scope==='one')dates=[date];
      else if(editing&&editing.repeat!=='none'&&repeat===editing.repeat&&scope!=='one'){
        const delta=Math.round((parse(date)-parse(editing.date))/86400000);
        dates=bookings.filter(b=>ids.has(b.id)).map(b=>shift(b.date,delta));
      }else dates=datesFor(date,repeat);
    }catch(e){error(e.message);return;}
    const conflicts=dates.flatMap(d=>bookings.filter(b=>!ids.has(b.id)&&b.date===d&&b.room===room&&start<b.end&&end>b.start).map(b=>d+' '+b.start+'–'+b.end+' '+b.title));
    if(conflicts.length){error('下列時段已預約，請調整時間或會議室：\n'+conflicts.join('\n'));return;}
    const series=editing?.series||uid();
    bookings=bookings.filter(b=>!ids.has(b.id)).concat(dates.map(d=>({id:uid(),series,title,room,date:d,start,end,owner:ME,repeat:editing&&scope==='one'?editing.repeat:repeat,interval:+$('interval').value,count:+$('count').value,until:$('until').value,untilType:$('untilType').value,weekdays:weekChecks().filter(x=>x.checked).map(x=>+x.value),attendees:$('attendees').value,description:$('description').value,notify:$('notify').checked,meet:$('meet').checked})));
    persist();current=date;$('booking').close();render();toast('已儲存 '+dates.length+' 筆預約'+($('notify').checked?'，已模擬 Google 會議通知':''));
  };
  $('deleteBooking').onclick=()=>{if(!editing||!confirm('確定取消所選範圍的預約？'))return;const ids=selectedIds();bookings=bookings.filter(b=>!ids.has(b.id));persist();$('booking').close();render();toast('已取消預約');};
  $('repeat').onchange=$('untilType').onchange=recurrenceUI;
  $('bookingDate').onchange=()=>{if($('repeat').value==='none')weekChecks().forEach(x=>x.checked=+x.value===parse($('bookingDate').value).getDay());};
  $('newBooking').onclick=()=>open(null,current,chosenRooms()[0]||rooms[0]);
  $('close').onclick=$('cancel').onclick=()=>$('booking').close();
  $('prev').onclick=()=>{current=shift(current,$('view').value==='week'?-7:-1);render();};
  $('next').onclick=()=>{current=shift(current,$('view').value==='week'?7:1);render();};
  $('today').onclick=()=>{current=today;render();};$('date').onchange=()=>{if($('date').value){current=$('date').value;render();}};
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const mine=b.dataset.view==='mine';$('mine').hidden=!mine;$('calendar').hidden=mine;if(!mine)$('view').value=b.dataset.view;document.querySelectorAll('[data-view]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',String(x===b));});render();});
  $('roomFilterOptions').onchange=e=>{if(e.target.id==='allRooms'){roomChecks().forEach(x=>x.checked=e.target.checked)}if(!chosenRooms().length){e.target.checked=true;if(!chosenRooms().length)roomChecks().forEach(x=>x.checked=true);toast('至少保留一間會議室');} const n=chosenRooms().length;$('allRooms').checked=n===rooms.length;$('allRooms').indeterminate=n>0&&n<rooms.length;render();};
  render();
})();
