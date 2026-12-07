/* 公司虛擬信用卡（額度版）Demo 資料與共用函式
   新方向（2026-12-03 會議、12-04 主管同意）：比照個人信用卡。
   - 員工提出「虛擬卡額度申請」（附佐證）→ 簽核 → 作業管理執行（開新卡或調整既有卡）→ 刷卡 → 收到發票再請款。
   - 循環額度，額度本身沒有期間；可申請調整額度（調高／調降）、臨時調高（有期間，期滿自動恢復）、延長有效期限。
   - 卡片只在有效期限到期或手動停卡時失效。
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
const VQ_CARD_STATE={active:'有效',applying:'開卡中',expired:'已到期',stopped:'已停卡'};
const VQ_REJECT=['佐證不足','額度超出公司規範','請改用其他付款方式','重複申請','其他'];
const VQ_STOP=['人員離職或異動','長期未使用','使用狀況異常','卡號疑似外洩','其他'];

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
     log:[['2026/02/03 15:00','開卡','示範員工A','一般額度 NT$ 10,000；有效期限 2027/01/31','CBS-VCL-2026-00010'],['2026/11/20 16:30','停卡','示範員工A','停卡（原因：人員離職或異動：調任海外事業部，改由新單位申請）','']]},
    {id:'VQ-2026-0005',nick:'研討會與差旅',user:'示範員工A (D001)',card:'0000000000006610',limit:5000,temp:null,validTo:'2026/09/30',spent:0,status:'active',issued:'2026/01/12',
     log:[['2026/01/12 10:00','開卡','示範員工C','一般額度 NT$ 5,000；有效期限 2026/09/30','CBS-VCL-2026-00008']]}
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
    P(0,{no:'CBS-VCL-2026-00017',applicant:'示範員工D (D004)',types:['new'],card:'VQ-2026-0003',cur:{},req:{limit:20000,validTo:'2027/03/31'},purpose:'電商平台廣告儲值',proofs:[{kind:'form',name:'簽呈單',no:'CBS-GSI-2026-00031'}],submitted:'2026/04/01',approved:'2026/04/07',exec:'done',result:{at:'2026/04/08 11:20',by:'示範員工C',limit:20000,validTo:'2027/03/31'}}),
    P(0,{no:'CBS-VCL-2026-00010',applicant:'示範員工C (D003)',types:['new'],card:'VQ-2026-0004',cur:{},req:{limit:10000,validTo:'2027/01/31'},purpose:'線上設計軟體',proofs:[{kind:'form',name:'AI工具使用申請',no:'CBS-AIT-2026-00011'}],submitted:'2026/01/26',approved:'2026/01/30',exec:'done',result:{at:'2026/02/03 15:00',by:'示範員工A',limit:10000,validTo:'2027/01/31'}})
  ];
  const tx=[
    {card:'VQ-2026-0001',at:`${A(-2)} 10:02`,merchant:'CLAUDE.AI SUBSCRIPTION',cur:'USD',orig:30,twd:1004,ok:true},
    {card:'VQ-2026-0001',at:`${A(-6)} 08:11`,merchant:'NOTION LABS INC',cur:'USD',orig:96,twd:3176,ok:true},
    {card:'VQ-2026-0001',at:`${A(-9)} 21:30`,merchant:'ZOOM.US',cur:'USD',orig:120,twd:4000,ok:true},
    {card:'VQ-2026-0001',at:`${A(-12)} 23:40`,merchant:'MIDJOURNEY INC',cur:'USD',orig:300,twd:9900,ok:false,note:'超過可用額度，被拒絕'},
    {card:'VQ-2026-0002',at:`${A(-1)} 09:00`,merchant:'TWILIO INC',cur:'USD',orig:380,twd:12400,ok:true},
    {card:'VQ-2026-0003',at:`${A(-2)} 15:20`,merchant:'映像器材股份有限公司',cur:'TWD',orig:68000,twd:68000,ok:true},
    {card:'VQ-2026-0003',at:`${A(-8)} 10:00`,merchant:'GOOGLE ADS',cur:'TWD',orig:8000,twd:8000,ok:true}
  ];
  return{cards,apps,tx};
}
const VQ_KEY='vqDemo5';
function vqLoad(){try{const s=sessionStorage.getItem(VQ_KEY);if(s)return JSON.parse(s)}catch(e){}return vqSeed()}
function vqSave(db){try{sessionStorage.setItem(VQ_KEY,JSON.stringify(db))}catch(e){}}
function vqReset(){try{sessionStorage.removeItem(VQ_KEY)}catch(e){}}

/* 卡片狀態與額度 */
function vqState(c){if(c.status==='stopped')return'stopped';if(c.status==='applying')return'applying';if(c.validTo<vqToday())return'expired';return'active'}
const vqTempOn=c=>!!(c.temp&&c.temp.start<=vqToday()&&c.temp.end>=vqToday());
const vqEff=c=>vqTempOn(c)?c.temp.amount:c.limit;
const vqAvail=c=>vqState(c)==='active'?Math.max(0,vqEff(c)-c.spent):0;
const vqBadge=c=>{const s=vqState(c);return`<span class="vc-status s-${{active:'issued',applying:'applying',expired:'expired',stopped:'stopped'}[s]}">${VQ_CARD_STATE[s]}</span>`};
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
