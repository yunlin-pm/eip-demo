/* 公司虛擬信用卡（額度版）Demo 資料與共用函式
   新方向（2026-12-03 會議、12-04 主管同意）：比照個人信用卡。
   - 員工提出「虛擬卡額度申請」（附佐證）→ 簽核 → 作業管理執行（開新卡或調整既有卡）→ 刷卡 → 收到發票再請款。
   - 循環額度，額度本身沒有期間；可申請調整額度（調高／調降）、臨時調高（有期間，期滿自動恢復）、延長有效期限。
   - 卡片只在有效期限到期或手動註銷時失效。
   - 管理人員執行時設定實際值，只能等於或低於核准值；不同時必填原因。
   - 查看卡號時才即時向銀行查詢，EIP 不保存卡號與 CVV。
   示意資料：日期以今天為基準換算，讓「已等待」「即將到期」等情境一直成立。 */
const vqPad=n=>String(n).padStart(2,'0');
const vqFmt=d=>`${d.getFullYear()}/${vqPad(d.getMonth()+1)}/${vqPad(d.getDate())}`;
const vqParse=s=>{const [y,m,d]=String(s).split('/').map(Number);return new Date(y,m-1,d)};
const vqToday=()=>vqFmt(new Date());
const vqAdd=(s,n)=>{const d=vqParse(s);d.setDate(d.getDate()+n);return vqFmt(d)};
const vqDiff=(a,b)=>Math.round((vqParse(b)-vqParse(a))/864e5);
const vqNow=()=>{const d=new Date();return`${vqToday()} ${vqPad(d.getHours())}:${vqPad(d.getMinutes())}`};
const vqMoney=n=>'NT$ '+Math.round(Number(n||0)).toLocaleString('en-US');
const vqNum=n=>Number(n||0).toLocaleString('en-US');
const vqEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const vqMask=n=>n?`${n.slice(0,4)} ${n.slice(4,6)}** **** ${n.slice(-4)}`:'（開卡中）';

const VQ_COMPANY='網家跨境服務股份有限公司';
/* 完整部門（示意） */
const VQ_DEPT={'示範員工A (D001)':'總經理室／後勤支援部／人事總務課','示範員工C (D003)':'總經理室／後勤支援部／人事總務課','示範員工B (D002)':'跨境營運部／客服部','示範員工D (D004)':'跨境營運部／代購部','示範員工E (D005)':'行銷部／行銷企劃課'};
const VQ_EMP={'示範員工A (D001)':'人事總務課','示範員工C (D003)':'人事總務課','示範員工B (D002)':'客服部','示範員工D (D004)':'代購部','示範員工E (D005)':'行銷企劃課'};
const VQ_TYPE={new:'新卡',raise:'調高額度',lower:'調降額度',temp:'臨時調高',extend:'延長期限'};
const VQ_EXEC={pending:'尚未執行',sending:'銀行處理中',done:'已執行',reject:'不執行'};
const VQ_CARD_STATE={active:'有效',paused:'暫停使用',applying:'開卡中',expired:'已到期',stopped:'已註銷'};
const VQ_REJECT=['佐證不足','額度超出公司規範','請改用其他付款方式','重複申請','其他'];
const VQ_STOP=['人員離職或異動','長期未使用','使用狀況異常','卡號疑似外洩','其他'];
const VQ_PAUSE=['卡號疑似外洩（查證中）','使用狀況異常（查證中）','使用人長期休假','其他'];

function vqSeed(){
  const T=vqToday(),A=n=>vqAdd(T,n);
  const cards=[
    {id:'VQ-2026-0001',nick:'AI 工具訂閱',user:'示範員工A (D001)',card:'0000000000004312',limit:15000,temp:null,validTo:'2027/06/30',spent:8180,status:'active',issued:'2026/06/02',
     log:[['2026/06/02 10:15','開卡','示範員工C','一般額度 NT$ 10,000；有效期限 2027/06/30','CBS-VCL-2026-00012'],['2026/09/10 14:02','調高額度','示範員工C','一般額度 NT$ 10,000 → NT$ 15,000','CBS-VCL-2026-00020']]},
    {id:'VQ-2026-0002',nick:'客服通話系統',user:'示範員工B (D002)',card:'0000000000007720',limit:30000,temp:null,validTo:A(5),spent:12400,status:'active',issued:'2026/03/16',
     log:[['2026/03/16 09:40','開卡','示範員工C',`一般額度 NT$ 30,000；有效期限 ${A(5)}`,'CBS-VCL-2026-00015']]},
    {id:'VQ-2026-0003',nick:'廣告與設備採購',user:'示範員工D (D004)',card:'0000000000005521',limit:20000,temp:{amount:100000,start:A(-3),end:A(12)},validTo:'2027/03/31',spent:76000,status:'active',issued:'2026/04/08',
     log:[['2026/04/08 11:20','開卡','示範員工C','一般額度 NT$ 20,000；有效期限 2027/03/31','CBS-VCL-2026-00017'],[`${A(-3)} 09:05`,'臨時調高','示範員工C',`臨時額度 NT$ 100,000（${A(-3)}～${A(12)}）（核准 NT$ 120,000，原因：依報價單金額設定）`,'CBS-VCL-2026-00027']]},
    {id:'VQ-2026-0004',nick:'設計軟體',user:'示範員工C (D003)',card:'0000000000009034',limit:10000,temp:null,validTo:'2027/01/31',spent:0,status:'stopped',issued:'2026/02/03',stop:{at:'2026/11/20 16:30',by:'示範員工A',reason:'人員離職或異動',note:'調任海外事業部，改由新單位申請'},
     log:[['2026/02/03 15:00','開卡','示範員工A','一般額度 NT$ 10,000；有效期限 2027/01/31','CBS-VCL-2026-00010'],['2026/11/20 16:30','註銷','示範員工A','註銷（原因：人員離職或異動：調任海外事業部，改由新單位申請）','']]},
    {id:'VQ-2026-0005',nick:'研討會與差旅',user:'示範員工A (D001)',card:'0000000000006610',limit:5000,temp:null,validTo:'2026/09/30',spent:0,status:'active',issued:'2026/01/12',
     log:[['2026/01/12 10:00','開卡','示範員工C','一般額度 NT$ 5,000；有效期限 2026/09/30','CBS-VCL-2026-00008']]},
    /* 暫停使用中（臨時額度仍在期間內），示範「恢復使用」 */
    {id:'VQ-2026-0006',nick:'直播活動採購',user:'示範員工D (D004)',card:'0000000000003358',limit:30000,temp:{amount:50000,start:A(-5),end:A(10)},validTo:'2027/05/31',spent:12600,status:'paused',issued:'2026/05/20',
     pause:{at:`${A(-1)} 14:20`,by:'示範員工C',reason:'卡號疑似外洩（查證中）',note:'收到不明商家授權通知，向使用人確認中'},
     log:[['2026/05/20 10:30','開卡','示範員工C','一般額度 NT$ 30,000；有效期限 2027/05/31','CBS-VCL-2026-00018'],[`${A(-5)} 10:10`,'臨時調高','示範員工C',`臨時額度 NT$ 50,000（${A(-5)}～${A(10)}）`,'CBS-VCL-2026-00028'],[`${A(-1)} 14:20`,'暫停使用','示範員工C','暫停使用（原因：卡號疑似外洩（查證中）：收到不明商家授權通知，向使用人確認中）','']]}
  ];
  const P=(t,ext)=>Object.assign({no:'',applicant:'',types:[],purpose:'',proofs:[],submitted:'',approved:'',exec:'pending',card:null,cur:{},req:{},result:null},ext);
  const apps=[
    P(0,{no:'CBS-VCL-2026-00031',applicant:'示範員工A (D001)',types:['raise','extend'],card:'VQ-2026-0001',cur:{limit:15000,validTo:'2027/06/30'},req:{limit:25000,validTo:'2027/12/31'},purpose:'新增 ChatGPT Business 團隊方案（年繳）',proofs:[{kind:'form',name:'AI工具使用申請',no:'CBS-AIT-2026-00123'},{kind:'file',name:'ChatGPT Business 報價單.pdf'}],submitted:A(-4),approved:A(-1)}),
    P(0,{no:'CBS-VCL-2026-00032',applicant:'示範員工E (D005)',types:['new'],card:null,cur:{},req:{limit:20000,validTo:'2027/12/31'},purpose:'行銷素材 AI 工具（Midjourney、Canva 團隊方案）',proofs:[{kind:'form',name:'AI工具使用申請',no:'CBS-AIT-2026-00128'}],submitted:A(-6),approved:A(-2)}),
    P(0,{no:'CBS-VCL-2026-00033',applicant:'示範員工B (D002)',types:['extend'],card:'VQ-2026-0002',cur:{limit:30000,validTo:A(5)},req:{validTo:vqAdd(A(5),365)},purpose:'客服通話系統月租續用一年',proofs:[{kind:'form',name:'雲端服務與資源申請',no:'CBS-ICS-2026-00045'}],submitted:A(-5),approved:A(-4)}),
    P(0,{no:'CBS-VCL-2026-00029',applicant:'示範員工A (D001)',types:['temp'],card:'VQ-2026-0001',cur:{limit:15000,validTo:'2027/06/30'},req:{temp:{amount:50000,start:A(3),end:A(17)}},purpose:'12 月年終客戶活動廣告加碼投放',proofs:[{kind:'file',name:'年終活動廣告投放計畫.pdf'}],submitted:A(-3),approved:A(-1)}),
    P(0,{no:'CBS-VCL-2026-00034',applicant:'示範員工D (D004)',types:['lower'],card:'VQ-2026-0003',cur:{limit:20000,validTo:'2027/03/31'},req:{limit:12000},purpose:'廣告投放專案結束，調降一般額度',proofs:[],submitted:A(-2),approved:A(0)}),
    P(0,{no:'CBS-VCL-2026-00027',applicant:'示範員工D (D004)',types:['temp'],card:'VQ-2026-0003',cur:{limit:20000,validTo:'2027/03/31'},req:{temp:{amount:120000,start:A(-3),end:A(12)}},purpose:'購買攝影棚燈具與背景架',proofs:[{kind:'form',name:'採購請購單',no:'CBS-PUR-2026-00211'},{kind:'file',name:'設備報價單.pdf'}],submitted:A(-9),approved:A(-4),exec:'done',result:{at:`${A(-3)} 09:05`,by:'示範員工C',temp:{amount:100000,start:A(-3),end:A(12)},reason:'依報價單金額設定'}}),
    P(0,{no:'CBS-VCL-2026-00025',applicant:'示範員工A (D001)',types:['temp'],card:'VQ-2026-0001',cur:{limit:15000,validTo:'2027/06/30'},req:{temp:{amount:50000,start:'2026/10/01',end:'2026/10/20'}},purpose:'購買會議室視訊設備',proofs:[{kind:'file',name:'視訊設備報價.pdf'}],submitted:'2026/09/24',approved:'2026/09/28',exec:'reject',result:{at:'2026/09/29 10:30',by:'示範員工C',reason:'請改用其他付款方式',note:'設備類請走採購請購單，由公司實體信用卡支付'}}),
    P(0,{no:'CBS-VCL-2026-00020',applicant:'示範員工A (D001)',types:['raise'],card:'VQ-2026-0001',cur:{limit:10000,validTo:'2027/06/30'},req:{limit:15000},purpose:'新增 Notion 團隊方案',proofs:[{kind:'form',name:'AI工具使用申請',no:'CBS-AIT-2026-00087'}],submitted:'2026/09/03',approved:'2026/09/09',exec:'done',result:{at:'2026/09/10 14:02',by:'示範員工C',limit:15000}}),
    P(0,{no:'CBS-VCL-2026-00012',applicant:'示範員工A (D001)',types:['new'],card:'VQ-2026-0001',cur:{},req:{limit:10000,validTo:'2027/06/30'},purpose:'Claude Team、Zoom 等軟體訂閱',proofs:[{kind:'form',name:'AI工具使用申請',no:'CBS-AIT-2026-00040'}],submitted:'2026/05/26',approved:'2026/05/30',exec:'done',result:{at:'2026/06/02 10:15',by:'示範員工C',limit:10000,validTo:'2027/06/30'}}),
    P(0,{no:'CBS-VCL-2026-00008',applicant:'示範員工A (D001)',types:['new'],card:'VQ-2026-0005',cur:{},req:{limit:5000,validTo:'2026/12/31'},purpose:'研討會報名與差旅訂房',proofs:[{kind:'file',name:'研討會簡章.pdf'}],submitted:'2026/01/05',approved:'2026/01/09',exec:'done',result:{at:'2026/01/12 10:00',by:'示範員工C',limit:5000,validTo:'2026/09/30',reason:'研討會於 9 月結束，期限設定至 9/30'}}),
    P(0,{no:'CBS-VCL-2026-00015',applicant:'示範員工B (D002)',types:['new'],card:'VQ-2026-0002',cur:{},req:{limit:30000,validTo:A(5)},purpose:'客服通話系統月租',proofs:[{kind:'form',name:'雲端服務與資源申請',no:'CBS-ICS-2026-00012'}],submitted:'2026/03/09',approved:'2026/03/13',exec:'done',result:{at:'2026/03/16 09:40',by:'示範員工C',limit:30000,validTo:A(5)}}),
    P(0,{no:'CBS-VCL-2026-00028',applicant:'示範員工D (D004)',types:['temp'],card:'VQ-2026-0006',cur:{limit:30000,validTo:'2027/05/31'},req:{temp:{amount:50000,start:A(-5),end:A(10)}},purpose:'年終直播活動道具與贈品採購',proofs:[{kind:'form',name:'採購請購單',no:'CBS-PUR-2026-00219'}],submitted:A(-10),approved:A(-6),exec:'done',result:{at:`${A(-5)} 10:10`,by:'示範員工C',temp:{amount:50000,start:A(-5),end:A(10)}}}),
    P(0,{no:'CBS-VCL-2026-00018',applicant:'示範員工D (D004)',types:['new'],card:'VQ-2026-0006',cur:{},req:{limit:30000,validTo:'2027/05/31'},purpose:'直播活動器材與道具',proofs:[{kind:'form',name:'簽呈單',no:'CBS-GSI-2026-00042'}],submitted:'2026/05/12',approved:'2026/05/19',exec:'done',result:{at:'2026/05/20 10:30',by:'示範員工C',limit:30000,validTo:'2027/05/31'}}),
    P(0,{no:'CBS-VCL-2026-00017',applicant:'示範員工D (D004)',types:['new'],card:'VQ-2026-0003',cur:{},req:{limit:20000,validTo:'2027/03/31'},purpose:'電商平台廣告儲值',proofs:[{kind:'form',name:'簽呈單',no:'CBS-GSI-2026-00031'}],submitted:'2026/04/01',approved:'2026/04/07',exec:'done',result:{at:'2026/04/08 11:20',by:'示範員工C',limit:20000,validTo:'2027/03/31'}}),
    P(0,{no:'CBS-VCL-2026-00010',applicant:'示範員工C (D003)',types:['new'],card:'VQ-2026-0004',cur:{},req:{limit:10000,validTo:'2027/01/31'},purpose:'線上設計軟體',proofs:[{kind:'form',name:'AI工具使用申請',no:'CBS-AIT-2026-00011'}],submitted:'2026/01/26',approved:'2026/01/30',exec:'done',result:{at:'2026/02/03 15:00',by:'示範員工A',limit:10000,validTo:'2027/01/31'}})
  ];
  const tx=[
    {card:'VQ-2026-0001',at:`${A(-2)} 10:02`,code:'482913',ctry:'US',merchant:'CLAUDE.AI SUBSCRIPTION',cur:'USD',orig:30,twd:1004,ok:true},
    {card:'VQ-2026-0001',at:`${A(-6)} 08:11`,code:'730215',ctry:'US',merchant:'NOTION LABS INC',cur:'USD',orig:96,twd:3176,ok:true},
    {card:'VQ-2026-0001',at:`${A(-9)} 21:30`,code:'118406',ctry:'US',merchant:'ZOOM.US',cur:'USD',orig:120,twd:4000,ok:true},
    {card:'VQ-2026-0001',at:`${A(-12)} 23:40`,code:'',ctry:'US',merchant:'MIDJOURNEY INC',cur:'USD',orig:300,twd:9900,ok:false},
    {card:'VQ-2026-0002',at:`${A(-1)} 09:00`,code:'564720',ctry:'US',merchant:'TWILIO INC',cur:'USD',orig:380,twd:12400,ok:true},
    {card:'VQ-2026-0003',at:`${A(-2)} 15:20`,code:'902337',ctry:'TW',merchant:'映像器材股份有限公司',cur:'TWD',orig:68000,twd:68000,ok:true},
    {card:'VQ-2026-0003',at:`${A(-8)} 10:00`,code:'271049',ctry:'IE',merchant:'GOOGLE ADS',cur:'TWD',orig:8000,twd:8000,ok:true},
    {card:'VQ-2026-0006',at:`${A(0)} 08:40`,code:'',ctry:'TW',merchant:'SHOPEE TAIWAN',cur:'TWD',orig:3200,twd:3200,ok:false},
    {card:'VQ-2026-0006',at:`${A(-1)} 03:12`,code:'655128',ctry:'HK',merchant:'GLOBAL DIGI STORE HK',cur:'USD',orig:49,twd:1620,ok:true},
    {card:'VQ-2026-0006',at:`${A(-4)} 14:05`,code:'340981',ctry:'TW',merchant:'台灣道具工坊',cur:'TWD',orig:10980,twd:10980,ok:true}
  ];
  /* 消費入帳明細（入帳後；來源：銀行「公司卡每日消費明細」）。claimNo／claimSt：綁定的請款單；chk：財務已核對；settle：已沖帳 */
  const F='示範員工G (D007)',Q=(n,o)=>Object.assign({id:'85531'+String(n).padStart(18,'0'),cur:'TWD',orig:0,kind:'buy',claimNo:'',claimSt:'',chk:null,settle:null},o);
  const posts=[
    Q(1,{card:'VQ-2026-0001',txDate:A(-6),posted:A(-3),merchant:'NOTION LABS INC',cur:'USD',orig:96,twd:3150}),
    Q(2,{card:'VQ-2026-0001',txDate:A(-6),posted:A(-3),merchant:'NOTION LABS INC',kind:'fee',twd:47}),
    Q(3,{card:'VQ-2026-0001',txDate:A(-9),posted:A(-7),merchant:'ZOOM.US',cur:'USD',orig:120,twd:3960,claimNo:'CBS-FRE-2026-00125',claimSt:'簽核中'}),
    Q(4,{card:'VQ-2026-0001',txDate:A(-9),posted:A(-7),merchant:'ZOOM.US',kind:'fee',twd:59,claimNo:'CBS-FRE-2026-00125',claimSt:'簽核中'}),
    Q(5,{card:'VQ-2026-0001',txDate:A(-20),posted:A(-18),merchant:'CANVA PRO',cur:'USD',orig:15,twd:488}),
    Q(6,{card:'VQ-2026-0001',txDate:A(-17),posted:A(-16),merchant:'CANVA PRO',kind:'refund',cur:'USD',orig:-15,twd:-488}),
    Q(7,{card:'VQ-2026-0001',txDate:A(-32),posted:A(-30),merchant:'CLAUDE.AI SUBSCRIPTION',cur:'USD',orig:30,twd:975,claimNo:'CBS-FRE-2026-00098',claimSt:'已核准',chk:{by:F,at:`${A(-20)} 10:12`},settle:{by:F,at:`${A(-12)} 15:30`}}),
    Q(8,{card:'VQ-2026-0001',txDate:A(-32),posted:A(-30),merchant:'CLAUDE.AI SUBSCRIPTION',kind:'fee',twd:15,claimNo:'CBS-FRE-2026-00098',claimSt:'已核准',chk:{by:F,at:`${A(-20)} 10:12`},settle:{by:F,at:`${A(-12)} 15:30`}}),
    Q(9,{card:'VQ-2026-0005',txDate:'2026/09/20',posted:'2026/09/22',merchant:'台灣數位經濟研討會',twd:4000,claimNo:'CBS-FRE-2026-00072',claimSt:'已核准',chk:{by:F,at:'2026/10/02 09:40'},settle:{by:F,at:'2026/10/15 14:00'}}),
    Q(10,{card:'VQ-2026-0002',txDate:A(-31),posted:A(-29),merchant:'TWILIO INC',cur:'USD',orig:380,twd:12300}),
    Q(11,{card:'VQ-2026-0002',txDate:A(-31),posted:A(-29),merchant:'TWILIO INC',kind:'fee',twd:185}),
    Q(12,{card:'VQ-2026-0003',txDate:A(-2),posted:A(-1),merchant:'映像器材股份有限公司',twd:68000}),
    Q(13,{card:'VQ-2026-0003',txDate:A(-8),posted:A(-7),merchant:'GOOGLE ADS',twd:8000,claimNo:'CBS-FRE-2026-00131',claimSt:'已核准',chk:{by:F,at:`${A(-2)} 11:05`}}),
    Q(14,{card:'VQ-2026-0006',txDate:A(-4),posted:A(-2),merchant:'台灣道具工坊',twd:10980}),
    Q(15,{card:'VQ-2026-0006',txDate:A(-1),posted:A(0),merchant:'GLOBAL DIGI STORE HK',cur:'USD',orig:49,twd:1598}),
    Q(16,{card:'VQ-2026-0006',txDate:A(-1),posted:A(0),merchant:'GLOBAL DIGI STORE HK',kind:'fee',twd:24}),
    Q(17,{card:'VQ-2026-0004',txDate:'2026/11/14',posted:'2026/11/17',merchant:'ADOBE CREATIVE CLOUD',cur:'USD',orig:54.99,twd:1790}),
    Q(18,{card:'VQ-2026-0004',txDate:'2026/11/14',posted:'2026/11/17',merchant:'ADOBE CREATIVE CLOUD',kind:'fee',twd:27})
  ];
  return{cards,apps,tx,posts};
}
const VQ_KEY='vqPublicDemo11';
function vqLoad(){try{const s=sessionStorage.getItem(VQ_KEY);if(s)return JSON.parse(s)}catch(e){}return vqSeed()}
function vqSave(db){try{sessionStorage.setItem(VQ_KEY,JSON.stringify(db))}catch(e){}}
function vqReset(){try{sessionStorage.removeItem(VQ_KEY)}catch(e){}}

/* ---------- 消費入帳明細與請款 ---------- */
const VQ_CTRY={TW:'台灣',US:'美國',HK:'香港',JP:'日本',IE:'愛爾蘭',SG:'新加坡'};
const vqCtry=c=>c?`${VQ_CTRY[c]||c}`:'—';
const vqTxResult=t=>t.ok?'<span class="vq-exec x-done">授權成功</span>':'<span class="vq-exec x-reject">交易阻斷</span>';
const VQ_TX_NOTE='刷卡紀錄為銀行即時通知的刷卡當下結果，只有「授權成功」與「交易阻斷」兩種，銀行不提供阻斷原因。取消授權、刷退不會出現在刷卡紀錄，請至「消費入帳明細」查看入帳後的金額。';
const VQ_TX_NOTE_ADMIN='刷卡紀錄為銀行即時通知的刷卡當下結果，只有「授權成功」與「交易阻斷」兩種，銀行不提供阻斷原因。取消授權、刷退不會出現在刷卡紀錄，入帳後的金額請至「消費入帳明細」查看。';
const VQ_POST_KIND={buy:'消費',fee:'國外交易手續費',refund:'刷退'};
const VQ_CLAIM={none:'未請款',ing:'請款中',done:'已請款'};
const vqClaimSt=p=>!p.claimNo?'none':p.claimSt==='已核准'?'done':'ing';
const vqClaimBadge=p=>{const s=vqClaimSt(p);return`<span class="vq-claim c-${s}">${VQ_CLAIM[s]}</span>`};
const vqKindTag=p=>VQ_POST_KIND[p.kind];
/* 消費地金額：手續費等發卡行調整交易沒有消費地金額；國內交易為 TWD */
const vqOrig=p=>p.kind==='fee'?'—':`${p.cur} ${Number(p.cur==='TWD'&&!p.orig?p.twd:p.orig).toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2})}`;
const vqTwd=n=>(n<0?'-':'')+'NT$ '+Math.abs(Math.round(n)).toLocaleString('en-US');
/* 帳單期（財務提供：每月 10 日結帳、28 日繳款截止；依入帳日計算，上月 11 日～本月 10 日為一期） */
const VQ_CLOSE_DAY=10,VQ_DUE_DAY=28;
const vqPeriod=d=>{let [y,m,dd]=String(d).split('/').map(Number);if(dd>VQ_CLOSE_DAY){m++;if(m>12){m=1;y++}}return`${y}/${vqPad(m)}`};
const vqPeriodInfo=per=>{const [y,m]=per.split('/').map(Number),py=m===1?y-1:y,pm=m===1?12:m-1;return{from:`${py}/${vqPad(pm)}/${vqPad(VQ_CLOSE_DAY+1)}`,to:`${y}/${vqPad(m)}/${vqPad(VQ_CLOSE_DAY)}`,due:`${y}/${vqPad(m)}/${vqPad(VQ_DUE_DAY)}`}};
const vqClaimUrl=no=>`../forms/claim-detail.html?mode=view-own&vqClaim=${encodeURIComponent(no)}`;
/* 請款單狀態（明細綁定的請款單；未綁定為「未請款」）與多選篩選 */
const VQ_CLAIM_ST=['未請款','申請中','簽核中','已退回','已核准'];
const vqClaimMatch=(p,S)=>!S||!S.length||S.includes(p.claimNo?p.claimSt:'未請款');
const vqClaimCell=p=>p.claimNo?`<a class="vq-plain-link" href="${vqClaimUrl(p.claimNo)}">${p.claimNo}</a>`:'—';
/* 單據狀態：綁定請款單目前的簽核狀態；未請款顯示「—」 */
const vqClaimStCell=p=>p.claimNo?`<span class="vq-claim ${{'已核准':'c-done','已退回':'c-ret'}[p.claimSt]||'c-ing'}">${vqEsc(p.claimSt)}</span>`:'—';
const vqClaimMS=(id,S,hidden)=>`<details class="vq-ms" id="${id}"${hidden?' hidden':''}><summary>${S&&S.length?S.join('、'):'全部'}</summary><div class="vq-ms-opts"><label><input type="checkbox" value=""${!S||!S.length?' checked':''}>全部</label>${VQ_CLAIM_ST.map(x=>`<label><input type="checkbox" value="${x}"${S&&S.includes(x)?' checked':''}>${x}</label>`).join('')}</div></details>`;
const vqClaimMSBind=id=>{const d=document.getElementById(id);if(!d)return;const bx=[...d.querySelectorAll('input')],sum=()=>{d.querySelector('summary').textContent=bx.filter(b=>b.value&&b.checked).map(b=>b.value).join('、')||'全部'};
  bx.forEach(b=>b.onchange=()=>{if(!b.value){if(b.checked)bx.forEach(x=>{if(x.value)x.checked=false})}bx[0].checked=!bx.some(x=>x.value&&x.checked);sum()})};
const vqClaimMSVal=id=>{const d=document.getElementById(id);return d?[...d.querySelectorAll('input')].filter(b=>b.value&&b.checked).map(b=>b.value):[]};
document.addEventListener('click',e=>{document.querySelectorAll('details.vq-ms[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
const vqPosts=db=>db.posts||(db.posts=vqSeed().posts);

/* 卡片狀態與額度 */
function vqState(c){if(c.status==='stopped')return'stopped';if(c.status==='paused')return c.validTo<vqToday()?'expired':'paused';if(c.status==='applying')return'applying';if(c.validTo<vqToday())return'expired';return'active'}
const vqTempOn=c=>!!(c.temp&&c.temp.start<=vqToday()&&c.temp.end>=vqToday());
const vqEff=c=>vqTempOn(c)?c.temp.amount:c.limit;
const vqAvail=c=>vqState(c)==='active'?Math.max(0,vqEff(c)-c.spent):0;
const vqBadge=c=>{const s=vqState(c);return`<span class="vc-status s-${{active:'issued',paused:'paused',applying:'applying',expired:'expired',stopped:'stopped'}[s]}">${VQ_CARD_STATE[s]}</span>`};
const vqExecBadge=a=>`<span class="vq-exec x-${a.exec}">${VQ_EXEC[a.exec]}</span>`;
const vqTypes=a=>a.types.map(t=>`<span class="vq-type">${VQ_TYPE[t]}</span>`).join('');
/* 實際使用人：卡片發給此人（未填時同申請人） */
/* 卡號只顯示後四碼 */
const vqLast4=n=>`**** ${String(n||'').replace(/\D/g,'').slice(-4)}`;
/* 實際異動紀錄的「調整依據」：有申請單帶單號，否則為人員處理 */
const vqLogBasis=(l,href)=>l[4]?(href?`<a class="row-action" href="${href(l[4])}">${l[4]}</a>`:l[4]):'<span class="vq-manual">人員處理</span>';
const vqUser=a=>a.user||a.applicant;
const vqWithin7=d=>{const n=vqDiff(vqToday(),d);return n>=0&&n<=7};
/* 申請內容的一行說明：目前 → 申請 */
function vqReqText(a){
  const r=a.req,c=a.cur,out=[];
  if(r.limit!=null)out.push(c.limit!=null?`額度 ${vqNum(c.limit)} → <b>${vqNum(r.limit)}</b>`:`額度 <b>${vqNum(r.limit)}</b>`);
  if(r.temp)out.push(`臨時調高至 <b>${vqNum(r.temp.amount)}</b>（${r.temp.start}～${r.temp.end}）`);
  if(r.validTo)out.push(c.validTo?`期限 ${c.validTo} → <b>${r.validTo}</b>`:`有效至 <b>${r.validTo}</b>`);
  return out.join('<br>');
}
/* 申請內容逐類型：[[類型代碼, 內容 HTML], ...] */
function vqReqParts(a){const r=a.req||{},c=a.cur||{},N=x=>`<b class="vq-new">${x}</b>`,ar=(x,y)=>`<span class="vq-old">${x} →</span> ${N(y)}`,L=[];
  if(a.types.includes('new'))L.push(['new',`${N(vqMoney(r.limit))}（有效至 ${N(r.validTo)}）`]);
  if(a.types.includes('raise'))L.push(['raise',ar(vqMoney(c.limit),vqMoney(r.limit))]);
  if(a.types.includes('lower'))L.push(['lower',ar(vqMoney(c.limit),vqMoney(r.limit))]);
  if(a.types.includes('temp'))L.push(['temp',`${N(vqMoney(r.temp.amount))}（${N(r.temp.start+'～'+r.temp.end)}）`]);
  if(a.types.includes('extend'))L.push(['extend',ar(c.validTo,r.validTo)]);
  return L}
function vqResultText(a){
  const x=a.result;if(!x)return'—';
  if(a.exec==='reject')return`不執行：${vqEsc(x.reason)}${x.note?`（${vqEsc(x.note)}）`:''}`;
  const out=[];if(x.limit!=null)out.push(`額度 ${vqNum(x.limit)}`);if(x.temp)out.push(`臨時 ${vqNum(x.temp.amount)}（${x.temp.start}～${x.temp.end}）`);if(x.validTo)out.push(`有效至 ${x.validTo}`);
  return out.join('，')+(x.reason?`<small class="vc-cell-sub">與申請不同：${vqEsc(x.reason)}</small>`:'');
}
/* 佐證：關聯單據連到原單（唯讀）；附件點擊開啟預覽（Demo 以提示代替） */
const VQ_DOC_PAGE={AIT:'ai-tools',ICS:'cloud-resources',PUR:'purchases',FPU:'purchases',GSI:'memos',GCN:'contracts'};
const vqDocUrl=no=>{const pg=VQ_DOC_PAGE[String(no).split('-')[1]];return pg?`../${pg}/detail.html?mode=view&no=${encodeURIComponent(no)}`:'#'};
const vqProofs=a=>a.proofs.length?a.proofs.map(p=>p.kind==='form'?`<a class="vq-proof vq-proof-link" href="${vqDocUrl(p.no)}" target="_blank" rel="noopener" title="開啟原單據（唯讀）"><em>關聯單據</em>${vqEsc(p.name)} ${p.no}</a>`:`<a class="vq-proof vq-proof-link" href="#" data-vq-file="${vqEsc(p.name)}" title="開啟附件"><em>附件</em>${vqEsc(p.name)}</a>`).join(''):'<span class="vc-dim">無（調降不需佐證）</span>';
document.addEventListener('click',e=>{const f=e.target.closest&&e.target.closest('[data-vq-file]');if(!f)return;e.preventDefault();const box=document.getElementById('flash');if(box)box.innerHTML=`<p class="vc-msg ok">Demo：開啟附件「${f.dataset.vqFile}」預覽（正式系統會在新視窗開啟檔案）。</p>`});
