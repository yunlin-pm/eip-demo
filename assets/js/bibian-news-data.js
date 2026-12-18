/* Bibian 動態 Demo 資料（員工活動紀錄對同仁顯示名稱為「Bibian 生活誌」）：總覽頁（近期營運動態、產業動態、員工活動紀錄、公司大事紀）、動態列表頁、動態內容頁、公司大事紀頁共用。
   ※ 內容皆為 Demo 示意資料，非實際公司事件。
   日期以「今天」往回推算（days：正數＝過去幾天、負數＝未來幾天），讓「進行中／即將開始」的示範不會隨時間失效。
   投稿規則：近期營運動態、產業動態、員工活動紀錄開放員工投稿，送出後狀態為「投稿待處理」，由管理者審核通過後才刊登；
   發佈狀態：投稿待處理／已發佈／不發佈（比照公告管理）；同仁端只顯示「已發佈」且「發佈公司」包含同仁所屬公司的資料。公司大事紀由管理者維護，不開放投稿。 */
var NEWS_TODAY=(function(){var t=new Date();t.setHours(0,0,0,0);return t})();
function newsDay(days){var d=new Date(NEWS_TODAY);d.setDate(d.getDate()-days);return d}
function newsFmt(d){var p=function(n){return String(n).padStart(2,'0')};return d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())}
function newsFmtShort(d){var p=function(n){return String(n).padStart(2,'0')};return p(d.getMonth()+1)+'/'+p(d.getDate())}
function newsEsc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* 三種可投稿的動態分類；tags＝各分類的內容標籤，tagDesc＝標籤涵蓋範圍（投稿時顯示在下拉選單下方） */
var NEWS_CATS={
  ops:{label:'近期營運動態',eyebrow:'OPS CALENDAR',desc:'當下及即將發生的營運事項分享',tags:['活動檔期','倉儲物流','業務拓展','營運調整','資訊系統','其他事項'],
    tagDesc:{'活動檔期':'行銷活動、促銷優惠、節慶檔期','倉儲物流':'倉庫盤點、出入庫、國際運輸、配送','業務拓展':'新增合作方、新商城、新市場、新服務模式','營運調整':'服務政策、收費標準、交易規則、金流及客服異動','資訊系統':'功能上線、系統維護、服務中斷','其他事項':'無法歸入上述分類的營運資訊'}},
  industry:{label:'產業動態',eyebrow:'INDUSTRY NEWS',desc:'產業資訊與知識分享',tags:[]},
  activity:{label:'Bibian 生活誌',eyebrow:'EMPLOYEE LIFE',desc:'企業文化、員工交流及活動紀錄',tags:[]}
};
var NEWS_CAT_ORDER=['ops','industry','activity'];

/* ops：營運行事曆。single＝單日事件（start＝end），否則為期間事件；start／end＝事件起迄日（相對今天的天數），超過結束日自動從總覽下架
   industry：不使用內容標籤；投稿方式 mode＝'url'（貼新聞網址，預設）或 'write'（自行撰稿）。
     貼網址：系統抓取標題、摘要與縮圖（網頁的 og:image）；url＝原文網址、source＝網站名稱（系統自動帶入，不另設欄位）、content＝推薦說明（選填）。
     自行撰稿：沒有 url，content＝文章內容（必填）。thumb＝縮圖（沒有時為 null，畫面只顯示文字）
   activity：不使用內容標籤；event＝活動日期（固定日期）、cover＝封面照片（null 時顯示色塊示意）、coverPos＝封面裁切位置（直式海報可指定顯示區域）、photos＝相簿張數（1 張以下不顯示張數） */
var NEWS=[
  {id:'OPS-2026-0018',cat:'ops',tag:'活動檔期',days:3,start:3,end:-12,title:'年末感謝祭：日本樂天、Yahoo 拍賣代購手續費 8 折',summary:'12/04～12/19 代購手續費 8 折，客服與倉庫請預先因應訂單量成長約 30%。',author:'示範員工F(D006)',
   content:'<p>年末感謝祭活動已開跑，期間內日本樂天、Yahoo 拍賣代購手續費一律 8 折。</p><ul><li><b>活動期間</b>：即日起至活動結束日</li><li><b>預估影響</b>：訂單量較平日成長約 30%</li><li><b>相關單位</b>：客服請預先準備常見問題回覆；倉庫請留意入庫量</li></ul>'},
  {id:'OPS-2026-0017',cat:'ops',companies:['CBS','BBN'],tag:'倉儲物流',days:1,start:-5,end:-12,title:'大阪倉年末盤點，暫停入庫 2 天',summary:'大阪倉將於年末盤點期間暫停入庫，已入庫商品出貨不受影響。',author:'示範員工D(D004)',
   content:'<p>大阪倉將進行年末盤點，盤點期間暫停入庫作業 2 天。</p><p>已完成入庫的商品，出貨作業不受影響。盤點期間送達的包裹將於盤點結束後依序入庫，請客服協助回覆會員詢問。</p>'},
  {id:'OPS-2026-0016',cat:'ops',companies:['CBS','BBN'],tag:'倉儲物流',days:6,start:6,end:-20,title:'空運集運班次調整：每週二、五加開班次',summary:'因應年末旺季，空運集運每週加開 2 個班次，平均到貨天數縮短約 1 天。',author:'示範員工A(D001)',
   content:'<p>因應年末旺季，空運集運自即日起每週二、五加開班次。</p><p>預估平均到貨天數縮短約 1 天，前台到貨時間說明已同步更新。</p>'},
  {id:'OPS-2026-0015',cat:'ops',tag:'活動檔期',days:2,start:-15,end:-40,title:'2027 新春福袋預購活動預告',summary:'日本新春福袋預購將於下個月開放，商品頁與宣傳素材準備中。',author:'示範員工F(D006)',
   content:'<p>2027 新春福袋預購活動即將開放，預計上架品牌約 120 個。</p><p>商品頁與宣傳素材由行銷部準備中，上線前會再通知各單位。</p>'},
  {id:'OPS-2026-0014',cat:'ops',tag:'倉儲物流',days:2,single:true,start:-8,end:-8,title:'台灣端宅配年末出貨截止日公告',summary:'年末最後一批宅配出貨日已確定，請客服提前告知會員安排收件。',author:'示範員工A(D001)',
   content:'<p>台灣端宅配年末最後一批出貨日已確定，截止日後的包裹將於新年後依序配送。</p><p>請客服提前告知會員，並更新前台公告。</p>'},
  {id:'OPS-2026-0021',cat:'ops',tag:'資訊系統',days:0,single:true,start:0,end:0,title:'EIP 投稿功能今日上線，歡迎同仁分享營運動態',summary:'即日起可在總覽投稿近期營運動態、產業動態與生活誌，經審核後刊登。',author:'示範員工A(D001)',
   content:'<p>EIP 投稿功能今日上線！同仁可在總覽各區塊點「投稿」分享近期營運動態、產業動態與 Bibian 生活誌，經管理者審核後刊登。</p>'},
  {id:'OPS-2026-0020',cat:'ops',tag:'資訊系統',days:1,single:true,start:-6,end:-6,title:'會員系統例行維護，凌晨 2:00～5:00 暫停登入',summary:'維護期間前台暫停登入與下單，客服請提前回覆會員詢問。',author:'示範員工E(D005)',
   content:'<p>會員系統將進行例行維護，維護時段為凌晨 2:00～5:00。</p><p>維護期間前台暫停登入與下單，已成立的訂單不受影響。請客服提前回覆會員詢問。</p>'},
  {id:'OPS-2026-0019',cat:'ops',tag:'業務拓展',days:1,start:-25,end:-60,title:'新增韓國商城代購服務，預計下月上線',summary:'新增韓國購物平台代購，商品頁與運費說明準備中。',author:'示範員工H(D008)',
   content:'<p>預計下個月開放韓國購物平台代購服務，首波支援 3 個商城。</p><p>商品頁、運費與關稅說明由產品部準備中，上線前會再通知各單位。</p>'},
  /* 以下為後台 Demo 用：投稿待處理／不發佈（同仁端不顯示）。submittedAt＝投稿時間、editedAt＝最後編輯時間（[幾天前,'HH:MM']）；companies＝發佈公司，投稿時預設為投稿人所屬公司 */
  {id:'OPS-2026-0024',cat:'ops',companies:['BBN'],tag:'倉儲物流',status:'投稿待處理',days:0,submittedAt:[0,'09:12'],start:-12,end:-31,title:'東京倉 12/20 起延長收貨時間至 21:00',summary:'年末旺季期間延長東京倉收貨時間，出貨作業時間不變。',author:'示範員工D(D004)',
   content:'<p>因應年末旺季，東京倉自 12/20 起延長收貨時間至 21:00，至 1/8 止。</p><p>出貨作業時間不變，請客服留意會員詢問。</p>'},
  {id:'OPS-2026-0023',cat:'ops',companies:['CBS'],tag:'營運調整',status:'投稿待處理',days:1,submittedAt:[1,'16:40'],single:true,start:-24,end:-24,title:'日本 Yahoo 拍賣代標手續費 1/1 起調整',summary:'代標手續費自 1/1 起調整，前台收費說明與客服話術需同步更新。',author:'示範員工F(D006)',
   content:'<p>日本 Yahoo 拍賣代標手續費自 1/1 起調整，新費率說明將於 12/20 前公告於前台。</p><p>請客服與行銷同步更新收費說明。</p>'},
  {id:'OPS-2026-0022',cat:'ops',companies:['CBS'],tag:'其他事項',status:'投稿待處理',days:2,submittedAt:[2,'11:05'],single:true,start:-18,end:-18,title:'12/26 下午各樓層年末大掃除',summary:'12/26 14:00 起各樓層統一清潔，請同仁提前整理座位。',author:'示範員工G(D007)',
   content:'<p>12/26（六）14:00 起各樓層統一進行年末大掃除，請同仁提前整理座位與公共區域個人物品。</p>'},
  {id:'OPS-2026-0011',cat:'ops',tag:'活動檔期',status:'不發佈',companies:['CBS'],days:3,submittedAt:[3,'10:20'],editor:'示範員工A(D001)',editedAt:[3,'14:02'],note:'活動條件尚未經行銷部確認（免運門檻與期間未定），暫不發佈。',start:-10,end:-16,title:'聖誕節限時免運活動',summary:'聖誕節期間國際運費限時免運。',author:'示範員工H(D008)',
   content:'<p>聖誕節期間國際運費限時免運，詳細門檻待確認。</p>'},
  {id:'OPS-2026-0010',cat:'ops',tag:'倉儲物流',status:'不發佈',companies:['CBS','BBN'],days:5,submittedAt:[5,'08:30'],editor:'示範員工A(D001)',editedAt:[4,'17:25'],note:'已恢復正常出貨，資訊已過時。',start:5,end:3,title:'大阪倉臨時停電，暫停出貨',summary:'大阪倉因臨時停電暫停出貨，恢復時間另行通知。',author:'示範員工D(D004)',
   content:'<p>大阪倉因臨時停電暫停出貨，恢復時間另行通知。</p>'},
  {id:'OPS-2026-0009',cat:'ops',companies:['BBN'],tag:'營運調整',days:1,start:-2,end:-2,single:true,title:'比比昂株式會社 12/10 社內系統移轉',summary:'日本辦公室社內系統移轉，當天下午暫停使用。',author:'示範員工D(D004)',
   content:'<p>比比昂株式會社社內系統將於 12/10 下午移轉，期間暫停使用。</p>'},
  /* 具「投稿直接發佈」權限者（老闆／特定高階主管）的投稿：direct＝true，送出即為已發佈 */
  {id:'OPS-2026-0008',cat:'ops',companies:['CBS','BBN'],direct:true,tag:'其他事項',days:0,submittedAt:[0,'08:05'],editor:'示範員工K(D011)',editedAt:[0,'08:05'],single:true,start:-28,end:-28,title:'2027 年度營運目標說明會 1/5 舉行',summary:'全體同仁 1/5 上午 10:00 線上參加，會後提供簡報。',author:'示範員工K(D011)',
   content:'<p>2027 年度營運目標說明會將於 1/5（二）上午 10:00 以線上方式舉行，請全體同仁準時參加，會後提供簡報與錄影。</p>'},
  {id:'OPS-2026-0012',cat:'ops',tag:'營運調整',days:40,start:40,end:20,title:'海運集運報關流程調整',summary:'海運集運報關改由新合作報關行處理，流程與時效說明。',author:'示範員工A(D001)',
   content:'<p>海運集運報關改由新合作報關行處理，整體時效維持不變。</p>'},

  /* 具「投稿直接發佈」權限者的投稿：direct＝true，送出即為已發佈 */
  {id:'IND-2026-0020',cat:'industry',companies:['CBS','BBN','ASL'],direct:true,days:0,submittedAt:[0,'07:50'],editor:'示範員工K(D011)',editedAt:[0,'07:50'],mode:'write',title:'2027 跨境電商三個值得關注的趨勢',summary:'整理二手精品、會員訂閱與 AI 客服三個趨勢，提供各部門規劃明年工作參考。',url:'',thumb:null,author:'示範員工K(D011)',
   content:'<p>年度規劃前，整理三個我認為明年最值得關注的趨勢，供各部門參考：</p><ol><li><b>二手精品</b>：海外需求持續成長，鑑定與成色說明是關鍵。</li><li><b>會員訂閱</b>：同業陸續推出月費制集運，可評估我們的方案。</li><li><b>AI 客服</b>：先從對話摘要與工單分類開始導入。</li></ol>'},
  {id:'IND-2026-0024',cat:'industry',companies:['CBS','BBN'],days:1,title:'日本二手精品市場持續成長，跨境需求以台灣、香港為主',summary:'日本二手精品市場規模連續五年成長，海外買家占比明顯提升。',source:'示意財經新聞',url:'https://news.example.com/2026/12/jp-luxury-resale',thumb:'assets/img/news/ind-market.svg',author:'示範員工H(D008)',
   content:'<p>二手精品類別的海外需求成長很快，商品頁的鑑定與成色說明值得加強。</p>'},
  {id:'IND-2026-0023',cat:'industry',days:5,title:'生成式 AI 應用於電商客服的三種常見做法',summary:'整理 AI 自動回覆、客服輔助摘要與工單分類三種導入方式與注意事項。',source:'示意科技媒體',url:'https://tech.example.com/ai-ecommerce-cs',thumb:'assets/img/news/ind-ai.svg',author:'示範員工E(D005)',
   content:'<p>文中提到的「客服對話摘要」很適合我們交接班使用，推薦客服與資訊部一起看。</p>'},
  {id:'IND-2026-0022',cat:'industry',days:9,title:'同業推出日本集運會員訂閱制方案',summary:'同業推出月費制集運方案，包含免倉儲費與合箱優惠，整理方案內容供參考。',source:'示意電商新聞',url:'https://ec.example.com/news/subscription-forwarding',thumb:null,author:'示範員工H(D008)',
   content:''},
  {id:'IND-2026-0021',cat:'industry',companies:['CBS','BBN','ASL'],days:16,title:'日圓匯率走勢對跨境購物需求的影響',summary:'日圓維持相對低檔，帶動日本跨境購物需求，觀察近一季訂單變化。',source:'示意財經新聞',url:'https://news.example.com/2026/11/jpy-cross-border',thumb:'assets/img/news/ind-yen.svg',author:'示範員工I(D009)',
   content:''},
  {id:'IND-2026-0019',cat:'industry',days:30,mode:'write',title:'物流追蹤 API 整合常見問題整理',summary:'整理與日本物流商 API 介接時常見的狀態對應與時區問題。',url:'',thumb:null,author:'示範員工E(D005)',
   content:'<p>這半年陸續和幾家日本物流商介接追蹤 API，整理三個最常遇到的問題，給之後接新物流商的同仁參考：</p><ol><li><b>狀態碼對應</b>：各家「已出貨」「轉運中」的定義不同，建議先建一張對照表再開發。</li><li><b>時區</b>：日方回傳多為 JST，存入前請統一轉成 UTC。</li><li><b>重複推播</b>：同一狀態可能推送多次，接收端要做冪等處理。</li></ol>'},

  /* 產業動態管理 Demo：投稿待處理／不發佈（同仁端不顯示）；companies＝發佈公司，投稿時預設為投稿人所屬公司 */
  {id:'IND-2026-0028',cat:'industry',companies:['CBS'],status:'投稿待處理',days:0,submittedAt:[0,'08:47'],mode:'write',title:'日本郵便國際小包資費調整重點整理',summary:'整理日本郵便明年起國際小包資費與尺寸規定的調整，供客服與物流參考。',url:'',thumb:null,author:'示範員工E(D005)',
   content:'<p>日本郵便公告明年起調整國際小包資費，整理三個和我們相關的重點：</p><ol><li><b>資費</b>：亞洲地區平均調漲約 8%。</li><li><b>尺寸</b>：長寬高合計上限不變，單邊上限調整。</li><li><b>追蹤</b>：所有小包預設附追蹤號碼。</li></ol>'},
  {id:'IND-2026-0027',cat:'industry',companies:['BBN'],status:'投稿待處理',days:1,submittedAt:[1,'15:22'],title:'日本二手市場平台加強仿冒品審查機制',summary:'日本主要二手平台導入 AI 影像辨識與第三方鑑定，降低仿冒品流通。',source:'示意科技媒體',url:'https://tech.example.com/jp-resale-authentication',thumb:'assets/img/news/ind-ai.svg',author:'示範員工D(D004)',
   content:'<p>和我們精品代購的鑑定流程相關，提供參考。</p>'},
  {id:'IND-2026-0025',cat:'industry',companies:['CBS'],status:'不發佈',days:4,submittedAt:[4,'11:30'],editor:'示範員工A(D001)',editedAt:[3,'10:15'],note:'與 IND-2026-0024 主題重複，暫不發佈。',title:'二手精品跨境交易持續升溫',summary:'二手精品海外買家增加，台灣、香港需求最明顯。',source:'示意財經新聞',url:'https://news.example.com/2026/12/resale-cross-border',thumb:null,author:'示範員工I(D009)',
   content:''},
  /* 我的投稿 Demo：登入者示範員工A(D001) 尚未發佈的投稿（同仁端不顯示） */
  {id:'IND-2026-0026',cat:'industry',status:'投稿待處理',days:0,submittedAt:[0,'10:20'],title:'跨境電商物流成本上升，業者改採合箱與預購降低運費',summary:'整理近期國際運費上漲下，同業調整合箱與預購策略的做法。',source:'示意電商新聞',url:'https://ec.example.com/news/shipping-cost',thumb:null,author:'示範員工A(D001)',
   content:'<p>可作為我們調整合箱優惠的參考。</p>'},
  /* 員工活動紀錄管理 Demo：投稿待處理（同仁端不顯示）、投稿直接發佈 */
  {id:'ACT-2026-0018',cat:'activity',companies:['CBS'],status:'投稿待處理',event:'2026/12/05',submittedAt:[0,'09:40'],title:'客服部年末聚餐',summary:'感謝客服夥伴這一年的辛勞，部門一起吃火鍋聚餐。',author:'示範員工F(D006)',cover:null,icon:'🍲',tone:'orange',photos:12,
   content:'<p>年末旺季前，客服部一起吃火鍋聚餐，謝謝大家這一年的辛勞！</p>'},
  {id:'ACT-2026-0017',cat:'activity',companies:['BBN'],status:'投稿待處理',event:'2026/11/29',submittedAt:[2,'18:15'],title:'東京辦公室秋季健行',summary:'日本同仁一起到高尾山健行賞楓，天氣很好。',author:'示範員工D(D004)',cover:null,icon:'🍁',tone:'yellow',photos:9,
   content:'<p>東京辦公室同仁一起到高尾山健行，正好遇到楓葉最紅的時候。</p>'},
  {id:'ACT-2026-0016',cat:'activity',companies:['CBS','BBN','ASL'],direct:true,event:'2025/10/30',pub:'2025/10/31',editor:'示範員工K(D011)',title:'年度優秀同仁表揚',summary:'恭喜今年獲選的 12 位優秀同仁，謝謝大家的付出。',author:'示範員工K(D011)',cover:null,icon:'🏆',tone:'yellow',photos:5,
   content:'<p>恭喜今年獲選的 12 位優秀同仁！謝謝大家這一年的付出，也謝謝所有一起努力的夥伴。</p>'},
  {id:'ACT-2026-0015',cat:'activity',status:'不發佈',event:'2026/11/28',pub:'2026/11/30',submittedAt:[9,'17:10'],title:'資訊系統部週五下午茶',summary:'慶祝專案階段完成，部門一起享用下午茶。',author:'示範員工A(D001)',cover:null,icon:'🍰',tone:'orange',photos:6,note:'部門內部活動，不發佈於生活誌。',
   content:'<p>慶祝專案階段完成，部門一起享用下午茶。</p>'},
  {id:'ACT-2026-0013',cat:'activity',event:'2025/12/24',pub:'2025/12/05',title:'🎄比比昂聖誕同樂會🎄',summary:'叮叮噹～聖誕節快到啦！🎅 福委會來揪大家一起過聖誕，',author:'福委會',cover:'assets/img/activities/2025-christmas-party.jpg',icon:'🎄',tone:'red',photos:1,
   content:'<p>叮叮噹～聖誕節快到啦！🎅 福委會來揪大家一起過聖誕！</p><ul><li><b>時間</b>：2025/12/24（三）15:30</li><li><b>地點</b>：六樓大門前</li><li>當天會有餐盒跟小遊戲唷！</li></ul>'},
  {id:'ACT-2026-0012',cat:'activity',event:'2025/11/11',pub:'2025/11/05',title:'\\ 加碼 / 雙11福委加碼即享券',summary:'大家一起在雙11並肩作戰！福委為大家加油打氣～',author:'福委會',cover:'assets/img/activities/2025-double11-coupon.jpg',icon:'🎟️',tone:'red',photos:1,
   content:'<p>大家一起在雙11並肩作戰！福委為大家加油打氣～</p>'},
  {id:'ACT-2026-0011',cat:'activity',event:'2026/09/23',title:'中秋活動｜剝柚子大賽',summary:'同仁一起挑戰剝柚子速度，看看本次活動的精彩紀錄。',author:'示範員工G(D007)',cover:'assets/img/activities/2026-pomelo-event.jpg',icon:'🍊',tone:'yellow',photos:24,
   content:'<p>中秋節前夕，各部門同仁齊聚一堂挑戰剝柚子速度，現場笑聲不斷。</p><p>感謝大家熱情參與，更多照片請見下方活動相簿。</p>'},
  {id:'ACT-2026-0010',cat:'activity',event:'2025/10/15',title:'新進同仁教育訓練',summary:'說明公司制度、資訊安全與常用系統操作，課程簡報已放在共用資料夾。',author:'示範員工A(D001)',cover:null,icon:'📚',tone:'blue',photos:8,
   content:'<p>本次新進同仁教育訓練說明公司制度、資訊安全規範與常用系統操作。</p><p>課程簡報已放在共用資料夾，歡迎同仁複習。</p>'},
  {id:'ACT-2026-0009',cat:'activity',event:'2025/09/26',title:'資訊系統部 Q3 部門聚餐',summary:'慶祝第三季專案順利完成，資訊系統部全員聚餐。',author:'示範員工E(D005)',cover:null,icon:'🍲',tone:'orange',photos:15,
   content:'<p>慶祝第三季專案順利完成，資訊系統部全員聚餐，感謝大家這一季的努力。</p>'},
  {id:'ACT-2026-0008',cat:'activity',event:'2025/08/15',title:'夏季公益：舊衣與文具募集',summary:'共募集舊衣 48 箱、文具 320 件，已送至合作社福團體，感謝同仁熱情參與。',author:'示範員工G(D007)',cover:null,icon:'🎁',tone:'green',photos:12,
   content:'<p>夏季公益募集活動圓滿結束，共募集舊衣 48 箱、文具 320 件，已全數送至合作社福團體。</p><p>感謝各部門同仁熱情參與！</p>'},
  {id:'ACT-2026-0007',cat:'activity',event:'2025/01/17',title:'2024 年度尾牙暨頒獎典禮',summary:'年度尾牙圓滿落幕，恭喜各獎項得主。',author:'示範員工G(D007)',cover:null,icon:'🎉',tone:'red',photos:86,
   content:'<p>2024 年度尾牙暨頒獎典禮圓滿落幕，恭喜各獎項得主。</p>'}
];
NEWS.forEach(function(n){
  n.status=n.status||'已發佈';
  n.companies=n.companies||['CBS'];   // 發佈公司（近期營運動態、產業動態、員工活動紀錄皆有；示意資料未指定時為 CBS）
  if(n.cat==='industry')n.mode=n.mode||'url';
  // 員工活動使用固定活動日期（event）；刊登日期 pub，未填時為活動日後 2 天。可刊登活動預告（活動日在未來，例如聖誕同樂會海報）
  if(n.cat==='activity'&&n.event){var p=n.event.split('/');n.eventDate=new Date(+p[0],+p[1]-1,+p[2]);if(n.pub){var q=n.pub.split('/');n.date=new Date(+q[0],+q[1]-1,+q[2])}else{n.date=new Date(n.eventDate);n.date.setDate(n.date.getDate()+2)}}
  else n.date=newsDay(n.days);
  if(n.cat==='ops'){n.startDate=newsDay(n.start);n.endDate=newsDay(n.end)}
});
/* 近期營運動態狀態：即將開始（未到開始日）／進行中／已結束（超過結束日，自動從總覽下架） */
/* 後台用時間欄位：投稿時間（新增時間）、最後編輯時間（[幾天前,'HH:MM'] 轉為 Date）。
   已發佈的示意資料未指定時：投稿時間＝刊登前一天 10:00、最後編輯者＝示範員工A(D001)、最後編輯時間＝刊登日 09:30；投稿待處理尚未有人編輯 */
function newsTime(v){if(!v)return null;var d=newsDay(v[0]),t=v[1].split(':');d.setHours(+t[0],+t[1]);return d}
NEWS.forEach(function(n){
  n.submitted=newsTime(n.submittedAt)||(function(){var d=new Date(n.date);d.setDate(d.getDate()-1);d.setHours(10,0);return d})();
  if(n.direct&&!n.editedAt){n.submitted=new Date(n.date);n.submitted.setHours(9,10);n.editor=n.author;n.edited=n.submitted}   // 投稿直接發佈：送出即發佈，最後編輯＝投稿人、時間＝投稿時間
  else if(n.status==='已發佈'){n.editor=n.editor||'示範員工A(D001)';n.edited=newsTime(n.editedAt)||(function(){var d=new Date(n.date);d.setHours(9,30);return d})()}
  else if(n.editedAt){n.edited=newsTime(n.editedAt)}
});
function newsFmtTime(d){if(!d)return'';var p=function(x){return String(x).padStart(2,'0')};return newsFmt(d)+' '+p(d.getHours())+':'+p(d.getMinutes())}
/* 發佈狀態（比照公告管理）：投稿待處理＝同仁投稿、尚未處理；已發佈＝同仁端顯示；不發佈＝不顯示 */
var NEWS_PUB_STATES=['投稿待處理','已發佈','不發佈'];
/* 發佈公司（同公告管理的公告公司）；Demo 登入者示範員工A所屬公司為 CBS */
var NEWS_COMPANIES={CBS:'網家跨境服務股份有限公司',BBN:'比比昂株式會社',ASL:'空中補給股份有限公司'};
var NEWS_COMPANY_SHORT={CBS:'網家跨境',BBN:'比比昂',ASL:'空中補給'};
var NEWS_VIEWER_COMPANY='CBS';
function newsAdminList(cat){return NEWS.filter(function(n){return n.cat===cat})}

/* 近期營運動態（營運行事曆）分組：以今天（T）為準、起迄日都含當天。單日事件的起迄日都是事件日期。
   today＝今天在事件期間內（單日事件＝當天；期間事件＝開始日 ≤ T ≤ 結束日）；soon＝開始日 > T；past＝結束日 < T */
function opsGroup(n){if(n.startDate>NEWS_TODAY)return'soon';if(n.endDate<NEWS_TODAY)return'past';return'today'}
/* 狀態文字：今日（今天的單日事件）／進行中（今天在期間內的期間事件）／即將開始／已結束 */
function opsState(n){var g=opsGroup(n);if(g==='soon')return'即將開始';if(g==='past')return'已結束';return n.single?'今日':'進行中'}
/* 同仁端可見：已發佈，且發佈公司包含同仁所屬公司（未設定發佈公司的分類視為全部公司） */
function newsList(cat){
  var rows=NEWS.filter(function(n){return n.cat===cat&&n.status==='已發佈'&&(!n.companies||n.companies.indexOf(NEWS_VIEWER_COMPANY)>=0)});
  if(cat==='ops'){
    // 單一排序規則（總覽與列表共用）：今天 → 即將發生 → 已結束
    //   今天：單日事件在前，其次期間事件依結束日由近到遠；即將發生：依開始日由近到遠；已結束：依結束日由新到舊
    //   同順位再依刊登日新到舊、編號，避免重新整理時順序跳動
    var rank={today:0,soon:1,past:2};
    return rows.sort(function(a,b){
      var ga=opsGroup(a),gb=opsGroup(b),d=0;if(ga!==gb)return rank[ga]-rank[gb];
      if(ga==='today')d=(a.single?0:1)-(b.single?0:1)||a.endDate-b.endDate;
      else if(ga==='soon')d=a.startDate-b.startDate;
      else d=b.endDate-a.endDate;
      return d||b.date-a.date||(a.id<b.id?-1:1);
    });
  }
  if(cat==='activity')return rows.sort(function(a,b){return b.eventDate-a.eventDate});
  return rows.sort(function(a,b){return b.date-a.date});
}
/* 總覽：依上面的順序取前 N 筆（近期營運動態 7 筆、產業動態 6 筆）；今天＋即將發生不足 N 筆時，才由最近結束的事件補上 */
function newsForOverview(cat,max){return newsList(cat).slice(0,max)}
/* 產業動態總覽的推薦說明：只有「貼新聞網址」且有填推薦說明才顯示；去掉 HTML 後只取第一句（到第一個。！？為止），畫面上再以單行省略 */
function newsRecommendLine(html){var t=String(html||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();if(!t)return'';var m=t.match(/^.*?[。！？!?]/);return m?m[0]:t}
function newsRecommend(n){return n.cat==='industry'&&n.mode!=='write'&&n.url?newsRecommendLine(n.content):''}
function newsFind(id){return NEWS.filter(function(n){return n.id===id})[0]||null}

/* 公司大事紀：管理者維護，不開放投稿。cat＝分類（依需求表內容舉例），color 用於時間軸節點 */
/* 公司大事紀：不開放投稿，由管理者在「企業資訊管理 › 公司大事紀」新增、編輯、刪除（不設發佈狀態，儲存即顯示）。 */
var MILESTONE_CATS={'重大合作':'partner','服務上線':'launch','營運里程碑':'growth'};
/* 年度標語：大事紀內容頁上方年份軸使用；未設定時改顯示該年第一筆（最新）事件標題 */
var MILESTONE_YEARS={2018:'品牌起步',2020:'跨境拓展',2022:'服務升級',2024:'規模成長',2025:'會員里程碑',2026:'數位轉型年'};
var MILESTONES=[
  {id:'MS-0011',date:'2026/11/02',cat:'服務上線',title:'EIP 企業資訊入口平台上線',desc:'表單申請與簽核全面數位化，第一階段上線請款單與簽呈單。'},
  {id:'MS-0010',date:'2026/08/15',cat:'服務上線',title:'新版 App 上架',desc:'iOS／Android 同步改版，新增商品追蹤與到貨通知。'},
  {id:'MS-0009',date:'2026/05/20',cat:'重大合作',title:'與日本物流夥伴簽署策略合作',desc:'擴大空運與海運集運合作，提升跨境物流時效。'},
  {id:'MS-0008',date:'2026/02/10',cat:'服務上線',title:'大阪新倉啟用',desc:'倉儲面積擴大，日處理包裹量提升約 30%。'},
  {id:'MS-0007',date:'2025/11/10',cat:'營運里程碑',title:'會員數突破 50 萬',desc:'累計註冊會員突破 50 萬人。'},
  {id:'MS-0006',date:'2025/06/01',cat:'重大合作',title:'與日本大型拍賣平台合作',desc:'開放會員直接於站內競標，簡化代標流程。'},
  {id:'MS-0005',date:'2024/09/18',cat:'營運里程碑',title:'年度訂單量創新高',desc:'單年度代購訂單量創下歷史新高。'},
  {id:'MS-0004',date:'2024/03/05',cat:'服務上線',title:'集運合箱服務上線',desc:'會員可將多筆包裹合併寄送，降低國際運費。'},
  {id:'MS-0003',date:'2022/07/12',cat:'服務上線',title:'官網全面改版',desc:'改版後支援行動裝置瀏覽與線上客服。'},
  {id:'MS-0002',date:'2020/10/01',cat:'營運里程碑',title:'日本據點成立',desc:'於日本設立據點，就近處理採購與倉儲。'},
  {id:'MS-0001',date:'2018/03/01',cat:'營運里程碑',title:'Bibian 比比昂品牌成立',desc:'以日本代購、代標服務起步。'}
];
/* 後台用：id＝編號（新增時由系統產生）；editor／edited＝最後編輯者與時間（示意資料未指定時為示範員工A(D001)、事件日 10:00） */
MILESTONES.forEach(function(m){var p=m.date.split('/');m.d=new Date(+p[0],+p[1]-1,+p[2]);m.year=+p[0];m.editor=m.editor||'示範員工A(D001)';if(!m.edited){m.edited=new Date(m.d);m.edited.setHours(10,0)}});
MILESTONES.sort(function(a,b){return b.d-a.d});
function milestoneYears(){var ys=[];MILESTONES.forEach(function(m){if(ys.indexOf(m.year)<0)ys.push(m.year)});return ys.sort(function(a,b){return a-b})}
function milestoneYearLabel(y){if(MILESTONE_YEARS[y])return MILESTONE_YEARS[y];var f=MILESTONES.filter(function(m){return m.year===y})[0];return f?f.title:''}
