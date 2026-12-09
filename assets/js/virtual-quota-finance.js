/* 財務作業 › 虛擬信用卡帳務明細
   列出所有虛擬卡的消費入帳明細（銀行已入帳）與對應請款單；財務可標註「已核對」（明細與請款單相符，請款單核准後才能標）
   與「已沖帳」（已和銀行帳單沖銷），兩者可取消並記錄標註人與時間。 */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let db=vqLoad();const posts=vqPosts(db);
const ME='示範員工G (D007)';
const roleKey='vqDemoFinRole';
let role=(()=>{try{return sessionStorage.getItem(roleKey)||'finance'}catch(e){return'finance'}})();
$('#role').value=role;$('#role').onchange=e=>{role=e.target.value;try{sessionStorage.setItem(roleKey,role)}catch(_){}sel.clear();render()};
const canMark=()=>role==='finance';
const flash=(t,h)=>{$('#flash').innerHTML=h?`<p class="vc-msg ${t}">${h}</p>`:''};
const cardOf=p=>db.cards.find(c=>c.id===p.card)||{};
const userOf=p=>cardOf(p).user||'—';
const sel=new Set();


/* 帳單期：選擇後自動帶入該期入帳日期（上月 11 日～本月 10 日）；手動改日期時帳單期回到「請選擇」 */
const periods=[...new Set(posts.map(p=>vqPeriod(p.posted)).concat([vqPeriod(vqToday())]))].sort().reverse();
$('#fPeriod').innerHTML='<option value="">請選擇</option>'+periods.map(x=>{const i=vqPeriodInfo(x);return`<option value="${x}">${x} 帳單（${i.from.slice(5)}～${i.to.slice(5)}，${i.due.slice(5)} 繳款截止）</option>`}).join('');
const isoOf=d=>d.replace(/\//g,'-');
$('#fPeriod').onchange=e=>{const v=e.target.value;if(!v)return;const i=vqPeriodInfo(v);$('#fFrom').value=isoOf(i.from);$('#fTo').value=isoOf(i.to)};
['#fFrom','#fTo'].forEach(id=>$(id).addEventListener('change',()=>{const v=$('#fPeriod').value;if(!v)return;const i=vqPeriodInfo(v);if($('#fFrom').value!==isoOf(i.from)||$('#fTo').value!==isoOf(i.to))$('#fPeriod').value=''}));
const ymd=v=>{v=String(v||'').replace(/\D/g,'');return v.length===8?`${v.slice(0,4)}/${v.slice(4,6)}/${v.slice(6)}`:''};
let F={};
function readF(){F={from:ymd($('#fFrom').value),to:ymd($('#fTo').value),kt:$('#fKeyType').value,kw:$('#fKeyword').value.trim().toLowerCase(),claim:vqClaimMSVal('fClaimMs'),chk:$('#fChk').value,settle:$('#fSettle').value}}
function match(p){
  if(F.from&&p.posted<F.from)return false;if(F.to&&p.posted>F.to)return false;
  if(!vqClaimMatch(p,F.claim))return false;
  if(F.chk&&(F.chk==='yes')!==!!p.chk)return false;
  if(F.settle&&(F.settle==='yes')!==!!p.settle)return false;
  if(F.kw){const u=userOf(p),name=u.replace(/\s*\(.*$/,''),id=(u.match(/\(([^)]+)\)/)||[])[1]||'',last4=String(cardOf(p).card||'').slice(-4);
    const f={userName:name,userId:id,last4,merchant:p.merchant,claim:p.claimNo};
    const hay=F.kt==='all'?Object.values(f).join(' '):f[F.kt]||'';if(!hay.toLowerCase().includes(F.kw))return false}
  return true}
const mark=m=>m?`<span class="vq-mark">✓<small>${vqEsc(String(m.by).replace(/\s*\(.*$/,''))}<br>${m.at.slice(5,16)}</small></span>`:'<span class="vc-dim">—</span>';
let shown=[];
function render(){
  shown=!queried?[]:posts.filter(match).sort((a,b)=>b.posted.localeCompare(a.posted)||userOf(a).localeCompare(userOf(b))||a.kind.localeCompare(b.kind));
  [...sel].forEach(id=>{if(!shown.some(p=>p.id===id))sel.delete(id)});
  const sum=(arr)=>arr.reduce((s,p)=>s+p.twd,0),by=k=>shown.filter(p=>vqClaimSt(p)===k);
  const cell=(l,arr,extra)=>`<div><span>${l}</span><b>${vqTwd(sum(arr))}</b><small>${arr.length} 筆${extra||''}</small></div>`;
  $('#fSum').innerHTML=cell('入帳合計',shown)+cell('未請款',by('none'))+cell('請款單處理中',by('ing'),'（申請中、簽核中、已退回）')+cell('請款單已核准',by('done'))+cell('已核對',shown.filter(p=>p.chk))+cell('已沖帳',shown.filter(p=>p.settle));
  $('#fCount').textContent=shown.length;$('#fEmpty').hidden=!!shown.length;$('#fEmpty').textContent=queried?'查無符合條件的消費入帳明細':'請選擇「入帳日期」後按「查詢」。';$('#fSum').style.display=queried?'':'none';
  const ed=canMark();
  $('#fAll').disabled=!ed;$('#fAll').checked=ed&&shown.length&&shown.every(p=>sel.has(p.id));
  $('#fRows').innerHTML=shown.map(p=>{const c=cardOf(p),u=userOf(p);return`<tr><td><input type="checkbox" data-fp="${p.id}"${sel.has(p.id)?' checked':''}${ed?'':' disabled'} aria-label="勾選"></td><td class="nowrap">${p.posted}<small class="vc-cell-sub">${p.txDate}</small></td><td class="nowrap">${vqEsc(u)}<small class="vc-cell-sub vc-mono">${vqLast4(c.card)}</small></td><td class="wrap">${vqEsc(p.merchant)}</td><td class="nowrap">${vqKindTag(p)}</td><td class="r nowrap">${vqOrig(p)}</td><td class="r nowrap${p.twd<0?' vq-neg':''}">${vqTwd(p.twd)}</td><td class="nowrap">${vqClaimStCell(p)}</td><td class="nowrap">${vqClaimCell(p)}</td><td>${mark(p.chk)}</td><td>${mark(p.settle)}</td></tr>`}).join('');
  const n=sel.size,S=sum(posts.filter(p=>sel.has(p.id)));
  $('#fBatch').innerHTML=ed?`<span class="vq-sel">已勾選 <b>${n}</b> 筆，合計 <b>${vqTwd(S)}</b></span><button class="btn" data-act="chk" type="button"${n?'':' disabled'}>標註已核對</button><button class="btn" data-act="unchk" type="button"${n?'':' disabled'}>取消核對</button><button class="btn" data-act="settle" type="button"${n?'':' disabled'}>標註已沖帳</button><button class="btn" data-act="unsettle" type="button"${n?'':' disabled'}>取消沖帳</button>`:'<span class="vc-dim">查詢權限：可查詢、匯出，無法標註核對、沖帳（需「編輯」權限）。</span>';
  $$('[data-fp]').forEach(x=>x.onchange=()=>{x.checked?sel.add(x.dataset.fp):sel.delete(x.dataset.fp);render()});
  $$('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act));
}
function act(a){
  const P=posts.filter(p=>sel.has(p.id)),now={by:ME,at:vqNow()};let done=0,skip=0;
  if(a==='chk')P.forEach(p=>{if(vqClaimSt(p)!=='done'){skip++;return}if(!p.chk){p.chk={...now};done++}});
  if(a==='unchk')P.forEach(p=>{if(p.chk){p.chk=null;done++}});
  if(a==='settle')P.forEach(p=>{if(!p.settle){p.settle={...now};done++}});
  if(a==='unsettle')P.forEach(p=>{if(p.settle){p.settle=null;done++}});
  vqSave(db);sel.clear();
  const L={chk:'標註已核對',unchk:'取消核對',settle:'標註已沖帳',unsettle:'取消沖帳'}[a];
  flash(skip?'warn':'ok',`已${L} ${done} 筆。${skip?`<br>${skip} 筆的請款單尚未核准（或未請款），不能標註已核對。`:''}`);render();
}
function initMS(){$('#fClaimWrap').innerHTML=vqClaimMS('fClaimMs',[]);vqClaimMSBind('fClaimMs')}
$('#fAll').onchange=e=>{shown.forEach(p=>e.target.checked?sel.add(p.id):sel.delete(p.id));render()};
/* 預設空白：至少選擇入帳日期或帳單期才查詢 */
let queried=false;
$('#fSearch').onclick=()=>{readF();if(!F.from&&!F.to){flash('err','請選擇入帳日期。');return}if(F.from&&F.to&&F.from>F.to){flash('err','入帳日期起日不可晚於迄日。');return}queried=true;flash('','');render()};
$('#fClear').onclick=()=>{['fFrom','fTo','fKeyword'].forEach(id=>$('#'+id).value='');['fPeriod','fChk','fSettle'].forEach(id=>$('#'+id).value='');initMS();$('#fKeyType').value='all';readF();queried=false;sel.clear();flash('','');render()};
$$('[data-reset]').forEach(b=>b.onclick=()=>{vqReset();location.reload()});
/* 匯出：依目前查詢結果下載 CSV（Excel 可開啟） */
$('#fExport').onclick=()=>{
  const head=['入帳日','交易日','帳單期','使用人','卡號末4碼','商店','類型','消費地幣別','消費地金額','台幣金額','請款單號','單據狀態','核對','核對人','核對時間','沖帳','沖帳人','沖帳時間','微縮影編號'];
  const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;
  const lines=[head.map(q).join(',')].concat(shown.map(p=>[p.posted,p.txDate,vqPeriod(p.posted),userOf(p),String(cardOf(p).card||'').slice(-4),p.merchant,VQ_POST_KIND[p.kind],p.cur,p.orig||'',p.twd,p.claimNo,p.claimNo?p.claimSt:'未請款',p.chk?'已核對':'未核對',p.chk?p.chk.by:'',p.chk?p.chk.at:'',p.settle?'已沖帳':'未沖帳',p.settle?p.settle.by:'',p.settle?p.settle.at:'',p.id].map(q).join(',')));
  const blob=new Blob(['﻿'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`虛擬信用卡帳務明細_${vqToday().replace(/\//g,'')}.csv`;document.body.appendChild(a);a.click();a.remove();
  flash('ok',`已匯出 ${shown.length} 筆（Demo 以 CSV 示意，正式版為 Excel）。`)};
initMS();readF();render();
}
