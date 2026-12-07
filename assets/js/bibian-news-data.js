/* Bibian 動態 Demo 資料（員工活動紀錄對同仁顯示名稱為「Bibian 生活誌」）：總覽頁（近期營運動態、產業動態、員工活動紀錄、公司大事紀）、動態列表頁、動態內容頁、公司大事紀頁共用。
   ※ 內容皆為 Demo 示意資料，非實際公司事件。
   日期以「今天」往回推算（days：正數＝過去幾天、負數＝未來幾天），讓「進行中／即將開始」的示範不會隨時間失效。
   投稿規則：近期營運動態、產業動態、員工活動紀錄開放員工投稿，送出後狀態為「待審核」，由管理者審核通過後才刊登；
   同仁端只顯示 status＝'已刊登' 的資料。公司大事紀由管理者維護，不開放投稿。 */
var NEWS_TODAY=(function(){var t=new Date();t.setHours(0,0,0,0);return t})();
function newsDay(days){var d=new Date(NEWS_TODAY);d.setDate(d.getDate()-days);return d}
function newsFmt(d){var p=function(n){return String(n).padStart(2,'0')};return d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())}
function newsFmtShort(d){var p=function(n){return String(n).padStart(2,'0')};return p(d.getMonth()+1)+'/'+p(d.getDate())}
function newsEsc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* 三種可投稿的動態分類；tags＝各分類的內容標籤（依需求表「內容舉例」） */
var NEWS_CATS={
  ops:{label:'近期營運動態',eyebrow:'OPERATIONS',desc:'當下及即將發生的營運事項分享',tags:['行銷檔期','倉庫調整','物流異動']},
  industry:{label:'產業動態',eyebrow:'INDUSTRY NEWS',desc:'產業資訊與知識分享',tags:[]},
  activity:{label:'Bibian 生活誌',eyebrow:'EMPLOYEE LIFE',desc:'企業文化、員工交流及活動紀錄',tags:[]}
};
var NEWS_CAT_ORDER=['ops','industry','activity'];

/* ops：start／end＝顯示期間（相對今天的天數），超過結束日自動從總覽下架
   industry：不使用內容標籤；投稿時貼上新聞網址，系統自動抓取標題、摘要、來源與縮圖（網頁的 og:image）。url＝原文網址、source＝來源名稱、thumb＝縮圖（抓不到時為 null，畫面只顯示文字）、content＝投稿人的推薦說明（選填）
   activity：不使用內容標籤；event＝活動日期（固定日期）、cover＝封面照片（null 時顯示色塊示意）、coverPos＝封面裁切位置（直式海報可指定顯示區域）、photos＝相簿張數（1 張以下不顯示張數） */
var NEWS=[
  {id:'OPS-2026-0018',cat:'ops',tag:'行銷檔期',days:3,start:3,end:-12,title:'年末感謝祭：日本樂天、Yahoo 拍賣代購手續費 8 折',summary:'12/04～12/19 代購手續費 8 折，客服與倉庫請預先因應訂單量成長約 30%。',author:'示範員工F(M021)',
   content:'<p>年末感謝祭活動已開跑，期間內日本樂天、Yahoo 拍賣代購手續費一律 8 折。</p><ul><li><b>活動期間</b>：即日起至活動結束日</li><li><b>預估影響</b>：訂單量較平日成長約 30%</li><li><b>相關單位</b>：客服請預先準備常見問題回覆；倉庫請留意入庫量</li></ul>'},
  {id:'OPS-2026-0017',cat:'ops',tag:'倉庫調整',days:1,start:-5,end:-12,title:'大阪倉年末盤點，暫停入庫 2 天',summary:'大阪倉將於年末盤點期間暫停入庫，已入庫商品出貨不受影響。',author:'示範員工D(J008)',
   content:'<p>大阪倉將進行年末盤點，盤點期間暫停入庫作業 2 天。</p><p>已完成入庫的商品，出貨作業不受影響。盤點期間送達的包裹將於盤點結束後依序入庫，請客服協助回覆會員詢問。</p>'},
  {id:'OPS-2026-0016',cat:'ops',tag:'物流異動',days:6,start:6,end:-20,title:'空運集運班次調整：每週二、五加開班次',summary:'因應年末旺季，空運集運每週加開 2 個班次，平均到貨天數縮短約 1 天。',author:'示範員工A(T037)',
   content:'<p>因應年末旺季，空運集運自即日起每週二、五加開班次。</p><p>預估平均到貨天數縮短約 1 天，前台到貨時間說明已同步更新。</p>'},
  {id:'OPS-2026-0015',cat:'ops',tag:'行銷檔期',days:2,start:-15,end:-40,title:'2027 新春福袋預購活動預告',summary:'日本新春福袋預購將於下個月開放，商品頁與宣傳素材準備中。',author:'示範員工F(M021)',
   content:'<p>2027 新春福袋預購活動即將開放，預計上架品牌約 120 個。</p><p>商品頁與宣傳素材由行銷部準備中，上線前會再通知各單位。</p>'},
  {id:'OPS-2026-0014',cat:'ops',tag:'物流異動',days:2,start:-8,end:-30,title:'台灣端宅配年末出貨截止日公告',summary:'年末最後一批宅配出貨日已確定，請客服提前告知會員安排收件。',author:'示範員工A(T037)',
   content:'<p>台灣端宅配年末最後一批出貨日已確定，截止日後的包裹將於新年後依序配送。</p><p>請客服提前告知會員，並更新前台公告。</p>'},
  {id:'OPS-2026-0012',cat:'ops',tag:'物流異動',days:40,start:40,end:20,title:'海運集運報關流程調整',summary:'海運集運報關改由新合作報關行處理，流程與時效說明。',author:'示範員工A(T037)',
   content:'<p>海運集運報關改由新合作報關行處理，整體時效維持不變。</p>'},

  {id:'IND-2026-0024',cat:'industry',days:1,title:'日本二手精品市場持續成長，跨境需求以台灣、香港為主',summary:'日本二手精品市場規模連續五年成長，海外買家占比明顯提升。',source:'示意財經新聞',url:'https://news.example.com/2026/12/jp-luxury-resale',thumb:'assets/img/news/ind-market.svg',author:'示範員工H(B014)',
   content:'<p>二手精品類別的海外需求成長很快，商品頁的鑑定與成色說明值得加強。</p>'},
  {id:'IND-2026-0023',cat:'industry',days:5,title:'生成式 AI 應用於電商客服的三種常見做法',summary:'整理 AI 自動回覆、客服輔助摘要與工單分類三種導入方式與注意事項。',source:'示意科技媒體',url:'https://tech.example.com/ai-ecommerce-cs',thumb:'assets/img/news/ind-ai.svg',author:'示範員工E(I006)',
   content:'<p>文中提到的「客服對話摘要」很適合我們交接班使用，推薦客服與資訊部一起看。</p>'},
  {id:'IND-2026-0022',cat:'industry',days:9,title:'同業推出日本集運會員訂閱制方案',summary:'同業推出月費制集運方案，包含免倉儲費與合箱優惠，整理方案內容供參考。',source:'示意電商新聞',url:'https://ec.example.com/news/subscription-forwarding',thumb:null,author:'示範員工H(B014)',
   content:''},
  {id:'IND-2026-0021',cat:'industry',days:16,title:'日圓匯率走勢對跨境購物需求的影響',summary:'日圓維持相對低檔，帶動日本跨境購物需求，觀察近一季訂單變化。',source:'示意財經新聞',url:'https://news.example.com/2026/11/jpy-cross-border',thumb:'assets/img/news/ind-yen.svg',author:'示範員工I(F003)',
   content:''},
  {id:'IND-2026-0019',cat:'industry',days:30,title:'物流追蹤 API 整合常見問題整理',summary:'整理與日本物流商 API 介接時常見的狀態對應與時區問題。',source:'示意技術部落格',url:'https://blog.example.com/logistics-api-faq',thumb:null,author:'示範員工E(I006)',
   content:'<p>內容跟我們接日本物流商時踩過的坑很像，提供給之後接新物流商的同仁參考。</p>'},

  {id:'ACT-2026-0013',cat:'activity',event:'2025/12/24',pub:'2025/12/05',title:'🎄比比昂聖誕同樂會🎄',summary:'叮叮噹～聖誕節快到啦！🎅 福委會來揪大家一起過聖誕，',author:'福委會',cover:'assets/img/news/ind-market.svg',icon:'🎄',tone:'red',photos:1,
   content:'<p>叮叮噹～聖誕節快到啦！🎅 福委會來揪大家一起過聖誕！</p><ul><li><b>時間</b>：2025/12/24（三）15:30</li><li><b>地點</b>：六樓大門前</li><li>當天會有餐盒跟小遊戲唷！</li></ul>'},
  {id:'ACT-2026-0012',cat:'activity',event:'2025/11/11',pub:'2025/11/05',title:'\\ 加碼 / 雙11福委加碼即享券',summary:'大家一起在雙11並肩作戰！福委為大家加油打氣～',author:'福委會',cover:'assets/img/news/ind-market.svg',icon:'🎟️',tone:'red',photos:1,
   content:'<p>大家一起在雙11並肩作戰！福委為大家加油打氣～</p>'},
  {id:'ACT-2026-0011',cat:'activity',event:'2026/09/23',title:'中秋活動｜剝柚子大賽',summary:'同仁一起挑戰剝柚子速度，看看本次活動的精彩紀錄。',author:'示範員工G(H002)',cover:'assets/img/activities/2026-pomelo-event.jpg',icon:'🍊',tone:'yellow',photos:24,
   content:'<p>中秋節前夕，各部門同仁齊聚一堂挑戰剝柚子速度，現場笑聲不斷。</p><p>感謝大家熱情參與，更多照片請見下方活動相簿。</p>'},
  {id:'ACT-2026-0010',cat:'activity',event:'2025/10/15',title:'新進同仁教育訓練',summary:'說明公司制度、資訊安全與常用系統操作，課程簡報已放在共用資料夾。',author:'示範員工A(T037)',cover:null,icon:'📚',tone:'blue',photos:8,
   content:'<p>本次新進同仁教育訓練說明公司制度、資訊安全規範與常用系統操作。</p><p>課程簡報已放在共用資料夾，歡迎同仁複習。</p>'},
  {id:'ACT-2026-0009',cat:'activity',event:'2025/09/26',title:'資訊系統部 Q3 部門聚餐',summary:'慶祝第三季專案順利完成，資訊系統部全員聚餐。',author:'示範員工E(I006)',cover:null,icon:'🍲',tone:'orange',photos:15,
   content:'<p>慶祝第三季專案順利完成，資訊系統部全員聚餐，感謝大家這一季的努力。</p>'},
  {id:'ACT-2026-0008',cat:'activity',event:'2025/08/15',title:'夏季公益：舊衣與文具募集',summary:'共募集舊衣 48 箱、文具 320 件，已送至合作社福團體，感謝同仁熱情參與。',author:'示範員工G(H002)',cover:null,icon:'🎁',tone:'green',photos:12,
   content:'<p>夏季公益募集活動圓滿結束，共募集舊衣 48 箱、文具 320 件，已全數送至合作社福團體。</p><p>感謝各部門同仁熱情參與！</p>'},
  {id:'ACT-2026-0007',cat:'activity',event:'2025/01/17',title:'2024 年度尾牙暨頒獎典禮',summary:'年度尾牙圓滿落幕，恭喜各獎項得主。',author:'示範員工G(H002)',cover:null,icon:'🎉',tone:'red',photos:86,
   content:'<p>2024 年度尾牙暨頒獎典禮圓滿落幕，恭喜各獎項得主。</p>'}
];
NEWS.forEach(function(n){
  n.status=n.status||'已刊登';
  // 員工活動使用固定活動日期（event）；刊登日期 pub，未填時為活動日後 2 天。可刊登活動預告（活動日在未來，例如聖誕同樂會海報）
  if(n.cat==='activity'&&n.event){var p=n.event.split('/');n.eventDate=new Date(+p[0],+p[1]-1,+p[2]);if(n.pub){var q=n.pub.split('/');n.date=new Date(+q[0],+q[1]-1,+q[2])}else{n.date=new Date(n.eventDate);n.date.setDate(n.date.getDate()+2)}}
  else n.date=newsDay(n.days);
  if(n.cat==='ops'){n.startDate=newsDay(n.start);n.endDate=newsDay(n.end)}
});
/* 近期營運動態狀態：即將開始（未到開始日）／進行中／已結束（超過結束日，自動從總覽下架） */
function opsState(n){if(n.startDate>NEWS_TODAY)return'即將開始';if(n.endDate<NEWS_TODAY)return'已結束';return'進行中'}
/* 同仁端可見：已刊登 */
function newsList(cat){
  var rows=NEWS.filter(function(n){return n.cat===cat&&n.status==='已刊登'});
  if(cat==='ops'){
    // 進行中排前面（依結束日由近到遠），即將開始其次（依開始日由近到遠），已結束最後（依結束日由新到舊）
    var rank={'進行中':0,'即將開始':1,'已結束':2};
    return rows.sort(function(a,b){var ra=rank[opsState(a)],rb=rank[opsState(b)];if(ra!==rb)return ra-rb;if(ra===0)return a.endDate-b.endDate;if(ra===1)return a.startDate-b.startDate;return b.endDate-a.endDate});
  }
  if(cat==='activity')return rows.sort(function(a,b){return b.eventDate-a.eventDate});
  return rows.sort(function(a,b){return b.date-a.date});
}
/* 總覽用：營運動態只顯示進行中＋即將開始 */
function newsForOverview(cat,max){
  var rows=newsList(cat);
  if(cat==='ops')rows=rows.filter(function(n){return opsState(n)!=='已結束'});
  return rows.slice(0,max);
}
function newsFind(id){return NEWS.filter(function(n){return n.id===id})[0]||null}

/* 公司大事紀：管理者維護，不開放投稿。cat＝分類（依需求表內容舉例），color 用於時間軸節點 */
var MILESTONE_CATS={'重大合作':'partner','服務上線':'launch','營運里程碑':'growth'};
/* 年度標語：大事紀內容頁上方年份軸使用；未設定時改顯示該年第一筆（最新）事件標題 */
var MILESTONE_YEARS={2018:'品牌起步',2020:'跨境拓展',2022:'服務升級',2024:'規模成長',2025:'會員里程碑',2026:'數位轉型年'};
var MILESTONES=[
  {date:'2026/11/02',cat:'服務上線',title:'EIP 企業資訊入口平台上線',desc:'表單申請與簽核全面數位化，第一階段上線請款單與簽呈單。'},
  {date:'2026/08/15',cat:'服務上線',title:'新版 App 上架',desc:'iOS／Android 同步改版，新增商品追蹤與到貨通知。'},
  {date:'2026/05/20',cat:'重大合作',title:'與日本物流夥伴簽署策略合作',desc:'擴大空運與海運集運合作，提升跨境物流時效。'},
  {date:'2026/02/10',cat:'服務上線',title:'大阪新倉啟用',desc:'倉儲面積擴大，日處理包裹量提升約 30%。'},
  {date:'2025/11/10',cat:'營運里程碑',title:'會員數突破 50 萬',desc:'累計註冊會員突破 50 萬人。'},
  {date:'2025/06/01',cat:'重大合作',title:'與日本大型拍賣平台合作',desc:'開放會員直接於站內競標，簡化代標流程。'},
  {date:'2024/09/18',cat:'營運里程碑',title:'年度訂單量創新高',desc:'單年度代購訂單量創下歷史新高。'},
  {date:'2024/03/05',cat:'服務上線',title:'集運合箱服務上線',desc:'會員可將多筆包裹合併寄送，降低國際運費。'},
  {date:'2022/07/12',cat:'服務上線',title:'官網全面改版',desc:'改版後支援行動裝置瀏覽與線上客服。'},
  {date:'2020/10/01',cat:'營運里程碑',title:'日本據點成立',desc:'於日本設立據點，就近處理採購與倉儲。'},
  {date:'2018/03/01',cat:'營運里程碑',title:'Bibian 比比昂品牌成立',desc:'以日本代購、代標服務起步。'}
];
MILESTONES.forEach(function(m){var p=m.date.split('/');m.d=new Date(+p[0],+p[1]-1,+p[2]);m.year=+p[0]});
MILESTONES.sort(function(a,b){return b.d-a.d});
function milestoneYears(){var ys=[];MILESTONES.forEach(function(m){if(ys.indexOf(m.year)<0)ys.push(m.year)});return ys.sort(function(a,b){return a-b})}
function milestoneYearLabel(y){if(MILESTONE_YEARS[y])return MILESTONE_YEARS[y];var f=MILESTONES.filter(function(m){return m.year===y})[0];return f?f.title:''}
