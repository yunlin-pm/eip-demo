/* 公司功能開放資料（Demo 範例）：決定每家公司開放了哪些功能。
   系統權限群組的「權限內容」矩陣、員工管理的群組選項，都以這份資料為上層（繼承）：
   公司沒開放的功能，該公司的群組矩陣不會出現。維護入口為「公司功能開放管理」。 */
const COMPANY_DEFS=[
  {code:'CBS',name:'網家跨境服務股份有限公司',short:'網家跨境'},
  {code:'BBN',name:'比比昂株式會社',short:'比比昂'},
  {code:'ASL',name:'空中補給股份有限公司',short:'空中補給'}
];
// 各公司已開放的功能（功能代碼同權限矩陣目錄）。CBS 為基礎上線版本，全部開放；BBN 部分開放；ASL 尚未開通（尚無任何功能）。
const COMPANY_FEATURES={
  CBS:['overview','forms-admin','forms-info','forms-all-records','contract-review','delegate-admin','delegate-mine','discussion','knowledge','yahoo-api','cloud-admin','ai-accounts','vendor','payroll','vq-ledger','vc-company-doc','vc-company-quota','announcements','company-timeline','recent-ops','industry-news','employee-activity','knowledge-admin','organization','employees','permission-groups','signoff-groups','company-features','personal-delegate','personal-card-doc','personal-card-quota','personal-submissions','meeting-room','personal-profile','temp-approval-overview','temp-approval-log','temp-fixed-assets','temp-recurring-claims','temp-audit-trail'],
  BBN:['overview','forms-admin','forms-info','forms-all-records','delegate-admin','delegate-mine','discussion','knowledge','vendor','payroll','announcements','recent-ops','industry-news','employee-activity','organization','employees','permission-groups','signoff-groups','personal-delegate','personal-submissions','personal-profile'],
  ASL:[]
};
const COMPANY_META={
  CBS:{opened:'2026/09/01 09:00:00',editor:'示範員工A',edited:'2026/12/18 16:20:00'},
  BBN:{opened:'2026/11/02 10:00:00',editor:'示範員工A',edited:'2026/12/10 11:05:00'},
  ASL:{opened:'',editor:'—',edited:'—'}
};
function companyByCode(code){return COMPANY_DEFS.find(c=>c.code===code)||null}
function companyByName(name){return COMPANY_DEFS.find(c=>c.name===name)||null}
function companyFuncOpen(code,fid){return (COMPANY_FEATURES[code]||[]).includes(fid)}
