/* Bibian 動態後台共用（近期營運動態管理；產業動態管理、員工活動紀錄日後沿用，只差欄位）：
   比照公告管理：發佈狀態只有「投稿待處理／已發佈／不發佈」，內容頁以「發佈（是／否）」決定狀態、只有一個「儲存」。
   權限：查詢＝可進入列表與內容頁查看（唯讀）；編輯＝可新增、處理投稿、編輯（勾選「編輯」會一併具有「查詢」）。
   Demo 以頁首「檢視身分（Demo）」切換兩種權限，記在瀏覽器（各後台共用）；無後端，操作結果只存在目前畫面，重新整理後還原。 */
var NA_ROLE_KEY='eipDemoRole:news-admin';
function naRole(){try{return localStorage.getItem(NA_ROLE_KEY)==='query'?'query':'edit'}catch(e){return'edit'}}
function naSetRole(r){try{localStorage.setItem(NA_ROLE_KEY,r)}catch(e){}}
/* 發佈狀態標籤：投稿待處理＝橘、已發佈＝綠（同公告管理）、不發佈＝灰虛線（同公告管理） */
var NA_PUB_CLS={'投稿待處理':'pending','已發佈':'live','不發佈':'hidden'};
function naPubTag(s){return '<span class="na-pub '+NA_PUB_CLS[s]+'">'+newsEsc(s)+'</span>'}
function naCompanies(n){return (n.companies||[]).map(function(c){return NEWS_COMPANY_SHORT[c]}).join('、')}
function naCompaniesFull(n){return (n.companies||[]).map(function(c){return NEWS_COMPANIES[c]}).join('、')}
var NA_STATE_CLS={'今日':'on','進行中':'on','即將開始':'soon','已結束':'off'};
function naStateTag(n){var s=opsState(n);return '<span class="nw-state '+NA_STATE_CLS[s]+'">'+s+'</span>'}
function naWhen(n){return n.single?newsFmt(n.startDate)+'（單日）':newsFmt(n.startDate)+'～'+newsFmtShort(n.endDate)}
function naToast(msg){var t=document.getElementById('naToast');if(!t){document.body.insertAdjacentHTML('beforeend','<div class="ann-toast" id="naToast" role="status" aria-live="polite" hidden></div>');t=document.getElementById('naToast')}t.textContent=msg;t.hidden=false;clearTimeout(t._t);t._t=setTimeout(function(){t.hidden=true},3200)}
