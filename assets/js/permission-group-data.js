/* 系統權限群組範例資料：系統權限群組管理（permission-group.js）與員工管理（employee.js）共用。
   每個群組屬於單一公司（company＝公司代碼，建立後不可修改），權限矩陣只含該公司已開放的功能。
   preset＝各公司的「預設群組」（例如 CBS-EIP初始權限）：不可刪除、名稱與適用公司不可修改，權限內容仍可調整；
   由 RD 在公司上線時建立（Demo 寫死於此），員工管理新增公司歸屬時預設帶入。群組名稱建議以公司代碼開頭。 */
const PERM_GROUP_ADMIN_EXTRA=['forms-all-records|query','delegate-admin|view','organization|query','organization|edit','employees|query','employees|edit','permission-groups|query','permission-groups|edit','signoff-groups|query','signoff-groups|edit','signoff-groups|member','company-features|query','company-features|edit','knowledge-admin|query','knowledge-admin|edit'];
function permGroupOf(id,name,company,desc,extra,meta){
  return Object.assign({id,name,company,desc,preset:false,perms:[...permBasicGrants(company),...extra],editor:'示範員工A',creator:'示範員工A'},meta)
}
const permissionGroups=[
  permGroupOf('26PMG0001','CBS-行政人員','CBS','可代他人申請行政相關表單。',['forms-admin|proxy'],{edited:'2026/09/20 10:12:00',created:'2026/09/01 09:00:00'}),
  permGroupOf('26PMG0002','CBS-部門主管','CBS','可代部門同仁申請行政與資訊相關表單，並可新增協作討論的主板。',['forms-admin|proxy','forms-info|proxy','discussion|board-create'],{edited:'2026/09/18 14:00:00',created:'2026/09/01 09:00:00'}),
  permGroupOf('26PMG0003','CBS-系統管理員','CBS','組織員工、群組、公司功能開放與知識庫設定的管理權限。',PERM_GROUP_ADMIN_EXTRA,{edited:'2026/12/22 09:30:00',created:'2026/09/01 09:00:00'}),
  permGroupOf('26PMG0004','CBS-高階主管','CBS','近期營運動態投稿直接發佈，不需管理者處理；可新增主板並查看全部主板。',['discussion|board-create','discussion|board-view','recent-ops|direct-publish','industry-news|direct-publish','employee-activity|direct-publish'],{edited:'2026/12/08 10:45:00',created:'2026/12/08 10:45:00'}),
  permGroupOf('26PMG0005','CBS-EIP初始權限','CBS','CBS 預設群組：全體員工的基本功能，新增員工預設帶入。',[],{preset:true,editor:'系統',creator:'系統',edited:'2026/12/22 09:30:00',created:'2026/09/01 09:00:00'}),
  permGroupOf('26PMG0006','CBS-財務窗口','CBS','財務窗口：可代申請行政表單，並維護廠商匯款與員工帳戶資料。',['forms-admin|proxy','vendor|query','vendor|edit','payroll|query','payroll|edit'],{edited:'2026/12/22 09:35:00',created:'2026/12/22 09:35:00'}),
  permGroupOf('26PMG0007','CBS-人資專員','CBS','HR：建立員工、指派各公司群組，不可維護群組內容。',['organization|query','organization|edit','employees|query','employees|edit','delegate-admin|view'],{edited:'2026/12/22 09:40:00',created:'2026/12/22 09:40:00'}),
  permGroupOf('26PMG0008','CBS-權限管理員','CBS','維護系統權限群組內容（各群組可使用的功能），不可建立員工。',['permission-groups|query','permission-groups|edit'],{edited:'2026/12/22 09:42:00',created:'2026/12/22 09:42:00'}),
  permGroupOf('26PMG0009','BBN-EIP初始權限','BBN','BBN 預設群組：全體員工的基本功能，新增員工預設帶入。',[],{preset:true,editor:'系統',creator:'系統',edited:'2026/11/02 10:00:00',created:'2026/11/02 10:00:00'})
];
// 某公司（以公司名稱）的群組、預設群組
function permGroupsOfCompany(companyName){const c=companyByName(companyName);return c?permissionGroups.filter(g=>g.company===c.code):[]}
function presetGroupOfCompany(companyName){return permGroupsOfCompany(companyName).find(g=>g.preset)||null}
function permGroupByName(name){return permissionGroups.find(g=>g.name===name)||null}
