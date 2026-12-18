(() => {
  const list = document.getElementById('overviewMeetingRows');
  if (!list) return;
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const demo = [[0,'供應商會議','11:00','12:00','6F-1'],[0,'需求討論','15:30','16:30','9F-1'],[1,'專案追蹤','10:00','11:00','9F-2'],[3,'行政協調','14:00','15:00','9F-3']].map(([offset,title,start,end,room])=>{
    const date = new Date(now);date.setDate(date.getDate()+offset);
    return {title,start,end,room,date:ymd(date),owner:'示範使用者'};
  });
  let bookings;
  try {bookings=JSON.parse(localStorage.getItem('eipMeetingRoomDemo1')) ?? demo;} catch {bookings=demo;}
  MeetingDemoMembership.addSample(bookings,['6F-1','6F-2','9F-1','9F-2','9F-3']);
  const scenario = document.getElementById('nsDemoPerm');
  function render() {
    const own=(scenario?.value === '1' ? [] : bookings).filter(b=>!b.cancelledAt&&MeetingDemoMembership.includes(b)&&new Date(b.date+'T'+b.end)>now)
      .sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).slice(0,3);
    list.replaceChildren();
    if(!own.length){const empty=document.createElement('div');empty.className='ov-meeting-empty';empty.textContent='近期無會議';list.append(empty);return;}
    own.forEach(b=>{
      const row=document.createElement('a');row.className='ov-meeting-row';row.href='meeting-rooms/index.html?tab=mine';
      const date=document.createElement('span');date.className='ov-meeting-date';date.textContent=b.date===ymd(now)?'今日':b.date.slice(5).replace('-','/');
      const time=document.createElement('span');time.className='ov-meeting-time';time.textContent=b.start+'–'+b.end;
      const title=document.createElement('strong');title.textContent=b.title;
      const room=document.createElement('span');room.className='ov-meeting-room';room.textContent=b.room.replace("6F-1(大)","6F-1").replace("6F-2(小)","6F-2");
      row.append(date,time,title,room);list.append(row);
    });
  }
  scenario?.addEventListener('change', render);
  render();
})();
