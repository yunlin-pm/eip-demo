/* Yahoo API 帳號管理（Demo）內容頁：版型比照 AI工具帳號管理內容頁（面板＋左側標題的欄位列；新增／編輯／查看）。
   登入狀態相關欄位由 GCS 每 10 分鐘同步，唯讀；Demo 不保存密碼內容。 */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const list=yhLoad();
const params=new URLSearchParams(location.search);
let cur=list.find(a=>a.id===params.get('id'))||null;
const role=yhRole();
let mode=params.get('mode')||(cur?'edit':'new');
if(mode!=='new'&&!cur)cur=list[0];
if(mode==='new')cur=null;
/* 檢視身分為「僅查看」時，一律以查看情境開啟，不可新增或編輯 */
if(role==='view'){mode='view';if(!cur)cur=list[0];$$('#mode option').forEach(o=>{if(o.value!=='view')o.remove()})}
const readonly=()=>mode==='view';
const blank=v=>v?v:'（空白）';
const showMsg=(t,type='err')=>{$('#msg').innerHTML=`<p class="yh-msg ${type}">${yhEsc(t)}</p>`};

function renderLog(){
  $('#logPanel').hidden=!cur;
  if(cur)$('#logRows').innerHTML=yhLogRowsHtml(cur);
}
function fill(){
  const a=cur||{account:'',type:'',member:'',card:'',email:'',remark:'',state:'使用中',hasPwd:false,hasEmailPwd:false,pwdAt:'',emailPwdAt:'',login:'',lastLogin:'',loginNote:'',srcName:'',syncAt:''};
  $('#account').value=a.account;$('#type').value=a.type||'';$('#member').value=a.member;$('#card').value=a.card;$('#email').value=a.email;$('#remark').value=a.remark;
  $$('[name=state]').forEach(r=>r.checked=r.value===a.state);
  [['pwd',a.hasPwd],['emailPwd',a.hasEmailPwd]].forEach(([k,has])=>{
    /* 新增情境：直接輸入密碼（兩次）；編輯／查看情境：只提供複製，變更另開視窗 */
    $('#'+k+'New').value='';$('#'+k+'New2').value='';
    $('#'+k+'New').hidden=mode!=='new';$('#'+k+'Row').style.display=mode==='new'?'':'none';
    $('#'+k+'Copy').hidden=!(has&&cur);$('#'+k+'None').hidden=!(cur&&!has);
    $('#'+k+'Change').hidden=mode!=='edit';$('#'+k+'Change').textContent=has?'變更密碼':'設定密碼';
  });

  $('#pwdAt').textContent=a.pwdAt||'—';$('#emailPwdAt').textContent=a.emailPwdAt||'—';
  $('#login').innerHTML=a.login?yhLoginBadge(a.login):'—';
  ['lastLogin','loginNote','srcName','syncAt'].forEach(k=>$('#'+k).textContent=a[k]||'—');
  $('#badge').innerHTML=cur?` ${yhStateBadge(a.state)}`:'';
  $('#crumbLast').textContent=cur?cur.account:'新增帳號';
  $('#mode').value=mode;
  /* 新增情境不顯示：系統（固定 Yahoo OAuth）、密碼更新時間、登入狀態（由 GCS 同步，新帳號尚無資料） */
  $$('[data-new-hide]').forEach(x=>{x.style.display=mode==='new'?'none':''});
  /* 查看情境上方只有「返回」；要編輯請從列表進入編輯 */
  $('#editActions').hidden=readonly();
  $$('.yh-grid input,.yh-grid select,.yh-grid textarea').forEach(x=>{x.disabled=readonly()});
  $('#msg').innerHTML='';
  renderLog();
}
function save(){
  const account=$('#account').value.trim(),email=$('#email').value.trim();
  if(!account)return showMsg('請輸入帳號。');
  if(list.some(a=>a!==cur&&a.system==='Yahoo OAuth'&&a.account.toLowerCase()===account.toLowerCase()))return showMsg('此帳號已存在，請勿重複建立。');
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return showMsg('對應 Email 格式不正確。');
  if($('#pwdNew').value!==$('#pwdNew2').value)return showMsg('兩次輸入的帳號密碼不一致，請重新輸入。');
  if($('#emailPwdNew').value!==$('#emailPwdNew2').value)return showMsg('兩次輸入的 Email 密碼不一致，請重新輸入。');
  const v={account,type:$('#type').value,member:$('#member').value.trim(),card:$('#card').value.trim(),email,remark:$('#remark').value.trim(),state:($$('[name=state]').find(r=>r.checked)||{}).value||'使用中'};
  const pw=$('#pwdNew').value,epw=$('#emailPwdNew').value,now=yhNow();
  if(!cur){
    const n=Math.max(0,...list.map(a=>Number(a.id.slice(3))||0))+1;
    cur={id:'YH-'+yhPad(n),system:'Yahoo OAuth',hasPwd:false,pwdAt:'',hasEmailPwd:false,emailPwdAt:'',login:'',lastLogin:'',loginNote:'',srcName:'',syncAt:'',log:[[now,YH_ME,'建立帳號','']],...v};
    list.push(cur);mode='edit';history.replaceState(null,'',`detail.html?mode=edit&id=${cur.id}`);
  }else{
    const log=[],lab={account:'帳號',type:'帳號種類',member:'綁定的會員名稱',card:'對應卡別',email:'對應 Email',remark:'備註',state:'帳號狀態'};
    Object.keys(lab).forEach(k=>{if(String(cur[k]||'')!==String(v[k]||''))log.push([now,YH_ME,`修改「${lab[k]}」`,k==='remark'?'已修改':`${blank(cur[k])} → ${blank(v[k])}`])});
    Object.assign(cur,v);cur.log.unshift(...log.reverse());
  }
  if(pw){cur.hasPwd=true;cur.pwdAt=now;cur.log.unshift([now,YH_ME,'變更帳號密碼','不記錄密碼內容'])}
  if(epw){cur.hasEmailPwd=true;cur.emailPwdAt=now;cur.log.unshift([now,YH_ME,'變更 Email 密碼','不記錄密碼內容'])}
  yhSave(list);fill();yhToast('已儲存');
}
/* 變更密碼：獨立動作，不隨「儲存」；確認後立即生效並寫入更新紀錄（不記錄密碼內容）。Demo 不保存密碼內容。 */
function ensurePwdModal(){
  if($('#yhPwdModal'))return;
  const m=document.createElement('div');m.className='yh-modal';m.id='yhPwdModal';m.hidden=true;
  m.innerHTML='<div class="yh-modal-backdrop" data-close></div><div class="yh-modal-dialog yh-modal-sm" role="dialog" aria-modal="true" aria-labelledby="yhPwdTitle"><div class="yh-modal-head"><h2 id="yhPwdTitle"></h2><button class="yh-x" type="button" data-close aria-label="關閉">×</button></div><div class="yh-modal-body"><div id="yhPwdMsg"></div><div class="yh-pwd-form"><label for="yhPwd1"><span class="req">新密碼</span></label><input class="control" id="yhPwd1" type="password" autocomplete="new-password" maxlength="100"><label for="yhPwd2"><span class="req">再次輸入新密碼</span></label><input class="control" id="yhPwd2" type="password" autocomplete="new-password" maxlength="100"></div></div><div class="yh-modal-foot"><button class="btn" type="button" data-close>取消</button><button class="btn primary" id="yhPwdOk" type="button">確認變更</button></div></div>';
  document.body.appendChild(m);
  m.addEventListener('click',e=>{if(e.target.closest('[data-close]'))m.hidden=true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')m.hidden=true});
}
function openPwdModal(kind){
  ensurePwdModal();
  const isEmail=kind==='email',name=isEmail?'Email 密碼':'帳號密碼',has=isEmail?cur.hasEmailPwd:cur.hasPwd;
  $('#yhPwdTitle').textContent=(has?'變更':'設定')+(isEmail?' ':'')+name;$('#yhPwd1').value='';$('#yhPwd2').value='';$('#yhPwdMsg').innerHTML='';
  $('#yhPwdOk').onclick=()=>{
    const p1=$('#yhPwd1').value,p2=$('#yhPwd2').value,err=t=>{$('#yhPwdMsg').innerHTML=`<p class="yh-msg err">${yhEsc(t)}</p>`};
    if(!p1)return err('請輸入新密碼。');
    if(p1!==p2)return err('兩次輸入的密碼不一致，請重新輸入。');
    const now=yhNow();
    if(isEmail){cur.hasEmailPwd=true;cur.emailPwdAt=now}else{cur.hasPwd=true;cur.pwdAt=now}
    cur.log.unshift([now,YH_ME,(has?'變更':'設定')+(isEmail?' Email 密碼':'帳號密碼'),'不記錄密碼內容']);
    yhSave(list);$('#yhPwdModal').hidden=true;
    /* 只更新密碼區與紀錄，不重繪整頁，避免洗掉尚未儲存的其他欄位修改 */
    const k=isEmail?'emailPwd':'pwd';
    $('#'+k+'Copy').hidden=false;$('#'+k+'None').hidden=true;$('#'+k+'Change').textContent='變更密碼';
    $('#'+k+'At').textContent=now;renderLog();yhToast('已'+(has?'變更':'設定')+(isEmail?' ':'')+name);
  };
  $('#yhPwdModal').hidden=false;$('#yhPwd1').focus();
}
$('#pwdChange').onclick=()=>cur&&openPwdModal('pwd');
$('#emailPwdChange').onclick=()=>cur&&openPwdModal('email');
$('#saveBtn').onclick=save;
$('#pwdCopy').onclick=()=>cur&&yhCopy(list,cur,'pwd')||renderLog();
$('#emailPwdCopy').onclick=()=>cur&&yhCopy(list,cur,'email')||renderLog();
$('#mode').onchange=e=>{const m=e.target.value;location.href=m==='new'?'detail.html?mode=new':`detail.html?mode=${m}&id=${cur?cur.id:list[0].id}`};
fill();
