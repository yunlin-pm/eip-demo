/* Yahoo API 帳號管理（Demo）：共用資料與小工具。
   資料只放在 sessionStorage（關閉分頁即還原）；Demo 不保存任何密碼內容，只記「有無密碼」與更新時間。 */
const YH_KEY='yahooDemoAccounts3';
const YH_ROLE_KEY='yahooDemoRole1';
/* 檢視身分（Demo）：edit＝權限「查看編輯」（列表只顯示「編輯」鈕）；view＝僅查看（只顯示「查看」鈕、不可新增與編輯）。存在 sessionStorage，列表與內容頁共用。 */
function yhRole(){try{return sessionStorage.getItem(YH_ROLE_KEY)==='view'?'view':'edit'}catch(e){return 'edit'}}
function yhSetRole(r){try{sessionStorage.setItem(YH_ROLE_KEY,r)}catch(e){}}
const YH_STATES=['使用中','暫停','停用'];
const YH_TYPES=['本機測試-主帳號','本機測試-子帳號','正式-主帳號','正式-子帳號'];
const YH_LOGIN=['成功','失敗','需重新登入'];
const YH_ME=(document.body&&document.body.dataset.eipUser)||'示範使用者 (D001)';
/* 最後異動：取更新紀錄中最新一筆「資料異動」（建立、修改、變更密碼、狀態變更），不含複製密碼；操作者格式為 姓名 (員編) */
function yhLastChange(a){const l=(a.log||[]).find(x=>!/^複製/.test(x[2]));return l?{by:l[1],at:l[0]}:{by:'—',at:'—'}}
const yhPad=n=>String(n).padStart(2,'0');
const yhFmt=d=>`${d.getFullYear()}/${yhPad(d.getMonth()+1)}/${yhPad(d.getDate())} ${yhPad(d.getHours())}:${yhPad(d.getMinutes())}:${yhPad(d.getSeconds())}`;
const yhNow=()=>yhFmt(new Date());
const yhEsc=s=>String(s??'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));

function yhBuild(){
  const names=['demo_yahoo_01','demo_yahoo_02','demo_yahoo_03','demo_yahoo_04','demo_yahoo_05','demo_yahoo_06','demo_yahoo_07','demo_yahoo_08','demo_yahoo_09','demo_yahoo_10','demo_yahoo_11','demo_yahoo_12','demo_yahoo_13','demo_yahoo_14',
    'demo_yahoo_15','demo_yahoo_16','demo_yahoo_17','demo_yahoo_18','demo_yahoo_19','demo_yahoo_20','demo_yahoo_21','demo_yahoo_22','demo_yahoo_23','demo_yahoo_24','demo_yahoo_25','demo_yahoo_26','demo_yahoo_27','demo_yahoo_28','demo_yahoo_29','demo_yahoo_30','demo_yahoo_31','demo_yahoo_32','demo_yahoo_33'];
  const firstTimes=['17:37:34','17:38:38','17:39:33','17:40:25','17:41:16','17:42:39','17:43:39','17:45:06','17:46:02','17:47:20','17:48:38','17:49:38','17:50:41','17:51:34'];
  const t=new Date();t.setMinutes(Math.floor(t.getMinutes()/10)*10,0,0);
  const syncAt=yhFmt(t);
  const lastBase=new Date(2026,10,30,17,52,10);
  return names.map((n,i)=>{
    const created=`2026/11/26 14:15:${yhPad(23+i%30)}`;
    const a={id:'YH-'+yhPad(i+1),account:n,system:'Yahoo OAuth',type:'本機測試-主帳號',state:'使用中',member:'',card:'',
      hasPwd:false,pwdAt:'',email:'',hasEmailPwd:false,emailPwdAt:'',remark:'',
      login:'成功',lastLogin:i<14?'2026/11/30 '+firstTimes[i]:yhFmt(new Date(lastBase.getTime()+(i-14)*68000)).replace(/^2026\/11\/30/,'2026/11/30'),
      loginNote:'模擬授權成功',srcName:n,syncAt,
      log:[[created,'系統','建立帳號','']]};
    return a;
  }).map((a,i)=>{
    if(i===0){
      Object.assign(a,{member:'本機測試會員',card:'示範付款卡',hasPwd:true,pwdAt:'2026/11/26 14:15:23',email:'local-test@example.com',hasEmailPwd:true,emailPwdAt:'2026/11/26 14:15:23'});
      a.log=[['2026/12/02 14:07:28','示範管理員 (D002)','複製 Email 密碼',''],['2026/12/02 14:06:26','示範管理員 (D002)','複製帳號密碼',''],['2026/11/27 09:21:25','示範管理員 (D002)','複製帳號密碼',''],['2026/11/26 14:33:07','示範管理員 (D002)','複製 Email 密碼',''],['2026/11/26 14:32:04','示範管理員 (D002)','修改「帳號狀態」','停用 → 使用中'],['2026/11/26 14:32:03','示範管理員 (D002)','修改「帳號狀態」','暫停 → 停用'],['2026/11/26 14:32:02','示範管理員 (D002)','修改「帳號狀態」','使用中 → 暫停'],['2026/11/26 14:17:16','示範管理員 (D002)','複製帳號密碼',''],['2026/11/26 14:17:02','示範管理員 (D002)','複製帳號密碼',''],['2026/11/26 14:16:33','示範管理員 (D002)','複製帳號密碼',''],['2026/11/26 14:15:51','示範管理員 (D002)','複製帳號密碼',''],['2026/11/26 14:15:23','系統','建立帳號','']];
    }
    if(a.account==='demo_yahoo_05'){a.state='暫停';a.log.unshift(['2026/11/30 18:05:12','示範管理員 (D002)','修改「帳號狀態」','使用中 → 暫停'])}
    if(a.account==='demo_yahoo_09'){a.login='失敗';a.loginNote='登入失敗：Yahoo 回應帳號驗證失敗，請確認帳號密碼後重新登入。'}
    if(a.account==='demo_yahoo_20'){a.login='需重新登入';a.loginNote='Refresh token 已失效，需重新登入授權。'}
    if(a.account==='demo_yahoo_27'){a.state='停用';a.login='';a.loginNote='帳號已停用，不再執行登入。';a.lastLogin='2026/11/28 10:12:45';a.log.unshift(['2026/11/29 09:00:00','示範管理員 (D002)','修改「帳號狀態」','使用中 → 停用'])}
    return a;
  });
}
function yhLoad(){try{const s=sessionStorage.getItem(YH_KEY);if(s)return JSON.parse(s)}catch(e){}return yhBuild()}
function yhSave(list){try{sessionStorage.setItem(YH_KEY,JSON.stringify(list))}catch(e){}}
function yhReset(){try{sessionStorage.removeItem(YH_KEY)}catch(e){}}

/* 標籤 */
const yhStateBadge=s=>s?`<span class="yh-badge st-${{使用中:'using',暫停:'paused',停用:'stopped'}[s]||'stopped'}">${yhEsc(s)}</span>`:'';
const yhLoginBadge=s=>s?`<span class="yh-badge lg-${{成功:'ok',失敗:'fail',需重新登入:'relogin'}[s]||'ok'}">${yhEsc(s)}</span>`:'';

/* 小提示 */
let yhToastTimer=null;
function yhToast(msg){
  let el=document.getElementById('yhToast');
  if(!el){el=document.createElement('div');el.id='yhToast';el.className='yh-toast';el.setAttribute('role','status');document.body.appendChild(el)}
  el.textContent=msg;el.hidden=false;clearTimeout(yhToastTimer);yhToastTimer=setTimeout(()=>{el.hidden=true},3200);
}

/* 更新紀錄視窗（列表與內容頁共用；樣式在 yahoo-account.css，不依賴其他表單 CSS） */
function yhEnsureModal(){
  if(document.getElementById('yhLogModal'))return;
  const m=document.createElement('div');m.className='yh-modal';m.id='yhLogModal';m.hidden=true;
  m.innerHTML='<div class="yh-modal-backdrop" data-close></div><div class="yh-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="yhLogTitle"><div class="yh-modal-head"><h2 id="yhLogTitle"></h2><button class="yh-x" type="button" data-close aria-label="關閉">×</button></div><div class="yh-modal-body"><table class="yh-log-table"><thead><tr><th>時間</th><th>操作者</th><th>動作</th><th>內容</th></tr></thead><tbody id="yhLogRows"></tbody></table></div><div class="yh-modal-foot"><button class="btn" type="button" data-close>關閉</button></div></div>';
  document.body.appendChild(m);
  m.addEventListener('click',e=>{if(e.target.closest('[data-close]'))m.hidden=true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')m.hidden=true});
}
const yhLogRowsHtml=a=>a.log.length?a.log.map(l=>`<tr><td class="nowrap">${yhEsc(l[0])}</td><td class="nowrap">${yhEsc(l[1])}</td><td>${yhEsc(l[2])}</td><td>${yhEsc(l[3])}</td></tr>`).join(''):'<tr><td colspan="4" class="yh-dim">尚無紀錄</td></tr>';
function yhShowLog(a){
  yhEnsureModal();
  document.getElementById('yhLogTitle').textContent='更新紀錄：'+a.account;
  document.getElementById('yhLogRows').innerHTML=yhLogRowsHtml(a);
  document.getElementById('yhLogModal').hidden=false;
}

/* 複製密碼：Demo 不放真實密碼，只示意「複製」並寫入更新紀錄（紀錄內容不含密碼） */
function yhCopy(list,a,kind){
  const action=kind==='email'?'複製 Email 密碼':'複製帳號密碼';
  a.log.unshift([yhNow(),YH_ME,action,'']);
  yhSave(list);
  yhToast(`已複製${kind==='email'?' Email ':'帳號'}密碼（Demo 示意，未實際複製；已寫入更新紀錄）`);
}
