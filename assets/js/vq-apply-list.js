/* 虛擬卡額度申請管理：列表 */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let tab='mine',shown=[];
const key=a=>a.no||a.draftId;
const mine=a=>a.applicant===VA_ME;
/* 申請類型：每個類型一行，只顯示類型名稱 */
function typeLines(a){const r=a.req||{},v={new:r.limit!=null?vqMoney(r.limit):'',raise:r.limit!=null?vqMoney(r.limit):'',lower:r.limit!=null?vqMoney(r.limit):'',temp:r.temp?vqMoney(r.temp.amount):'',extend:r.validTo||''};return['new','raise','lower','temp','extend'].filter(t=>a.types.includes(t)).map(t=>`<span class="va-tline">${VQ_TYPE[t]}</span>`).join('')}
const userText=a=>a.user&&a.user!==a.applicant?a.user:'同申請人';
const plain=v=>String(v||'').replace(/<br\s*\/?>|<\/(p|div|li)>/gi,' ').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const brief=(t,n)=>{t=plain(t);return t?(t.length>n?t.slice(0,n)+'…':t):'—'};
function mode(a){if(a.status==='草稿'||a.status==='已退回')return'edit';if(a.signer===VA_ME)return'approve';return'view'}
const action=a=>({edit:'編輯',approve:'簽核',view:'查看'})[mode(a)];
const link=a=>`detail.html?mode=${mode(a)}&no=${encodeURIComponent(key(a))}`;
const signerText=a=>a.signer||'—';
function statuses(){return $$('#statusFilter input:checked').map(x=>x.value)}
const ymd=s=>String(s||'').replace(/\//g,'');
function filtered(){
  const sts=statuses(),ex=$('#execF').value,ty=$('#typeF').value,k=$('#keyword').value.trim().toLowerCase(),kt=$('#keywordType').value,f=$('#applyFrom').value.trim(),t=$('#applyTo').value.trim();
  return vaAll().filter(a=>{
    if(tab==='mine'&&!mine(a)||tab==='todo'&&a.signer!==VA_ME||tab==='signed'&&!VA_SIGNED.includes(a.no))return false;
    if(tab!=='mine'&&a.status==='草稿')return false;
    if(sts.length&&!sts.includes(a.status))return false;
    if(ex&&!(a.status==='已核准'&&a.exec===ex))return false;
    if(ty&&!a.types.includes(ty))return false;
    if(f&&(!a.submitted||ymd(a.submitted)<f)||t&&(!a.submitted||ymd(a.submitted)>t))return false;
    if(k){const m=a.applicant.match(/^(.*?)\s*\(([^)]+)\)$/)||[],v={no:a.no,purpose:plain(a.purpose),applicantName:m[1]||a.applicant,applicantId:m[2]||''};
      if(!String(kt==='all'?Object.values(v).join(' '):v[kt]||'').toLowerCase().includes(k))return false}
    return true;
  }).sort((x,y)=>(y.submitted||'9999').localeCompare(x.submitted||'9999')||String(y.no).localeCompare(String(x.no)));
}
function render(){
  shown=filtered();$('#count').textContent=shown.length;
  $('#rows').innerHTML=shown.map(a=>`<tr><td>${vaStatus(a.status)}</td><td>${vaExec(a)}</td><td>${signerText(a)}</td><td><a class="row-action" href="${link(a)}">${action(a)}</a></td><td class="nowrap">${a.no||'尚未產生單號'}</td><td class="va-req">${typeLines(a)}</td><td class="va-purpose" title="${vqEsc(plain(a.purpose))}">${vqEsc(brief(a.purpose,24))}</td><td>${a.applicant}</td><td>${userText(a)}</td><td>${a.submitted||'—'}</td><td>${a.approved||'—'}</td><td>${mine(a)&&a.no?`<a class="icon-action" href="detail.html?mode=view&no=${encodeURIComponent(a.no)}&print=1" title="列印">🖨</a>`:''}</td><td>${mine(a)?`<a class="icon-action" href="detail.html?mode=new&copy=${encodeURIComponent(key(a))}" title="複製">📋</a>`:''}</td></tr>`).join('');
  $('#cards').innerHTML=shown.map(a=>`<a class="mobile-claim-card" href="${link(a)}"><div class="mobile-claim-head"><span class="mobile-status ${VA_TONE[a.status]}">${a.status}</span>${a.status==='已核准'?vqExecBadge(a):''}</div><strong class="mobile-claim-no">${a.no||'尚未產生單號'}</strong><div class="mobile-company">${vqEsc(brief(a.purpose,20))}</div><div class="mobile-claim-meta"><span class="full">${typeLines(a)}</span><span>申請人：${a.applicant}</span><span>使用人：${userText(a)}</span><span>申請日期：${a.submitted||'—'}</span>${a.signer?`<span class="full">待簽核者：${a.signer}</span>`:''}</div><div class="mobile-claim-foot"><span></span><span>${action(a)} <b>›</b></span></div></a>`).join('');
  $('#empty').hidden=shown.length>0;$('#mobileEmpty').hidden=shown.length>0;
}
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');tab=b.dataset.tab;$('#mobileTab').value=tab;render()});
$('#mobileTab').onchange=e=>{tab=e.target.value;$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));render()};
$('#search').onclick=render;
$('#clear').onclick=()=>{['#execF','#typeF','#keyword','#applyFrom','#applyTo'].forEach(s=>$(s).value='');$('#keywordType').value='all';$$('#statusFilter input').forEach(x=>x.checked=false);$('#statusSummary').textContent='全部';render()};
$$('#statusFilter input').forEach(x=>x.onchange=()=>{$('#statusSummary').textContent=statuses().join('、')||'全部'});
$('[data-reset]').onclick=()=>{vqReset();render()};
render();
