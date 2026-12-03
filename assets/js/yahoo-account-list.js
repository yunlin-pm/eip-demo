/* Yahoo API 帳號管理（Demo）列表：版型比照請款單管理／AI工具帳號管理（查詢條件、結果列、表格、手機卡片）。
   單一清單（沒有頁籤）；權限為「查看編輯」，不提供刪除。 */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const list=yhLoad();
let view=[];
let role=yhRole();
const ICON_COPY='<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M5.5 2.5h7v8h-7zM3.5 5.5v8h7"/></svg>';
/* 手機卡片：帳號、Email 後面的複製圖示；沒有密碼就不顯示 */
const copyIcon=(has,kind)=>has?`<button class="yh-icon-btn yh-card-copy" type="button" data-copy="${kind}" title="複製${kind==='email'?' Email ':'帳號'}密碼" aria-label="複製${kind==='email'?' Email ':'帳號'}密碼">${ICON_COPY}</button>`:'';
const pwdCell=(has,kind)=>has?`<button class="yh-link-btn" type="button" data-copy="${kind}" title="複製${kind==='email'?' Email ':'帳號'}密碼">複製密碼</button>`:'<span class="yh-nopwd">未設密碼</span>';
function keywordMatch(a,q){
  if(!q)return true;
  const t=$('#keywordType').value,v={account:a.account,member:a.member,email:a.email};
  const val=v[t];
  return String(val||'').toLowerCase().includes(q.toLowerCase());
}
function filtered(){
  const q=$('#keyword').value.trim(),st=$('#fState').value,lg=$('#fLogin').value,ty=$('#fType').value;
  return list.filter(a=>(!st||a.state===st)&&(!lg||a.login===lg)&&(!ty||a.type===ty)&&keywordMatch(a,q))
    .sort((a,b)=>a.account.localeCompare(b.account,'en',{numeric:true,sensitivity:'base'}));
}
const stCls={使用中:'using',暫停:'paused',停用:'stopped'};
function render(){
  view=filtered();$('#count').textContent=view.length;$('#addBtn').style.display=role==='edit'?'':'none';
  $('#rows').innerHTML=view.map(a=>`<tr data-id="${a.id}"><td>${yhStateBadge(a.state)}</td><td>${yhEsc(a.type)}</td><td class="col-yh-account">${yhEsc(a.account)} ${pwdCell(a.hasPwd,'pwd')}</td><td class="nowrap">${yhEsc(a.lastLogin)}</td><td>${yhEsc(a.member)}</td><td>${yhEsc(a.card)}</td><td class="col-yh-account">${yhEsc(a.email)}${a.email?' '+pwdCell(a.hasEmailPwd,'email'):''}</td><td class="nowrap"><a class="row-action" href="detail.html?mode=${role==='edit'?'edit':'view'}&id=${a.id}">${role==='edit'?'編輯':'查看'}</a></td><td class="nowrap">${yhEsc(yhLastChange(a).by)}</td><td class="nowrap">${yhEsc(yhLastChange(a).at)}</td></tr>`).join('');
  $('#mobileCards').innerHTML=view.map(a=>`<div class="mobile-claim-card yh-card" data-id="${a.id}" data-href="detail.html?mode=${role==='edit'?'edit':'view'}&id=${a.id}" role="link" tabindex="0"><div class="mobile-claim-head"><span class="mobile-status st-${stCls[a.state]}">${a.state}</span>${a.login?`<span class="mobile-signer">登入狀態：${yhEsc(a.login)}</span>`:''}</div><strong class="mobile-claim-no" style="word-break:break-all">${yhEsc(a.account)}${copyIcon(a.hasPwd,'pwd')}</strong><div class="mobile-company">${yhEsc(a.type)}</div><div class="mobile-claim-meta"><span>綁定會員：${yhEsc(a.member)||'—'}</span><span>對應卡別：${yhEsc(a.card)||'—'}</span><span class="full">對應 Email：${yhEsc(a.email)||'—'}${a.email?copyIcon(a.hasEmailPwd,'email'):''}</span><span class="full">最近重新登入：${yhEsc(a.lastLogin)||'—'}</span></div><div class="mobile-claim-foot"><strong></strong><span>${role==='edit'?'編輯':'查看'} <b aria-hidden="true">›</b></span></div></div>`).join('');
  $('#empty').hidden=!!view.length;$('#mobileEmpty').hidden=!!view.length;
}
$('#rows').addEventListener('click',e=>{
  const tr=e.target.closest('tr');if(!tr)return;const a=list.find(x=>x.id===tr.dataset.id);if(!a)return;
  const cp=e.target.closest('[data-copy]');if(cp)yhCopy(list,a,cp.dataset.copy==='email'?'email':'pwd');
});
$('#mobileCards').addEventListener('click',e=>{
  const card=e.target.closest('.yh-card');if(!card)return;
  const cp=e.target.closest('[data-copy]');
  if(cp){const a=list.find(x=>x.id===card.dataset.id);if(a)yhCopy(list,a,cp.dataset.copy==='email'?'email':'pwd');return}
  location.href=card.dataset.href;
});
$('#mobileCards').addEventListener('keydown',e=>{const card=e.target.closest('.yh-card');if(card&&e.target===card&&e.key==='Enter')location.href=card.dataset.href});
$('#search').onclick=render;
$('#keyword').addEventListener('keydown',e=>{if(e.key==='Enter')render()});
['fState','fLogin','fType'].forEach(id=>$('#'+id).addEventListener('change',render));
$('#clear').onclick=()=>{$$('.filters select,.filters input').forEach(x=>x.value='');$('#keywordType').value='account';render()};
$('#roleSel').value=role;$('#roleSel').onchange=e=>{role=e.target.value;yhSetRole(role);render()};
render();
