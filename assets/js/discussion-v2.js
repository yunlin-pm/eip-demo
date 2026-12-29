/* 協作討論（新版提案）。人員、選人欄位、視窗、提示沿用 knowledge-data.js，須先載入。內容皆為示意，並非實際決議。
   與舊版（pages/discussion/）的差別：
   1) 主板只有一頁，沒有頁籤；2) 主板有主責 PM（必選）與主責 PO（未定顯示「尚未指派」）；3) 主責 PM 與參與 PM 能新增、指派、完成議題，主板設定只有主責 PM 能改；
   4) 每個議題最前面寫「等誰回覆、哪天前」，未定人寫「尚未指派」；5)「由誰追」可選全公司同仁，非主板成員只收到一封信，看不到主板；
   6) 系統權限：新增主板、查看全部主板（可看、可留言、可關注沒參與的主板）、指派主責 PM、指派主責 PO、指派議題處理者；
   7) 議題裡的檔案自動收進「所有檔案」，由主責 PM 與參與 PM 挑選放入「文件彙整」，並可標示哪一份是規格。
   Demo 無後端：異動暫存在瀏覽器分頁（sessionStorage）。 */
(function(){
const $=s=>document.querySelector(s),E=kbEsc,TODAY='2026-12-24',KEY='eipDsV2-2',RKEY='eipDsV2Role',MAX=20;
const ROLES=[{id:'pm',code:'T038',label:'主責 PM',create:true},{id:'pm2',code:'T021',label:'參與 PM'},{id:'po',code:'T046',label:'主責 PO'},{id:'member',code:'A008',label:'參與成員'},{id:'mgr',code:'B136',label:'主管',create:true,asPM:true,asPO:true},{id:'boss',code:'T037',label:'老闆',viewAll:true,asPM:true,asPO:true,asTopic:true},{id:'out',code:'B211',label:'去追的同仁（非成員）'}];
/* 有「查看全部主板」權限的人：沒參與的主板也看得到、可留言，也能被指派與提及 */
const VIEWALL=ROLES.filter(r=>r.viewAll).map(r=>r.code);
const URL0='https://example.com/';
const SEED={
 boards:[
  {id:'B1',name:'日本關稅調整因應',status:'進行中',goal:'新規定實施前，完成關稅計算、報關欄位與客服說明的調整。',bg:'日本進口小額免稅規定可能調整，代購與代標的報價、報關與客服說明都會受影響。',pm:'T038',pms:['T021'],po:'T046',members:['A008','T037','B136'],plan:{name:'關稅調整專案時程',url:URL0},noSpec:false,created:'2026-12-01'},
  {id:'B2',name:'EIP 第二階段規劃',status:'進行中',goal:'確認第二階段的功能範圍與上線順序。',bg:'第一階段上線後，各單位陸續提出新需求，需要排定優先順序。',pm:'T038',pms:[],po:'',members:['T046','T021','B136'],plan:null,noSpec:false,created:'2026-11-20'},
  {id:'B3',name:'春節出貨與客服安排',status:'進行中',goal:'1 月中前確認出貨截止日與客服輪值。',bg:'',pm:'T021',pms:['T038'],po:'T046',members:['A008'],plan:null,noSpec:true,created:'2026-12-10'},
  {id:'B4',name:'會議室預約改善',status:'進行中',goal:'讓同仁更容易找到空的會議室。',bg:'',pm:'T038',pms:[],po:'A008',members:['T037'],plan:null,noSpec:false,created:'2026-10-05'},
  {id:'B5',name:'系統權限盤點',status:'結案',goal:'完成第一次全面盤點，並訂出定期盤點方式。',bg:'',pm:'T038',pms:[],po:'A008',members:['T037'],plan:null,noSpec:true,created:'2026-09-08'}
 ],
 topics:[
  {id:'T105',board:'B1',name:'已下單未出貨的，照新規定還是舊規定？',bg:'新規定實施當天，已下單但尚未出貨的訂單要適用哪一個規定。',owner:'',due:'2026-12-30',status:'open',con:'',by:'T038',created:'2026/12/18 16:40'},
  {id:'T101',board:'B1',name:'請決定：關稅計算用外部服務，還是自己維護？',bg:'比較自行維護稅率表與採用外部試算服務，兩者的準確度、費用與維護人力。',owner:'T037',due:'2026-12-30',status:'open',con:'<h3>建議</h3><p>採用<b>外部試算服務</b>，因為稅率會自動更新，報價與實際收取的金額才會一致。</p><table><thead><tr><th>比較項目</th><th>外部試算服務</th><th>自行維護稅率表</th></tr></thead><tbody><tr><td>稅率更新</td><td>自動</td><td>人工</td></tr><tr><td>費用</td><td>每筆查詢收費</td><td>沒有查詢費</td></tr><tr><td>開發時間</td><td>約 3 週</td><td>約 2 週</td></tr></tbody></table>',cAt:'2026/12/22 15:20',cBy:'T038',by:'T038',created:'2026/12/18 10:20'},
  {id:'T102',board:'B1',name:'報關資料要加哪幾個欄位？',bg:'確認新規定需要增加哪些申報欄位，以及現有訂單資料能否帶出。',owner:'T046',due:'2026-12-22',status:'open',con:'',by:'T038',created:'2026/12/03 09:30'},
  {id:'T106',board:'B1',name:'物流合約要改哪些條件？',bg:'關稅由誰代墊、退貨時怎麼處理，需要和物流商重新約定。',owner:'T046',due:'2027-01-08',chase:{who:'B211',what:'物流商簽約'},status:'open',con:'',by:'T038',created:'2026/12/16 11:00'},
  {id:'T103',board:'B1',name:'會員端的關稅說明要怎麼寫？',bg:'報價頁與常見問題需要說明關稅由誰負擔、何時收取。',owner:'T021',due:'2027-01-08',status:'open',con:'',by:'T038',created:'2026/12/08 14:05'},
  {id:'T104',board:'B1',name:'哪些商品類別受影響最大？',bg:'',owner:'T046',due:'2026-12-15',status:'done',con:'<p>服飾、美妝與玩具三類受影響最大，優先調整這三類的報價說明；其他類別沿用一般說明。</p>',cAt:'2026/12/15 10:58',cBy:'T038',by:'T038',created:'2026/12/02 10:35'},
  {id:'T107',board:'B1',name:'關稅要在什麼時候跟會員收？',bg:'',owner:'T046',due:'2026-12-21',status:'done',con:'<p>結帳時先預收，實際金額確定後多退少補。</p><p>原因：到貨後才收，會員容易拒收。</p>',cAt:'2026/12/21 16:50',cBy:'T038',by:'T038',created:'2026/12/10 09:35'},
  {id:'T203',board:'B2',name:'各單位的需求由誰彙整？',bg:'',owner:'',due:'2026-12-29',status:'open',con:'',by:'T038',created:'2026/12/17 13:20'},
  {id:'T201',board:'B2',name:'請決定：第二階段先做哪三項功能？',bg:'從各單位提出的需求中，選出第二階段要做的功能。',owner:'T037',due:'2026-12-31',status:'open',con:'',by:'T038',created:'2026/11/21 11:00'},
  {id:'T202',board:'B2',name:'同仁用手機填單時遇到哪些問題？',bg:'',owner:'T021',due:'2027-01-15',status:'open',con:'',by:'T038',created:'2026/11/25 15:20'},
  {id:'T301',board:'B3',name:'春節前最後出貨日是哪一天？',bg:'',owner:'T046',due:'2026-12-28',chase:{who:'A008',what:'配送廠商正式通知'},status:'open',con:'',by:'T021',created:'2026/12/10 10:10'},
  {id:'T302',board:'B3',name:'連假客服怎麼輪值？',bg:'',owner:'T046',due:'2027-01-10',status:'open',con:'',by:'T021',created:'2026/12/10 10:18'},
  {id:'T401',board:'B4',name:'定期會議最多可以預約多久？',bg:'',owner:'A008',due:'2026-10-20',status:'done',con:'<p>最多預約三個月，到期前再延長，避免沒人用卻一直佔著。</p>',cAt:'2026/10/19 15:00',cBy:'T038',by:'T038',created:'2026/10/06 10:00'},
  {id:'T501',board:'B5',name:'要盤點哪些系統，由誰確認？',bg:'',owner:'A008',due:'2026-10-30',status:'done',con:'<p>以各系統管理者匯出的帳號清單為準，由部門主管逐一確認。</p>',cAt:'2026/10/28 17:30',cBy:'T038',by:'T038',created:'2026/09/08 10:00'}
 ],
 posts:[
  {id:'P1',topic:'T101',by:'A008',at:'2026/12/19 15:40',text:'技術上兩種都能做。外部服務串接大約要 3 週，自行維護大約 2 週，但之後每次稅率調整都要再安排人力。'},
  {id:'P2',topic:'T101',by:'T046',at:'2026/12/21 09:25',text:'客服這邊最在意的是報價跟實際收取的金額要一致。'},
  {id:'P3',topic:'T102',by:'A008',at:'2026/12/16 14:20',text:'欄位清單整理如附件，其中「材質」目前訂單沒有這個資料，需要討論從哪裡取得。@示範員工E'},
  {id:'P4',topic:'T106',by:'T046',at:'2026/12/20 10:05',text:'合約要由示範員工G去跟物流商談，已經先跟他說過了。@示範員工D 請幫忙改成由他追。'},
  {id:'P5',topic:'T103',by:'T021',at:'2026/12/21 16:45',text:'第一版說明文字寫好了，請大家幫忙看有沒有不容易懂的地方。'},
  {id:'P6',topic:'T301',by:'T046',at:'2026/12/23 10:15',text:'配送廠商回覆，春節前最後收件日暫定 2/3，等正式通知。'}
 ],
 files:[
  {id:'F1',board:'B1',topic:'T101',post:'P1',type:'file',name:'關稅計算方案比較表',file:'關稅計算方案比較表.xlsx',size:'86 KB',by:'A008',at:'2026/12/19 15:40',pin:true},
  {id:'F2',board:'B1',topic:'T102',post:'P3',type:'link',sys:'Google Sheets',name:'報關欄位對照表',url:URL0,by:'A008',at:'2026/12/16 14:20'},
  {id:'F3',board:'B1',topic:'T106',post:'P4',type:'file',name:'物流商合約草稿',file:'物流商合約草稿_v2.pdf',size:'640 KB',by:'T046',at:'2026/12/20 10:05'},
  {id:'F4',board:'B1',topic:'T103',post:'P5',type:'link',sys:'Google Docs',name:'關稅說明文字第一版',url:URL0,by:'T021',at:'2026/12/21 16:45'},
  {id:'F5',board:'B1',type:'file',name:'日本關稅調整重點整理',file:'日本關稅調整重點整理.pdf',size:'1.2 MB',by:'T038',at:'2026/12/01 10:05',pin:true},
  {id:'F6',board:'B4',type:'link',sys:'Google Docs',name:'會議室預約規格',url:URL0,by:'T038',at:'2026/10/22 17:00',pin:true,spec:true}
 ],
 decs:[
  {id:'K1',topic:'T107',text:'關稅於結帳時預收，多退少補',date:'2026-12-21'},{id:'K2',topic:'T104',text:'優先調整服飾、美妝、玩具三類的報價說明',date:'2026-12-15'},
  {id:'K3',topic:'T401',text:'定期會議最多預約三個月',date:'2026-10-19'},{id:'K4',topic:'T501',text:'每半年盤點一次系統帳號',date:'2026-10-28'}
 ],
 favs:{T038:['B1'],T037:['B2']},
 log:[
  {board:'B1',topic:'T106',at:'2026/12/20 11:00',who:'T038',what:'議題「物流合約要改哪些條件？」由誰追：示範員工G（物流商簽約）'},
  {board:'B1',topic:'T102',at:'2026/12/16 15:00',who:'T038',what:'議題「報關資料要加哪幾個欄位？」主要處理者：尚未指派 → 示範員工E'},
  {board:'B5',at:'2026/11/02 16:00',who:'T038',what:'主板狀態：進行中 → 結案'}
 ]};
const copy=o=>JSON.parse(JSON.stringify(o));
let D=(()=>{try{const d=JSON.parse(kbStore.get(KEY)||'null');if(d&&d.boards)return d}catch(e){}return copy(SEED)})();
const save=()=>kbStore.set(KEY,JSON.stringify(D));
let role=ROLES.find(r=>r.id===kbStore.get(RKEY))||ROLES[0],seq=0;
const me=()=>role.code,nid=p=>p+Date.now()+(seq++),now=()=>TODAY.replaceAll('-','/')+' '+new Date().toTimeString().slice(0,5);
const nm=c=>(kbPerson(c)||{name:c}).name,who=kbWho,uniq=a=>[...new Set(a.filter(Boolean))];
const md=d=>d?(d.slice(0,4)===TODAY.slice(0,4)?'':d.slice(0,4)+'/')+d.slice(5).replace('-','/'):'';
const board=id=>D.boards.find(b=>b.id===id),topic=id=>D.topics.find(t=>t.id===id),topics=b=>D.topics.filter(t=>t.board===b.id),posts=t=>D.posts.filter(p=>p.topic===t.id);
/* 權限：主責 PM、參與 PM、主責 PO 都是成員；主板設定只有主責 PM 能改 */
const people=b=>uniq([b.pm,...b.pms,b.po,...b.members]),isMem=b=>people(b).includes(me()),isLead=b=>b.pm===me(),isPM=b=>isLead(b)||b.pms.includes(me()),live=b=>b.status==='進行中',can=b=>live(b)&&isPM(b);
const canSee=b=>isMem(b)||!!role.viewAll,canAssign=b=>can(b)||(live(b)&&!!role.asTopic&&canSee(b)),reach=b=>uniq([...people(b),...VIEWALL]);
const files=b=>D.files.filter(f=>f.board===b.id).sort((x,y)=>!!y.pin-!!x.pin||!!y.spec-!!x.spec||y.at.localeCompare(x.at)),pins=b=>files(b).filter(f=>f.pin),hasSpec=b=>pins(b).some(f=>f.spec);
const isFav=b=>(D.favs[me()]||[]).includes(b.id),star=b=>`<button type="button" class="kb-star${isFav(b)?' is-on':''}" data-fav="${b.id}" aria-pressed="${isFav(b)}" aria-label="${isFav(b)?'取消關注':'關注'}：${E(b.name)}">${isFav(b)?'★':'☆'}</button>`;
const toggleFav=id=>{const f=D.favs[me()]=D.favs[me()]||[],i=f.indexOf(id);i<0?f.push(id):f.splice(i,1);save()};
const log=(b,what,t)=>D.log.push({board:b.id,topic:t&&t.id,at:now(),who:me(),what,n:D.log.length});
const late=t=>t.status==='open'&&t.due<TODAY;
/* 排序：尚未指派 → 逾期 → 日期近到遠 */
const order=(a,b)=>!!a.owner-!!b.owner||late(b)-late(a)||a.due.localeCompare(b.due);
const pmTxt=b=>(kbPerson(b.pm)||{}).on?E(nm(b.pm)):'<b class="v2-none">尚未指派</b>';
const holder=t=>t.chase?t.chase.who:t.owner;
const mine=t=>t.status==='open'&&holder(t)===me();
/* 球在誰手上 */
function ball(t){const d=md(t.due)+' 前',L=late(t),x=c=>c===me()?'您':nm(c);let s,k='';
  if(!t.owner){s=`尚未指派・${d}要答案`;k=' is-ask'}else if(t.chase){s=`由 ${x(t.chase.who)} 追：${t.chase.what}・${d}`;k=' is-chase'}else s=`等 ${x(t.owner)} 回覆・${d}`;
  return`<b class="v2-ball${k}${L?' is-late':''}${mine(t)?' is-me':''}">${E(s)}${L?'（逾期）':''}</b>`}
/* 主要處理者最近一次留言：只代表留過言，不代表已有答案 */
const said=t=>{if(!t.owner)return'';const p=posts(t).filter(p=>p.by===t.owner&&!p.gone).pop();return p?`${nm(t.owner)} ${p.at.slice(5,10)} 已留言`:''};
const mailTo=l=>uniq(l).filter(c=>c!==me()&&(kbPerson(c)||{}).on).map(nm),mailed=l=>{const n=mailTo(l);return n.length?`，並寄 Email 通知 ${n.join('、')}（示意）`:''};
const stop=t=>kbDialog({title:'尚未完成',body:`<p>${E(t)}</p>`,ok:'知道了',cancel:''});
const okUrl=u=>/^https?:\/\/\S+$/.test(u);
const sec=(h,body,act='')=>`<section class="panel ds-panel"><h2><span>${h}</span>${act}</h2>${body}</section>`,none=t=>`<p class="ds-none">${t}</p>`;
const ext=x=>`<a href="${E(x.url)}" target="_blank" rel="noopener">${E(x.name)} ↗</a>`;
const crumb=l=>$('#crumb').innerHTML=`總覽　›　知識與協作　›　${l.length?'<a href="#list">協作討論</a>':'協作討論'}${l.map(x=>'　›　'+x).join('')}`;
const go=h=>{if(location.hash==='#'+h)render();else location.hash=h};
const denied=()=>{crumb([]);$('#app').innerHTML='<section class="panel"><div class="kb-empty"><h2>無法查閱此主板</h2><p>這個主板不存在，或您不是主板成員。如需加入，請洽主責 PM。</p><a class="btn" href="#list">返回協作討論</a></div></section>'};

/* ---------- 主板列表 ---------- */
const L={q:'',st:'進行中',tab:''};
const history=b=>{const r=D.log.filter(l=>l.board===b.id).map(l=>({...l}));r.push({at:b.created.replaceAll('-','/')+' 09:00',who:b.pm,what:'建立主板'});
  topics(b).forEach(t=>{r.push({topic:t.id,at:t.created,who:t.by,what:`新增議題「${t.name}」`});posts(t).forEach(p=>r.push({topic:t.id,at:p.at,who:p.by,what:`在「${t.name}」${p.reply?'回覆':'留言'}`}))});
  return r.sort((x,y)=>y.at.localeCompare(x.at)||(y.n||0)-(x.n||0))};
const ago=at=>{const n=Math.round((new Date(TODAY)-new Date(at.slice(0,10).replaceAll('/','-')))/864e5);return n<1?'今天更新':n+' 天前更新'};
function list(){crumb([]);const TABS=[['join','我參與的'],['fav','我關注的']];if(role.viewAll)TABS.push(['all','全部主板']);  const inTab=(b,k)=>canSee(b)&&(k==='join'?isMem(b):k==='fav'?isFav(b):true),wait=k=>D.boards.filter(b=>live(b)&&inTab(b,k)).reduce((n,b)=>n+topics(b).filter(mine).length,0);
  /* 第一次進來先開有事等您的頁籤，再來是有主板的頁籤 */
  if(!TABS.some(x=>x[0]===L.tab))L.tab=(TABS.find(x=>wait(x[0]))||TABS.find(x=>D.boards.some(b=>live(b)&&inTab(b,x[0])))||TABS[0])[0];
  $('#app').innerHTML=`<div class="title-row"><div><h1>協作討論</h1></div>${role.create?'<a class="btn primary" href="#newboard">＋ 新增主板</a>':''}</div>
  <nav class="kb-tabs" id="lt" aria-label="檢視範圍"></nav>
  <form class="v2-find" id="lf" role="search"><input class="control" id="lq" type="search" aria-label="關鍵字" placeholder="查詢主板或議題名稱" value="${E(L.q)}"><select class="control" id="ls" aria-label="主板狀態">${['進行中','結案','封存','全部'].map(s=>`<option${L.st===s?' selected':''}>${s}</option>`).join('')}</select><button class="btn primary" type="submit">查詢</button></form><div id="lr"></div>`;
  const draw=()=>{$('#lt').innerHTML=TABS.map(([k,l])=>{const n=wait(k);return`<button type="button" data-tab="${k}"${L.tab===k?' class="active" aria-current="true"':''}>${l}${n?` <b class="v2-dot" title="${n} 件等您">${n}</b>`:''}</button>`}).join('');
    const q=L.q.trim().toLowerCase(),all=D.boards.filter(b=>inTab(b,L.tab)),x0=all.filter(b=>(L.st==='全部'||b.status===L.st)&&(!q||b.name.toLowerCase().includes(q)||topics(b).some(t=>t.name.toLowerCase().includes(q)))).map(b=>{const o=topics(b).filter(t=>t.status==='open'),on=live(b);return{b,at:history(b)[0].at,o:o.length,l:on?o.filter(late).length:0,n:o.filter(t=>!t.owner).length,m:on?o.filter(mine).length:0}}).sort((x,y)=>!!y.m-!!x.m||y.at.localeCompare(x.at));
    const P=b=>b.po?E(nm(b.po)):'<span class="v2-none">尚未指派</span>',me1=x=>x.m?`<b class="v2-ball is-me">${x.m} 件等您</b>`:'',num=x=>`${x.o}${x.l?`<b class="ds-late">（逾期 ${x.l}）</b>`:''}`,tag=b=>(live(b)?'':`<span class="ds-st off">${b.status}</span>`)+(isMem(b)?'':'<small class="ds-out">未參與</small>');
    $('#lr').innerHTML=`<p class="ds-count">共 <b>${x0.length}</b> 個主板</p>`+(x0.length?`<div class="table-wrap"><table class="ds-table v2-table"><thead><tr><th><span class="ds-sr">關注</span></th><th>主板</th><th>等您處理</th><th>未完成議題</th><th>尚未指派</th><th>主責 PM</th><th>主責 PO</th><th>更新</th></tr></thead><tbody>${x0.map(x=>`<tr><td>${star(x.b)}</td><td><a href="#b-${x.b.id}"><b>${E(x.b.name)}</b></a> ${tag(x.b)}<p>${E(x.b.goal)}</p></td><td>${me1(x)||'—'}</td><td>${num(x)}</td><td>${x.n?`<span class="v2-none">${x.n}</span>`:'0'}</td><td>${pmTxt(x.b)}</td><td>${P(x.b)}</td><td>${ago(x.at)}</td></tr>`).join('')}</tbody></table></div>
      <div class="ds-cards">${x0.map(x=>`<article class="v2-card"><header><div>${x.m?`<div>${me1(x)}</div>`:''}<a href="#b-${x.b.id}">${E(x.b.name)}</a> ${tag(x.b)}</div>${star(x.b)}</header><p>未完成 ${num(x)}・尚未指派 ${x.n?`<span class="v2-none">${x.n}</span>`:0}</p><p>主責 PM：${pmTxt(x.b)}　主責 PO：${P(x.b)}</p><p>${ago(x.at)}</p></article>`).join('')}</div>`
      :`<div class="kb-empty"><p>${all.length?'找不到符合條件的主板。':L.tab==='fav'?'還沒有關注的主板。在主板名稱旁按 ☆ 就會列在這裡。':'您還沒有參與任何主板。'}</p></div>`)};
  $('#lf').onsubmit=e=>{e.preventDefault();L.q=$('#lq').value;L.st=$('#ls').value;draw()};$('#ls').onchange=()=>$('#lf').requestSubmit();
  $('#app').onclick=e=>{let x;if(x=e.target.closest('[data-tab]')){L.tab=x.dataset.tab;draw()}else if(x=e.target.closest('[data-fav]')){toggleFav(x.dataset.fav);draw()}};draw()}

/* ---------- 主板（一頁） ---------- */
const V={more:{},dec:{},bg:{}};
const row=(t,b)=>{const s=[t.chase?`主要處理者 ${nm(t.owner)}`:'',said(t)].filter(Boolean).join('・');return`<li><div>${ball(t)}<a href="#t-${t.id}">${E(t.name)}</a>${s?`<small>${E(s)}</small>`:''}</div><span class="v2-ops">${live(b)&&mine(t)?`<a class="kb-linkbtn" href="#reply-${t.id}" aria-label="回覆：${E(t.name)}">回覆</a>`:''}${canAssign(b)?`<button type="button" class="kb-linkbtn" data-assign="${t.id}" aria-label="${t.owner?'改派':'指派'}：${E(t.name)}">${t.owner?'改派':'指派'}</button>`:''}</span></li>`};
function boardView(b){crumb([E(b.name)]);const ts=topics(b),open=ts.filter(t=>t.status==='open').sort(order),hold=ts.filter(t=>t.status==='hold'),done=ts.filter(t=>t.status==='done'),need=!b.noSpec&&!hasSpec(b),fs=files(b),ps=pins(b);
  /* 尚未指派與逾期全列，其他補到 10 筆 */
  const must=open.filter(t=>!t.owner||late(t)).length,n=V.more[b.id]?open.length:Math.max(must,10),dec=D.decs.filter(d=>topic(d.topic)&&topic(d.topic).board===b.id).sort((x,y)=>y.date.localeCompare(x.date)),dn=V.dec[b.id]?dec.length:3,una=open.filter(t=>!t.owner).length;
  $('#app').innerHTML=`<div class="v2-top"><div><div class="ds-title"><h1>${E(b.name)}</h1><span class="ds-st ${live(b)?'go':'off'}">${b.status}</span>${star(b)}</div><p class="v2-meta"><span>主責 PM：${pmTxt(b)}${live(b)&&role.asPM?' <button type="button" class="kb-linkbtn" data-lead="pm">更換</button>':''}</span>${b.pms.length?`<span>參與 PM：${b.pms.map(nm).map(E).join('、')}</span>`:''}<span>主責 PO：${b.po?E(nm(b.po)):'<b class="v2-none">尚未指派</b>'}${live(b)&&role.asPO?` <button type="button" class="kb-linkbtn" data-lead="po">${b.po?'更換':'指派'}</button>`:''}</span><button type="button" class="kb-linkbtn" data-people>成員 ${people(b).length} 人</button></p></div><div class="v2-links">${isLead(b)?`<a class="kb-linkbtn" href="#set-${b.id}">主板設定</a>`:''}<button type="button" class="kb-linkbtn" data-log>歷程</button></div></div>
  ${live(b)?'':`<div class="kb-warn">此主板已${b.status}，內容只能查看。</div>`}${isMem(b)?'':`<div class="kb-warn">您沒有參與這個主板，是以「查看全部主板」權限查看${live(b)?'，可以留言':''}。</div>`}
  <section class="panel ds-panel v2-goal"><small>目標</small><p>${E(b.goal)}</p><dl>${b.plan?`<div><dt>專案時程</dt><dd>${ext(b.plan)}</dd></div>`:''}${b.bg?`<div><button type="button" class="kb-linkbtn" data-bg aria-expanded="${!!V.bg[b.id]}">${V.bg[b.id]?'收起背景':'看背景'}</button></div>`:''}</dl>${b.bg&&V.bg[b.id]?`<p class="v2-bg">${E(b.bg)}</p>`:''}
    <div class="v2-files"><small>文件彙整</small><div>${ps.length?`<ul>${ps.map(f=>`<li>${f.spec?'<span class="ds-st go">規格</span>':''}<button type="button" class="kb-linkbtn" data-fopen="${f.id}">${E(f.name)}</button></li>`).join('')}</ul>`:'<span>尚未提供</span>'}<p>${can(b)?'<button type="button" class="kb-linkbtn" data-fadd="1">＋ 加入</button>':''}<a class="kb-linkbtn" href="#files-${b.id}">所有檔案 ${fs.length}</a></p></div></div></section>
  <div class="ds-cols"><div>${sec(`${need?`寫規格前還缺 ${open.length} 件`:`未完成議題 ${open.length}`}${una||hold.length?`<span class="v2-sub">${[una?`<b class="v2-none">${una} 件尚未指派</b>`:'',hold.length?`另有暫緩 ${hold.length} 件`:''].filter(Boolean).join('・')}</span>`:''}`,open.length?`<ul class="v2-list">${open.slice(0,n).map(t=>row(t,b)).join('')}</ul>${open.length>n?`<button type="button" class="v2-more" data-more>顯示其餘 ${open.length-n} 件</button>`:''}`:none(!ts.length?'還沒有議題。':need&&!hold.length?'列出的問題都有答案了。':'沒有未完成的議題。'),can(b)?`<a class="btn primary" href="#new-${b.id}">＋ 新增議題</a>`:'')}</div>
  <div>${dec.length?sec(`已決策事項 ${dec.length}`,`<ul class="v2-list">${dec.slice(0,dn).map(d=>`<li><div><b>${E(d.text)}</b><small>決議 ${kbDate(d.date)}　<a href="#t-${d.topic}" style="font-size:13px">看原因</a></small></div></li>`).join('')}</ul>${dec.length>dn?`<button type="button" class="v2-more" data-dec>看全部 ${dec.length} 筆</button>`:''}`):''}
  ${done.length||hold.length?`<details class="panel v2-done"><summary>已完成 ${done.length}・暫緩 ${hold.length}</summary><ul class="v2-list">${[...hold,...done].map(t=>`<li><div><span class="ds-st ${t.status==='done'?'done':'hold'}">${t.status==='done'?'已完成':'暫緩'}</span><a href="#t-${t.id}">${E(t.name)}</a></div></li>`).join('')}</ul></details>`:''}</div></div>`;
  $('#app').onclick=e=>{const g=s=>e.target.closest(s);let x;
    if(x=g('[data-assign]'))assign(topic(x.dataset.assign),b);else if(g('[data-more]')){V.more[b.id]=1;boardView(b)}else if(g('[data-dec]')){V.dec[b.id]=1;boardView(b)}else if(g('[data-bg]')){V.bg[b.id]=!V.bg[b.id];boardView(b)}
    else if(g('[data-log]'))showLog(b);else if(x=g('[data-lead]'))leadDialog(b,x.dataset.lead);else if(x=g('[data-fav]')){toggleFav(x.dataset.fav);boardView(b)}else if(g('[data-fadd]'))fileDialog(b,true);else if(x=g('[data-fopen]'))openFile(x.dataset.fopen);
    else if(g('[data-people]'))kbDialog({title:'主板成員',ok:'',cancel:'關閉',body:`<dl class="kb-info"><div><dt>主責 PM</dt><dd>${E(who(b.pm))}</dd></div><div><dt>主責 PO</dt><dd>${b.po?E(who(b.po)):'尚未指派'}</dd></div><div><dt>參與 PM</dt><dd>${b.pms.map(who).map(E).join('、')||'—'}</dd></div><div><dt>參與成員</dt><dd>${people(b).filter(c=>c!==b.pm&&c!==b.po&&!b.pms.includes(c)).map(who).map(E).join('、')||'—'}</dd></div></dl>`})}}
function showLog(b,t){const r=history(b).filter(l=>!t||l.topic===t.id);kbDialog({title:'歷程',ok:'',cancel:'關閉',wide:true,body:`<ul class="kb-rel">${r.map(l=>`<li><span>${E(l.what)}</span><small>${l.at}　${E(who(l.who))}</small></li>`).join('')}</ul>`})}
/* 更換主責 PM／主責 PO：有「指派主責 PM」「指派主責 PO」系統權限的人 */
function leadDialog(b,k){const pm=k==='pm',l=pm?'主責 PM':'主責 PO';let pk;const mk=(m,s)=>{m.querySelector('#ld').innerHTML='';pk=kbPeoplePicker(m.querySelector('#ld'),{label:l,single:true,sel:s})};
  kbDialog({title:(b[k]?'更換':'指派')+l,ok:'儲存',wide:true,body:`<div class="kb-form"><div class="kb-f"><span>${l}</span><div id="ld"></div>${pm?'':'<button type="button" class="kb-linkbtn" data-lc>改為尚未指派</button>'}<small class="kb-help">${pm?'新的主責 PM 會接手主板設定，原本的主責 PM 會離開主板。要留下的話，請新的主責 PM 加為參與 PM。':'負責把業務需求與規則講清楚。請先跟本人講好。'}</small></div></div>`,
    onOpen(m){mk(m,b[k]?[b[k]]:[]);const c=m.querySelector('[data-lc]');if(c)c.onclick=()=>mk(m,[])},
    onOk(m,err){const v=pk.get()[0]||'';if(pm&&!v){err('請選擇主責 PM。');return false}if(v===b[k])return true;const n={...b,[k]:v,pms:b.pms.filter(c=>c!==v),members:b.members.filter(c=>c!==v)};
      setTimeout(()=>askMove(b,n.po,x=>{const c=commit(b,n,x);save();render();if(c.lost.length)stop(c.msg);else kbToast('已儲存'+mailed([v]))}),0)}})}

/* ---------- 文件彙整與所有檔案 ---------- */
const openFile=id=>{const f=D.files.find(f=>f.id===id);kbToast(f.type==='file'?`Demo：在新分頁查看 ${f.file}`:`Demo：在新分頁開啟 ${f.sys||'連結'}`)};
const sizeOf=f=>f.size>1048576?(f.size/1048576).toFixed(1)+' MB':Math.max(1,Math.round(f.size/1024))+' KB';
const specBox=on=>`<label class="ds-check"><input type="checkbox" id="fspec"${on?' checked':''}> <span>這是規格文件（會標示「規格」並排在最前面）</span></label>`;
/* 直接加入檔案；pin＝放進「文件彙整」 */
function fileDialog(b,pin){let up=null;kbDialog({title:pin?'加入文件彙整':'加入檔案',ok:'加入',wide:true,body:`<div class="kb-form"><div class="kb-f"><label for="fname">文件名稱</label><input class="control" id="fname" maxlength="50" placeholder="別人一看就懂的名稱"></div>
  <div class="kb-f"><span>內容</span><div class="kb-choices"><label><input type="radio" name="fk" value="file" checked> 上傳檔案</label><label><input type="radio" name="fk" value="link"> 放連結</label></div><div id="fkf" style="margin-top:8px"><button type="button" class="btn" id="fpick">選擇檔案</button> <span id="fsel">單一檔案最大 ${MAX} MB</span></div><div id="fkl" style="margin-top:8px" hidden><input class="control" id="furl" aria-label="網址" placeholder="https://"><small class="kb-help">開啟時依原系統的權限，請確認要看的人打得開。</small></div></div>${pin?specBox():''}</div>`,
  onOpen(m){m.querySelectorAll('[name=fk]').forEach(x=>x.onchange=()=>{const l=m.querySelector('[name=fk]:checked').value==='link';m.querySelector('#fkf').hidden=l;m.querySelector('#fkl').hidden=!l});
    m.querySelector('#fpick').onclick=()=>{const i=document.createElement('input');i.type='file';i.onchange=()=>{const f=i.files[0];if(!f)return;if(f.size>MAX*1048576)return stop(`單一檔案最大 ${MAX} MB。`);up={file:f.name,size:sizeOf(f)};m.querySelector('#fsel').textContent=f.name;const n=m.querySelector('#fname');if(!n.value)n.value=f.name.replace(/\.[^.]+$/,'').slice(0,50)};i.click()}},
  onOk(m,err){const name=m.querySelector('#fname').value.trim(),link=m.querySelector('[name=fk]:checked').value==='link',url=m.querySelector('#furl').value.trim();if(!name){err('請填寫文件名稱。');return false}if(link&&!okUrl(url)){err('請填寫正確網址。');return false}if(!link&&!up){err('請選擇檔案。');return false}
    const spec=!!pin&&m.querySelector('#fspec').checked;D.files.push({id:nid('F'),board:b.id,name,by:me(),at:now(),...(link?{type:'link',url,sys:'連結'}:{type:'file',...up}),...(pin?{pin:true,spec}:{})});log(b,`加入${pin?'文件彙整':'檔案'}「${name}」${spec?'（規格）':''}`);save();setTimeout(()=>{render();kbToast('已加入')},0)}})}
/* 從所有檔案放入文件彙整，或修改名稱與規格標示 */
function pinDialog(f,b){const on=f.pin;kbDialog({title:on?'編輯文件':'加入文件彙整',ok:on?'儲存':'加入',body:`<div class="kb-form"><div class="kb-f"><label for="fname">文件名稱</label><input class="control" id="fname" maxlength="50" value="${E(f.name)}"></div>${specBox(f.spec)}</div>${on?'':'<small class="kb-help">只是放到主板上方方便查看，討論裡的檔案不會動。</small>'}`,
  onOk(m,err){const n=m.querySelector('#fname').value.trim(),s=m.querySelector('#fspec').checked;if(!n){err('請填寫文件名稱。');return false}const c=[];if(!on)c.push('加入文件彙整');if(n!==f.name)c.push(`文件名稱：${f.name} → ${n}`);if(!!f.spec!==s)c.push(s?'標示為規格':'取消規格標示');Object.assign(f,{name:n,spec:s,pin:true});if(c.length)log(b,`文件「${n}」${c.join('；')}`,topic(f.topic));save();setTimeout(()=>{render();kbToast(on?'已儲存':'已加入文件彙整')},0)}})}
/* 已放入文件彙整的檔案，只有主責 PM 與參與 PM 能移除 */
const canDel=(f,b)=>can(b)||(live(b)&&f.by===me()&&!f.pin);
function delFile(f,b,done){kbDialog({title:'移除文件',ok:'移除',body:`<p>確定要移除「${E(f.name)}」嗎？${f.pin?'文件彙整與討論中都會看不到，':'討論中也會看不到，'}歷程會留下紀錄。</p>`,onOk(){D.files=D.files.filter(y=>y!==f);log(b,`移除文件「${f.name}」`,topic(f.topic));save();setTimeout(done,0)}})}
const F={q:''};
function filesView(b){crumb([`<a href="#b-${b.id}">${E(b.name)}</a>`,'所有檔案']);
  $('#app').innerHTML=`<div class="kb-toolbar"><a class="btn" href="#b-${b.id}">← 返回主板</a><span class="kb-grow"></span>${live(b)&&isMem(b)?'<button class="btn" type="button" data-fadd>＋ 加入檔案</button>':''}</div><div class="title-row"><div><h1>所有檔案</h1></div></div><p class="kb-help">議題留言裡的檔案與連結會自動列在這裡。</p>
  <form class="v2-find" id="ff"><input class="control" id="fq" type="search" aria-label="文件名稱" placeholder="查詢文件名稱" value="${E(F.q)}"><button class="btn primary" type="submit">查詢</button></form><div id="fl"></div>`;
  const draw=()=>{const q=F.q.trim().toLowerCase(),r=files(b).filter(f=>!q||(f.name+' '+(f.file||'')).toLowerCase().includes(q)),m=can(b);
    $('#fl').innerHTML=`<p class="ds-count">共 <b>${r.length}</b> 份</p>`+(r.length?`<ul class="panel v2-list v2-flist">${r.map(f=>{const s=topic(f.topic);return`<li><div><div class="v2-line">${f.pin?`<span class="ds-st go">${f.spec?'規格':'文件彙整'}</span>`:''}<button type="button" class="kb-linkbtn" data-fopen="${f.id}">${E(f.name)}</button></div><small>${E(f.type==='file'?f.file+'・'+f.size:f.sys)}</small><small>${s?`來自議題 <a href="#t-${s.id}">${E(s.name)}</a>`:'直接加入主板'}・${E(nm(f.by))} ${f.at.slice(0,10)}</small></div><span class="v2-ops">${m?(f.pin?`<button type="button" class="kb-linkbtn" data-fpin="${f.id}">編輯</button><button type="button" class="kb-linkbtn" data-fout="${f.id}">移出彙整</button>`:`<button type="button" class="kb-linkbtn" data-fpin="${f.id}">加入文件彙整</button>`):''}${canDel(f,b)?`<button type="button" class="kb-linkbtn is-danger" data-fdel="${f.id}">移除</button>`:''}</span></li>`}).join('')}</ul>`:`<div class="kb-empty"><p>${q?'找不到符合條件的檔案。':'還沒有檔案。'}</p></div>`)};
  $('#ff').onsubmit=e=>{e.preventDefault();F.q=$('#fq').value;draw()};draw();
  $('#app').onclick=e=>{const g=s=>e.target.closest(s);let x;if(x=g('[data-fopen]'))openFile(x.dataset.fopen);else if(g('[data-fadd]'))fileDialog(b);else if(x=g('[data-fpin]'))pinDialog(D.files.find(f=>f.id===x.dataset.fpin),b);
    else if(x=g('[data-fout]')){const f=D.files.find(f=>f.id===x.dataset.fout);f.pin=f.spec=false;log(b,`文件「${f.name}」移出文件彙整`,topic(f.topic));save();draw();kbToast('已移出，檔案仍在所有檔案')}else if(x=g('[data-fdel]'))delFile(D.files.find(f=>f.id===x.dataset.fdel),b,draw)}}

/* ---------- 指派：主要處理者、由誰追、日期 ---------- */
const ownerOpts=(b,v)=>{const rest=uniq([...people(b),...VIEWALL,v]).filter(c=>c!==b.po);return`<option value="">尚未指派</option>${b.po?`<option value="${b.po}"${v===b.po?' selected':''}>${E(who(b.po))}　主責 PO</option>`:''}${rest.map(c=>`<option value="${c}"${v===c?' selected':''}>${E(who(c))}${c===b.pm?'　主責 PM':b.pms.includes(c)?'　參與 PM':people(b).includes(c)?'':'　非成員'}</option>`).join('')}`};
const ownerHelp='選要給答案的人，不是追進度的人。不知道是誰就選「尚未指派」。';
/* 由誰追：全公司同仁；回傳 read() */
function chaseField(host,b,t){const c=t&&t.chase;host.className='v2-chase';host.innerHTML=`<div data-p></div><p class="kb-warn" data-out hidden></p><div data-w><small class="kb-help" style="margin:0 0 4px">追什麼（會寫在主板與信裡）</small><input class="control" data-what maxlength="30" aria-label="追什麼" placeholder="追什麼，例如：物流商簽約" value="${E(c?c.what:'')}"></div><button type="button" class="kb-linkbtn" data-clr style="justify-self:start">清空，改回等主要處理者</button>`;
  let pk;const f=()=>{if(!pk)return;const v=pk.get()[0],o=host.querySelector('[data-out]');host.querySelector('[data-w]').hidden=host.querySelector('[data-clr]').hidden=!v;o.hidden=!v||reach(b).includes(v);if(v)o.textContent=`${nm(v)} 不是主板成員，看不到主板內容，只會收到一封信。請先跟他講好。`};
  const mk=s=>{pk=kbPeoplePicker(host.querySelector('[data-p]'),{label:'由誰追',single:true,sel:s,onChange:()=>setTimeout(f,0)});f()};mk(c?[c.who]:[]);
  host.querySelector('[data-clr]').onclick=()=>{host.querySelector('[data-what]').value='';host.querySelector('[data-p]').innerHTML='';mk([])};
  return()=>{const w=pk.get()[0];return w?{who:w,what:host.querySelector('[data-what]').value.trim()}:null}}
function check(v,t){if(v.chase&&!v.owner)return'請先選主要處理者，再填「由誰追」。';if(v.chase&&v.chase.who===v.owner)return'「由誰追」和主要處理者是同一人時，不用填。';if(v.chase&&!v.chase.what)return'請填寫追什麼。';if(!v.due)return'請選擇哪天前要答案。';if(v.due<TODAY&&(!t||t.due!==v.due))return'日期不能早於今天。';return''}
/* 寫入並記歷程；回傳要通知的人 */
function apply(t,v,b){const c=[],N=x=>x?nm(x):'尚未指派',was=t.chase,ownerNew=t.owner!==v.owner;let letter=false;
  if(ownerNew)c.push(`主要處理者：${N(t.owner)} → ${N(v.owner)}`);
  if(JSON.stringify(was||null)!==JSON.stringify(v.chase||null)){c.push(v.chase?`由誰追：${nm(v.chase.who)}（${v.chase.what}）`:'清空由誰追');letter=!!v.chase&&v.chase.who!==me()}
  if(t.due!==v.due)c.push(`日期：${kbDate(t.due)} → ${kbDate(v.due)}`);
  t.owner=v.owner;t.chase=v.chase||null;t.due=v.due;if(c.length)log(b,`議題「${t.name}」${c.join('；')}`,t);return{letter,mail:ownerNew&&v.owner?[v.owner]:[]}}
/* 給「由誰追」的信：只寫要做的事，不帶主板內容 */
function letter(t,b){const c=t.chase,out=!reach(b).includes(c.who);kbDialog({title:`已寄信給 ${E(nm(c.who))}（示意）`,ok:'知道了',cancel:'',wide:true,body:`<div class="v2-letter"><p><b>主旨：【Bibian EIP】請協助追「${E(c.what)}」，${md(t.due)} 前</b></p><p>${E(nm(c.who))} 您好：</p><p>${E(nm(me()))} 請您協助追以下事項。</p><p>追什麼：${E(c.what)}<br>哪天前：${kbDate(t.due)}<br>相關議題：${E(t.name)}<br>有結果請告訴：${E(nm(b.pm))}（主責 PM）或 ${E(nm(t.owner))}（主要處理者）</p>${out?'':'<p>【前往議題】</p>'}</div>${out?'<small class="kb-help">他不是主板成員，所以信裡沒有主板連結。</small>':''}`})}
const after=(t,b,r,msg)=>{save();render();kbToast(msg+mailed(r.mail));if(r.letter)letter(t,b)};
function assign(t,b){let rd;kbDialog({title:t.owner?'改派':'指派',ok:'儲存',wide:true,body:`<p><b>${E(t.name)}</b></p><div class="kb-form"><div class="kb-f"><label for="ao">主要處理者</label><select class="control" id="ao">${ownerOpts(b,t.owner)}</select><small class="kb-help">${ownerHelp}</small></div><div class="kb-f"><span>由誰追（選填）</span><div id="ac"></div><small class="kb-help">卡在別人或外部廠商時，選公司裡負責去追的同仁。可選全公司同仁。</small></div><div class="kb-f"><label for="ad">哪天前要答案</label><input class="control" type="date" id="ad" value="${t.due}"></div></div>`,
  onOpen(m){rd=chaseField(m.querySelector('#ac'),b,t);setTimeout(()=>m.querySelector('#ao').focus(),0)},
  onOk(m,err){const v={owner:m.querySelector('#ao').value,chase:rd(),due:m.querySelector('#ad').value},x=check(v,t);if(x){err(x);return false}const r=apply(t,v,b);setTimeout(()=>after(t,b,r,'已儲存'),0)}})}

/* ---------- 新增／編輯議題 ---------- */
const field=(l,req,html,note)=>`<div class="ann-row"><span class="label${req?' req':''}">${l}</span><div class="ann-field">${html}${note?`<small class="field-note">${note}</small>`:''}</div></div>`;
const form=(title,back,rows)=>`<div class="ds-form v2-form kb-edit"><div class="kb-toolbar"><a class="btn" href="#${back}">← 返回</a><button class="btn primary" id="save" type="button">儲存</button></div><section class="panel"><h2><span>${title}</span></h2><div class="panel-body ann-rows">${rows}</div></section></div>`;
function topicForm(b,t){if(!can(b))return denied();const ti=t?'編輯議題':'新增議題';crumb([`<a href="#b-${b.id}">${E(b.name)}</a>`,ti]);
  $('#app').innerHTML=`${t?'':'<div class="kb-warn">需要有人點頭的事才列在這裡，閒聊請用 Chat。這裡的決定不等於核准，要動錢或正式核准請送簽核。</div>'}`+form(ti,t?'t-'+t.id:'b-'+b.id,
    field('要問什麼',1,`<input class="control" id="name" maxlength="50" aria-label="要問什麼" placeholder="寫成一個問題，例如：報關資料要加哪幾個欄位？" value="${E(t?t.name:'')}">`,'一題只問一件事。需要兩個人回答時，請拆成兩題。')
    +field('背景',0,`<textarea class="control" id="bg" rows="3" maxlength="500" aria-label="背景">${E(t?t.bg:'')}</textarea>`)
    +(t?'':field('主要處理者',0,`<select class="control" id="ow" aria-label="主要處理者">${ownerOpts(b,'')}</select>`,ownerHelp)+field('由誰追',0,'<div id="ch"></div>','選填。卡在別人或外部廠商時，選公司裡負責去追的同仁。')+field('哪天前要答案',1,'<input class="control" type="date" id="due" aria-label="哪天前要答案">')));
  const rd=t?null:chaseField($('#ch'),b,null);
  $('#save').onclick=()=>{const name=$('#name').value.trim(),bg=$('#bg').value.trim();if(!name)return stop('請填寫要問什麼。');if(topics(b).some(x=>x!==t&&x.name===name))return stop('此主板已有相同的議題。');
    if(t){const c=[];if(t.name!==name)c.push(`名稱：${t.name} → ${name}`);if(t.bg!==bg)c.push('修改背景');t.name=name;t.bg=bg;if(c.length)log(b,`議題「${name}」${c.join('；')}`,t);save();go('t-'+t.id);kbToast('已儲存');return}
    const v={owner:$('#ow').value,chase:rd(),due:$('#due').value},x=check(v);if(x)return stop(x);
    const n={id:nid('T'),board:b.id,name,bg,owner:v.owner,chase:v.chase,due:v.due,status:'open',con:'',by:me(),created:now()};D.topics.push(n);save();go('b-'+b.id);kbToast('已新增議題'+mailed([v.owner]));if(v.chase&&v.chase.who!==me())setTimeout(()=>letter(n,b),50)}}

/* ---------- 新增主板／主板設定 ---------- */
function boardForm(b){if(b?!isLead(b):!role.create)return denied();const ti=b?'主板設定':'新增主板';crumb(b?[`<a href="#b-${b.id}">${E(b.name)}</a>`,ti]:[ti]);const self=!b&&role.id==='pm';
  $('#app').innerHTML=form(ti,b?'b-'+b.id:'list',
    field('主板名稱',1,`<input class="control" id="name" maxlength="30" aria-label="主板名稱" placeholder="例如：春節出貨安排" value="${E(b?b.name:'')}">`)
    +field('目標',1,`<textarea class="control" id="goal" rows="2" maxlength="100" aria-label="目標" placeholder="希望完成什麼">${E(b?b.goal:'')}</textarea>`)
    +field('主責 PM',1,'<div id="pm"></div>',b?'':'負責列議題、指派與寫規格，也負責主板設定。'+(self?'':'您開好主板後是一般成員，由主責 PM 接手。'))
    +field('主責 PO',0,'<div id="po"></div><button type="button" class="kb-linkbtn" id="poClr" style="justify-self:start">改為尚未指派</button>','負責把業務需求與規則講清楚。還沒決定可以先留空，主板會顯示「尚未指派」。')
    +(b?field('背景',0,`<textarea class="control" id="bg" rows="2" maxlength="200" aria-label="背景">${E(b.bg)}</textarea>`)+field('參與 PM',0,'<div id="pms"></div>','可以新增、指派、完成議題與整理文件，不能改主板設定。建議至少一位，主責 PM 請假時才不會停住。')+field('參與成員',0,'<div id="mem"></div>','可看主板全部內容並留言。')
      +field('專案時程',0,`<div class="ds-plan"><input class="control" id="pn" maxlength="50" aria-label="專案時程名稱" placeholder="顯示名稱" value="${E(b.plan?b.plan.name:'')}"><input class="control" id="pu" aria-label="專案時程網址" placeholder="https://" value="${E(b.plan?b.plan.url:'')}"></div>`)
      +field('規格',0,`<label class="kb-filter"><input type="checkbox" id="ns"${b.noSpec?' checked':''}> 這個主板不用寫規格</label>`,'勾選後，主板改寫「未完成議題」，不顯示「寫規格前還缺」。')
      +field('主板狀態',1,`<select class="control" id="st" aria-label="主板狀態">${['進行中','結案','封存'].map(s=>`<option${b.status===s?' selected':''}>${s}</option>`).join('')}</select>`,'結案與封存後只能查看。'):''));
  const pm=kbPeoplePicker($('#pm'),{label:'主責 PM',single:true,sel:b?[b.pm]:self?[me()]:[]});let po;const mkPo=s=>{$('#po').innerHTML='';po=kbPeoplePicker($('#po'),{label:'主責 PO',single:true,sel:s})};mkPo(b&&b.po?[b.po]:[]);$('#poClr').onclick=()=>mkPo([]);
  const mg=b&&kbPeoplePicker($('#pms'),{label:'參與 PM',sel:b.pms}),mem=b&&kbPeoplePicker($('#mem'),{label:'參與成員',sel:b.members});
  $('#save').onclick=()=>{const v={name:$('#name').value.trim(),goal:$('#goal').value.trim(),pm:pm.get()[0],po:po.get()[0]||''};
    if(!v.name)return stop('請填寫主板名稱。');if(D.boards.some(x=>x!==b&&x.name===v.name))return stop('已有相同名稱的主板。');if(!v.goal)return stop('請填寫目標。');if(!v.pm)return stop('請選擇主責 PM。');
    if(!b){const n={id:nid('B'),status:'進行中',bg:'',pms:[],members:v.pm===me()?[]:[me()],plan:null,noSpec:false,created:TODAY,...v};D.boards.push(n);save();go('b-'+n.id);kbToast('已新增主板'+mailed([v.pm,v.po]));return}
    const pn=$('#pn').value.trim(),pu=$('#pu').value.trim();if((pn||pu)&&(!pn||!okUrl(pu)))return stop('請填寫專案時程的名稱與正確網址。');
    Object.assign(v,{bg:$('#bg').value.trim(),pms:mg.get().filter(c=>c!==v.pm),plan:pn?{name:pn,url:pu}:null,noSpec:$('#ns').checked,status:$('#st').value});v.members=mem.get().filter(c=>c!==v.pm&&c!==v.po&&!v.pms.includes(c));
    askMove(b,v.po,x=>{const c=commit(b,v,x);save();go(canSee(b)?'b-'+b.id:'list');if(c.lost.length)stop(c.msg);else kbToast('已儲存'+mailed(c.add))})}}
/* 換主責 PO 時，詢問舊 PO 未完成的議題要不要一起改 */
function askMove(b,po,cb){const left=b.po&&b.po!==po?topics(b).filter(t=>t.status==='open'&&t.owner===b.po):[];if(!left.length)return cb([]);
  kbDialog({title:'更換主責 PO',ok:'確認',wide:true,body:`<p>${E(nm(b.po))} 還有 ${left.length} 件未完成的議題，勾選要改給${po?` ${E(nm(po))}`:'「尚未指派」'}的項目。沒勾的維持原樣。</p><div class="kb-form" style="gap:10px">${left.map(t=>`<label class="ds-check"><input type="checkbox" value="${t.id}"> <span>${E(t.name)}</span></label>`).join('')}</div>`,onOk(m){const x=[...m.querySelectorAll('input:checked')].map(i=>topic(i.value));setTimeout(()=>cb(x),0)}})}
/* 套用主板設定並記歷程；還有未完成議題的人會留為參與成員 */
function commit(b,v,move){const was=people(b),R=[],N=c=>c?nm(c):'尚未指派',P=a=>a.map(nm).join('、')||'無';if(b.pm!==v.pm)R.push(`主責 PM：${N(b.pm)} → ${N(v.pm)}`);if(b.po!==v.po)R.push(`主責 PO：${N(b.po)} → ${N(v.po)}`);if(P(b.pms)!==P(v.pms))R.push(`參與 PM：${P(b.pms)} → ${P(v.pms)}`);if(b.status!==v.status)R.push(`主板狀態：${b.status} → ${v.status}`);if(b.name!==v.name)R.push(`主板名稱：${b.name} → ${v.name}`);
  Object.assign(b,v);move.forEach(t=>apply(t,{owner:v.po,chase:v.po&&t.chase&&t.chase.who!==v.po?t.chase:null,due:t.due},b));
  const lost=uniq(topics(b).filter(t=>t.status==='open'&&t.owner&&was.includes(t.owner)&&!people(b).includes(t.owner)).map(t=>t.owner));b.members=uniq([...b.members,...lost]);
  const add=people(b).filter(c=>!was.includes(c)),out=was.filter(c=>!people(b).includes(c));if(add.length)R.push('加入成員：'+P(add));if(out.length)R.push('移除成員：'+P(out));if(!R.length)R.push('修改主板設定');R.forEach(x=>log(b,x));
  return{add,lost,msg:`${P(lost)} 還有未完成的議題，所以仍留在主板為參與成員。請先改派再移除。`}}

/* ---------- 議題 ---------- */
/* 結論只保留標題、段落、粗體、清單、表格與連結 */
function clean(h){const src=new DOMParser().parseFromString(String(h||''),'text/html').body,ok=['H3','P','BR','B','STRONG','UL','OL','LI','TABLE','THEAD','TBODY','TR','TH','TD','A','DIV'],drop=['SCRIPT','STYLE','IFRAME','OBJECT','TEMPLATE','TITLE','META','LINK'];
  const w=(f,to)=>f.childNodes.forEach(n=>{if(n.nodeType===3){to.append(n.textContent);return}if(n.nodeType!==1||drop.includes(n.tagName))return;const g=/^H[1-6]$/.test(n.tagName)?'H3':n.tagName;if(!ok.includes(g)){w(n,to);return}const e=document.createElement(g);if(g==='A'){const u=n.getAttribute('href')||'';if(!okUrl(u)){w(n,to);return}e.href=u;e.target='_blank';e.rel='noopener'}w(n,e);to.append(e)});
  const o=document.createElement('div');w(src,o);return o.innerHTML}
const plain=h=>new DOMParser().parseFromString(String(h||''),'text/html').body.textContent.trim();
const rich=(t,b)=>{let h=E(t).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener">${u}</a>`);reach(b).map(nm).forEach(n=>h=h.replaceAll('@'+n,`<span class="ds-at">@${n}</span>`));return h.replaceAll('\n','<br>')};
const at=(t,b)=>reach(b).filter(c=>t.includes('@'+nm(c)));
let T={};
function topicView(t,b,jump){if(T.id!==t.id)T={id:t.id,pend:[],draft:''};crumb([`<a href="#b-${b.id}">${E(b.name)}</a>`,'議題']);const m=can(b),open=t.status==='open',dec=D.decs.filter(d=>d.topic===t.id);
  $('#app').innerHTML=`<div class="kb-toolbar v2-line"><a class="btn" href="#b-${b.id}">← 返回主板</a><span class="kb-grow"></span>${m||canAssign(b)?`<span class="v2-tools">${open&&canAssign(b)?`<button class="btn" type="button" data-assign>${t.owner?'改派':'指派'}</button>`:''}${m?`<a class="btn" href="#edit-${t.id}">編輯</a>${open?'<button class="btn" type="button" data-hold>暫緩</button><button class="btn primary" type="button" data-done>完成</button>':'<button class="btn" type="button" data-open>重新開啟</button>'}`:''}</span>`:''}</div>
  ${live(b)?'':`<div class="kb-warn">此主板已${b.status}，內容只能查看。</div>`}
  <div class="ds-cols ds-tcols"><div class="ds-left"><section class="panel kb-body"><header><div class="ds-title"><h1>${E(t.name)}</h1>${open?'':`<span class="ds-st ${t.status==='done'?'done':'hold'}">${t.status==='done'?'已完成':'暫緩'}</span>`}</div>${t.bg?`<p>${E(t.bg)}</p>`:''}
    ${open?`<div class="v2-who">${ball(t)}<p>主要處理者：${t.owner?E(who(t.owner)):'尚未指派，等老闆指派或會議決定'}</p>${t.chase?`<p>由誰追：${E(who(t.chase.who))}${reach(b).includes(t.chase.who)?'':'（非主板成員）'}，有結果後由主責 PM 清空</p>`:''}${said(t)?`<p>${E(said(t))}</p>`:''}${live(b)&&t.owner===me()&&!canAssign(b)?'<p>不是您的？請留言寫該找誰，主責 PM 會改派。</p>':''}</div>`:''}</header></section>
    <div id="con"></div>${dec.length||m?sec('已決策事項',dec.length?`<ul class="v2-list">${dec.map(d=>`<li><div><b>${E(d.text)}</b><small>決議 ${kbDate(d.date)}</small></div>${m?`<button type="button" class="kb-linkbtn" data-de="${d.id}">編輯</button>`:''}</li>`).join('')}</ul>`:none('還沒有決策。完成議題時可以一起寫。'),''):''}<p><button type="button" class="kb-linkbtn" data-log>看異動紀錄</button></p></div>
  <div class="ds-right"><section class="panel ds-panel" id="thread"></section>${live(b)?`<form class="panel ds-panel ds-compose" id="compose"><div class="ds-re" id="re" hidden><span></span><button type="button" class="kb-linkbtn" data-recancel>取消回覆</button></div><div class="ds-in"><textarea class="control" id="tx" rows="3" maxlength="2000" aria-label="留言內容" placeholder="輸入內容，用 @ 提及主板成員">${E(T.draft)}</textarea><div class="mgr-menu" id="atm" role="listbox" aria-label="主板成員" hidden></div></div><div class="kb-chips" id="pend"></div><div class="ds-crow"><button class="btn" type="button" data-at0>@ 提及</button><button class="btn" type="button" data-file>＋ 檔案</button><button class="btn" type="button" data-link>＋ 連結</button><button class="btn primary" type="submit">送出</button></div></form>`:''}</div></div>`;
  concl(t,b);thread(t,b);if(live(b))compose(t,b);
  $('#app').onclick=e=>{const g=s=>e.target.closest(s);let x;
    if(g('[data-assign]'))assign(t,b);else if(g('[data-log]'))showLog(b,t);
    else if(g('[data-hold]'))kbDialog({title:'暫緩議題',ok:'暫緩',body:'<p>暫緩後不算在「還缺」的件數，也不會顯示逾期。需要時可以重新開啟。</p>',onOk(){t.status='hold';log(b,`議題「${t.name}」暫緩`,t);save();setTimeout(render,0)}});
    else if(g('[data-open]')){const f=()=>{if(t.status==='done')(t.old=t.old||[]).unshift({text:t.con,at:now(),who:me()});t.status='open';log(b,`議題「${t.name}」重新開啟`,t);save();setTimeout(render,0)};t.status==='done'?kbDialog({title:'重新開啟議題',ok:'重新開啟',body:'<p>目前的結論會存一份在「先前的結論」，再由您繼續修改。</p>',onOk:f}):f()}
    else if(g('[data-done]'))finish(t,b);
    else if(x=g('[data-de]'))decDialog(D.decs.find(d=>d.id===x.dataset.de),t,b);
    else if(g('[data-cgo]')){T.edit=true;concl(t,b);$('#con').scrollIntoView({block:'start'})}else if(g('[data-cno]')){T.edit=false;T.cd=null;concl(t,b)}else if(g('[data-csave]'))saveCon(t,b);
    else if(x=g('#con [data-cmd]'))document.execCommand(x.dataset.cmd,false,x.dataset.val||null);
    else if(x=g('[data-re]')){const p=D.posts.find(p=>p.id===x.dataset.re);T.re=p.reply||p.id;reWho(p,t,b)}
    else if(g('[data-recancel]')){dropAt();T.re='';T.rw='';$('#re').hidden=true}
    else if(x=g('[data-ed]')){const f=()=>{T.ed=x.dataset.ed;T.et=null;thread(t,b);const y=$('#edt');y.focus();y.setSelectionRange(y.value.length,y.value.length)};T.ed&&T.et!=null&&T.ed!==x.dataset.ed?stop('另一則留言還在編輯，請先儲存或取消。'):f()}
    else if(g('[data-eno]')){T.ed='';T.et=null;thread(t,b)}
    else if(g('[data-eok]')){const p=D.posts.find(p=>p.id===T.ed),v=$('#edt').value.trim();if(!v&&!D.files.some(f=>f.post===p.id))return stop('請輸入內容。');
      /* 只通知這次新提及的人 */
      const add=at(v,b).filter(c=>!at(p.text,b).includes(c)),chg=v!==p.text;if(chg){p.text=v;p.edited=true;log(b,`在「${t.name}」編輯留言`,t);save()}T.ed='';T.et=null;thread(t,b);if(chg)kbToast('已儲存'+mailed(add))}
    else if(x=g('[data-del]')){const p=D.posts.find(p=>p.id===x.dataset.del);kbDialog({title:'刪除留言',ok:'刪除',body:'<p>確定要刪除這則留言嗎？附加的檔案會一併移除，已放入文件彙整的會保留。討論會顯示「此則內容已由本人刪除」。</p>',onOk(){p.gone=true;D.files=D.files.filter(f=>f.post!==p.id||f.pin);log(b,`在「${t.name}」刪除留言`,t);save();thread(t,b)}})}
    else if(x=g('[data-fdel]')){delFile(D.files.find(f=>f.id===x.dataset.fdel),b,()=>thread(t,b))}
    else if(x=g('[data-fpin]'))pinDialog(D.files.find(f=>f.id===x.dataset.fpin),b);
    else if(x=g('[data-fopen]')){openFile(x.dataset.fopen)}};
  if(jump&&$('#compose')){$('#compose').scrollIntoView({block:'center'});$('#tx').focus()}}
function finish(t,b){if(T.edit){stop('結論正在編輯中，請先儲存。');return}
  if(!plain(t.con)){kbDialog({title:'請先填寫結論',ok:'填寫結論',body:'<p>完成前要有結論，寫下答案、誰說的與原因，之後才查得到。</p>',onOk(){T.edit=true;setTimeout(()=>{concl(t,b);$('#con').scrollIntoView({block:'start'})},0)}});return}
  kbDialog({title:'完成議題',ok:'完成',wide:true,body:'<p>確認結論已是最新內容。</p><div class="kb-f"><label for="dk">用一句話寫下決議（選填）</label><textarea class="control" id="dk" rows="2" maxlength="100" placeholder="會顯示在主板的「已決策事項」"></textarea></div>',
    onOk(m){const v=m.querySelector('#dk').value.trim();if(v)D.decs.push({id:nid('K'),topic:t.id,text:v,date:TODAY});t.status='done';t.chase=null;log(b,`議題「${t.name}」完成${v?`；決議：${v}`:''}`,t);save();setTimeout(()=>{go('b-'+b.id);kbToast('已完成議題')},0)}})}
function decDialog(d,t,b){const x=kbDialog({title:'編輯決策',ok:'儲存',body:`<div class="kb-f"><label for="de">決議內容</label><textarea class="control" id="de" rows="2" maxlength="100">${E(d.text)}</textarea></div><div class="kb-f" style="margin-top:12px"><label for="dt">決議日期</label><input class="control" type="date" id="dt" max="${TODAY}" value="${d.date}"></div><small class="kb-help">決議改變時直接修改，原本的內容會保留在歷程。</small>`,
  onOpen(m){const k=document.createElement('button');k.type='button';k.className='btn danger ds-kdel';k.textContent='刪除';k.onclick=()=>{x.close();kbDialog({title:'刪除決策',ok:'刪除',body:'<p>刪除適合打錯的情況。如果是決定改變了，請改用「編輯」。</p>',onOk(){D.decs=D.decs.filter(y=>y!==d);log(b,`刪除決策「${d.text}」`,t);save();setTimeout(render,0)}})};m.querySelector('.decision-actions').prepend(k)},
  onOk(m,err){const v=m.querySelector('#de').value.trim();const dt=m.querySelector('#dt').value;if(!v){err('請填寫決議內容。');return false}if(!dt||dt>TODAY){err('請選擇決議日期，不能晚於今天。');return false}if(v!==d.text||dt!==d.date){log(b,`決策：${d.text}${v!==d.text?' → '+v:''}${dt!==d.date?`；決議日期：${kbDate(d.date)} → ${kbDate(dt)}`:''}`,t);d.text=v;d.date=dt;save()}setTimeout(render,0)}})}
function concl(t,b){const m=can(b),has=plain(t.con),o=t.old||[];
  $('#con').innerHTML=sec('結論',T.edit&&m?`<div class="ds-cedit"><div class="editor"><div class="editor-toolbar"><button type="button" data-cmd="formatBlock" data-val="h3">標題</button><button type="button" data-cmd="formatBlock" data-val="p">內文</button><button type="button" data-cmd="bold" aria-label="粗體"><b>B</b></button><button type="button" data-cmd="insertUnorderedList">• 清單</button><button type="button" data-cmd="insertOrderedList">1. 編號</button></div><div class="rich-editor control ds-rich" id="cb" contenteditable="true" role="textbox" aria-multiline="true" aria-label="結論" data-placeholder="寫下答案、誰說的與原因">${clean(T.cd==null?t.con:T.cd)}</div></div><div class="ds-cbtn"><button class="btn" type="button" data-cno>取消</button><button class="btn primary" type="button" data-csave>儲存結論</button></div></div>`
    :(has?`<div class="ds-rich" style="padding:14px 16px 4px">${clean(t.con)}</div>${t.cAt?`<p class="ds-cmeta">最後更新 ${t.cAt}　${E(who(t.cBy))}</p>`:''}`:none('尚未整理結論。'))+(o.length?`<details class="ds-old"><summary>先前的結論 ${o.length}</summary>${o.map(x=>`<div class="ds-rich">${clean(x.text)}</div><small>${x.at} 重新開啟　${E(who(x.who))}</small>`).join('')}</details>`:''),m&&!T.edit?`<button type="button" class="kb-linkbtn" data-cgo>${has?'編輯':'＋ 填寫結論'}</button>`:'');
  const x=$('#cb');if(x){x.focus();x.oninput=()=>T.cd=x.innerHTML;x.onpaste=e=>{e.preventDefault();const h=e.clipboardData.getData('text/html');document.execCommand(h?'insertHTML':'insertText',false,h?clean(h):e.clipboardData.getData('text/plain'))}}}
function saveCon(t,b){const h=clean($('#cb').innerHTML),v=plain(h);if(!v&&t.status==='done')return stop('已完成的議題要保留結論。');if(v.length>5000)return stop(`結論最多 5,000 字，目前 ${v.length} 字。`);
  if(h!==clean(t.con)){t.con=v?h:'';t.cAt=now();t.cBy=me();log(b,`議題「${t.name}」更新結論`,t);save();kbToast('已儲存結論')}T.edit=false;T.cd=null;concl(t,b)}
const fileBtn=(f,b)=>`<div class="kb-res is-static ds-doc"><span class="${f.type==='file'?'file-thumb':'kb-sys'}">${f.type==='file'?E(f.file.split('.').pop().toUpperCase().slice(0,4)):'↗'}</span><span><b>${E(f.name)}</b><small>${E(f.type==='file'?f.file+'・'+f.size:f.sys)}${f.pin?'・已在文件彙整':''}</small></span><div class="ds-dact"><button type="button" class="kb-linkbtn" data-fopen="${f.id}">${f.type==='file'?'查看檔案':'開啟連結'}</button>${can(b)&&!f.pin?`<i></i><button type="button" class="kb-linkbtn" data-fpin="${f.id}">加入文件彙整</button>`:''}${canDel(f,b)?`<i></i><button type="button" class="kb-linkbtn is-danger" data-fdel="${f.id}">移除</button>`:''}</div></div>`;
function thread(t,b){const all=posts(t),one=(p,s)=>`<div class="ds-post${s?' is-sub':''}" id="${p.id}"><div class="ds-phead"><b>${E(who(p.by))}</b>${people(b).includes(p.by)?'':'<small class="ds-out">非成員</small>'}<small>${p.at}${p.edited&&!p.gone?'（已編輯）':''}</small></div>${p.gone?'<p class="ds-gone">此則內容已由本人刪除。</p>':T.ed===p.id?`<div class="ds-edit"><textarea class="control" id="edt" rows="4" maxlength="2000" aria-label="編輯留言">${E(T.et==null?p.text:T.et)}</textarea><div><button class="btn" type="button" data-eno>取消</button><button class="btn primary" type="button" data-eok>儲存</button></div></div>`:`<p>${rich(p.text,b)}</p>${D.files.filter(f=>f.post===p.id).map(f=>fileBtn(f,b)).join('')}<div class="ds-pact">${live(b)?`<button type="button" class="kb-linkbtn" data-re="${p.id}">回覆</button>${p.by===me()?`<button type="button" class="kb-linkbtn" data-ed="${p.id}">編輯</button><button type="button" class="kb-linkbtn is-danger" data-del="${p.id}">刪除</button>`:''}`:''}</div>`}</div>`;
  $('#thread').innerHTML=`<h2><span>討論 ${all.filter(p=>!p.gone).length}</span></h2>${all.length?`<ul class="ds-thread">${all.filter(p=>!p.reply).map(p=>{const r=all.filter(x=>x.reply===p.id);return`<li class="ds-thr">${one(p)}${r.length?`<div class="ds-replies"><small>回覆 ${r.length}</small>${r.map(x=>one(x,1)).join('')}</div>`:''}</li>`}).join('')}</ul>`:none('還沒有人留言。')}`;const x=$('#edt');if(x)x.oninput=()=>T.et=x.value}
/* 回覆時自動帶入 @對方；換回覆對象時只換系統帶入的那一個 */
const dropAt=()=>{const x=$('#tx');if(T.rw&&x.value.startsWith('@'+T.rw+' '))x.value=x.value.slice(T.rw.length+2);T.draft=x.value};
function reWho(p,t,b){dropAt();T.rw=p.by!==me()&&reach(b).includes(p.by)?nm(p.by):'';const x=$('#tx');if(T.rw)x.value='@'+T.rw+' '+x.value;T.draft=x.value;$('#re').hidden=false;$('#re').firstChild.textContent=`回覆 ${nm(p.by)}${T.rw?'，會通知他':''}`;$('#compose').scrollIntoView({block:'center'});x.focus();x.setSelectionRange(x.value.length,x.value.length)}
function compose(t,b){const tx=$('#tx'),menu=$('#atm'),pend=()=>$('#pend').innerHTML=T.pend.map((f,i)=>`<span class="kb-chip">${E(f.name)}<button type="button" data-pd="${i}" aria-label="移除 ${E(f.name)}">×</button></span>`).join('');T.re='';T.rw='';pend();
  $('#pend').onclick=e=>{const x=e.target.closest('[data-pd]');if(x){T.pend.splice(+x.dataset.pd,1);pend()}};
  const show=()=>{const k=(tx.value.slice(0,tx.selectionStart).match(/@([^\s@]*)$/)||[])[1],r=k===undefined?[]:reach(b).filter(c=>c!==me()&&who(c).toLowerCase().includes(k.toLowerCase())).slice(0,6);menu.hidden=!r.length;menu.innerHTML=r.map(c=>`<button class="mgr-item" type="button" role="option" data-c="${c}">${E(who(c))}</button>`).join('')};
  tx.oninput=()=>{T.draft=tx.value;show()};tx.onblur=()=>setTimeout(()=>menu.hidden=true,150);tx.onkeydown=e=>{if(e.key==='Escape')menu.hidden=true};menu.onmousedown=e=>e.preventDefault();
  menu.onclick=e=>{const c=e.target.closest('[data-c]');if(!c)return;const i=tx.selectionStart,a=tx.value.slice(0,i).replace(/@[^\s@]*$/,'@'+nm(c.dataset.c)+' ');tx.value=a+tx.value.slice(i);T.draft=tx.value;tx.focus();tx.setSelectionRange(a.length,a.length);menu.hidden=true};
  $('[data-at0]').onclick=()=>{tx.focus();const i=tx.selectionStart;tx.value=tx.value.slice(0,i)+'@'+tx.value.slice(i);tx.setSelectionRange(i+1,i+1);T.draft=tx.value;show()};
  const add=l=>{T.pend.push(...l);pend()};
  $('[data-file]').onclick=()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.onchange=()=>{const a=[...i.files],ok=a.filter(f=>f.size<=MAX*1048576),big=a.filter(f=>f.size>MAX*1048576);if(big.length)stop(`單一檔案最大 ${MAX} MB，以下檔案未加入：${big.map(f=>f.name).join('、')}`);if(!ok.length)return;
    kbDialog({title:'加入檔案',ok:'加入',wide:true,body:`<div class="kb-form">${ok.map((f,n)=>`<div class="kb-f"><label for="fn${n}">文件名稱</label><input class="control" id="fn${n}" maxlength="50" value="${E(f.name.replace(/\.[^.]+$/,'').slice(0,50))}"><small class="kb-help">檔案：${E(f.name)}</small></div>`).join('')}</div>`,onOk(m,err){const v=ok.map((f,n)=>m.querySelector('#fn'+n).value.trim());if(v.some(x=>!x)){err('請填寫文件名稱。');return false}add(ok.map((f,n)=>({type:'file',name:v[n],file:f.name,size:sizeOf(f)})))}})};i.click()};
  $('[data-link]').onclick=()=>kbDialog({title:'加入連結',ok:'加入',body:`<div class="kb-form"><div class="kb-f"><label for="ln">文件名稱</label><input class="control" id="ln" maxlength="50"></div><div class="kb-f"><label for="ls2">來源</label><select class="control" id="ls2">${['Google Docs','Google Sheets','GitHub','Figma','其他'].map(s=>`<option>${s}</option>`).join('')}</select></div><div class="kb-f"><label for="lu">網址</label><input class="control" id="lu" placeholder="https://"></div></div>`,onOk(m,err){const name=m.querySelector('#ln').value.trim(),url=m.querySelector('#lu').value.trim();if(!name){err('請填寫文件名稱。');return false}if(!okUrl(url)){err('請填寫正確網址。');return false}add([{type:'link',name,url,sys:m.querySelector('#ls2').value}])}});
  $('#compose').onsubmit=e=>{e.preventDefault();const v=tx.value.trim();if(!v&&!T.pend.length)return stop('請輸入內容，或加入檔案、連結。');const id=nid('P');D.posts.push({id,topic:t.id,by:me(),at:now(),text:v,reply:T.re||undefined});T.pend.forEach(f=>D.files.push({id:nid('F'),board:b.id,topic:t.id,post:id,by:me(),at:now(),...f}));const ed=T.edit;T.pend=[];T.draft='';save();if(ed){tx.value='';pend();T.re=T.rw='';$('#re').hidden=true;thread(t,b)}else topicView(t,b);document.getElementById(id).scrollIntoView({block:'center'});kbToast('已送出'+mailed(at(v,b)))}}

/* ---------- 切換畫面 ---------- */
let last='';
function render(){document.querySelectorAll('.kb-modal').forEach(m=>m.remove());const h=location.hash.slice(1)||'list',i=h.indexOf('-'),k=i<0?h:h.slice(0,i),id=i<0?'':h.slice(i+1);$('#app').onclick=null;
  if(h!==last){T.edit=false;T.cd=null;T.ed='';T.et=null;window.scrollTo(0,0)}last=h;let t,b;
  if(k==='b'||k==='new'||k==='set'||k==='files'){b=board(id);if(!b||!canSee(b))return denied();return k==='b'?boardView(b):k==='files'?filesView(b):k==='new'?topicForm(b):boardForm(b)}
  if(k==='t'||k==='edit'||k==='reply'){t=topic(id);b=t&&board(t.board);if(!b||!canSee(b))return denied();return k==='edit'?topicForm(b,t):topicView(t,b,k==='reply')}
  if(k==='newboard')return boardForm();list()}
const user=()=>{const x=$('.eip-app-profile-trigger');if(x)x.firstChild.textContent='Hi '+who(me())+' '};
$('#v2Role').innerHTML=ROLES.map(r=>`<option value="${r.id}"${r===role?' selected':''}>${r.label}</option>`).join('');
$('#v2Role').onchange=e=>{T={};role=ROLES.find(r=>r.id===e.target.value);kbStore.set(RKEY,role.id);T={};user();last='';render()};
$('#v2Reset').onclick=()=>{D=copy(SEED);kbStore.del(KEY);T={};last='';render();kbToast('已還原範例資料')};
const dirty=()=>(T.edit&&T.cd!=null)||(T.ed&&T.et!=null)||!!(T.draft||'').trim()||!!(T.pend||[]).length;
window.addEventListener('hashchange',()=>{const to=location.hash.slice(1);if(to===last)return;if(!dirty())return render();
  window.history.replaceState(null,'','#'+last);kbDialog({title:'內容還沒送出',ok:'離開',cancel:'留在這裡',body:'<p>留言或結論還沒儲存，離開後不會保留。確定要離開嗎？</p>',onOk(){T={};setTimeout(()=>go(to),0)}})});
/* 留言打到一半離開時提醒 */
window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=''}});
document.addEventListener('mousedown',e=>{if(e.target.closest('#con .editor-toolbar'))e.preventDefault()});
user();render();
})();
