/* 公司虛擬信用卡管理（Demo）：共用範例資料與工具函式（管理端與「我的虛擬卡」共用）。
   一筆卡片＝依一張已核准請款單（付款方式＝公司虛擬信用卡）向銀行申請的一張虛擬子卡。
   卡號只保存前 6 後 4；完整卡號、效期、CVV 只在「我的虛擬卡」查看期限內示意顯示，不寫入任何紀錄。
   規則依《EIP_公司虛擬信用卡管理.md》；請款單欄位為暫記（VCM-022），請款單 Demo 尚未調整，這裡以示意資料代替。
   Demo 的操作暫存在瀏覽器分頁（sessionStorage），關閉分頁即恢復範例資料。 */
const vcPad=n=>String(n).padStart(2,'0');
const vcFmt=d=>`${d.getFullYear()}/${vcPad(d.getMonth()+1)}/${vcPad(d.getDate())}`;
function vcToday(){return vcFmt(new Date())}
function vcNow(){const d=new Date();return`${vcToday()} ${vcPad(d.getHours())}:${vcPad(d.getMinutes())}`}
function vcAddDays(ymd,n){const[y,m,d]=ymd.split('/').map(Number);const t=new Date(y,m-1,d);t.setDate(t.getDate()+n);return vcFmt(t)}
function vcDiffDays(a,b){const p=s=>{const[y,m,d]=s.split('/').map(Number);return new Date(y,m-1,d)};return Math.round((p(b)-p(a))/86400000)}

/* 本階段只有 CBS；結構保留公司對應不同母卡號（VCM-015） */
const VC_COMPANIES=[{name:'網家跨境服務股份有限公司',code:'CBS',parent:'000000******8801'}];
/* 建議額度參數（VCM-011；數值暫定，維護方式待確認 VCM-Q02） */
/* 查看期限（VCM-023，沿用 RD 做法）：未查看 7 天、首次查看後 3 天，重看不延長 */
const VC_SETTINGS={rates:{USD:35,JPY:0.22},feeRate:0.015,oneTimeDays:14,overRatio:2,viewDays:7,afterViewDays:3};
const VC_CURRENCY={TWD:'台幣',USD:'美金',JPY:'日幣',OTHER:'其他外幣'};
const VC_CUR_CODE={TWD:'NT$',USD:'USD',JPY:'JPY',OTHER:''};
const VC_TYPE={once:'一次性',recurring:'週期性'};
const VC_EMPLOYEES=[
  {name:'示範員工甲',code:'D001',dept:'人事總務課'},
  {name:'示範員工乙',code:'D002',dept:'客服部'},
  {name:'示範員工丙',code:'D003',dept:'人事總務課'},
  {name:'示範員工丁',code:'D004',dept:'代購部'}
];
const vcEmpLabel=e=>`${e.name} (${e.code})`;
const vcEmpOf=label=>VC_EMPLOYEES.find(e=>vcEmpLabel(e)===label);
const VC_STOP_REASONS=['不再使用','關聯單據停用','人員異動','疑似外洩','其他'];

/* 已核准、付款方式＝公司虛擬信用卡的請款單（示意） */
const VC_CLAIMS=[
  {no:'DEMO-FRE-2026-00121',applicant:'示範員工甲 (D001)',dept:'人事總務課',summary:'ChatGPT Business 年度訂閱',amount:11880,approved:'2026/11/25',currency:'USD',type:'recurring',per:30,periods:12,start:'2027/01/01',end:'2027/12/31'},
  {no:'DEMO-FRE-2026-00122',applicant:'示範員工乙 (D002)',dept:'客服部',summary:'客服辦公室螢幕採購',amount:18500,approved:'2026/11/26',currency:'TWD',type:'once'},
  {no:'DEMO-FRE-2026-00123',applicant:'示範員工丁 (D004)',dept:'代購部',summary:'日本電商分析工具年費',amount:25080,approved:'2026/11/27',currency:'JPY',type:'once',foreign:120000},
  {no:'DEMO-FRE-2026-00124',applicant:'示範員工丙 (D003)',dept:'人事總務課',summary:'設計素材網站訂閱（歐元）',amount:4320,approved:'2026/11/28',currency:'OTHER',otherName:'歐元',type:'recurring',per:10,periods:12,start:'2026/12/15',end:'2027/12/14'},
  {no:'DEMO-FRE-2026-00118',applicant:'示範員工丁 (D004)',dept:'代購部',summary:'AWS 測試環境',amount:49500,approved:'2026/11/20',currency:'USD',type:'recurring',per:250,periods:6,start:'2026/12/01',end:'2027/05/31'},
  {no:'DEMO-FRE-2026-00120',applicant:'示範員工乙 (D002)',dept:'客服部',summary:'客服通話系統月租',amount:21600,approved:'2026/11/18',currency:'TWD',type:'recurring',per:1800,periods:12,start:'2026/12/01',end:'2027/11/30'},
  {no:'DEMO-FRE-2026-00119',applicant:'示範員工甲 (D001)',dept:'人事總務課',summary:'Notion 團隊方案',amount:7920,approved:'2026/11/10',currency:'USD',type:'recurring',per:20,periods:12,start:'2026/11/15',end:'2027/11/14'},
  {no:'DEMO-FRE-2026-00116',applicant:'示範員工丙 (D003)',dept:'人事總務課',summary:'線上設計軟體年費',amount:200000,approved:'2026/11/20',currency:'TWD',type:'once'},
  {no:'DEMO-FRE-2026-00110',applicant:'示範員工甲 (D001)',dept:'人事總務課',summary:'Claude Team 訂閱',amount:11880,approved:'2026/11/05',currency:'USD',type:'recurring',per:30,periods:12,start:'2026/11/26',end:'2027/11/25'},
  {no:'DEMO-FRE-2026-00108',applicant:'示範員工乙 (D002)',dept:'客服部',summary:'Canva 團隊方案年費',amount:12000,approved:'2026/08/25',currency:'TWD',type:'once'},
  {no:'DEMO-FRE-2026-00095',applicant:'示範員工丁 (D004)',dept:'代購部',summary:'電商平台廣告儲值',amount:80000,approved:'2026/06/25',currency:'TWD',type:'recurring',per:13334,periods:6,start:'2026/07/01',end:'2026/12/31'},
  {no:'DEMO-FRE-2026-00080',applicant:'示範員工乙 (D002)',dept:'客服部',summary:'客服系統月租（舊）',amount:24000,approved:'2026/02/20',currency:'TWD',type:'recurring',per:2000,periods:12,start:'2026/03/01',end:'2027/02/28'},
  {no:'DEMO-FRE-2026-00090',applicant:'示範員工甲 (D001)',dept:'人事總務課',summary:'研討會報名費',amount:15000,approved:'2026/08/27',currency:'TWD',type:'once'},
  /* 以下為「我的虛擬卡」示範各狀態用（示範員工甲） */
  {no:'DEMO-FRE-2026-00125',applicant:'示範員工甲 (D001)',dept:'人事總務課',summary:'Zoom 會議方案',amount:5280,approved:'2026/11/30',currency:'USD',type:'recurring',per:15,periods:12,start:'2026/12/05',end:'2027/12/04'},
  {no:'DEMO-FRE-2026-00126',applicant:'示範員工甲 (D001)',dept:'人事總務課',summary:'辦公室印表機耗材',amount:6800,approved:'2026/11/28',currency:'TWD',type:'once'},
  {no:'DEMO-FRE-2026-00117',applicant:'示範員工甲 (D001)',dept:'人事總務課',summary:'Adobe Acrobat 授權',amount:9000,approved:'2026/11/15',currency:'USD',type:'recurring',per:23,periods:12,start:'2026/11/20',end:'2027/11/19'},
  {no:'DEMO-FRE-2026-00101',applicant:'示範員工甲 (D001)',dept:'人事總務課',summary:'Miro 白板方案',amount:4800,approved:'2026/10/01',currency:'USD',type:'recurring',per:10,periods:12,start:'2026/10/05',end:'2027/10/04'},
  {no:'DEMO-FRE-2026-00085',applicant:'示範員工甲 (D001)',dept:'人事總務課',summary:'Dropbox 團隊空間',amount:7200,approved:'2026/05/10',currency:'USD',type:'recurring',per:15,periods:12,start:'2026/05/15',end:'2027/05/14'}
];
const vcClaimOf=no=>VC_CLAIMS.find(c=>c.no===no);
/* 待建卡（VCM-026）：請款單建過任一張卡（任何狀態，含申請失敗）即離開待建卡；「不需建卡」的標記另存 */
const VC_SKIP_REASONS=['改用公司實體信用卡','已以其他方式付款','採購取消或暫緩','其他'];
const VC_SKIP_KEY='vcDemoSkip1';
function vcLoadSkip(){try{const s=sessionStorage.getItem(VC_SKIP_KEY);if(s)return JSON.parse(s)}catch(e){}return{'DEMO-FRE-2026-00124':{reason:'改用公司實體信用卡',note:'歐元網站不支援此卡別，改由實體卡支付',by:'示範員工甲 (D001)',at:'2026/11/29 10:20'}}}
function vcSaveSkip(m){try{sessionStorage.setItem(VC_SKIP_KEY,JSON.stringify(m))}catch(e){}}
const vcClaimHasCard=(no,cards)=>cards.some(c=>c.claimNo===no);

const T=vcToday();
const VC_SAMPLE=[
  /* 「我的虛擬卡」示範各狀態（使用人：示範員工甲） */
  {id:'VC-2026-00015',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00125',user:'示範員工甲 (D001)',dept:'人事總務課',purpose:'Zoom 會議方案',amount:5500,start:'2026/12/05',end:'2027/12/04',remark:'',status:'cvv',
   card:'000000******8840',expiry:'2027/12',issued:T+' 09:10',cvvSent:T+' 09:10',
   created:T+' 08:50',creator:'示範員工甲 (D001)',log:[[T+' 08:50','送出銀行申請','示範員工甲 (D001)',''],[T+' 09:10','銀行回傳卡號','系統','卡號 000000******8840；自動送出 CVV 查詢']]},
  {id:'VC-2026-00014',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00126',user:'示範員工甲 (D001)',dept:'人事總務課',purpose:'辦公室印表機耗材',amount:6800,start:'2026/11/29',end:'2026/12/13',remark:'',status:'failed',
   failMsg:'銀行回覆申請失敗（示意；正式代碼表待銀行提供 B02）',
   created:'2026/11/28 16:20',creator:'示範員工甲 (D001)',log:[['2026/11/28 16:20','送出銀行申請','示範員工甲 (D001)',''],['2026/11/28 16:35','申請失敗','系統','銀行回覆失敗（示意）']]},
  {id:'VC-2026-00013',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00117',user:'示範員工甲 (D001)',dept:'人事總務課',purpose:'Adobe Acrobat 授權',amount:9500,start:'2026/11/20',end:'2027/11/19',remark:'',status:'issued',
   card:'000000******1176',expiry:'2027/11',issued:'2026/11/18 10:00',delivered:'2026/11/18 10:01',firstView:'2026/11/18 10:20',viewUntil:'2026/11/21',
   created:'2026/11/18 09:40',creator:'示範員工甲 (D001)',log:[['2026/11/18 09:40','送出銀行申請','示範員工甲 (D001)',''],['2026/11/18 10:00','銀行回傳卡號','系統',''],['2026/11/18 10:01','取得 CVV、通知使用人','系統',''],['2026/11/18 10:20','使用人首次查看','示範員工甲 (D001)','']]},
  {id:'VC-2026-00012',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00101',user:'示範員工甲 (D001)',dept:'人事總務課',purpose:'Miro 白板方案',amount:5000,start:'2026/10/05',end:'2027/10/04',remark:'',status:'stopping',
   card:'000000******9031',expiry:'2027/10',issued:'2026/10/02 11:00',delivered:'2026/10/02 11:01',firstView:'2026/10/02 11:15',viewUntil:'2026/10/05',cleared:true,
   stopReason:'不再使用',stopNote:'專案結束',stopBy:'示範員工甲 (D001)',stopAt:T+' 08:30',
   created:'2026/10/02 10:40',creator:'示範員工甲 (D001)',log:[['2026/10/02 10:40','送出銀行申請','示範員工甲 (D001)',''],['2026/10/02 11:00','銀行回傳卡號','系統',''],['2026/10/02 11:01','取得 CVV、通知使用人','系統',''],[T+' 08:30','送出停卡','示範員工甲 (D001)','不再使用：專案結束']]},
  {id:'VC-2026-00011',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00085',user:'示範員工甲 (D001)',dept:'人事總務課',purpose:'Dropbox 團隊空間',amount:7500,start:'2026/05/15',end:'2027/05/14',remark:'',status:'stopped',
   card:'000000******2258',expiry:'2027/05',issued:'2026/05/12 14:00',delivered:'2026/05/12 14:01',firstView:'2026/05/12 14:30',viewUntil:'2026/05/15',cleared:true,
   stopReason:'不再使用',stopNote:'改用 Google Drive',stopBy:'示範員工甲 (D001)',stopAt:'2026/11/20 09:00',stopDone:'2026/11/20 09:05',
   created:'2026/05/12 13:40',creator:'示範員工甲 (D001)',log:[['2026/05/12 13:40','送出銀行申請','示範員工甲 (D001)',''],['2026/05/12 14:00','銀行回傳卡號','系統',''],['2026/05/12 14:01','取得 CVV、通知使用人','系統',''],['2026/11/20 09:00','送出停卡','示範員工甲 (D001)','不再使用：改用 Google Drive'],['2026/11/20 09:05','停卡完成','系統','銀行端卡號已刪除；寄送「停卡完成」']]},
  {id:'VC-2026-00009',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00120',user:'示範員工乙 (D002)',dept:'客服部',purpose:'客服通話系統月租',amount:22000,start:'2026/12/01',end:'2027/11/30',remark:'',status:'deliverError',
   card:'000000******5527',expiry:'2027/11',issued:'2026/11/30 14:20',cvvSent:'2026/11/30 14:21',
   created:'2026/11/30 13:58',creator:'示範員工甲 (D001)',log:[['2026/11/30 13:58','送出銀行申請','示範員工甲 (D001)',''],['2026/11/30 14:20','銀行回傳卡號','系統','卡號 000000******5527；自動送出 CVV 查詢'],['2026/11/30 15:21','交付異常','系統','CVV 查詢超過 1 小時未回傳（等待時間為示意）']]},
  {id:'VC-2026-00008',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00119',user:'示範員工甲 (D001)',dept:'人事總務課',purpose:'Notion 團隊方案',amount:8500,start:'2026/11/15',end:'2027/11/14',remark:'',status:'issued',
   card:'000000******6021',expiry:'2027/11',issued:'2026/11/12 10:05',delivered:'2026/11/12 10:06',firstView:'2026/11/12 10:30',viewUntil:'2026/11/15',
   created:'2026/11/12 09:40',creator:'示範員工甲 (D001)',log:[['2026/11/12 09:40','送出銀行申請','示範員工甲 (D001)',''],['2026/11/12 10:05','銀行回傳卡號','系統','卡號 000000******6021；自動送出 CVV 查詢'],['2026/11/12 10:06','取得 CVV、通知使用人','系統','寄送「卡號已發放」'],['2026/11/12 10:30','使用人首次查看','示範員工甲 (D001)',''],['2026/11/15 00:00','卡片資料已清除','系統','查看期限已到']]},
  {id:'VC-2026-00007',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00118',user:'示範員工丁 (D004)',dept:'代購部',purpose:'AWS 測試環境',amount:53300,start:'2026/12/03',end:'2027/05/31',remark:'',status:'applying',
   created:vcAddDays(T,-1)+' 10:12',creator:'示範員工甲 (D001)',log:[[vcAddDays(T,-1)+' 10:12','送出銀行申請','示範員工甲 (D001)','銀行已受理，等待開卡結果']]},
  {id:'VC-2026-00006',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00116',user:'示範員工丙 (D003)',dept:'人事總務課',purpose:'線上設計軟體年費',amount:200000,start:'2026/11/25',end:'2026/12/09',remark:'',status:'failed',
   failMsg:'銀行回覆申請失敗（示意；正式代碼表待銀行提供 B02）',
   created:'2026/11/24 15:40',creator:'示範員工甲 (D001)',log:[['2026/11/24 15:40','送出銀行申請','示範員工甲 (D001)',''],['2026/11/24 15:52','申請失敗','系統','銀行回覆失敗（示意）']]},
  {id:'VC-2026-00005',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00110',user:'示範員工甲 (D001)',dept:'人事總務課',purpose:'Claude Team 訂閱',amount:12100,start:'2026/11/26',end:'2027/11/25',remark:'',status:'issued',
   card:'000000******4312',expiry:'2027/11',issued:'2026/11/26 09:31',delivered:'2026/11/26 09:32',viewUntil:vcAddDays(T,3),
   created:'2026/11/26 09:05',creator:'示範員工甲 (D001)',log:[['2026/11/26 09:05','送出銀行申請','示範員工甲 (D001)',''],['2026/11/26 09:31','銀行回傳卡號','系統','卡號 000000******4312；自動送出 CVV 查詢'],['2026/11/26 09:32','取得 CVV、通知使用人','系統','寄送「卡號已發放」']]},
  {id:'VC-2026-00004',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00108',user:'示範員工乙 (D002)',dept:'客服部',purpose:'Canva 團隊方案年費',amount:12000,start:'2026/09/01',end:'2026/09/14',remark:'',status:'issued',
   card:'000000******7719',expiry:'2026/09',issued:'2026/08/28 14:02',delivered:'2026/08/28 14:03',firstView:'2026/08/28 14:10',viewUntil:'2026/08/31',
   created:'2026/08/28 13:40',creator:'示範員工甲 (D001)',log:[['2026/08/28 13:40','送出銀行申請','示範員工甲 (D001)',''],['2026/08/28 14:02','銀行回傳卡號','系統',''],['2026/08/28 14:03','取得 CVV、通知使用人','系統','']]},
  {id:'VC-2026-00003',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00095',user:'示範員工丁 (D004)',dept:'代購部',purpose:'電商平台廣告儲值',amount:80000,start:'2026/07/01',end:'2026/12/31',remark:'',status:'stopping',
   card:'000000******2085',expiry:'2026/12',issued:'2026/06/30 11:20',delivered:'2026/06/30 11:21',firstView:'2026/06/30 13:00',viewUntil:'2026/07/03',
   stopReason:'不再使用',stopNote:'廣告活動提前結束',stopBy:'示範員工甲 (D001)',stopAt:vcAddDays(T,-1)+' 09:48',
   created:'2026/06/30 10:55',creator:'示範員工甲 (D001)',log:[['2026/06/30 10:55','送出銀行申請','示範員工甲 (D001)',''],['2026/06/30 11:20','銀行回傳卡號','系統',''],['2026/06/30 11:21','取得 CVV、通知使用人','系統',''],[vcAddDays(T,-1)+' 09:48','送出停卡','示範員工甲 (D001)','不再使用：廣告活動提前結束']]},
  {id:'VC-2026-00002',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00080',user:'示範員工乙 (D002)',dept:'客服部',purpose:'客服系統月租（舊）',amount:24000,start:'2026/03/01',end:'2027/02/28',remark:'',status:'stopped',
   card:'000000******6650',expiry:'2027/02',issued:'2026/02/26 16:08',delivered:'2026/02/26 16:09',firstView:'2026/02/26 16:30',viewUntil:'2026/03/01',
   stopReason:'不再使用',stopNote:'改用新系統（見 VC-2026-00009）',stopBy:'示範員工甲 (D001)',stopAt:'2026/11/30 10:02',stopDone:'2026/11/30 10:05',
   created:'2026/02/26 15:30',creator:'示範員工甲 (D001)',log:[['2026/02/26 15:30','送出銀行申請','示範員工甲 (D001)',''],['2026/02/26 16:08','銀行回傳卡號','系統',''],['2026/02/26 16:09','取得 CVV、通知使用人','系統',''],['2026/11/30 10:02','送出停卡','示範員工甲 (D001)','不再使用：改用新系統'],['2026/11/30 10:05','停卡完成','系統','銀行端卡號已刪除；寄送「停卡完成」']]},
  {id:'VC-2026-00001',company:'網家跨境服務股份有限公司',claimNo:'DEMO-FRE-2026-00090',user:'示範員工甲 (D001)',dept:'人事總務課',purpose:'研討會報名費',amount:15000,start:'2026/09/01',end:'2026/09/14',remark:'',status:'issued',
   card:'000000******3301',expiry:'2026/09',issued:'2026/08/29 10:15',delivered:'2026/08/29 10:16',firstView:'2026/08/29 10:40',viewUntil:'2026/09/01',
   created:'2026/08/29 09:50',creator:'示範員工甲 (D001)',log:[['2026/08/29 09:50','送出銀行申請','示範員工甲 (D001)',''],['2026/08/29 10:15','銀行回傳卡號','系統',''],['2026/08/29 10:16','取得 CVV、通知使用人','系統','']]}
];
/* 刷卡紀錄（示意；正式資料來自銀行授權／阻斷通知與每日報表，金額口徑待確認 VCM-Q06） */
const VC_TX=[
  {card:'VC-2026-00005',at:'2026/11/26 10:02',merchant:'CLAUDE.AI SUBSCRIPTION',cur:'USD',orig:30,twd:1004,ok:true,auth:'381204'},
  {card:'VC-2026-00008',at:'2026/11/15 08:11',merchant:'NOTION LABS INC',cur:'USD',orig:20,twd:662,ok:true,auth:'550918'},
  {card:'VC-2026-00008',at:'2026/11/14 23:40',merchant:'NOTION LABS INC',cur:'USD',orig:20,twd:663,ok:false,auth:'—',note:'啟用日前刷卡，被拒絕'},
  {card:'VC-2026-00004',at:'2026/09/01 09:20',merchant:'CANVA* TEAMS',cur:'TWD',orig:12000,twd:12000,ok:true,auth:'207731'},
  {card:'VC-2026-00003',at:'2026/11/01 10:00',merchant:'GOOGLE ADS',cur:'TWD',orig:15000,twd:15000,ok:true,auth:'901233'},
  {card:'VC-2026-00003',at:'2026/10/01 10:00',merchant:'GOOGLE ADS',cur:'TWD',orig:15000,twd:15000,ok:true,auth:'882017'},
  {card:'VC-2026-00001',at:'2026/09/02 14:35',merchant:'ACCUPASS 活動通',cur:'TWD',orig:15000,twd:15000,ok:true,auth:'731150'},
  {card:'VC-2026-00012',at:'2026/11/05 09:30',merchant:'MIRO.COM',cur:'USD',orig:16,twd:531,ok:true,auth:'640221'},
  {card:'VC-2026-00012',at:'2026/10/05 09:30',merchant:'MIRO.COM',cur:'USD',orig:16,twd:528,ok:true,auth:'612984'},
  {card:'VC-2026-00011',at:'2026/06/12 11:05',merchant:'DROPBOX*TEAM',cur:'USD',orig:180,twd:5890,ok:true,auth:'480117'},
  {card:'VC-2026-00006',at:'2026/11/20 16:42',merchant:'FIGMA INC',cur:'USD',orig:4800,twd:157200,ok:true,auth:'773410'},
  {card:'VC-2026-00002',at:'2026/08/03 10:15',merchant:'ZENDESK INC',cur:'USD',orig:120,twd:3912,ok:true,auth:'390022'},
  {card:'VC-2026-00002',at:'2026/07/03 10:15',merchant:'ZENDESK INC',cur:'USD',orig:120,twd:3890,ok:true,auth:'360871'},
  {card:'VC-2026-00009',at:'2026/12/01 09:00',merchant:'TWILIO INC',cur:'USD',orig:200,twd:6540,ok:false,auth:'—',note:'啟用日前刷卡，被拒絕'}
];

/* sessionStorage：Demo 用，讓操作在列表、內容頁與「我的虛擬卡」之間看得到 */
const VC_KEY='vcDemoCards6';
function vcLoad(){try{const s=sessionStorage.getItem(VC_KEY);if(s)return JSON.parse(s)}catch(e){}return JSON.parse(JSON.stringify(VC_SAMPLE))}
function vcSave(list){try{sessionStorage.setItem(VC_KEY,JSON.stringify(list))}catch(e){}}
function vcReset(){try{sessionStorage.removeItem(VC_KEY);sessionStorage.removeItem(VC_SKIP_KEY)}catch(e){}}

/* 狀態 */
function vcState(c){if(c.status==='issued'&&c.end<vcToday())return'expired';return c.status}
const VC_STATE_TEXT={applying:'申請中',cvv:'取得 CVV 中',issued:'已發卡',deliverError:'交付異常',failed:'申請失敗',stopping:'停卡處理中',stopped:'已停卡',expired:'已到期'};
/* 多卡提醒只計入仍可能被使用的卡（VCM-010）；取得 CVV 中、交付異常為已發卡的交付階段，一併計入 */
const VC_ACTIVE=['applying','cvv','issued','deliverError','stopping'];
const vcIsActive=c=>VC_ACTIVE.includes(vcState(c));
/* 交付（查看）狀態：只對已發卡、本人綁卡有意義 */
function vcView(c){
  if(!c.delivered)return{key:'none',text:'—'};
  if(c.cleared||(c.viewUntil&&c.viewUntil<vcToday()))return{key:'cleared',text:'已清除'};
  return c.firstView?{key:'viewed',text:'已查看'}:{key:'unviewed',text:'未查看'};
}
const vcCanView=c=>vcState(c)==='issued'&&vcView(c).key!=='cleared'&&vcView(c).key!=='none';
const vcMoney=n=>'NT$ '+Math.round(Number(n||0)).toLocaleString('en-US');
const vcNum=n=>Number(n||0).toLocaleString('en-US');
const vcCompanyOf=name=>VC_COMPANIES.find(c=>c.name===name)||VC_COMPANIES[0];

/* 請款單的刷卡資訊文字 */
function vcClaimForeign(cl){return cl.type==='recurring'?cl.per*cl.periods:cl.foreign}
function vcClaimPayText(cl){
  const cur=cl.currency==='OTHER'?(cl.otherName||'其他外幣'):VC_CUR_CODE[cl.currency];
  if(cl.type==='recurring')return`每期 ${cur} ${vcNum(cl.per)} × ${cl.periods} 期`;
  if(cl.currency!=='TWD'&&cl.foreign)return`${cur} ${vcNum(cl.foreign)}（一次性）`;
  return'一次性';
}
/* 建議額度（VCM-011）：台幣＝請款金額；美金、日幣＝外幣金額 × 參考匯率 × (1＋手續費率)，無條件進位到整數（進位規則待確認 VCM-Q02）；其他外幣不提供 */
function vcSuggest(cl){
  if(!cl)return null;
  if(cl.currency==='TWD')return{value:cl.amount,formula:`請款單金額 ${vcMoney(cl.amount)}`};
  if(cl.currency==='USD'||cl.currency==='JPY'){
    const fx=vcClaimForeign(cl);if(!fx)return null;
    const rate=VC_SETTINGS.rates[cl.currency],fee=VC_SETTINGS.feeRate;
    const v=Math.ceil(fx*rate*(1+fee));
    return{value:v,formula:`${VC_CUR_CODE[cl.currency]} ${vcNum(fx)} × 參考匯率 ${rate} × (1 ＋ 手續費 ${(fee*100).toFixed(1)}%) ≒ ${vcMoney(v)}`};
  }
  return null;
}
/* 建議使用期間（VCM-018、VCM-022）：一次性＝設定日～設定日＋14 天；週期性＝請款單起迄日（起日早於設定日時改為設定日） */
function vcSuggestDates(cl){
  const t=vcToday();
  if(!cl)return{start:t,end:''};
  if(cl.type==='once')return{start:t,end:vcAddDays(t,VC_SETTINGS.oneTimeDays)};
  return{start:cl.start<t?t:cl.start,end:cl.end};
}
/* 示意用完整卡號、CVV（只在查看期限內顯示，不寫入任何紀錄） */
function vcFakeFull(c){const d=(c.card||'').replace(/\*/g,'');return d.slice(0,6)+'739105'+d.slice(-4)}
function vcFakeCvv(c){return String((parseInt((c.card||'0000').slice(-4),10)*7)%900+100)}
