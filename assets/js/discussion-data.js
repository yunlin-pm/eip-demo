/* 協作討論 Demo 共用資料與規則（pages/discussion/）。人員、選人欄位、視窗、提示沿用 knowledge-data.js，須先載入；本檔須在 eip-layout.js 之前載入（畫面身分會改變標題列的登入者）。
   主板、議題、討論、文件與人員授權皆為提案示意，並非實際決議。
   權限規則：1) 主板只有成員看得到；主板管理者一定是成員。2) 成員可發起議題、回覆、加文件；主板、關鍵事項、重要文件標記由主板管理者維護。
             3) 「全部主板－閱覽」可看全部、不能回覆；「全部主板－回應」可看全部、可回覆，但不會變成成員，也沒有管理權限。4) 結案、封存的主板只能看；封存的主板不列在列表，須以狀態條件查詢。
   主板可由任何具「新增主板」系統權限的人新增（系統權限群組管理的權限矩陣）。
   Demo 無後端：異動暫存在瀏覽器分頁（sessionStorage），關閉分頁或按「還原範例資料」即恢復。 */
const DS_ROLES=[
  {id:'member',label:'參與成員',code:'T021'},
  {id:'manager',label:'主板管理者',code:'T038',create:true},
  {id:'viewall',label:'全部主板－閱覽',code:'B201',all:'view'},
  {id:'replyall',label:'全部主板－回應',code:'B211',all:'reply'}
];
const DS_CATS=['企業營運','專案協作','一般交流'],DS_BSTATUS=['進行中','暫停','結案','封存'],DS_TSTATUS=['待處理','進行中','待決策','已完成','暫緩'],DS_KSTATUS=['待決策','已決策'];
const DS_SYS=['Google Docs','Google Sheets','GitHub','Figma','其他'];
const DS_TODAY='2026-12-24',DS_KEY='eipDsDemo4',DS_ROLE_KEY='eipDsRole',DS_MAX=20;
const DS_SEED={
  boards:[
    {id:'B1',name:'日本關稅調整因應',cat:'企業營運',status:'進行中',bg:'日本進口小額免稅規定可能調整，代購與代標的報價、報關與客服說明都會受影響。',goal:'新規定實施前，完成關稅計算、報關欄位與客服說明的調整。',managers:['T038'],members:['T021','T046','A008','B136'],plan:{name:'關稅調整專案時程',url:'https://example.com/'},created:'2026-12-01'},
    {id:'B2',name:'EIP 第二階段規劃',cat:'專案協作',status:'進行中',bg:'第一階段上線後，各單位陸續提出新需求，需要排定優先順序。',goal:'確認第二階段的功能範圍與上線順序。',managers:['T038','T037'],members:['T046','T021'],plan:null,created:'2026-11-20'},
    {id:'B3',name:'春節出貨與客服安排',cat:'企業營運',status:'進行中',bg:'台灣春節連假期間，日本倉照常作業，台灣端的配送與客服人力需要事先安排。',goal:'1 月中前確認出貨截止日與客服輪值。',managers:['T046'],members:['T021','T038'],plan:null,created:'2026-12-10'},
    {id:'B4',name:'辦公室環境改善建議',cat:'一般交流',status:'進行中',bg:'收集同仁對休息區與會議室的建議。',goal:'每季整理一次可行的項目。',managers:['A008'],members:['T021','T046'],plan:null,created:'2026-10-15'},
    {id:'B5',name:'倉庫搬遷評估',cat:'企業營運',status:'進行中',bg:'現有倉庫租約將到期，評估續租或搬遷。',goal:'提出續租與搬遷的成本比較。',managers:['B136'],members:['A008'],plan:null,created:'2026-12-05'},
    {id:'B6',name:'系統權限盤點',cat:'專案協作',status:'結案',bg:'盤點各系統帳號與權限，清除離職與轉調人員的帳號。',goal:'完成第一次全面盤點，並訂出定期盤點方式。',managers:['T038'],members:['T021','T037'],plan:null,created:'2026-09-08'},
    {id:'B7',name:'2025 年終活動籌備',cat:'一般交流',status:'封存',bg:'2025 年終活動的場地、節目與預算討論。',goal:'活動順利完成。',managers:['T038'],members:['T021','T046'],plan:null,created:'2025-10-01'}
  ],
  topics:[
    {id:'T101',board:'B1',name:'關稅計算方式',bg:'比較自行維護稅率表與採用外部試算服務，兩者的準確度、費用與維護人力。',owner:'T046',status:'待決策',due:'2026-12-30',conclusion:'<h3>目前結論</h3><p>傾向採用<b>外部試算服務</b>，12/30 會議決定。</p><table><thead><tr><th>比較項目</th><th>外部試算服務</th><th>自行維護稅率表</th></tr></thead><tbody><tr><td>稅率更新</td><td>自動</td><td>人工</td></tr><tr><td>費用</td><td>每筆查詢收費</td><td>沒有查詢費</td></tr><tr><td>開發時間</td><td>約 3 週</td><td>約 2 週</td></tr></tbody></table><h3>原因</h3><ul><li>報價與實際收取的金額要一致，避免會員要求退差額。</li><li>自行維護時，每次稅率調整都要再安排人力。</li></ul><h3>待確認</h3><ul><li>一年的查詢費用是否在預算內。</li></ul>',cAt:'2026/12/22 15:20',cBy:'T046',old:[],by:'T038',created:'2026/12/02 10:20'},
    {id:'T102',board:'B1',name:'報關資料欄位調整',bg:'確認新規定需要增加哪些申報欄位，以及現有訂單資料能否帶出。',owner:'A008',status:'進行中',due:'2026-12-22',conclusion:'',old:[],by:'T038',created:'2026/12/03 09:30'},
    {id:'T103',board:'B1',name:'會員端關稅說明文字',bg:'報價頁與常見問題需要說明關稅由誰負擔、何時收取。',owner:'T021',status:'進行中',due:'2027-01-08',conclusion:'',old:[],by:'T046',created:'2026/12/08 14:05'},
    {id:'T104',board:'B1',name:'受影響的商品類別',bg:'整理哪些商品類別受影響最大。',owner:'T046',status:'已完成',due:'2026-12-15',conclusion:'服飾、美妝與玩具三類受影響最大，優先調整這三類的報價說明；其他類別沿用一般說明。',cAt:'2026/12/15 10:58',cBy:'T046',old:[],by:'T038',created:'2026/12/02 10:35'},
    {id:'T105',board:'B1',name:'已下單未出貨的處理原則',bg:'新規定實施當天，已下單但尚未出貨的訂單要適用哪一個規定。',owner:'T038',status:'待處理',due:'',conclusion:'',old:[],by:'T021',created:'2026/12/18 16:40'},
    {id:'T201',board:'B2',name:'第二階段功能範圍',bg:'從各單位提出的需求中，選出第二階段要做的功能。',owner:'T038',status:'待決策',due:'2026-12-31',conclusion:'',old:[],by:'T038',created:'2026/11/21 11:00'},
    {id:'T202',board:'B2',name:'手機版使用情況',bg:'了解同仁用手機填單與簽核時遇到的問題。',owner:'T021',status:'進行中',due:'2027-01-15',conclusion:'',old:[],by:'T038',created:'2026/11/25 15:20'},
    {id:'T301',board:'B3',name:'最後出貨日與公告時間',bg:'與配送廠商確認春節前最後收件日，並決定會員公告時間。',owner:'T021',status:'進行中',due:'2026-12-28',conclusion:'',old:[],by:'T046',created:'2026/12/10 10:10'},
    {id:'T302',board:'B3',name:'連假客服輪值',bg:'連假期間客服人力與輪值方式。',owner:'T046',status:'待處理',due:'2027-01-10',conclusion:'',old:[],by:'T046',created:'2026/12/10 10:18'},
    {id:'T401',board:'B4',name:'休息區飲水機',bg:'下午常需要排隊，是否增加一台。',owner:'A008',status:'暫緩',due:'',conclusion:'',old:[],by:'T021',created:'2026/11/05 13:30'},
    {id:'T501',board:'B5',name:'續租條件',bg:'房東提出的續租條件與可議空間。',owner:'B136',status:'進行中',due:'2027-01-20',conclusion:'',old:[],by:'B136',created:'2026/12/05 09:15'},
    {id:'T601',board:'B6',name:'盤點範圍與方式',bg:'要盤點哪些系統，由誰確認。',owner:'T038',status:'已完成',due:'2026-10-30',conclusion:'以各系統管理者匯出的帳號清單為準，由部門主管逐一確認；之後每半年盤點一次。',cAt:'2026/10/28 17:30',cBy:'T038',old:[],by:'T038',created:'2026/09/08 10:00'},
    {id:'T701',board:'B7',name:'場地選擇',bg:'比較三個場地的費用與容納人數。',owner:'T046',status:'已完成',due:'2025-11-15',conclusion:'選擇交通最方便的場地。',cAt:'2025/11/12 16:00',cBy:'T046',old:[],by:'T038',created:'2025/10/02 10:00'}
  ],
  posts:[
    {id:'P1',topic:'T101',by:'T046',at:'2026/12/09 11:12',text:'兩個方案的比較表整理好了，放在附件。\n外部試算服務的稅率會自動更新，但每筆查詢要收費；自行維護沒有查詢費，但稅率異動時要有人改。'},
    {id:'P2',topic:'T101',by:'A008',at:'2026/12/09 15:40',text:'技術上兩種都能做。外部服務串接大約要 3 週，自行維護大約 2 週，但之後每次稅率調整都要再安排人力。',reply:'P1'},
    {id:'P3',topic:'T101',by:'T021',at:'2026/12/11 09:25',text:'客服這邊最在意的是報價跟實際收取的金額要一致。去年有幾件因為稅率沒更新，會員要求退差額。'},
    {id:'P4',topic:'T101',by:'T038',at:'2026/12/18 17:05',text:'討論到目前，傾向採用外部試算服務。@示範員工E 請補上一年的查詢費估算，12/30 會議決定。'},
    {id:'P5',topic:'T101',by:'T046',at:'2026/12/22 10:30',text:'已補在比較表第二頁，以目前訂單量估算。',reply:'P4'},
    {id:'P6',topic:'T102',by:'A008',at:'2026/12/16 14:20',text:'欄位清單整理如附件，其中「材質」目前訂單沒有這個資料，需要討論從哪裡取得。'},
    {id:'P7',topic:'T102',by:'T046',at:'2026/12/17 10:02',text:'可以先從商品頁擷取，抓不到的由倉庫收貨時補。',reply:'P6'},
    {id:'P8',topic:'T103',by:'T021',at:'2026/12/21 16:45',text:'第一版說明文字寫好了，請大家幫忙看有沒有不容易懂的地方。'},
    {id:'P9',topic:'T104',by:'T046',at:'2026/12/12 11:30',text:'依近半年訂單整理，前三名是服飾、美妝、玩具。'},
    {id:'P10',topic:'T201',by:'T038',at:'2026/12/17 13:30',text:'各單位需求已彙整，請先看過文件，下次會議排優先順序。'},
    {id:'P11',topic:'T201',by:'T046',at:'2026/12/19 09:50',text:'營運這邊最希望先有知識庫，新人問的問題大多重複。'},
    {id:'P12',topic:'T202',by:'T021',at:'2026/12/15 18:10',text:'手機上傳附件時，看不出來有沒有上傳成功。'},
    {id:'P13',topic:'T301',by:'T021',at:'2026/12/23 10:15',text:'配送廠商回覆，春節前最後收件日暫定 2/3，下週會給正式通知。'},
    {id:'P14',topic:'T401',by:'A008',at:'2026/11/12 10:00',text:'明年度預算確定後再評估，先暫緩。'},
    {id:'P15',topic:'T501',by:'B136',at:'2026/12/20 11:20',text:'房東同意租金不調整，但希望一次簽三年。'},
    {id:'P16',topic:'T601',by:'T037',at:'2026/10/20 14:00',text:'各系統帳號清單已收齊。'}
  ],
  keys:[
    {id:'K1',board:'B1',topic:'T101',name:'關稅計算採用外部試算服務或自行維護稅率表',status:'待決策',date:'2026-12-18',by:'T038'},
    {id:'K2',board:'B1',topic:'T104',name:'優先調整服飾、美妝、玩具三類的報價說明',status:'已決策',date:'2026-12-15',by:'T038'},
    {id:'K3',board:'B1',topic:'T103',name:'關稅於結帳時預收，多退少補',status:'已決策',date:'2026-12-21',by:'T038',logged:true},
    {id:'K5',board:'B2',topic:'T201',name:'第二階段先做哪三項功能',status:'待決策',date:'2026-12-17',by:'T038'},
    {id:'K6',board:'B3',topic:'T301',name:'會員公告於最後收件日前 14 天發布',status:'已決策',date:'2026-12-16',by:'T046'},
    {id:'K7',board:'B5',topic:'T501',name:'是否接受一次簽三年',status:'待決策',date:'2026-12-20',by:'B136'},
    {id:'K8',board:'B6',topic:'T601',name:'每半年盤點一次系統帳號',status:'已決策',date:'2026-10-28',by:'T038'}
  ],
  docs:[
    {id:'D1',board:'B1',type:'file',name:'日本關稅調整重點整理',file:'日本關稅調整重點整理.pdf',size:'1.2 MB',by:'T038',at:'2026/12/01 10:05',star:true},
    {id:'D2',board:'B1',topic:'T101',post:'P1',type:'file',name:'關稅計算方案比較表',file:'關稅計算方案比較表.xlsx',size:'86 KB',by:'T046',at:'2026/12/09 11:12',star:true},
    {id:'D3',board:'B1',topic:'T102',post:'P6',type:'link',sys:'Google Sheets',name:'報關欄位對照表',url:'https://example.com/',by:'A008',at:'2026/12/16 14:20'},
    {id:'D4',board:'B1',topic:'T103',post:'P8',type:'link',sys:'Google Docs',name:'關稅說明文字第一版',url:'https://example.com/',by:'T021',at:'2026/12/21 16:45'},
    {id:'D5',board:'B2',topic:'T201',post:'P10',type:'link',sys:'Google Docs',name:'各單位需求彙整',url:'https://example.com/',by:'T038',at:'2026/12/17 13:30',star:true},
    {id:'D6',board:'B3',type:'file',name:'去年春節出貨檢討',file:'去年春節出貨檢討.pptx',size:'3.4 MB',by:'T046',at:'2026/12/10 10:12'},
    {id:'D7',board:'B5',topic:'T501',post:'P15',type:'file',name:'倉庫續租條件',file:'倉庫續租條件.pdf',size:'540 KB',by:'B136',at:'2026/12/20 11:20',star:true}
  ],
  log:[
    {board:'B1',topic:'T101',at:'2026/12/22 15:20',who:'T046',what:'議題「關稅計算方式」更新結論'},
    {board:'B1',topic:'T101',at:'2026/12/18 17:08',who:'T038',what:'議題「關稅計算方式」狀態：進行中 → 待決策'},
    {board:'B1',topic:'T103',at:'2026/12/21 17:00',who:'T038',what:'關鍵事項內容：關稅於到貨後另外收取 → 關稅於結帳時預收，多退少補；日期：2026/12/10 → 2026/12/21'},
    {board:'B1',topic:'T103',at:'2026/12/10 18:00',who:'T038',what:'新增關鍵事項「關稅於到貨後另外收取」'},
    {board:'B1',topic:'T104',at:'2026/12/15 11:00',who:'T046',what:'議題「受影響的商品類別」狀態：進行中 → 已完成'},
    {board:'B1',at:'2026/12/08 14:00',who:'T038',what:'加入成員：示範員工H (A008)、示範員工B (B136)'},
    {board:'B1',at:'2026/12/01 10:00',who:'T038',what:'建立主板'},
    {board:'B2',at:'2026/11/20 10:00',who:'T038',what:'建立主板'},
    {board:'B3',at:'2026/12/10 10:00',who:'T046',what:'建立主板'},
    {board:'B4',at:'2026/10/15 10:00',who:'A008',what:'建立主板'},
    {board:'B5',at:'2026/12/05 09:00',who:'B136',what:'建立主板'},
    {board:'B6',at:'2026/11/02 16:00',who:'T038',what:'主板狀態：進行中 → 結案'},
    {board:'B6',at:'2026/09/08 09:50',who:'T038',what:'建立主板'},
    {board:'B7',at:'2026/01/12 10:00',who:'T038',what:'主板狀態：結案 → 封存'},
    {board:'B7',at:'2025/10/01 10:00',who:'T038',what:'建立主板'}
  ],
  favs:{T021:['B1'],T038:['B1'],B201:['B5'],B211:[]}
};
const ds=(function(){let d=null;try{d=JSON.parse(kbStore.get(DS_KEY)||'null')}catch(e){d=null}return d&&d.boards?d:JSON.parse(JSON.stringify(DS_SEED))})();
function dsSave(){kbStore.set(DS_KEY,JSON.stringify(ds))}
const dsRole=(function(){const q=new URLSearchParams(location.search).get('role'),r=DS_ROLES.find(x=>x.id===q)||DS_ROLES.find(x=>x.id===kbStore.get(DS_ROLE_KEY))||DS_ROLES[0];kbStore.set(DS_ROLE_KEY,r.id);return r})();
const dsMe=dsRole.code;document.body.dataset.eipUser=kbWho(dsMe);
const dsNow=()=>DS_TODAY.replaceAll('-','/')+' '+new Date().toTimeString().slice(0,5);
let dsSeq=0;const dsId=p=>p+Date.now()+(dsSeq++);
const dsGet=(k,id)=>ds[k].find(x=>x.id===id);
const dsBoard=id=>dsGet('boards',id),dsTopic=id=>dsGet('topics',id);
const dsTopics=b=>ds.topics.filter(t=>t.board===b),dsPosts=t=>ds.posts.filter(p=>p.topic===t);
/* 權限 */
const dsIsMgr=b=>b.managers.includes(dsMe),dsIsMember=b=>dsIsMgr(b)||b.members.includes(dsMe);
const dsPeople=b=>[...b.managers,...b.members];
const dsOpen=b=>b.status==='進行中'||b.status==='暫停';
const dsCanView=b=>!!b&&(dsIsMember(b)||!!dsRole.all);
const dsCanJoin=b=>dsOpen(b)&&dsIsMember(b);                              /* 發起議題、加文件 */
const dsCanReply=b=>dsOpen(b)&&(dsIsMember(b)||dsRole.all==='reply');     /* 回覆討論 */
const dsCanManage=b=>dsOpen(b)&&dsIsMgr(b);                               /* 關鍵事項、重要文件、移除 */
const dsCanTopic=(t,b)=>dsOpen(b)&&(dsIsMgr(b)||t.owner===dsMe||t.by===dsMe); /* 編輯議題、變更狀態 */
/* 狀態與日期 */
const dsDone=t=>t.status==='已完成';
const dsLate=t=>!!t.due&&t.due<DS_TODAY&&!dsDone(t)&&t.status!=='暫緩';
const DS_TONE={進行中:'go',暫停:'hold',結案:'done',封存:'off',待處理:'todo',待決策:'ask',已完成:'done',暫緩:'hold',已決策:'done'};
const dsTag=s=>`<span class="ds-st ${DS_TONE[s]}">${s}</span>`;
const dsDue=t=>t.due?`<span class="${dsLate(t)?'ds-late':''}">${kbDate(t.due)}${dsLate(t)?'（逾期）':''}</span>`:'—';
const dsWho=c=>(kbPerson(c)||{name:c}).name;
/* 歷程：手動寫入的異動，加上議題建立、回覆、文件、關鍵事項 */
function dsLog(board,what,topic){ds.log.push({board,topic,at:dsNow(),who:dsMe,what,n:ds.log.length})}
function dsHistory(b){const r=ds.log.filter(l=>l.board===b).map(l=>({...l}));
  dsTopics(b).forEach(t=>{r.push({topic:t.id,at:t.created,who:t.by,what:`新增議題「${t.name}」`});dsPosts(t.id).forEach(p=>r.push({topic:t.id,at:p.at,who:p.by,what:`在「${t.name}」${p.reply?'回覆':'留言'}`}))});
  ds.docs.filter(d=>d.board===b&&!d.post).forEach(d=>r.push({topic:d.topic,at:d.at,who:d.by,what:`新增文件「${d.name}」`}));
  ds.keys.filter(k=>k.board===b&&!k.logged).forEach(k=>r.push({topic:k.topic,at:kbDate(k.date)+' 18:00',who:k.by,what:`新增關鍵事項「${k.name}」`}));
  return r.sort((x,y)=>y.at.localeCompare(x.at)||(y.n||0)-(x.n||0))}
const dsUpdated=b=>(dsHistory(b)[0]||{at:''}).at;
const dsTopicUpdated=t=>[t.created,...dsPosts(t.id).map(p=>p.at),...ds.log.filter(l=>l.topic===t.id).map(l=>l.at)].sort().pop();
/* 收藏（關注） */
const dsIsFav=id=>(ds.favs[dsMe]||[]).includes(id);
function dsToggleFav(id){const f=ds.favs[dsMe]=ds.favs[dsMe]||[],i=f.indexOf(id);i<0?f.push(id):f.splice(i,1);dsSave()}
const dsStar=b=>`<button type="button" class="kb-star${dsIsFav(b.id)?' is-on':''}" data-fav="${b.id}" aria-pressed="${dsIsFav(b.id)}" aria-label="${dsIsFav(b.id)?'取消關注':'關注'}：${kbEsc(b.name)}">${dsIsFav(b.id)?'★':'☆'}</button>`;
/* 文件：來源＝主板、議題或某則討論 */
/* 文件：name＝使用者填寫的文件名稱；檔案另記 file（原始檔名）與 size，連結另記 sys（來源）與 url */
const dsDocIcon=d=>d.type==='file'?`<span class="file-thumb">${kbEsc((d.file.split('.').pop()||'').toUpperCase().slice(0,4))}</span>`:'<span class="kb-sys">↗</span>';
const dsDocBtn=d=>`<div class="kb-res is-static ds-doc">${dsDocIcon(d)}<span><b>${kbEsc(d.name)}</b><small>${d.type==='file'?`${kbEsc(d.file)}・${kbEsc(d.size)}`:`${kbEsc(d.sys)}・開啟時依原系統的權限`}</small></span><div class="ds-dact">${d.type==='file'?`<button type="button" class="kb-linkbtn" data-dview="${d.id}">查看檔案</button><i></i><button type="button" class="kb-linkbtn" data-ddown="${d.id}">下載檔案</button>`:`<button type="button" class="kb-linkbtn" data-dview="${d.id}">開啟連結</button>`}</div></div>`;
document.addEventListener('click',e=>{const v=e.target.closest('[data-dview]'),w=e.target.closest('[data-ddown]');if(!v&&!w)return;const d=dsGet('docs',v?v.dataset.dview:w.dataset.ddown);if(d)kbToast(w?`Demo：下載 ${d.file}`:d.type==='link'?`Demo：在新分頁開啟 ${d.sys}`:`Demo：在新分頁查看 ${d.file}`)});
/* Email 通知（示意）：I01 加入主板、I02 指派主責人、I03 @提及；不寄給自己與停用帳號 */
const dsMail=list=>{const n=[...new Set(list)].filter(c=>c!==dsMe&&(kbPerson(c)||{}).on).map(dsWho);return n.length?`，並寄 Email 通知 ${n.join('、')}（示意）`:''};
const dsAt=(text,b)=>dsPeople(b).filter(c=>text.includes('@'+dsWho(c)));
/* 選檔：單檔 20 MB，超過的不加入 */
function dsPickFiles(done){const i=document.createElement('input');i.type='file';i.multiple=true;i.onchange=()=>{const all=[...i.files],big=all.filter(f=>f.size>DS_MAX*1048576),fs=all.filter(f=>!big.includes(f)),warn=big.length?`<p class="kb-warn">單一檔案最大 ${DS_MAX} MB，以下檔案未加入：${big.map(f=>kbEsc(f.name)).join('、')}</p>`:'';
  if(!fs.length){if(big.length)kbDialog({title:'檔案太大',body:warn,ok:'知道了',cancel:''});return}
  const size=f=>f.size>1048576?(f.size/1048576).toFixed(1)+' MB':Math.max(1,Math.round(f.size/1024))+' KB';
  kbDialog({title:'加入檔案',ok:'加入',wide:true,body:`${warn}<div class="kb-form">${fs.map((f,n)=>`<div class="kb-f"><label for="fn${n}">文件名稱</label><input class="control" id="fn${n}" maxlength="50" value="${kbEsc(f.name.replace(/\.[^.]+$/,'').slice(0,50))}"><small class="kb-help">檔案：${kbEsc(f.name)}（${size(f)}）</small></div>`).join('')}</div><small class="kb-help">請改成別人一看就懂的名稱，例如「關稅計算方案比較表」。</small>`,
    onOpen(m){setTimeout(()=>{const x=m.querySelector('#fn0');x.focus();x.select()},0)},
    onOk(m,err){const v=fs.map((f,n)=>m.querySelector('#fn'+n).value.trim());if(v.some(x=>!x)){err('請填寫文件名稱。');return false}done(fs.map((f,n)=>({type:'file',name:v[n],file:f.name,size:size(f)})))}})};i.click()}
const dsLinkForm=d=>`<div class="kb-form"><div class="kb-f"><label for="lkName">文件名稱</label><input class="control" id="lkName" maxlength="50" value="${kbEsc(d?d.name:'')}" placeholder="請填寫別人一看就懂的名稱"></div>${d&&d.type==='file'?`<small class="kb-help">檔案：${kbEsc(d.file)}（${kbEsc(d.size)}）。如需更換檔案，請移除後重新加入。</small>`:`<div class="kb-f"><label for="lkSys">來源</label><select class="control" id="lkSys">${DS_SYS.map(s=>`<option${d&&d.sys===s?' selected':''}>${s}</option>`).join('')}</select></div><div class="kb-f"><label for="lkUrl">網址</label><input class="control" id="lkUrl" value="${kbEsc(d?d.url:'')}" placeholder="https://"></div>`}</div>${d&&d.type==='file'?'':'<small class="kb-help">EIP 只保存連結，開啟時仍依原系統的權限。</small>'}`;
function dsLinkRead(m,err,file){const name=m.querySelector('#lkName').value.trim();if(!name){err('請填寫文件名稱。');return null}if(file)return{name};const url=m.querySelector('#lkUrl').value.trim();if(!/^https?:\/\/\S+$/.test(url)){err('請填寫正確網址。');return null}return{name,sys:m.querySelector('#lkSys').value,url}}
function dsPickLink(done){kbDialog({title:'加入連結',ok:'加入',body:dsLinkForm(),onOk(m,err){const v=dsLinkRead(m,err);if(!v)return false;done([{type:'link',...v}])}})}
/* 編輯文件：改名稱；連結另可改來源與網址 */
function dsDocEdit(b,d,done){kbDialog({title:'編輯文件',ok:'儲存',body:dsLinkForm(d),onOk(m,err){const v=dsLinkRead(m,err,d.type==='file');if(!v)return false;const c=[];if(v.name!==d.name)c.push(`文件名稱：${d.name} → ${v.name}`);if(v.url&&(v.url!==d.url||v.sys!==d.sys))c.push(`修改文件「${v.name}」的連結`);
  if(c.length){Object.assign(d,v);dsLog(b.id,c.join('；'),d.topic);dsSave();kbToast('已儲存')}done()}})}
function dsAddDocs(list,o){list.forEach(f=>ds.docs.push({id:dsId('D'),by:dsMe,at:dsNow(),...o,...f}))}
/* 關鍵事項：新增、編輯、刪除（主板管理者）。決議改變時直接編輯，歷程記錄變更前後。topic 有值時固定來源議題 */
function dsKeyDialog(b,k,topic,done){const ts=dsTopics(b.id);
  const d=kbDialog({title:k?'編輯關鍵事項':'新增關鍵事項',ok:'儲存',wide:true,body:`<div class="kb-form"><div class="kb-f"><label for="kName">事項內容</label><textarea class="control" id="kName" rows="2" maxlength="100" placeholder="待確認的問題，或已確認的決議">${k?kbEsc(k.name):''}</textarea>${k?'<small class="kb-help">決議改變時直接修改即可，原本的內容會保留在歷程。</small>':''}</div>
    <div class="ds-two"><div class="kb-f"><label for="kSt">狀態</label><select class="control" id="kSt">${DS_KSTATUS.map(s=>`<option${k&&k.status===s?' selected':''}>${s}</option>`).join('')}</select></div><div class="kb-f"><label for="kDate" id="kDateL">日期</label><input class="control" type="date" id="kDate" value="${k?k.date:DS_TODAY}"></div></div>
    <div class="kb-f"><label for="kTopic">來源議題</label><select class="control" id="kTopic"${topic?' disabled':''}><option value="">請選擇</option>${ts.map(t=>`<option value="${t.id}"${(k?k.topic:topic)===t.id?' selected':''}>${kbEsc(t.name)}</option>`).join('')}</select></div></div>`,
    onOpen(m){const s=m.querySelector('#kSt'),f=()=>{m.querySelector('#kDateL').textContent=s.value==='待決策'?'提出日期':'決議日期'};s.onchange=f;f();
      if(k){const x=document.createElement('button');x.type='button';x.className='btn danger ds-kdel';x.textContent='刪除';x.onclick=()=>{d.close();dsKeyDel(b,k,done)};m.querySelector('.decision-actions').prepend(x)}},
    onOk(m,err){const v={name:m.querySelector('#kName').value.trim(),status:m.querySelector('#kSt').value,date:m.querySelector('#kDate').value,topic:m.querySelector('#kTopic').value};
      if(!v.name){err('請填寫事項內容。');return false}if(!v.date){err('請選擇日期。');return false}if(!v.topic){err('請選擇來源議題。');return false}
      if(k){const c=[];if(k.name!==v.name)c.push(`內容：${k.name} → ${v.name}`);if(k.status!==v.status)c.push(`狀態：${k.status} → ${v.status}`);if(k.date!==v.date)c.push(`日期：${kbDate(k.date)} → ${kbDate(v.date)}`);if(k.topic!==v.topic)c.push(`來源議題：${dsTopic(k.topic).name} → ${dsTopic(v.topic).name}`);
        if(c.length)dsKeyLogNew(k);if(c.length)dsLog(b.id,(k.name!==v.name?'關鍵事項':`關鍵事項「${v.name}」`)+c.join('；'),v.topic);Object.assign(k,v)}
      else{ds.keys.push({id:dsId('K'),board:b.id,by:dsMe,logged:true,...v});dsLog(b.id,`新增關鍵事項「${v.name}」`,v.topic)}
      dsSave();kbToast('已儲存關鍵事項');done()}})}
/* 範例事項異動前，先把「新增」記成當時的內容 */
function dsKeyLogNew(k){if(k.logged)return;k.logged=true;ds.log.push({board:k.board,topic:k.topic,at:kbDate(k.date)+' 18:00',who:k.by,what:`新增關鍵事項「${k.name}」`,n:0})}
/* Demo 直接移除；正式系統為狀態刪除，保留資料供追查 */
function dsKeyDel(b,k,done){kbDialog({title:'刪除關鍵事項',ok:'刪除',body:`<p>確定要刪除「${kbEsc(k.name)}」嗎？歷程會留下刪除紀錄。</p><p>刪除適合打錯或重複新增的情況。如果是決定改變了，請改用「編輯」，才查得到原本的內容。</p>`,
  onOk(){ds.keys=ds.keys.filter(x=>x!==k);dsKeyLogNew(k);dsLog(b.id,`刪除關鍵事項「${k.name}」`,k.topic);dsSave();kbToast('已刪除關鍵事項');done()}})}
const dsKeyRow=(k,o={})=>{const t=dsTopic(k.topic);return`<li><div>${o.noTag?'':dsTag(k.status)}<b>${kbEsc(k.name)}</b></div><small>${k.status==='待決策'?'提出':'決議'} ${kbDate(k.date)}${o.noTopic||!t?'':`　來源議題：<a href="topic.html?id=${t.id}">${kbEsc(t.name)}</a>`}　紀錄人：${kbEsc(dsWho(k.by))}${o.edit?` <button type="button" class="kb-linkbtn" data-kedit="${k.id}">編輯</button>`:''}</small></li>`};
/* 結論（HTML）：只保留標題、段落、粗體、斜體、清單、表格與 http(s) 連結，其餘格式與程式碼移除 */
function dsClean(html){const src=new DOMParser().parseFromString(String(html||''),'text/html').body,ok=['H3','P','BR','B','STRONG','I','EM','UL','OL','LI','TABLE','THEAD','TBODY','TR','TH','TD','A','DIV'],drop=['SCRIPT','STYLE','IFRAME','OBJECT','TEMPLATE','TITLE','META','LINK'];
  const walk=(from,to)=>from.childNodes.forEach(n=>{if(n.nodeType===3){to.append(n.textContent);return}if(n.nodeType!==1||drop.includes(n.tagName))return;
    const tag=/^H[1-6]$/.test(n.tagName)?'H3':n.tagName;if(!ok.includes(tag)){walk(n,to);return}
    const e=document.createElement(tag);if(tag==='A'){const h=n.getAttribute('href')||'';if(!/^https?:\/\//i.test(h)){walk(n,to);return}e.href=h;e.target='_blank';e.rel='noopener'}walk(n,e);to.append(e)});
  const out=document.createElement('div');walk(src,out);return out.innerHTML}
const dsPlain=html=>new DOMParser().parseFromString(String(html||'').replace(/<\/(p|h3|li|td|th|tr|div)>|<br>/gi,'$& '),'text/html').body.textContent.replace(/\s+/g,' ').trim();
/* 內文：換行、網址、@人員 */
function dsText(t,b){let h=kbEsc(t).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener">${u}</a>`);dsPeople(b).map(dsWho).forEach(n=>{h=h.replaceAll('@'+n,`<span class="ds-at">@${n}</span>`)});return h.replaceAll('\n','<br>')}
const dsDenied=()=>'<section class="panel"><div class="kb-empty"><h2>無法查閱此主板</h2><p>這個主板不存在，或您不是主板成員。如需加入，請洽主板管理者。</p><a class="btn" href="list.html">返回協作討論</a></div></section>';
const dsStop=t=>kbDialog({title:'尚未完成',body:`<p>${kbEsc(t)}</p>`,ok:'知道了',cancel:''});
function dsInit(){const sel=document.getElementById('kbRole');sel.innerHTML=DS_ROLES.map(r=>`<option value="${r.id}"${r.id===dsRole.id?' selected':''}>${r.label}</option>`).join('');
  sel.onchange=()=>{kbStore.set(DS_ROLE_KEY,sel.value);const u=new URL(location.href);u.searchParams.delete('role');location.href=u.href};
  document.getElementById('kbReset').onclick=()=>{kbStore.del(DS_KEY);location.reload()};
  document.querySelectorAll('.eip-side-tree a[href$="knowledge-admin/list.html"]').forEach(a=>a.remove());
  const f=kbStore.get('eipKbFlash');if(f){kbStore.del('eipKbFlash');kbToast(f)}}
