/* 系統權限「勾選矩陣」共用元件：系統權限群組管理（權限內容）與員工管理（系統權限）共用同一份
   功能目錄、群組權限範例資料與畫面，避免兩頁各自維護導致內容不一致。
   版面：L1 功能分類為藍色標題列，其下每個功能一列（左側只顯示名稱，不放勾選框），
   右側依功能提供可勾選的操作權限（查看編輯、可代他人申請）。
   catalog 內標示 locked 的操作＝「基本權限」：每家公司的「預設群組」（例如 CBS-EIP初始權限）建立時自動勾選這些操作（公司有開放該功能才有），之後可由權限管理者調整。
   系統權限一律由群組授予（員工管理每家公司必選一個群組，不再提供自訂），矩陣只列出該公司已開放的功能（資料見 company-feature-data.js）。 */
const PERM_ROOM_ACTIONS=[{key:'room-manage',label:'會議室管理'},{key:'booking-others',label:'取消他人預約',hint:'預約人預設僅可異動自己的預約；授予此權限可取消他人預約。'}];
const PERM_ACTIONS=[{key:'view',label:'查看編輯'},{key:'proxy',label:'可代他人申請'}];
// 執行管理權限：核准後負責執行的人（資訊表單：開通、設定、回報完成）。
// 「SRE 執行管理」「AI 工具執行管理」只有「資訊相關表單－所有表單」提供；固定排在「可代他人申請」之後的第三、四欄。
// 公司印鑑申請（印章保管者）不在此設勾選框：是否可看執行管理、回壓、收通知，改由簽核資格群組「CBS-印鑑保管組」的成員身分決定（2026-11-13）。
// hint＝名稱後的「i」圖示說明，滑鼠移上去（手機點選）顯示涵蓋的表單。勾選後可使用對應表單的「執行管理」頁籤、收到「等待執行」通知並回報執行完成。
const PERM_EXEC_ACTIONS=[
  {key:'sre-exec',label:'SRE 執行管理',hint:'涵蓋「雲端服務與資源申請、雲端權限申請、系統連線申請」執行功能'},
  {key:'ai-exec',label:'AI 工具執行管理',hint:'涵蓋「AI 工具使用申請」執行功能'}
];
// 第二個操作欄位預設是「可代他人申請」；功能若提供 member（僅可異動成員，例如簽核資格群組管理），則第二欄改放它。
const PERM_MEMBER_ACTION={key:'member',label:'僅可異動成員'};
// 「查詢」：只能查詢、不能編輯的唯讀操作（例如全部表單紀錄）。功能若提供 query，則第一欄放它（取代「查看編輯」）。
const PERM_QUERY_ACTION={key:'query',label:'查詢'};
// 「編輯」：與「查詢」成對使用（查詢＋編輯＝可進入頁面並維護資料）。功能若提供 edit，則第二欄放它（「僅可異動成員」「可代他人申請」順延到第三欄）；勾選「編輯」會一併勾選「查詢」，取消「查詢」會一併取消「編輯」。
const PERM_EDIT_ACTION={key:'edit',label:'編輯'};
// 「投稿直接發佈」：給老闆或特定高階主管，從總覽投稿時直接發佈、不需管理者處理。與「查詢」「編輯」各自獨立（不需後台權限也可勾選）；放在第三欄（與「可代他人申請」「僅可異動成員」同一欄位）。
const PERM_DIRECT_ACTION={key:'direct-publish',label:'投稿直接發佈'};
// 「查看全部案件」：合約審閱管理專用。「查看編輯」所有內部帳號預設具有（僅能新增、編輯自己的案件）；勾選「查看全部案件」可唯讀查詢所有人的案件，放在第二欄。
const PERM_VIEWALL_ACTION={key:'view-all',label:'查看全部案件'};
// 協作討論專用：「全部主板－回應」包含閱覽，勾選時一併勾選「全部主板－閱覽」，取消閱覽時一併取消回應。
const PERM_BOARD_ACTIONS=[{key:'board-create',label:'新增主板'},{key:'board-view',label:'全部主板－閱覽'},{key:'board-reply',label:'全部主板－回應'}];
// L1＝系統一級功能分類；funcs＝其下的功能列。層級、名稱、順序與左側選單一致（2026-12-07）：
// L1＝選單 L1，label＝選單 L2（單一 L2 且沒有 L3 的功能，直接就是該列名稱），sub＝選單 L3，顯示時以「－」連接，例如「行政相關表單－所有表單」。
// 表單類（行政／資訊相關表單）的操作權限（查看編輯、可代他人申請、執行管理）是以整類表單為單位授權，因此 L3 合併成一列「所有表單」。
// actions＝該功能提供的操作；locked＝所有內部帳號預設具有、不可取消的操作；soon＝選單上尚未開放的項目，只列名稱、不提供勾選；only＝只有該公司可開放、可授權的功能（集團共用設定，例如知識庫設定只在 CBS）；onlyActs＝該功能中只有某公司可授權的操作；labels＝該功能的操作改用其他顯示名稱（代碼與連動不變）。
const PERM_CATALOG=[
  {id:'overview',label:'總覽',funcs:[
    {id:'overview',label:'總覽',actions:['view'],locked:['view']}
  ]},
  {id:'forms',label:'表單申請／簽核',funcs:[
    {id:'forms-admin',label:'行政相關表單',sub:'所有表單',actions:['view','proxy'],locked:['view']},
    {id:'forms-info',label:'資訊相關表單',sub:'所有表單',actions:['view','proxy','sre-exec','ai-exec'],locked:['view']},
    {id:'forms-all-records',label:'全部表單紀錄',actions:['query'],locked:[]},
    {id:'contract-review',label:'合約審閱管理',actions:['view','view-all'],locked:['view'],hints:{'view-all':'可查詢所有人的合約審閱案件（唯讀）。未勾選者僅能新增、編輯自己負責或被指定審閱的案件。'}},
    {id:'delegate-admin',label:'代理人設定',sub:'人員代理設定',actions:['view'],locked:[]},
    {id:'delegate-mine',label:'代理人設定',sub:'我的代理人',actions:['view'],locked:['view']}
  ]},
  // 知識庫：勾選只代表能進入；看得到、能編輯哪些內容由各分類的設定決定（見《EIP_知識庫.md》3）。
  // 協作討論：勾選「查看編輯」只代表能進入；看得到哪些主板由主板成員決定（見《EIP_協作討論.md》3）。「全部主板」跨三家公司，只在 CBS 提供。
  {id:'collab',label:'知識與協作',funcs:[
    {id:'discussion',label:'協作討論',actions:['view','board-create','board-view','board-reply'],locked:['view'],onlyActs:{'board-view':'CBS','board-reply':'CBS'},hints:{'view':'可進入協作討論。看得到哪些主板，由各主板的成員名單決定。','board-create':'可新增主板，並成為該主板的管理者。適合主管、專案負責人。','board-view':'不必加入即可查看三家公司的所有主板，不能回覆。','board-reply':'可查看所有主板並回覆討論；不會因此成為成員，也沒有管理權限。'}},
    {id:'knowledge',label:'知識庫',actions:['view'],locked:['view'],hints:{'view':'可進入知識庫。看得到、可編輯哪些內容，由各分類的閱覽範圍與內容維護者決定。'}}
  ]},
  {id:'specialist',label:'專員作業',funcs:[
    {id:'yahoo-api',label:'Yahoo API 帳號管理',actions:['query','edit'],locked:[]}
  ]},
  {id:'it-ops',label:'資訊作業',funcs:[
    {id:'cloud-admin',label:'系統資源管理',sub:'雲端服務與資源管理',actions:['query','edit'],locked:[]},
    {id:'ai-accounts',label:'AI工具帳號管理',actions:['query','edit'],locked:[]}
  ]},
  {id:'finance',label:'財務作業',funcs:[
    {id:'vendor',label:'廠商匯款資料',actions:['query','edit'],locked:[]},
    {id:'payroll',label:'員工帳戶資料',actions:['query','edit'],locked:[]},
    {id:'vq-ledger',label:'虛擬信用卡帳務明細',actions:['query','edit'],locked:[]}
  ]},
  {id:'biz-ops',label:'企業營運管理',funcs:[
    {id:'vc-company-doc',label:'公司虛擬信用卡管理（單據版）',actions:['query','edit'],locked:[]},
    {id:'vc-company-quota',label:'公司虛擬信用卡管理（額度版）',actions:['query','edit'],locked:[]}
  ]},
  {id:'announcement',label:'企業資訊管理',funcs:[
    {id:'announcements',label:'公告管理',actions:['query','edit'],locked:[]},
    {id:'company-timeline',label:'公司大事紀',actions:['query','edit'],locked:[]},
    {id:'recent-ops',label:'近期營運動態',actions:['query','edit','direct-publish'],locked:[],hints:{'direct-publish':'從總覽投稿近期營運動態時直接發佈，不需管理者處理；適用老闆或特定高階主管'}},
    {id:'industry-news',label:'產業動態管理',actions:['query','edit','direct-publish'],locked:[],hints:{'direct-publish':'從總覽投稿產業動態時直接發佈，不需管理者處理；適用老闆或特定高階主管'}},
    {id:'employee-activity',label:'員工活動紀錄',actions:['query','edit','direct-publish'],locked:[],hints:{'direct-publish':'從總覽投稿 Bibian 生活誌時直接發佈，不需管理者處理；適用老闆或特定高階主管'}},
    {id:'knowledge-admin',label:'知識庫設定',only:'CBS',actions:['query','edit'],locked:[],labels:{'edit':'管理第一層分類'},hints:{'edit':'可維護三家公司共用的第一層分類並指派分類管理者；不包含知識內容的閱覽與編輯。分類管理者不用在這裡勾選，請到「知識庫設定」指派。'}}
  ]},
  {id:'organization',label:'組織員工管理',funcs:[
    {id:'organization',label:'組織管理',actions:['query','edit'],locked:[]},
    {id:'employees',label:'員工管理',actions:['query','edit'],locked:[]},
    {id:'permission-groups',label:'系統權限群組管理',actions:['query','edit'],locked:[]},
    {id:'signoff-groups',label:'簽核資格群組管理',actions:['query','edit','member'],locked:[]},
    {id:'company-features',label:'公司功能開放管理',actions:['query','edit'],locked:[],hints:{'edit':'決定各公司開放哪些功能；公司沒開放的功能，該公司的系統權限群組矩陣不會出現。建議只授權給系統管理員。'}}
  ]},
  {id:'personal',label:'個人專區',funcs:[
    {id:'personal-delegate',label:'我的簽核代理人',actions:['view'],locked:['view']},
    {id:'personal-card-doc',label:'我的虛擬卡（單據版）',actions:['view'],locked:['view']},
    {id:'personal-card-quota',label:'我的虛擬卡（額度版）',actions:['view'],locked:['view']},
    {id:'personal-submissions',label:'我的投稿',actions:['view'],locked:['view']},
    {id:'meeting-room',label:'會議室預約',actions:['view','room-manage','booking-others'],locked:['view']},
    {id:'personal-profile',label:'個人資料維護',actions:['view'],locked:['view']}
  ]},
  // 暫存區：尚未歸入正式模組的功能，僅列幾項示意（不在選單上）；RD 若有未列在矩陣的功能，可先歸在此 L1 下，日後模組完成再移到對應 L1。
  {id:'temp',label:'非正式功能（暫存）',note:'示意用；RD 有未列到的功能可先歸在此處',funcs:[
    {id:'temp-approval-overview',label:'簽核總覽檢視',actions:['view'],locked:[]},
    {id:'temp-approval-log',label:'簽核紀錄檢視',actions:['view'],locked:[]},
    {id:'temp-fixed-assets',label:'固定資產管理',actions:['view'],locked:[]},
    {id:'temp-recurring-claims',label:'週期請款管理',actions:['view'],locked:[]},
    {id:'temp-audit-trail',label:'留痕檢視',actions:['view'],locked:[]}
  ]}
];
// 權限以「功能代碼|操作代碼」字串表示，例如 forms-admin|proxy。系統權限群組的實際內容見 permission-group-data.js。
// 某公司的「基本權限」＝該公司已開放功能中，標示 locked 的操作（原「所有內部帳號預設具有」的項目）；用於建立預設群組與新增群組的初始勾選。
function permBasicGrants(code){const out=[];PERM_CATALOG.forEach(l1=>l1.funcs.forEach(f=>{if(typeof companyFuncOpen==='function'&&companyFuncOpen(code,f.id))(f.locked||[]).forEach(a=>out.push(f.id+'|'+a))}));return out}
function permActionLabel(key){return ([...PERM_ACTIONS,PERM_QUERY_ACTION,PERM_EDIT_ACTION,PERM_MEMBER_ACTION,PERM_DIRECT_ACTION,PERM_VIEWALL_ACTION,...PERM_EXEC_ACTIONS,...PERM_ROOM_ACTIONS,...PERM_BOARD_ACTIONS].find(a=>a.key===key)||{}).label||key}
function permEscape(v){return String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function permIsLocked(f,key){return (f.locked||[]).includes(key)}
/* 繪製權限矩陣。
   container：放置矩陣的元素；grants：已授予的權限字串陣列；
   options.readonly：唯讀（勾選框停用）；options.onlyGranted：唯讀預覽時只列出已有授權的功能；
   options.company：公司代碼，只列出該公司已開放的功能；options.unlock：基本權限也可勾選／取消（群組內容頁、預覽用）。 */
function renderPermMatrix(container,grants,options){
  options=options||{};
  const granted=new Set(grants||[]);
  const readonly=!!options.readonly;
  const lockedOf=(f,a)=>!options.unlock&&permIsLocked(f,a);
  const isOn=(f,a)=>lockedOf(f,a)||granted.has(f.id+'|'+a);
  let html='';
  PERM_CATALOG.forEach(l1=>{
    const funcs=l1.funcs.filter(f=>(!options.company||companyFuncOpen(options.company,f.id))&&(!options.onlyGranted||f.actions.some(a=>isOn(f,a))));
    if(!funcs.length)return;
    html+=`<div class="pm-group" data-l1="${l1.id}"><div class="pm-band"><span>${permEscape(l1.label)}</span>${l1.note?`<small class="pm-bandnote">${permEscape(l1.note)}</small>`:''}</div>`;
    funcs.forEach(f=>{
      const name=`<span>${permEscape(f.sub?f.label+'－'+f.sub:f.label)}</span>`;
      html+=`<div class="pm-row${f.soon?' pm-soon':''}" data-fn="${f.id}"><div class="pm-fn">${name}</div><div class="pm-acts">${f.soon?'<span class="pm-soon-note">尚未開放（選單上為預留項目，規則待補）</span>':''}`;
      // 依序排列：查看編輯｜可代他人申請（或僅可異動成員、投稿直接發佈）｜SRE 執行管理｜AI 工具執行管理；功能沒有提供的操作直接略過，不留空欄。
      [f.id==='meeting-room'?{key:'view',label:'查詢編輯'}:f.actions.includes('query')?PERM_QUERY_ACTION:PERM_ACTIONS[0],PERM_EDIT_ACTION,f.actions.includes('view-all')?PERM_VIEWALL_ACTION:f.actions.includes('member')?PERM_MEMBER_ACTION:f.actions.includes('direct-publish')?PERM_DIRECT_ACTION:PERM_ACTIONS[1],...PERM_EXEC_ACTIONS,...PERM_ROOM_ACTIONS,...PERM_BOARD_ACTIONS].forEach(a=>{
        if(!f.actions.includes(a.key))return;
        const lim=f.onlyActs&&f.onlyActs[a.key];if(lim&&options.company&&options.company!==lim)return;
        const locked=lockedOf(f,a.key);
        const box=`<label class="pm-act${locked?' pm-locked':''}"${locked?' title="所有內部帳號預設具有，不可取消"':''}><input type="checkbox" data-pm-act="${f.id}|${a.key}"${locked?' data-pm-locked':''}${isOn(f,a.key)?' checked':''}${readonly||locked?' disabled':''}> <span>${(f.labels&&f.labels[a.key])||a.label}</span></label>`;
        const hint=(f.hints&&f.hints[a.key])||a.hint;
        if(!hint){html+=box;return}
        // 有說明的操作：名稱後加「i」圖示（在 label 外，點圖示不會誤勾選）。
        html+=`<span class="pm-cell">${box}<span class="pm-info" tabindex="0" role="img" aria-label="${permEscape(hint)}" data-tip="${permEscape(hint)}">i</span></span>`;
      });
      html+='</div></div>';
    });
    html+='</div>';
  });
  container.innerHTML=html||'<p class="pm-empty">尚未設定任何權限</p>';
  if(!container._pmLink){container._pmLink=true;container.addEventListener('change',e=>{
    const c=e.target.closest('[data-pm-act]');if(!c||c.disabled)return;
    const [fn,act]=c.dataset.pmAct.split('|'),row=c.closest('.pm-row');if(!row)return;
    const bv=row.querySelector('[data-pm-act="'+fn+'|board-view"]'),br=row.querySelector('[data-pm-act="'+fn+'|board-reply"]');
    if(bv&&br){if(act==='board-reply'&&c.checked)bv.checked=true;if(act==='board-view'&&!c.checked)br.checked=false}
    const q=row.querySelector('[data-pm-act="'+fn+'|query"]'),ed=row.querySelector('[data-pm-act="'+fn+'|edit"]');
    if(!q||!ed)return;
    if(act==='edit'&&c.checked)q.checked=true;
    if(act==='query'&&!c.checked)ed.checked=false;
  })}
  container.classList.add('pm');
  container.classList.toggle('pm-readonly',readonly);
}
function collectPermMatrix(container){return [...container.querySelectorAll('[data-pm-act]:checked')].filter(c=>!c.hasAttribute('data-pm-locked')).map(c=>c.dataset.pmAct)}
