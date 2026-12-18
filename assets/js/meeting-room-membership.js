/* Shared Demo account identity and invited-meeting fixture. */
const MeetingDemoMembership = (() => {
  const owner = '示範使用者';
  const email = 'test01@japan-import.com.tw';
  const marker = 'eipMeetingRoomDemo1-invited-v1';
  const isOwner = booking => booking.owner === owner;
  const isParticipant = booking => String(booking.attendees || '').split(/\n|,/).some(value => {
    const address = value.match(/\(([^)]+)\)\s*$/)?.[1] || value;
    return address.trim().toLowerCase() === email;
  });
  const includes = booking => isOwner(booking) || isParticipant(booking);
  function addSample(bookings, rooms) {
    try { if (localStorage.getItem(marker)) return false; } catch {}
    if (bookings.some(b => b.id === 'invited-demo-1')) return false;
    const date = new Date();
    date.setMinutes(Math.ceil((date.getMinutes() + 1) / 30) * 30, 0, 0);
    for (let i = 0; i < 96; i++, date.setMinutes(date.getMinutes() + 30)) {
      if (date.getHours() < 9 || date.getHours() >= 18) continue;
      const day = [date.getFullYear(), date.getMonth()+1, date.getDate()].map((n,i)=>i?String(n).padStart(2,'0'):n).join('-');
      const start = String(date.getHours()).padStart(2,'0')+':'+String(date.getMinutes()).padStart(2,'0');
      const endDate = new Date(date.getTime()+3600000);
      const end = String(endDate.getHours()).padStart(2,'0')+':'+String(endDate.getMinutes()).padStart(2,'0');
      const room = rooms.find(r => !bookings.some(b => !b.cancelledAt && b.room===r && b.date===day && b.start<end && b.end>start));
      if (!room) continue;
      bookings.push({id:'invited-demo-1',series:'invited-demo-1',title:'跨部門協作會議',room,date:day,start,end,owner:'林家筠',repeat:'none',attendees:'陳庭瑋 ('+email+')',description:'跨部門工作協調'});
      return true;
    }
    return false;
  }
  return {includes,addSample,marker};
})();
