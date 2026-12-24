/* 知識庫 Demo 共用資料與規則：知識庫（pages/knowledge/）與知識庫設定（pages/knowledge-admin/）共用。
   分類名稱、知識內容、人員權限皆為提案示意，並非正式制度。
   權限規則：1) 權限只設在分類，不做單篇設定；2) 第一層可指定公司／部門／人員；第二、三層預設與上層相同，或只限上層範圍內的指定人員；
             3) 要看得到某分類，必須同時符合它與所有上層分類的閱覽範圍；4) 分類管理者、內容維護者的權限往下層繼承，看得到自己管理或維護的分類，不必列入閱覽人員；內容維護者須在上層閱覽範圍內；
             5) 知識庫管理者不會自動取得各分類的閱覽與編輯權限。
   Demo 無後端：異動暫存在瀏覽器分頁（sessionStorage），關閉分頁或按「還原範例資料」即恢復。
   人員、部門取自員工管理（employee-data.js）與組織管理（department-data.js），須先載入；本檔須在 eip-layout.js 之前載入（畫面身分會改變標題列的登入者）。 */
const KB_MAX_LEVEL=3;
const KB_COMPANIES={CBS:'網家跨境服務股份有限公司',BBN:'比比昂株式會社',ASL:'空中補給股份有限公司'};
const kbCo=name=>Object.keys(KB_COMPANIES).find(c=>KB_COMPANIES[c]===name);
/* 部門：完整路徑含部門本身 */
const KB_DEPTS=departments.map(d=>({id:d.id,company:kbCo(d.company),name:d.name,upper:d.path,path:d.path==='—'?d.name:d.path+' / '+d.name,manager:d.manager}));
const kbDept=id=>KB_DEPTS.find(d=>d.id===id);
/* 人員：四位示範身分＋員工管理的帳號＋組織管理的部門主管 */
const KB_PEOPLE=(function(){
  const out=[{code:'T038',name:'示範員工D',on:true,depts:['26DEP0007']},{code:'T046',name:'示範員工E',on:true,depts:['26DEP0007']},{code:'T021',name:'示範員工F',on:true,depts:['26DEP0004']},{code:'A008',name:'示範員工H',on:true,depts:['26DEP0023']}];
  employees.forEach(e=>{if(!out.some(p=>p.code===e.code))out.push({code:e.code,name:e.name,on:e.status==='啟用',email:e.email,depts:e.orgs.map(o=>(KB_DEPTS.find(d=>d.company===kbCo(o.company)&&d.path===o.path)||{}).id).filter(Boolean)})});
  KB_DEPTS.forEach(d=>{const m=d.manager.match(/^(.*?)\s*\(([^)]+)\)$/);if(!m)return;const p=out.find(x=>x.code===m[2]);if(!p)out.push({code:m[2],name:m[1],on:true,depts:[d.id],mgr:true});else if(p.mgr)p.depts.push(d.id)});
  out.forEach(p=>{p.email=p.email||p.code.toLowerCase()+'@example.com';p.companies=[...new Set(p.depts.map(i=>kbDept(i).company))]});
  return out})();
const KB_ROLES=[
  {id:'viewer',label:'閱覽者',code:'T021'},
  {id:'editor',label:'內容維護者',code:'T046'},
  {id:'manager',label:'分類管理者',code:'T038'},
  {id:'admin',label:'知識庫管理者',code:'T037'}
];
const kbEsc=v=>String(v==null?'':v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const kbPerson=c=>KB_PEOPLE.find(p=>p.code===c);
const kbWho=c=>{const p=kbPerson(c);return p?`${p.name} (${p.code})`:c};
const kbStore={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};

/* scope：null＝繼承上層；{type:'company'|'dept'|'people',values:[]}。公司存代碼；部門存部門系統編號（含下層部門；結尾加「!」＝只限該部門）；人員存員編。沒有「全集團」選項，三家公司全勾即全部同仁。view：list／card／null（沿用上層） */
const KB_SEED_CATS=[
  {id:'C1',parent:null,name:'企業制度與行政',desc:'公司制度、行政流程與費用相關規定。',managers:['B136'],editors:[],scope:{type:'company',values:['CBS']},view:'list',on:true},
  {id:'C11',parent:'C1',name:'人事與出勤',desc:'',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C12',parent:'C1',name:'費用與請款',desc:'',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C13',parent:'C1',name:'主管專用',desc:'僅限指定人員閱覽。',managers:[],editors:[],scope:{type:'people',values:['B136','T038']},view:null,on:true},
  {id:'C2',parent:null,name:'營運與業務知識',desc:'商品判讀、倉儲包裝與客服應對等日常作業知識。',managers:['T038'],editors:['T046'],scope:{type:'company',values:['CBS','BBN','ASL']},view:'card',on:true},
  {id:'C21',parent:'C2',name:'商品判讀',desc:'以圖片對照協助判斷商品能否承運。',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C211',parent:'C21',name:'禁運商品',desc:'',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C212',parent:'C21',name:'限制商品',desc:'',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C22',parent:'C2',name:'倉儲包裝',desc:'',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C23',parent:'C2',name:'客服應對',desc:'',managers:[],editors:[],scope:null,view:'list',on:true},
  {id:'C3',parent:null,name:'產品與資訊系統',desc:'各系統的現行規格與設計文件。',managers:['T038'],editors:[],scope:{type:'company',values:['CBS','BBN','ASL']},view:'list',on:true},
  {id:'C31',parent:'C3',name:'EIP',desc:'企業資訊入口平台的現行規格。',managers:[],editors:['T046'],scope:null,view:null,on:true},
  {id:'C311',parent:'C31',name:'表單規格',desc:'',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C312',parent:'C31',name:'權限與組織規格',desc:'',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C32',parent:'C3',name:'代購系統',desc:'',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C4',parent:null,name:'操作指南',desc:'系統與工具的操作說明。',managers:['A008'],editors:[],scope:{type:'company',values:['CBS','BBN','ASL']},view:'card',on:true},
  {id:'C41',parent:'C4',name:'EIP 操作',desc:'',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C42',parent:'C4',name:'常用工具',desc:'',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C5',parent:null,name:'技術與經驗',desc:'技術筆記與事故檢討。',managers:['B999'],editors:['A008'],scope:{type:'dept',values:['26DEP0017']},view:'list',on:true},
  {id:'C51',parent:'C5',name:'雲端與維運',desc:'',managers:[],editors:[],scope:null,view:null,on:true},
  {id:'C52',parent:'C5',name:'事故檢討',desc:'',managers:[],editors:[],scope:null,view:null,on:true}
];
const A=html=>({type:'article',html});
const F=(name,size)=>({type:'file',name,size});
const L=(sys,name,url)=>({type:'link',sys,name,url:url||'https://example.com/'});
const KB_SEED_ITEMS=[
  {id:'KN-2026-0001',cat:'C211',name:'含鋰電池商品判讀',desc:'以外觀與標示判斷商品是否含鋰電池，以及內建、可拆與單獨電池的差別。',art:'battery',tags:['禁運','電池','收貨檢查'],owner:'T046',updated:'2026-12-18',status:'已發布',pin:true,
   contents:[A('<h3>先看三個地方</h3><ol><li>商品本體或電池上的標示，是否出現 Li-ion、Lithium 字樣。</li><li>電池是內建在商品裡、可以拆下，還是單獨包裝。</li><li>標示的容量與數量。</li></ol><figure data-art="battery"><figcaption>圖 1　電池標示的常見位置（示意）</figcaption></figure><h3>判斷不出來怎麼辦</h3><p>拍下標示與外包裝，先不要出貨，交由分類管理者確認。</p><figure data-art="fragile"><figcaption>圖 2　待確認商品先貼上標籤另外放置（示意）</figcaption></figure>'),F('鋰電池標示對照圖.pdf','1.8 MB')]},
  {id:'KN-2026-0002',cat:'C211',name:'噴霧罐與高壓容器判讀',desc:'辨識噴霧、瓦斯罐等加壓容器的外觀特徵與標示。',art:'spray',tags:['禁運','收貨檢查'],owner:'T046',updated:'2026-12-15',status:'已發布',contents:[A('<p>罐身為金屬、頂部有噴頭，且標示含有噴射劑者，先歸為加壓容器處理。</p><figure data-art="spray"><figcaption>圖 1　加壓容器外觀（示意）</figcaption></figure>')]},
  {id:'KN-2026-0003',cat:'C212',name:'香水與含酒精商品判讀',desc:'含酒精商品的標示位置與申報前要確認的資訊。',art:'perfume',tags:['限制商品','收貨檢查'],owner:'T046',updated:'2026-12-10',status:'已發布',contents:[A('<p>確認成分標示中的酒精含量、容量與數量，並在備註欄填寫。</p><figure data-art="perfume"><figcaption>圖 1　容量標示位置（示意）</figcaption></figure>'),L('Google Sheets','限制商品對照表')]},
  {id:'KN-2026-0004',cat:'C22',name:'易碎品包裝步驟',desc:'玻璃、陶瓷類商品的緩衝、固定與外箱標示方式。',art:'fragile',tags:['包裝','易碎品'],owner:'T046',updated:'2026-12-09',status:'已發布',contents:[A('<ol><li>單件包覆緩衝材。</li><li>箱底與四周填滿，搖晃不移動。</li><li>外箱貼上易碎標示。</li></ol><figure data-art="fragile"><figcaption>圖 1　外箱標示位置（示意）</figcaption></figure>')]},
  {id:'KN-2026-0005',cat:'C22',name:'合併出貨裝箱示意',desc:'多件商品合併時的裝箱順序與重量分配。',art:'box',tags:['包裝','合併出貨'],owner:'T038',updated:'2026-11-28',status:'已發布',contents:[A('<p>重的放底層、輕的放上層，液體商品單獨隔開。</p><figure data-art="box"><figcaption>圖 1　裝箱順序（示意）</figcaption></figure>'),F('合併出貨檢查表.xlsx','96 KB')]},
  {id:'KN-2026-0006',cat:'C22',name:'倉儲包裝指南（舊版）',desc:'已由「易碎品包裝步驟」與「合併出貨裝箱示意」取代。',art:'box',tags:['包裝'],owner:'T038',updated:'2026-08-20',status:'已停用',contents:[F('倉儲包裝指南_舊版.pdf','3.2 MB')]},
  {id:'KN-2026-0007',cat:'C23',name:'商品延遲到貨回覆說明',desc:'延遲原因的說明順序與補充資訊。',art:null,tags:['客服'],owner:'T038',updated:'2026-12-02',status:'已發布',contents:[A('<p>先說明目前狀態，再說明原因與預計時間，最後提供查詢方式。</p>')]},
  {id:'KN-2026-0008',cat:'C311',name:'請款單功能規格',desc:'請款單的現行功能規格，含畫面設計與操作手冊。',art:null,tags:['EIP','請款單','規格'],owner:'T046',updated:'2026-12-17',status:'已發布',pin:true,contents:[L('Google Docs','請款單功能規格（現行版）'),L('Figma','請款單介面設計'),F('請款單操作手冊.pdf','2.4 MB')]},
  {id:'KN-2026-0009',cat:'C311',name:'採購請購單功能規格',desc:'採購請購單的現行功能規格。',art:null,tags:['EIP','採購','規格'],owner:'T046',updated:'2026-12-11',status:'已發布',contents:[L('Google Docs','採購請購單功能規格'),L('Figma','採購請購單介面設計')]},
  {id:'KN-2026-0010',cat:'C311',name:'國外出差申請功能規格',desc:'國外出差申請與請款的關聯規則。',art:null,tags:['EIP','出差','規格'],owner:'T046',updated:'2026-12-08',status:'草稿',contents:[L('Google Docs','國外出差申請功能規格')]},
  {id:'KN-2026-0011',cat:'C312',name:'系統權限群組說明',desc:'公司功能開放、權限群組與員工帳號之間的關係。',art:null,tags:['EIP','權限'],owner:'T038',updated:'2026-12-23',status:'已發布',contents:[A('<p>公司先開放功能，群組再授予操作權限，員工帳號最後指定群組。</p>'),L('Google Docs','系統權限群組管理規格')]},
  {id:'KN-2026-0012',cat:'C32',name:'代購訂單狀態說明',desc:'訂單各狀態的定義與轉換條件。',art:null,tags:['代購','規格'],owner:'T038',updated:'2026-11-19',status:'已發布',contents:[L('GitHub','訂單狀態定義'),F('訂單狀態流程圖.pdf','640 KB')]},
  {id:'KN-2026-0013',cat:'C41',name:'如何新增請款單',desc:'從填寫、上傳附件到送出簽核的步驟。',art:'form',tags:['EIP','請款單','新人'],owner:'A008',updated:'2026-12-16',status:'已發布',contents:[A('<ol><li>進入「請款單管理」，按「新增請款單」。</li><li>填寫請款明細與付款資料。</li><li>上傳附件後送出簽核。</li></ol><figure data-art="form"><figcaption>圖 1　請款單填寫畫面（示意）</figcaption></figure>'),F('請款單操作手冊.pdf','2.4 MB')]},
  {id:'KN-2026-0014',cat:'C41',name:'如何設定簽核代理人',desc:'請假或出差前，先指定代理簽核的人。',art:'person',tags:['EIP','簽核','新人'],owner:'A008',updated:'2026-12-03',status:'已發布',contents:[A('<p>到「個人專區」的「我的簽核代理人」設定代理期間與代理人。</p>')]},
  {id:'KN-2026-0015',cat:'C42',name:'AI 工具使用須知',desc:'申請 AI 工具後，使用時要留意的資料範圍。',art:'ai',tags:['AI 工具','新人'],owner:'A008',updated:'2026-11-25',status:'已發布',contents:[A('<p>不要輸入個人資料或未公開的公司資料。工具帳號請透過「AI 工具使用申請」提出。</p>'),L('其他','AI 工具申請入口')]},
  {id:'KN-2026-0016',cat:'C12',name:'費用請款作業說明',desc:'請款前要準備的憑證與送件順序。',art:null,tags:['請款單','制度','新人'],owner:'B136',updated:'2026-12-12',status:'已發布',contents:[F('費用請款作業說明.pdf','880 KB'),A('<p>備妥憑證後，由申請人於 EIP 新增請款單並送出簽核。</p>')]},
  {id:'KN-2026-0017',cat:'C11',name:'請假與出勤規定',desc:'假別、請假流程與出勤登錄方式。',art:null,tags:['制度','新人'],owner:'B136',updated:'2026-12-01',status:'已發布',contents:[F('請假與出勤規定.pdf','720 KB')]},
  {id:'KN-2026-0018',cat:'C13',name:'部門預算編列說明',desc:'部門主管編列年度預算的步驟與範本。',art:null,tags:['預算'],owner:'B136',updated:'2026-12-05',status:'已發布',contents:[F('年度預算編列範本.xlsx','210 KB')]},
  {id:'KN-2026-0019',cat:'C51',name:'雲端資源命名規則',desc:'專案、環境與用途的命名方式。',art:null,tags:['雲端','規格'],owner:'A008',updated:'2026-11-12',status:'已發布',contents:[L('GitHub','命名規則')]},
  {id:'KN-2026-0020',cat:'C52',name:'事故檢討撰寫範本',desc:'時間線、原因、影響與改善事項的撰寫方式。',art:null,tags:['維運'],owner:'A008',updated:'2026-10-30',status:'已發布',contents:[L('Google Docs','事故檢討範本')]}
];
/* 各層分類的異動紀錄：{time,who,type 新增／修改／刪除,at 從第一層到該分類的 id,name 異動當下的分類路徑,changes:[[欄位,變更前,變更後]]}，比照組織異動紀錄 */
const KB_CO3='網家跨境服務股份有限公司、比比昂株式會社、空中補給股份有限公司';
const KB_SEED_LOG=[
  {time:'2026/12/14 11:06:27',who:'T038',type:'修改',at:['C3','C31'],name:'產品與資訊系統 › EIP',changes:[['內容維護者','無','示範員工E (T046)']]},
  {time:'2026/12/11 15:40:03',who:'T038',type:'修改',at:['C2'],name:'營運與業務知識',changes:[['內容維護者','無','示範員工E (T046)']]},
  {time:'2026/12/10 14:22:35',who:'T037',type:'修改',at:['C5'],name:'技術與經驗',changes:[['閱覽範圍','網家跨境服務股份有限公司','部門：CBS／總經理 / 技術系統開發部（含下層部門）']]},
  {time:'2026/12/08 10:05:12',who:'T037',type:'修改',at:['C4'],name:'操作指南',changes:[['分類名稱','系統教學','操作指南'],['分類管理者','示範員工A (T037)','示範員工H (A008)']]},
  {time:'2026/12/02 14:18:50',who:'T038',type:'新增',at:['C3','C31'],name:'產品與資訊系統 › EIP',changes:[['分類名稱','','EIP'],['說明','','企業資訊入口平台的現行規格。'],['閱覽範圍','','與上層相同']]},
  {time:'2026/12/02 10:32:16',who:'B136',type:'新增',at:['C1','C13'],name:'企業制度與行政 › 主管專用',changes:[['分類名稱','','主管專用'],['說明','','僅限指定人員閱覽。'],['閱覽範圍','','指定人員：示範員工B (B136)、示範員工D (T038)']]},
  {time:'2026/12/01 09:20:41',who:'T037',type:'新增',at:['C5'],name:'技術與經驗',changes:[['分類名稱','','技術與經驗'],['分類管理者','','王大明 (B999)'],['閱覽範圍','','網家跨境服務股份有限公司']]},
  {time:'2026/12/01 09:16:08',who:'T037',type:'新增',at:['C4'],name:'系統教學',changes:[['分類名稱','','系統教學'],['分類管理者','','示範員工A (T037)'],['閱覽範圍','',KB_CO3]]},
  {time:'2026/12/01 09:12:30',who:'T037',type:'新增',at:['C3'],name:'產品與資訊系統',changes:[['分類名稱','','產品與資訊系統'],['分類管理者','','示範員工D (T038)'],['閱覽範圍','',KB_CO3]]},
  {time:'2026/12/01 09:08:17',who:'T037',type:'新增',at:['C2'],name:'營運與業務知識',changes:[['分類名稱','','營運與業務知識'],['分類管理者','','示範員工D (T038)'],['閱覽範圍','',KB_CO3]]},
  {time:'2026/12/01 09:03:54',who:'T037',type:'新增',at:['C1'],name:'企業制度與行政',changes:[['分類名稱','','企業制度與行政'],['分類管理者','','示範員工B (B136)'],['閱覽範圍','','網家跨境服務股份有限公司']]}
];
const KB_KEY='eipKbDemo4',KB_ROLE_KEY='eipKbRole';
const kb=(function(){let d=null;try{d=JSON.parse(kbStore.get(KB_KEY)||'null')}catch(e){d=null}
  return d&&d.cats&&d.items?d:{cats:JSON.parse(JSON.stringify(KB_SEED_CATS)),items:JSON.parse(JSON.stringify(KB_SEED_ITEMS)),favs:{T021:['KN-2026-0013','KN-2026-0001'],T046:['KN-2026-0008'],T038:[],T037:[]},log:JSON.parse(JSON.stringify(KB_SEED_LOG))}})();
function kbSave(){kbStore.set(KB_KEY,JSON.stringify(kb))}
function kbReset(){kbStore.del(KB_KEY);location.reload()}
const kbRole=(function(){const q=new URLSearchParams(location.search).get('role');const r=KB_ROLES.find(x=>x.id===q)||KB_ROLES.find(x=>x.id===(document.body.dataset.kbRole||kbStore.get(KB_ROLE_KEY)))||KB_ROLES[0];if(!document.body.dataset.kbRole)kbStore.set(KB_ROLE_KEY,r.id);return r})();
const kbMe=kbPerson(kbRole.code);
document.body.dataset.eipUser=kbWho(kbMe.code);

const kbCat=id=>kb.cats.find(c=>c.id===id);
const kbKids=id=>kb.cats.filter(c=>c.parent===(id||null));
function kbChain(id){const out=[];let c=kbCat(id);while(c){out.unshift(c);c=c.parent?kbCat(c.parent):null}return out}
const kbPath=id=>kbChain(id).map(c=>c.name).join(' › ');
const kbLevel=id=>kbChain(id).length;
function kbDescend(id){return [id,...kbKids(id).flatMap(c=>kbDescend(c.id))]}
const KB_ALL={type:'company',values:Object.keys(KB_COMPANIES)};
const kbDeptIn=(id,v)=>{const only=v.endsWith('!'),t=kbDept(v.replace('!','')),d=kbDept(id);return!!t&&!!d&&(d.id===t.id||(!only&&d.company===t.company&&d.path.startsWith(t.path+' / ')))};
function kbScopeHas(s,p){if(!s)return true;if(s.type==='company')return p.companies.some(c=>s.values.includes(c));if(s.type==='dept')return p.depts.some(d=>s.values.some(v=>kbDeptIn(d,v)));return s.values.includes(p.code)}
/* 某分類實際生效的閱覽範圍：自己沒設定就往上找 */
function kbScopeOf(id){const ch=kbChain(id);for(let i=ch.length-1;i>=0;i--)if(ch[i].scope)return ch[i].scope;return KB_ALL}
const kbDeptLabel=(v,full)=>{const d=kbDept(v.replace('!',''));return d?`${d.company}／${full?d.path:d.name}${v.endsWith('!')?'':'（含下層部門）'}`:v};
function kbScopeText(s){s=s||KB_ALL;if(s.type==='company')return s.values.map(v=>KB_COMPANIES[v]).join('、');if(s.type==='dept')return'部門：'+s.values.map(v=>kbDeptLabel(v,true)).join('、');return'指定人員：'+s.values.map(kbWho).join('、')}
function kbScopeShort(s){s=s||KB_ALL;if(s.type==='company')return s.values.join('、');if(s.type==='dept')return s.values.length===1?kbDeptLabel(s.values[0]).replace('（含下層部門）',''):s.values.length+' 個部門';return'指定 '+s.values.length+' 人'}
const kbIsManager=(id,p=kbMe)=>kbChain(id).some(c=>c.managers.includes(p.code));
const kbCanEdit=(id,p=kbMe)=>kbChain(id).some(c=>c.managers.includes(p.code)||c.editors.includes(p.code));
/* 停用：第一層停用後只有知識庫設定看得到；第二、三層停用後，只有管理該分類的分類管理者看得到（以便重新啟用） */
const kbOn=id=>kbChain(id).every(c=>c.on);
/* 看得到某分類：第一層須在閱覽範圍內，或為分類管理者；第二、三層先要看得到上層，再來在該層範圍內，或為管理者、維護者（含上層帶下來的） */
const kbInScope=(id,p)=>{const c=kbCat(id);return c.parent?kbInScope(c.parent,p)&&(kbCanEdit(id,p)||kbScopeHas(c.scope,p)):kbIsManager(id,p)||kbScopeHas(c.scope,p)};
const kbCanView=(id,p=kbMe)=>(kbOn(id)||(kbChain(id)[0].on&&kbIsManager(id,p)))&&kbInScope(id,p);
const kbIsAdmin=()=>kbRole.id==='admin';
const kbEditableCats=()=>kb.cats.filter(c=>kbCanView(c.id)&&kbCanEdit(c.id));
const kbItem=id=>kb.items.find(x=>x.id===id);
/* 閱覽者只看得到已發布；草稿、已停用只有該分類的維護者看得到 */
const kbItemVisible=x=>kbCanView(x.cat)&&(x.status==='已發布'||kbCanEdit(x.cat));
/* 刪除知識：草稿由維護者刪除；已停用的只有分類管理者可刪除；已發布須先停用 */
const kbCanDelete=x=>kbCanEdit(x.cat)&&(x.status==='草稿'||(x.status==='已停用'&&kbIsManager(x.cat)));
/* Demo 直接移除；正式系統為狀態刪除：標記已刪除，資料保留供追查，任何人都無法從畫面看到或復原 */
function kbDeleteItem(x){kb.items=kb.items.filter(i=>i.id!==x.id);Object.keys(kb.favs).forEach(k=>kb.favs[k]=kb.favs[k].filter(i=>i!==x.id));kbSave()}
/* 分類底下的子分類數與知識數（含下層） */
const kbInside=id=>{const d=kbDescend(id);return{cats:d.length-1,items:kb.items.filter(x=>d.includes(x.cat)).length}};
const kbIsFav=id=>(kb.favs[kbMe.code]||[]).includes(id);
function kbToggleFav(id){const f=kb.favs[kbMe.code]=kb.favs[kbMe.code]||[];const i=f.indexOf(id);if(i<0)f.push(id);else f.splice(i,1);kbSave()}
function kbViewOf(id){const ch=kbChain(id);for(let i=ch.length-1;i>=0;i--)if(ch[i].view)return ch[i].view;return'list'}
const kbDate=d=>d?String(d).replaceAll('-','/'):'—';
const KB_TODAY='2026-12-24';
const kbTypeLabel={article:'文章',file:'檔案',link:'連結'};
const kbStatusTag=s=>`<span class="kb-status ${s==='已發布'?'live':s==='草稿'?'draft':'off'}">${s}</span>`;
const kbAllTags=()=>{const n={};kb.items.filter(kbItemVisible).forEach(x=>x.tags.forEach(t=>n[t]=(n[t]||0)+1));return Object.entries(n).sort((a,b)=>b[1]-a[1]).map(e=>e[0])};
/* 示意插圖（自繪線條圖，代替實際照片） */
const KB_ART={
  battery:['#e6f0fa','<rect x="48" y="38" width="58" height="34" rx="5"/><path d="M106 48h7v14h-7M80 44l-9 12h12l-8 11"/>'],
  spray:['#fdeee3','<rect x="66" y="42" width="28" height="44" rx="4"/><path d="M71 42v-9h18v9M76 33v-8h9v8M62 27l-9-4M62 32H51M66 57h28M66 71h28"/>'],
  perfume:['#f5eafa','<rect x="60" y="46" width="40" height="40" rx="6"/><path d="M72 46v-9h16v9M69 37h22v-10H69zM68 64h24M68 72h15"/>'],
  fragile:['#fff5da','<rect x="50" y="26" width="60" height="60" rx="3"/><path d="M69 38h22v10c0 7-5 11-11 11s-11-4-11-11zM80 59v14M71 74h18M82 38l-4 7 5 4"/>'],
  box:['#eef2e4','<path d="M80 26l32 14v32L80 87 48 72V40zM48 40l32 15 32-15M80 55v32M64 33l32 15"/>'],
  form:['#e6f0fa','<rect x="56" y="24" width="48" height="63" rx="4"/><path d="M65 38h30M65 48h30M65 58h18M66 73l5 5 10-10"/>'],
  person:['#e4f4ee','<circle cx="68" cy="44" r="10"/><path d="M50 80c0-13 8-20 18-20s18 7 18 20M94 40h18M106 33l7 7-7 7M112 60H94M100 53l-7 7 7 7"/>'],
  ai:['#eaeafb','<rect x="56" y="36" width="48" height="38" rx="8"/><path d="M80 36V25M72 87h16M80 74v13M69 62h22"/><circle cx="70" cy="51" r="3"/><circle cx="90" cy="51" r="3"/>']
};
/* 封面：示意插圖代碼，或上傳圖片（data:） */
function kbArt(key,cls){if(String(key).startsWith('data:image/'))return`<span class="kb-art is-photo ${cls||''}"><img src="${kbEsc(key)}" alt=""></span>`;const a=KB_ART[key]||['#eef1f5','<path d="M60 26h28l14 14v46H60zM88 26v14h14M69 54h24M69 64h24M69 74h15"/>'];
  return`<span class="kb-art ${cls||''}" style="background:${a[0]}" aria-hidden="true"><svg viewBox="0 0 160 112" fill="none" stroke="#24507d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${a[1]}</svg></span>`}
/* 文章內的示意圖以 <figure data-art="…"> 標記，顯示時再畫出 */
function kbPaintFigures(root){root.querySelectorAll('figure[data-art]').forEach(f=>{if(!f.querySelector('.kb-art'))f.insertAdjacentHTML('afterbegin',kbArt(f.dataset.art,'fig'))})}
function kbToast(msg){let t=document.getElementById('kbToast');if(!t){t=document.createElement('div');t.id='kbToast';t.className='ann-toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=msg;t.hidden=false;clearTimeout(kbToast.t);kbToast.t=setTimeout(()=>t.hidden=true,2600)}
/* 跨頁提示：儲存後回到列表再顯示 */
function kbFlash(msg){kbStore.set('eipKbFlash',msg)}
/* 視窗：body 為 HTML；onOk 回傳 false 表示檢核未過、不關閉 */
function kbDialog({title,body,ok='確定',cancel='取消',onOk,onOpen,wide,cls}){
  const last=document.activeElement,m=document.createElement('div');m.className='decision-modal kb-modal';
  m.innerHTML=`<div class="decision-backdrop"></div><section class="decision-dialog${wide?' is-wide':''}${cls?' '+cls:''}" role="dialog" aria-modal="true" aria-label="${kbEsc(title)}"><h2>${kbEsc(title)}</h2><div class="kb-modal-body">${body}</div><p class="kb-err" role="alert" hidden></p><div class="decision-actions">${cancel?`<button class="btn" type="button" data-x>${cancel}</button>`:''}${ok?`<button class="btn primary" type="button" data-ok>${ok}</button>`:''}</div></section>`;
  const close=()=>{m.remove();document.removeEventListener('keydown',key);if(last&&last.focus)last.focus()};
  const key=e=>{if(e.key==='Escape'&&m===[...document.querySelectorAll('.kb-modal')].pop())close()};
  m.querySelector('.decision-backdrop').onclick=close;const x=m.querySelector('[data-x]');if(x)x.onclick=close;
  const err=t=>{const p=m.querySelector('.kb-err');p.textContent=t;p.hidden=!t};
  const o=m.querySelector('[data-ok]');if(o)o.onclick=()=>{err('');const r=onOk?onOk(m,err):true;if(r!==false)close()};
  /* 錯誤提示保留到下次按確認才清除，避免提示消失時版面跳動、點不到下一個欄位 */
  document.addEventListener('keydown',key);document.body.appendChild(m);if(onOpen)onOpen(m);
  const f=m.querySelector('input:not([type=radio]):not([type=checkbox]),select,textarea')||o||x;if(f)f.focus();return{close,el:m}
}
/* 分類異動紀錄視窗：比照組織管理的組織異動紀錄（新到舊，即時篩選）。不帶 id＝全部分類（知識庫設定）；帶 id＝該分類與其下層，含已刪除的下層（編輯分類） */
function kbOpenLog(id){const base=kb.log.filter(l=>!id||l.at.includes(id)),has=(v,k)=>String(v).toLowerCase().includes(k.trim().toLowerCase());
  kbDialog({title:'分類異動紀錄',ok:'',cancel:'關閉',cls:'is-log',body:`${id?`<p class="kb-help is-in">範圍：${kbEsc(kbPath(id))}與其下層分類</p>`:''}<div class="log-filters"><label class="log-filter">異動類型<select class="control" id="lType"><option value="">全部</option><option>新增</option><option>修改</option><option>刪除</option></select></label><label class="log-filter is-key">關鍵字<input class="control" id="lKey" placeholder="分類名稱、異動者或異動內容"></label></div><p class="log-count">共 <b id="lCount"></b> 筆（新到舊）</p><div class="log-scroll"><table class="log-table"><thead><tr><th>異動時間</th><th>異動者</th><th>異動類型</th><th>分類</th><th>異動內容</th></tr></thead><tbody id="lRows"></tbody></table></div><p class="kb-help">異動紀錄由系統自動產生，不可修改或刪除。</p>`,
    onOpen(m){const t=m.querySelector('#lType'),k=m.querySelector('#lKey');
      const paint=()=>{const r=base.filter(l=>(!t.value||l.type===t.value)&&(!k.value.trim()||has(`${l.name} ${kbWho(l.who)} ${l.changes.map(c=>c.join(' ')).join(' ')}`,k.value)));
        m.querySelector('#lCount').textContent=r.length;
        m.querySelector('#lRows').innerHTML=r.map(l=>`<tr><td class="nowrap">${l.time}</td><td class="nowrap">${kbEsc(kbWho(l.who))}</td><td class="nowrap"><span class="log-type ${{新增:'log-add',修改:'log-edit',刪除:'log-del'}[l.type]}">${l.type}</span></td><td>${kbEsc(l.name)}</td><td>${l.changes.map(([f,a,b])=>`<div><b>${f}</b>：${a&&b?kbEsc(a)+' → '+kbEsc(b):b?kbEsc(b):kbEsc(a)+'（刪除前）'}</div>`).join('')}</td></tr>`).join('')||`<tr><td colspan="5" class="empty">${base.length?'查無符合條件的異動紀錄':'目前沒有異動紀錄'}</td></tr>`};
      t.onchange=k.oninput=paint;paint()}})}
/* ---- 選人、選部門：比照組織管理「部門主管」與員工管理「歸屬部門」——輸入框式下拉（最多 5 筆＋「搜尋更多…」）與搜尋視窗（每頁 10 筆） ----
   o：{label 無障礙名稱, ph 提示文字, title 視窗標題, kwPh, heads 表頭, rows() 候選 [{id,text,cells,keys}], empty 無資料文字, onPick(id)} */
function kbCombo(host,o){
  host.classList.add('mgr-combo');
  host.innerHTML=`<input class="control" type="text" autocomplete="off" role="combobox" aria-expanded="false" aria-label="${kbEsc(o.label)}" placeholder="${kbEsc(o.ph)}"><div class="mgr-menu" role="listbox" hidden></div>`;
  const inp=host.querySelector('input'),menu=host.querySelector('.mgr-menu');let act=-1,text='';
  const match=(x,k)=>!k||x.keys.some(v=>String(v).toLowerCase().includes(k.toLowerCase()));
  const shut=()=>{menu.hidden=true;act=-1;inp.setAttribute('aria-expanded','false');inp.value=text};
  function show(k){const all=o.rows(),r=all.filter(x=>match(x,k)).slice(0,5);
    menu.innerHTML=(r.length?r.map(x=>`<button class="mgr-item" type="button" role="option" data-id="${kbEsc(x.id)}">${kbEsc(x.text)}</button>`).join(''):`<div class="mgr-empty">${all.length?'查無符合的資料，可點「搜尋更多…」改用其他關鍵字查詢':kbEsc(o.empty||'沒有可選的資料')}</div>`)+(all.length?'<button class="mgr-more" type="button">搜尋更多…</button>':'');
    menu.hidden=false;act=-1;inp.setAttribute('aria-expanded','true')}
  const pick=id=>{shut();o.onPick(id)};
  inp.addEventListener('click',()=>{if(menu.hidden){show('');inp.select()}});
  inp.addEventListener('input',()=>show(inp.value.trim()));
  inp.addEventListener('keydown',e=>{const it=[...menu.querySelectorAll('.mgr-item')];
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(menu.hidden){show('');return}if(it.length){act=(act+(e.key==='ArrowDown'?1:-1)+it.length)%it.length;it.forEach((x,i)=>x.classList.toggle('active',i===act));it[act].scrollIntoView({block:'nearest'})}}
    else if(e.key==='Enter'){e.preventDefault();if(it[act])pick(it[act].dataset.id)}
    else if(e.key==='Escape'&&!menu.hidden){e.stopPropagation();shut()}else if(e.key==='Tab')shut()});
  inp.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==inp&&!menu.hidden)shut()},0));
  menu.addEventListener('mousedown',e=>e.preventDefault());
  menu.addEventListener('click',e=>{const it=e.target.closest('.mgr-item');if(it){pick(it.dataset.id);return}if(e.target.closest('.mgr-more')){const k=inp.value.trim();shut();search(k===text?'':k)}});
  function search(k){let page=1;
    const d=kbDialog({title:o.title,ok:'',cancel:'關閉',wide:true,body:`<div class="mgr-search-bar"><input class="control" type="search" autocomplete="off" aria-label="關鍵字" placeholder="${kbEsc(o.kwPh)}"><button class="btn primary" type="button">查詢</button></div><p class="kb-help mgr-n"></p><div class="mgr-scroll"><table class="mgr-table"><thead><tr>${o.heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody></tbody></table></div><div class="mgr-pager"></div>`,
      onOpen(m){const q=m.querySelector('input'),tb=m.querySelector('tbody'),pg=m.querySelector('.mgr-pager');q.value=k;
        const draw=()=>{const r=o.rows().filter(x=>match(x,q.value.trim())),n=Math.max(1,Math.ceil(r.length/10));page=Math.min(page,n);
          m.querySelector('.mgr-n').textContent=`共 ${r.length} 筆，每頁 10 筆（點選一列即可選取）`;
          tb.innerHTML=r.slice((page-1)*10,page*10).map(x=>`<tr tabindex="0" data-id="${kbEsc(x.id)}">${x.cells.map(c=>`<td>${kbEsc(c)}</td>`).join('')}</tr>`).join('')||`<tr><td class="empty" colspan="${o.heads.length}">查無符合的資料</td></tr>`;
          pg.innerHTML=n>1?`<button type="button" data-p="${page-1}" aria-label="上一頁"${page<2?' disabled':''}>‹</button>${Array.from({length:n},(_,i)=>`<button type="button" data-p="${i+1}"${i+1===page?' class="current" disabled':''}>${i+1}</button>`).join('')}<button type="button" data-p="${page+1}" aria-label="下一頁"${page>=n?' disabled':''}>›</button>`:''};
        q.oninput=()=>{page=1;draw()};m.querySelector('.mgr-search-bar button').onclick=()=>{page=1;draw()};
        pg.onclick=e=>{const b=e.target.closest('[data-p]');if(b&&!b.disabled){page=+b.dataset.p;draw()}};
        const go=e=>{const t=e.target.closest('tr[data-id]');if(t){e.preventDefault();d.close();pick(t.dataset.id)}};
        tb.onclick=go;tb.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')go(e)};draw()}});
  }
  return{set(t){text=t||'';inp.value=text},focus(){inp.focus()}};
}
const kbPeopleRows=(ok)=>KB_PEOPLE.filter(p=>p.on&&(!ok||ok(p))).map(p=>({id:p.code,text:kbWho(p.code),cells:[p.code,p.name,p.email],keys:[p.name,p.code,p.email]}));
/* 選人欄位。多選：選一位加一位，列在下方可移除；single：只留一位並顯示在輸入框內。回傳 {get()} */
function kbPeoplePicker(host,{label,sel=[],single,ok,title,onChange}){
  let v=[...sel];host.classList.add('kb-people');host.innerHTML='<div></div><div class="kb-chips" aria-live="polite"></div>';
  const chips=host.querySelector('.kb-chips'),c=kbCombo(host.firstChild,{label,title:title||'搜尋'+label,ph:'請輸入姓名、員編或 Email 搜尋',kwPh:'請輸入員工員編、員工姓名或員工 Email',heads:['員工員編','員工姓名','員工 Email'],rows:()=>kbPeopleRows(p=>(single||!v.includes(p.code))&&(!ok||ok(p))),empty:'沒有可加入的員工',onPick(id){v=single?[id]:[...v,id];draw()}});
  function draw(){if(single)c.set(v[0]?kbWho(v[0]):'');else chips.innerHTML=v.map(k=>{const on=(kbPerson(k)||{}).on;return`<span class="kb-chip${on?'':' is-off'}">${kbEsc(kbWho(k))}${on?'':'（帳號已停用）'}<button type="button" data-rm="${k}" aria-label="移除 ${kbEsc(kbWho(k))}">×</button></span>`}).join('');if(onChange)onChange()}
  chips.onclick=e=>{const b=e.target.closest('[data-rm]');if(b){v=v.filter(x=>x!==b.dataset.rm);draw()}};draw();
  return{get:()=>v};
}
/* 第二、三層的閱覽範圍：只有「與上層相同」「指定人員」，人員限上層範圍內。up＝上層實際範圍；also(已選員編) → 另外也看得到的人（文字陣列）。回傳 {read()} → {scope} 或 {err}、refresh() */
function kbSubScopePicker(host,scope,up,also){
  const lim=!!scope&&scope.type==='people',R=(k,l,on)=>`<label><input type="radio" name="kbScope" value="${k}"${on?' checked':''}> ${l}</label>`;
  host.innerHTML=`<div class="kb-choices">${R('inherit',`與上層相同（${kbEsc(kbScopeShort(up))}）`,!lim)}${R('people','指定人員',lim)}</div><div class="kb-scopebox"><div data-ppl></div><small class="kb-help">只能選擇上層範圍內的人員。</small><p class="kb-also" aria-live="polite"></p></div>`;
  const box=host.querySelector('.kb-scopebox'),cur=()=>host.querySelector('[name=kbScope]:checked').value,flip=()=>box.hidden=cur()!=='people';
  host.querySelectorAll('[name=kbScope]').forEach(x=>x.onchange=flip);flip();
  let people;people=kbPeoplePicker(host.querySelector('[data-ppl]'),{label:'閱覽人員',sel:lim?scope.values:[],ok:p=>kbScopeHas(up,p),onChange:()=>refresh()});
  function refresh(){const a=also(people?people.get():lim?scope.values:[]),e=host.querySelector('.kb-also');e.hidden=!a.length;e.textContent=a.length?'除了上面指定的人員，以下的人也看得到：'+a.join('、'):''}
  refresh();
  return{refresh,read(){if(cur()==='inherit')return{scope:null};const v=people.get(),out=v.filter(k=>!kbScopeHas(up,kbPerson(k)));
    return!v.length?{err:'請至少選擇一位可閱覽的人員。'}:out.length?{err:`${out.map(kbWho).join('、')} 不在上層的閱覽範圍內，請移除。`}:{scope:{type:'people',values:[...v]}}}};
}
/* 第一層的閱覽範圍：指定公司／部門／人員。回傳 {read()} → {scope} 或 {err} */
function kbScopePicker(host,scope){
  const type=scope?scope.type:'company',val=t=>scope&&scope.type===t?scope.values:[],cos=Object.keys(KB_COMPANIES);
  const coSel=scope&&scope.type==='company'?scope.values:cos;let ds=[...val('dept')];
  const R=(k,l)=>`<label><input type="radio" name="kbScope" value="${k}"${type===k?' checked':''}> ${l}</label>`;
  host.innerHTML=`<div class="kb-choices">${R('company','指定公司')}${R('dept','指定部門')}${R('people','指定人員')}</div>
    <div class="kb-scopebox" data-box="company"><div class="kb-choices is-col">${cos.map(c=>`<label><input type="checkbox" value="${c}"${coSel.includes(c)?' checked':''}> ${KB_COMPANIES[c]}</label>`).join('')}</div><small class="kb-help">三家公司全部勾選，就是所有同仁都能閱覽。</small></div>
    <div class="kb-scopebox" data-box="dept"><div class="mgr-scroll"><table class="kb-dtable"><thead><tr><th>公司</th><th>部門</th><th>含下層部門</th><th></th></tr></thead><tbody></tbody></table></div><button class="kb-linkbtn" type="button" data-dadd>＋ 新增</button><div class="kb-dadd" hidden><label><span>公司</span><select class="control">${cos.map(c=>`<option value="${c}">${KB_COMPANIES[c]}</option>`).join('')}</select></label><div><span>部門</span><div data-dcombo></div></div><div class="kb-dacts"><button class="btn" type="button" data-dcancel>取消</button><button class="btn primary" type="button" data-dok>確認新增</button></div><p class="kb-err" role="alert" hidden></p></div></div>
    <div class="kb-scopebox" data-box="people"><div data-ppl></div></div>`;
  const $=q=>host.querySelector(q),cur=()=>$('[name=kbScope]:checked').value,flip=()=>host.querySelectorAll('[data-box]').forEach(b=>b.hidden=b.dataset.box!==cur());
  host.querySelectorAll('[name=kbScope]').forEach(x=>x.onchange=flip);flip();
  const people=kbPeoplePicker($('[data-ppl]'),{label:'閱覽人員',sel:val('people')});
  const rows=()=>$('.kb-dtable tbody').innerHTML=ds.map((v,i)=>{const id=v.replace('!',''),d=kbDept(id);return`<tr><td>${KB_COMPANIES[d.company]}</td><td>${kbEsc(d.path)}</td><td><input type="checkbox" data-dsub="${i}" aria-label="${kbEsc(d.name)} 含下層部門"${v.endsWith('!')?'':' checked'}></td><td><button type="button" class="kb-linkbtn" data-ddel="${i}">刪除</button></td></tr>`}).join('')||'<tr><td colspan="4" class="empty">尚未新增部門</td></tr>';
  rows();let pick='';const co=$('.kb-dadd select'),derr=t=>{const e=$('.kb-dadd .kb-err');e.textContent=t;e.hidden=!t};
  const dc=kbCombo($('[data-dcombo]'),{label:'部門',ph:'請選擇部門（可輸入部門名稱）',title:'搜尋部門',kwPh:'請輸入部門名稱',heads:['完整部門路徑','部門名稱','部門主管'],empty:'此公司尚無部門資料',rows:()=>KB_DEPTS.filter(d=>d.company===co.value).map(d=>({id:d.id,text:d.path,cells:[d.upper,d.name,d.manager],keys:[d.name]})),onPick(id){pick=id;dc.set(kbDept(id).path);derr('')}});
  const reset=()=>{pick='';dc.set('');derr('')};co.onchange=reset;
  host.addEventListener('click',e=>{const g=q=>e.target.closest(q);let b;
    if(g('[data-dadd]')){reset();$('.kb-dadd').hidden=false;co.focus()}
    else if(g('[data-dcancel]'))$('.kb-dadd').hidden=true;
    else if(g('[data-dok]')){if(!pick){derr('請選擇部門。');return}if(ds.some(v=>v.replace('!','')===pick)){derr('已有相同的部門，請勿重複新增。');return}ds.push(pick);rows();$('.kb-dadd').hidden=true}
    else if(b=g('[data-ddel]')){ds.splice(+b.dataset.ddel,1);rows()}
    else if(b=g('[data-dsub]')){const i=+b.dataset.dsub;ds[i]=ds[i].replace('!','')+(b.checked?'':'!')}});
  return{read(){const t=cur(),v=t==='company'?[...host.querySelectorAll('[data-box=company] input:checked')].map(i=>i.value):t==='dept'?ds:people.get();
    return v.length?{scope:{type:t,values:[...v]}}:{err:{company:'請至少勾選一家可閱覽的公司。',dept:'請至少新增一個可閱覽的部門。',people:'請至少選擇一位可閱覽的人員。'}[t]}}};
}
/* 示意列：切換身分、還原範例資料 */
function kbInitPage(){
  const sel=document.getElementById('kbRole');
  if(sel){sel.innerHTML=KB_ROLES.map(r=>`<option value="${r.id}"${r.id===kbRole.id?' selected':''}>${r.label}</option>`).join('');sel.onchange=()=>{kbStore.set(KB_ROLE_KEY,sel.value);const u=new URL(location.href);u.searchParams.delete('role');location.href=u.href}}
  const rs=document.getElementById('kbReset');if(rs)rs.onclick=kbReset;
  /* 沒有「知識庫設定」權限者，選單不顯示該項 */
  if(!kbIsAdmin())document.querySelectorAll('.eip-side-tree a[href$="knowledge-admin/list.html"]').forEach(a=>a.remove());
  const f=kbStore.get('eipKbFlash');if(f){kbStore.del('eipKbFlash');kbToast(f)}
}
const kbDiff=(a,b)=>`<dl class="kb-diff"><dt>變更前</dt><dd>${kbEsc(a)}</dd><dt>變更後</dt><dd><b>${kbEsc(b)}</b></dd></dl>`;
