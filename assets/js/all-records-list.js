/* 全部表單紀錄（Demo）：唯讀查詢頁，列出所有行政相關表單與資訊相關表單的單據紀錄（權限＝查詢）。
   版型比照請款單管理；欄位可由表頭最右側的圖示選擇顯示／隱藏；預設依送簽時間新到舊。 */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const PAGE=20;
const CO=['網家跨境服務股份有限公司','比比昂株式會社','空中補給股份有限公司'];
const P={示範員工G:'B325',示範員工B:'B268',鄭玉麟:'B222',曾啓浩:'B014',示範員工A:'T037',林家筠:'T038',王曉明:'T021',示範員工C:'B019',楊雅婷:'B207',張志豪:'B156',黃子晴:'T052',吳建宏:'B088'};
const NAMES=Object.keys(P);
const person=n=>n?n+'('+P[n]+')':'';
// [表單名稱, 單號代碼, 權重]
const FORMS=[['請款單','FRE',30],['採購請購單','FPU',10],['採購請購單(純簽核)','FPU',6],['國外出差申請','HTR',6],['國外出差請款單','HTE',5],['簽呈單','GSI',9],['公司印鑑申請','CSI',7],['合約送審申請','GCN',6],['虛擬卡額度申請','VQA',4],['雲端服務與資源申請','ICS',6],['雲端權限申請','ICP',6],['系統連線申請','ISC',4],['AI 工具使用申請','IAI',5],['系統需求單','ISR',6]];
const STATUS=['簽核中','簽核中','簽核中','已核准','已核准','已核准','已退回','申請中','已作廢'];
let seed=20261207;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const pick=a=>a[Math.floor(rnd()*a.length)];
const pad=(n,l=2)=>String(n).padStart(l,'0');
const fmt=d=>d.getFullYear()+'/'+pad(d.getMonth()+1)+'/'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds());
const rows=[];
// 前兩筆沿用畫面截圖
rows.push({co:CO[0],form:'請款單',no:'CBS-FRE-2026-00076',applicant:'示範員工G',pending:'示範員工B',status:'簽核中',sendAt:'2026/12/07 14:36:02',sender:'示範員工G',lastSigner:'',lastAt:''});
rows.push({co:CO[0],form:'請款單',no:'CBS-FRE-2026-00081',applicant:'鄭玉麟',pending:'曾啓浩',status:'簽核中',sendAt:'2026/12/07 10:42:05',sender:'鄭玉麟',lastSigner:'',lastAt:''});
const total=FORMS.reduce((n,f)=>n+f[2],0),counters={};
let t=new Date(2026,11,7,10,42,5).getTime();
while(rows.length<109){
  t-=(1+Math.floor(rnd()*9))*3600e3+Math.floor(rnd()*3000)*1000;
  let r=rnd()*total,f=FORMS[0];for(const x of FORMS){if(r<x[2]){f=x;break}r-=x[2]}
  counters[f[1]]=(counters[f[1]]||90)-1;
  const applicant=pick(NAMES),delegated=rnd()<.12,sender=delegated?pick(NAMES.filter(n=>n!==applicant)):applicant,status=pick(STATUS);
  let pending='',lastSigner='',lastAt='';
  const sendT=t,hasSigned=status==='已核准'||status==='已退回'||(status==='簽核中'&&rnd()<.6)||(status==='已作廢'&&rnd()<.5);
  if(hasSigned){lastSigner=pick(NAMES.filter(n=>n!==applicant));lastAt=fmt(new Date(sendT+(1+Math.floor(rnd()*20))*3600e3))}
  if(status==='簽核中'||status==='申請中')pending=pick(NAMES.filter(n=>n!==applicant&&n!==lastSigner));
  rows.push({co:rnd()<.78?CO[0]:pick(CO.slice(1)),form:f[0],no:'CBS-'+f[1]+'-2026-'+pad(Math.max(counters[f[1]],1),5),applicant,pending,status,sendAt:fmt(new Date(sendT)),sender,lastSigner,lastAt});
}
// 欄位：key、標題、預設顯示、取值
const COLS=[
  {k:'co',t:'公司',cls:'col-ar-company',v:r=>r.co},
  {k:'form',t:'表單',v:r=>r.form},
  {k:'no',t:'單據編號',v:r=>r.no},
  {k:'applicant',t:'申請人',v:r=>person(r.applicant)},
  {k:'pending',t:'待簽核人',v:r=>person(r.pending)},
  {k:'status',t:'狀態',v:r=>r.status},
  {k:'sendAt',t:'送簽時間',sort:true,v:r=>r.sendAt},
  {k:'sender',t:'送簽人',v:r=>person(r.sender)},
  {k:'lastSigner',t:'最近簽核人',v:r=>person(r.lastSigner)},
  {k:'lastAt',t:'最近簽核時間',v:r=>r.lastAt}
];
const visible=new Set(COLS.map(c=>c.k));
let sortDesc=true,page=1,shown=[];
const digits=v=>(v||'').replace(/\D/g,'').slice(0,8);
function filtered(){
  const form=$('#fForm').value,st=$('#fStatus').value,co=$('#fCompany').value,q=$('#keyword').value.trim().toLowerCase(),qt=$('#keywordType').value,from=digits($('#sendFrom').value),to=digits($('#sendTo').value);
  const list=rows.filter(r=>{
    const d=r.sendAt.slice(0,10).replace(/\D/g,'');
    if(form&&r.form!==form)return false;if(st&&r.status!==st)return false;if(co&&r.co!==co)return false;
    if(from&&d<from)return false;if(to&&d>to)return false;
    if(q){const f={no:r.no,applicant:person(r.applicant),sender:person(r.sender),pending:person(r.pending)};
      const hay=qt==='all'?[r.form,r.no,person(r.applicant),person(r.sender),person(r.pending)].join('\n'):f[qt];
      if(!String(hay).toLowerCase().includes(q))return false}
    return true});
  return list.sort((a,b)=>sortDesc?(a.sendAt<b.sendAt?1:-1):(a.sendAt<b.sendAt?-1:1));
}
const ICON='<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" d="M2 4.5h9M13 4.5h1M2 11.5h1M5 11.5h9"/><circle cx="12" cy="4.5" r="1.6" fill="#fff" stroke="currentColor" stroke-width="1.4"/><circle cx="4" cy="11.5" r="1.6" fill="#fff" stroke="currentColor" stroke-width="1.4"/></svg>';
function renderHead(){
  const open=!$('#chooser')?.hidden;
  $('#headRow').innerHTML=COLS.filter(c=>visible.has(c.k)).map(c=>`<th${c.sort?' class="is-sort" data-sort="1" title="點擊切換排序"':''}>${c.t}${c.sort?`<span class="ar-sort">${sortDesc?'⌄':'⌃'}</span>`:''}</th>`).join('')
   +`<th class="ar-chooser-th"><button class="ar-chooser-btn" id="chooserBtn" type="button" aria-label="選擇顯示欄位" aria-expanded="${open}" title="選擇顯示欄位">${ICON}</button><div class="ar-chooser" id="chooser"${open?'':' hidden'}>${COLS.map(c=>`<label><input type="checkbox" data-col="${c.k}"${visible.has(c.k)?' checked':''}>${c.t}</label>`).join('')}</div></th>`;
}
function render(){
  shown=filtered();const pages=Math.max(1,Math.ceil(shown.length/PAGE));page=Math.min(page,pages);
  const cur=shown.slice((page-1)*PAGE,page*PAGE),cols=COLS.filter(c=>visible.has(c.k));
  $('#count').textContent=shown.length;
  renderHead();
  $('#rows').innerHTML=cur.map(r=>'<tr>'+cols.map(c=>`<td${c.cls?` class="${c.cls}"`:''}>${c.v(r)||''}</td>`).join('')+'<td></td></tr>').join('');
  $('#mobileCards').innerHTML=cur.map(r=>`<div class="mobile-claim-card"><div class="mobile-claim-head"><span>${r.form}</span><span class="ar-m-status">${r.status}</span></div><strong class="mobile-claim-no">${r.no}</strong><div class="mobile-claim-meta"><span>公司：${r.co}</span><span>申請人：${person(r.applicant)}</span><span>待簽核人：${person(r.pending)||'—'}</span><span>送簽人：${person(r.sender)}</span><span>送簽時間：${r.sendAt}</span><span>最近簽核：${r.lastSigner?person(r.lastSigner):'—'}</span></div></div>`).join('');
  $('#empty').hidden=!!shown.length;$('#mobileEmpty').hidden=!!shown.length;
  let p=`<button type="button" data-p="${page-1}"${page<=1?' disabled':''} aria-label="上一頁">‹</button>`;
  for(let i=1;i<=pages;i++)p+=`<button type="button" data-p="${i}"${i===page?' class="is-cur" aria-current="page"':''}>${i}</button>`;
  p+=`<button type="button" data-p="${page+1}"${page>=pages?' disabled':''} aria-label="下一頁">›</button>`;
  $('#pager').className='pager ar-pager';$('#pager').innerHTML=p;
}
$('#search').onclick=()=>{page=1;render()};
['keyword','sendFrom','sendTo'].forEach(id=>$('#'+id).addEventListener('keydown',e=>{if(e.key==='Enter'){page=1;render()}}));
$('#clear').onclick=()=>{['fForm','fStatus','fCompany'].forEach(id=>$('#'+id).value='');$('#keywordType').value='all';['keyword','sendFrom','sendTo'].forEach(id=>$('#'+id).value='');page=1;render()};
$('#advToggle').onclick=()=>{const c=$('#filters').classList.toggle('is-collapsed');$('#advToggle').textContent=c?'展開進階篩選':'收合進階篩選';$('#advToggle').setAttribute('aria-expanded',String(!c))};
$('#pager').addEventListener('click',e=>{const b=e.target.closest('button[data-p]');if(!b||b.disabled)return;page=+b.dataset.p;render();window.scrollTo({top:0})});
$('#headRow').addEventListener('click',e=>{
  if(e.target.closest('#chooserBtn')){const c=$('#chooser');c.hidden=!c.hidden;$('#chooserBtn').setAttribute('aria-expanded',String(!c.hidden));return}
  if(e.target.closest('#chooser'))return;
  if(e.target.closest('th[data-sort]')){sortDesc=!sortDesc;page=1;render()}
});
$('#headRow').addEventListener('change',e=>{
  const cb=e.target.closest('[data-col]');if(!cb)return;
  if(!cb.checked&&visible.size<=1){cb.checked=true;return}
  cb.checked?visible.add(cb.dataset.col):visible.delete(cb.dataset.col);render();
});
document.addEventListener('click',e=>{const c=$('#chooser');if(c&&!c.hidden&&!e.target.closest('.ar-chooser-th')){c.hidden=true;$('#chooserBtn').setAttribute('aria-expanded','false')}});
document.addEventListener('keydown',e=>{const c=$('#chooser');if(e.key==='Escape'&&c&&!c.hidden){c.hidden=true;$('#chooserBtn').setAttribute('aria-expanded','false')}});
render();
