/* 員工範例資料：員工管理（employee.js）與組織管理「查看成員」彈窗（organization.js）共用，
   避免兩頁各放一份造成內容不一致。orgs 的 path 為「完整部門路徑」（含部門本身名稱）。 */
const employees=[
 {id:'26EMP0003',status:'啟用',code:'T037',name:'示範員工A',nickname:'Winnie',login:'demo02@example.com',email:'demo02@example.com',locale:'繁體中文',timezone:'Asia /Taipei',permMode:'group',permGroup:'系統管理員',signoffGroups:['CBS-總經理'],orgs:[{company:'網家跨境服務股份有限公司',path:'總經理'},{company:'網家跨境服務股份有限公司',path:'總經理 / 代標代購事業本部 / 代購部'}],editor:'示範員工G',edited:'2026/09/14 15:32:10',creator:'示範員工A',created:'2026/09/01 09:10:00'},
 {id:'26EMP0002',status:'啟用',code:'B136',name:'示範員工B',nickname:'Alice',login:'demo01@example.com',email:'demo01@example.com',locale:'繁體中文',timezone:'Asia /Taipei',permMode:'custom',permGroup:'',customGrants:['forms-admin|proxy','vendor|query','vendor|edit','payroll|query','payroll|edit'],signoffGroups:['CBS-財務會簽','CBS-印鑑保管組'],orgs:[{company:'網家跨境服務股份有限公司',path:'總經理 / 代標代購事業本部 / 代購部'}],editor:'示範員工G',edited:'2026/09/13 11:08:42',creator:'示範員工A',created:'2026/09/01 09:13:00'},
 {id:'26EMP0001',status:'停用',code:'B019',name:'示範員工C',nickname:'Carson',login:'demo03@example.com',email:'demo03@example.com',locale:'繁體中文',timezone:'Asia /Taipei',permMode:'group',permGroup:'行政人員',signoffGroups:[],orgs:[{company:'網家跨境服務股份有限公司',path:'總經理 / 代標代購事業本部 / 代購部'}],editor:'示範員工G',edited:'2026/09/12 16:20:15',creator:'示範員工A',created:'2026/09/01 09:17:00'}
];
