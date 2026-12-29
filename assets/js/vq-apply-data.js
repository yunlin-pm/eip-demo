/* 虛擬卡額度申請（行政相關表單）Demo 資料
   - 已核准的申請單沿用 virtual-quota-data.js 的 apps（作業管理執行後，執行狀態會同步）。
   - 草稿、申請中、簽核中、已退回等未核准單據放在這裡（只用於表單列表與內容頁）。
   - 簽核路線（暫定）：依「調整後總額度」比照請款單 CBS 核決級距 → 財務人員（簽核群組）→ 虛擬卡設定人員（簽核群組）。 */
const VA_ME='示範員工A (D001)';
const VA_UNIT={'示範員工A (D001)':'總經理室／後勤支援部／人事總務課','示範員工C (D003)':'總經理室／後勤支援部／人事總務課','示範員工B (D002)':'跨境營運部／客服部','示範員工D (D004)':'跨境營運部／代購部','示範員工E (D005)':'行銷部／行銷企劃課'};
/* 主管（示意）：課級、部級依申請人單位；副總經理、總經理固定 */
const VA_BOSS={'人事總務課':['示範員工C (D003)','示範員工E (D005)'],'客服部':['示範員工F (D006)','示範員工D (D004)'],'代購部':['示範員工I (D009)','示範員工E (D005)'],'行銷企劃課':['示範員工H (D008)','示範員工E (D005)']};
/* 關聯單據（比照請款單「附件與關聯單據」）：可引用的表單類型與各自的「識別資訊」欄位由系統設定決定（Demo 設定如下） */
const VA_LINK_CONFIG={'AI工具使用申請':'工具名稱','雲端服務與資源申請':'服務名稱','採購請購單':'申請用途','簽呈單':'主旨','合約送審申請':'對方簽約公司'};
const VA_LINK_TYPES=Object.keys(VA_LINK_CONFIG);
const VA_CODE={AIT:'AI工具使用申請',ICS:'雲端服務與資源申請',FPU:'採購請購單',PUR:'採購請購單',GSI:'簽呈單',GCN:'合約送審申請',GSE:'公司印鑑申請'};
const VA_PAGE={'AI工具使用申請':'ai-tools','雲端服務與資源申請':'cloud-resources','採購請購單':'purchases','簽呈單':'memos','合約送審申請':'contracts','公司印鑑申請':'seals'};
/* mine＝登入者（示範員工A）自己申請或新增的單據 */
const VA_DOCS=[
  {no:'CBS-AIT-2026-00123',amt:{nt:118800,note:'USD 300／月 × 12 個月'},status:'已核准',mine:true,approved:'2026/11/20',title:'ChatGPT Business 團隊方案'},
  {no:'CBS-AIT-2026-00087',amt:{nt:15840,note:'USD 40／月 × 12 個月'},status:'已核准',mine:true,approved:'2026/09/01',title:'Notion 團隊方案'},
  {no:'CBS-AIT-2026-00011',amt:{nt:39600,note:'USD 100／月 × 12 個月'},status:'已核准',mine:true,approved:'2026/06/25',title:'Claude Team'},
  {no:'CBS-GSI-2026-00052',status:'已核准',mine:true,approved:'2026/11/28',title:'2027 年度研討會參加簽呈'},
  {no:'CBS-ICS-2026-00012',amt:{nt:36000,note:''},status:'已核准',mine:true,approved:'2026/05/30',title:'雲端通話系統'},
  {no:'CBS-FPU-2026-00091',amt:{nt:168000,note:'含稅'},status:'已核准',mine:true,approved:'2026/08/28',title:'新進同仁筆電採購'},
  {no:'CBS-GCN-2026-00002',status:'已核准',mine:true,approved:'2026/09/16',title:'宏達資訊股份有限公司'},
  {no:'CBS-GSI-2026-00060',status:'簽核中',mine:true,approved:'—',title:'尾牙活動預算簽呈'},
  {no:'CBS-GSE-2026-00003',status:'已核准',mine:true,approved:'2026/09/20',title:''},
  {no:'CBS-AIT-2026-00131',amt:{nt:35640,note:'USD 90／月 × 12 個月'},status:'已核准',mine:false,approved:'2026/11/27',title:'客服 AI 語音機器人'},
  {no:'CBS-AIT-2026-00128',amt:{nt:23760,note:'USD 60／月 × 12 個月'},status:'已核准',mine:false,approved:'2026/11/26',title:'Midjourney、Canva 團隊方案'},
  {no:'CBS-AIT-2026-00040',amt:{nt:64800,note:'USD 180／月 × 12 個月'},status:'已核准',mine:false,approved:'2026/08/01',title:'Adobe Creative Cloud'},
  {no:'CBS-GSI-2026-00031',status:'已核准',mine:false,approved:'2026/03/20',title:'電商平台廣告投放年度預算'},
  {no:'CBS-ICS-2026-00045',amt:{nt:null,note:'無法預估'},status:'已核准',mine:false,approved:'2026/09/10',title:'客服通話系統擴充'},
  {no:'CBS-PUR-2026-00211',amt:{nt:85000,note:'含稅'},status:'已核准',mine:false,approved:'2026/09/25',title:'會議室視訊設備'}
];
/* 預估金額：AI 工具使用申請＝預估費用（NT$，附 USD 月費 × 期間）；雲端服務與資源申請＝預估費用（可能為「預期不產生額外費用」「無法預估」）；採購請購單＝預計採購金額(含稅)。簽呈單、合約送審申請沒有固定金額欄位 */
const VA_AMT_TYPES=['AI工具使用申請','雲端服務與資源申請','採購請購單'];
const vaDocType=no=>VA_CODE[String(no).split('-')[1]||'']||'';
const vaDocUrl=no=>{const pg=VA_PAGE[vaDocType(no)];return pg?`../${pg}/detail.html?mode=view&no=${encodeURIComponent(no)}`:'#'};
const vaDoc=no=>VA_DOCS.find(d=>d.no===no)||{no,status:'已核准',mine:false,approved:'—',title:''};
const VA_SIGNED=['CBS-VCL-2026-00032','CBS-VCL-2026-00033','CBS-VCL-2026-00027'];/* 我簽過的（我是財務人員群組成員，示意） */

function vaExtra(){
  const T=vqToday(),A=n=>vqAdd(T,n);
  const X=ext=>Object.assign({no:'',applicant:'',types:[],purpose:'',proofs:[],submitted:'',approved:'',exec:null,card:null,cur:{},req:{},result:null,status:'',stage:'',signer:''},ext);
  return[
    X({no:'CBS-VCL-2026-00036',status:'簽核中',applicant:'示範員工A (D001)',user:'示範員工C (D003)',types:['new'],req:{limit:6000,validTo:'2027/06/30'},purpose:'2027 年度研討會報名與差旅訂房（示範員工C出席）',proofs:[{kind:'form',name:'簽呈單',no:'CBS-GSI-2026-00052'}],submitted:A(-1),stage:'部級主管',signer:'示範員工E (D005)'}),
    X({no:'CBS-VCL-2026-00035',status:'簽核中',applicant:'示範員工B (D002)',types:['raise'],card:'VQ-2026-0002',cur:{limit:30000,validTo:A(5)},req:{limit:45000},purpose:'客服 AI 語音機器人月費',proofs:[{kind:'form',name:'AI工具使用申請',no:'CBS-AIT-2026-00131'},{kind:'file',name:'語音機器人報價.pdf'}],submitted:A(-3),stage:'財務人員',signer:VA_ME}),
    X({no:'CBS-VCL-2026-00037',status:'申請中',applicant:'示範員工D (D004)',types:['extend'],card:'VQ-2026-0003',cur:{limit:20000,validTo:'2027/03/31'},req:{validTo:'2027/12/31'},purpose:'電商平台廣告儲值續用',proofs:[{kind:'form',name:'簽呈單',no:'CBS-GSI-2026-00031'}],submitted:A(0),stage:'課級主管',signer:'示範員工I (D009)'}),
    X({no:'CBS-VCL-2026-00030',status:'已退回',applicant:'示範員工A (D001)',types:['temp'],card:'VQ-2026-0001',cur:{limit:15000,validTo:'2027/06/30'},req:{temp:{amount:80000,start:A(7),end:A(30)}},purpose:'年度尾牙場地與抽獎品線上訂購',proofs:[],submitted:A(-6),returned:{by:'示範員工C (D003)',stage:'課級主管',reason:'請補上報價單或簽呈單作為佐證',time:A(-5)+' 10:20'}}),
    X({no:'',draftId:'D1',status:'草稿',applicant:'示範員工A (D001)',types:['raise'],card:'VQ-2026-0001',cur:{limit:15000,validTo:'2027/06/30'},req:{limit:20000},purpose:'新增 Figma 團隊方案',proofs:[]})
  ];
}
/* 列表與內容頁共用：所有申請單（已核准者來自作業管理資料） */
function vaAll(){
  const db=vqLoad();
  const approved=db.apps.map(a=>Object.assign({},a,{status:'已核准',signer:''}));
  return vaExtra().concat(approved);
}
function vaFind(no){return vaAll().find(a=>(a.no||a.draftId)===no)}
const vaUnitShort=p=>String(VA_UNIT[p]||'').split('／').pop();
const vaBasis=a=>{const r=a.req||{},c=a.cur||{};if(r.temp)return r.temp.amount;if(r.limit!=null)return r.limit;return c.limit||0};
/* CBS 核決級距（比照《EIP_請款單》3.7） */
function vaTiers(n){
  const t=['課級主管'];if(n>3000)t.push('部級主管');if(n>10000)t.push('副總經理');if(n>100000)t.push('總經理');return t;
}
function vaRoute(a){
  const boss=VA_BOSS[vaUnitShort(a.applicant)]||['（依組織判斷）','（依組織判斷）'];
  const who={'課級主管':boss[0],'部級主管':boss[1],'副總經理':'副總經理（簽核資格群組）','總經理':'總經理（簽核資格群組）'};
  return vaTiers(vaBasis(a)).map(s=>({stage:s,person:who[s]})).concat([{stage:'財務人員',person:'財務人員（簽核資格群組）'},{stage:'虛擬卡設定人員',person:'虛擬卡設定人員（簽核資格群組）'}]);
}
const VA_TONE={'草稿':'draft','申請中':'applying','簽核中':'signing','已核准':'approved','已退回':'rejected'};
const vaStatus=s=>`<span class="status ${VA_TONE[s]||'draft'}">${s}</span>`;
const vaExec=a=>a.status==='已核准'&&a.exec?vqExecBadge(a):'—';
