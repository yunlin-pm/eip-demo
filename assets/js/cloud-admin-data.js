/* 雲端服務與資源管理：Demo 示意資料（非真實資源）。
   apps＝「雲端服務與資源申請管理」已核准的表單；00001、00005、00009 與該頁的範例資料一致。
   logs＝執行紀錄，一列一個資源；xno＝執行編號（每儲存一次一個，該次多列共用）、no＝申請單號、by＝執行者；類型存當時的名稱，之後停用類型不影響紀錄。
   apps[].saves＝這張單每次儲存的紀錄：xno（沒有新增資源時為空）、at、by、state（儲存後的狀態）、reason（已執行改回分次時的原因）。
   types＝資源類型選項，on=false 為已停用。 */
const CA_TYPES=['虛擬主機','資料庫','儲存空間','網路','網域／DNS','憑證','其他']; /* 預設選項（暫定），由「資源類型管理」維護 */
const CA_ACTS=['新增','異動','移除'];
const CA_KEY='eipCloudAdminDemo4';
const caExecNo=n=>'CBS-ICM-2026-'+String(n).padStart(5,'0'); /* 格式見《EIP_通用_文件編碼規則》4.4 */
function caSeed(){
  const A='示範員工A(T037)',B='示範員工B(T021)',C='示範員工C(T038)';
  const app=(no,request,platform,fee,owner,applicant,date,approved)=>({no:'CBS-ICS-2026-'+no,request,platform,fee,owner,applicant,date,approved,exec:'尚未執行',saves:[]});
  const apps=[
    app('00005','新增','AWS','NT$ 60,000',C,B,'2026/09/05','2026/09/08'),
    app('00009','變更','GCP','NT$ 15,000',A,A,'2026/09/20','2026/09/23'),
    app('00024','新增','GCP','NT$ 8,500',B,B,'2026/12/15','2026/12/18'),
    app('00025','停用','AWS','無法預估',C,C,'2026/12/17','2026/12/21'),
    app('00026','變更','AWS','預期不產生額外費用',A,B,'2026/12/21','2026/12/24'),
    app('00027','新增','GCP','NT$ 32,000',C,A,'2026/12/23','2026/12/28')];
  /* 已執行：[單號,申請項目,平台,費用,權責人,申請人,申請日,核准日,儲存時間,[[類型,ID,操作,備註]…]] */
  const done=[
    ['00001','新增','AWS','NT$ 25,000',A,A,'2026/09/01','2026/09/03','2026/09/16 15:20:41',[[0,'demo-ec2-web-01',0,'官網測試環境主機'],[0,'demo-ec2-web-02',0,'官網測試環境主機'],[1,'demo-rds-web-01',0,''],[3,'demo-sg-web',0,'只開放公司網段']]],
    ['00010','新增','GCP','NT$ 18,000',B,B,'2026/09/24','2026/09/29','2026/10/02 10:12:08',[[0,'demo-gce-eip-api-01',0,'EIP API 主機'],[1,'demo-sql-eip-01',0,'EIP 測試資料庫'],[2,'demo-gcs-eip-files',0,'表單附件存放'],[5,'demo-cert-eip',0,'']]],
    ['00011','變更','AWS','NT$ 6,000',C,A,'2026/10/01','2026/10/06','2026/10/07 14:35:52',[[0,'demo-ec2-web-01',1,'規格調整：2 核心改 4 核心'],[1,'demo-rds-web-01',1,'儲存空間 100 GB 改 200 GB']]],
    ['00012','新增','GCP','NT$ 4,200',A,A,'2026/10/08','2026/10/13','2026/10/14 11:03:27',[[4,'eip-demo.example.com',0,'指向 demo-gce-eip-api-01'],[3,'demo-lb-eip',0,'對外負載平衡'],[5,'demo-cert-eip',1,'加入新網域']]],
    ['00013','停用','AWS','預期不產生額外費用',B,B,'2026/10/14','2026/10/19','2026/10/20 16:48:15',[[0,'demo-ec2-batch-01',2,'專案結束，已先完成備份'],[2,'demo-s3-batch-tmp',2,''],[3,'demo-sg-batch',2,'']]],
    ['00014','新增','AWS','NT$ 45,000',C,C,'2026/10/20','2026/10/26','2026/10/28 09:41:36',[[0,'demo-ec2-search-01',0,'商品搜尋服務'],[0,'demo-ec2-search-02',0,'商品搜尋服務'],[0,'demo-ec2-search-03',0,'商品搜尋服務'],[3,'demo-sg-search',0,''],[2,'demo-s3-search-index',0,'索引備份']]],
    ['00015','變更','GCP','NT$ 3,000',A,B,'2026/10/29','2026/11/03','2026/11/04 13:27:09',[[1,'demo-sql-eip-01',1,'開啟每日自動備份'],[2,'demo-gcs-eip-files',1,'保存期限改為 365 天']]],
    ['00016','新增','其他','NT$ 12,000',B,A,'2026/11/03','2026/11/09','2026/11/11 10:55:44',[[6,'demo-monitor-01',0,'監控服務，不屬於 GCP／AWS'],[4,'status-demo.example.com',0,'']]],
    ['00017','停用','GCP','預期不產生額外費用',C,C,'2026/11/10','2026/11/13','2026/11/16 17:06:20',[[0,'demo-gce-poc-01',2,'POC 結束'],[1,'demo-sql-poc-01',2,'資料已匯出留存'],[2,'demo-gcs-poc',2,'']]],
    ['00018','變更','AWS','無法預估',A,A,'2026/11/16','2026/11/20','2026/11/23 11:32:58',[[0,'demo-ec2-search-01',1,'雙 12 前擴充記憶體'],[0,'demo-ec2-search-02',1,'雙 12 前擴充記憶體'],[0,'demo-ec2-search-03',1,'雙 12 前擴充記憶體']]],
    ['00019','新增','GCP','NT$ 9,800',B,B,'2026/11/20','2026/11/25','2026/11/26 15:14:03',[[0,'demo-gce-report-01',0,'報表排程主機'],[2,'demo-gcs-report',0,'報表輸出檔'],[3,'demo-fw-report',0,'']]],
    ['00020','新增','AWS','NT$ 21,000',C,A,'2026/11/26','2026/12/01','2026/12/02 10:20:49',[[1,'demo-rds-order-r1',0,'訂單資料庫唯讀複本'],[3,'demo-sg-order',1,'加入報表主機連線'],[2,'demo-s3-order-bak',0,'']]],
    ['00021','變更','GCP','NT$ 1,500',A,C,'2026/12/02','2026/12/07','2026/12/08 14:02:31',[[4,'eip-demo.example.com',1,'改指向新的負載平衡'],[3,'demo-lb-eip',1,'啟用 HTTPS 轉址'],[5,'demo-cert-eip',1,'憑證更新']]],
    ['00022','停用','AWS','預期不產生額外費用',B,B,'2026/12/09','2026/12/14','2026/12/15 16:39:12',[[0,'demo-ec2-web-02',2,'流量下降，縮減為一台'],[2,'demo-s3-web-old',2,'舊版靜態檔']]],
    ['00023','新增','GCP','NT$ 7,600',C,C,'2026/12/11','2026/12/16','2026/12/18 11:47:55',[[0,'demo-gce-wiki-01',0,'知識庫全文檢索'],[1,'demo-sql-wiki-01',0,''],[2,'demo-gcs-wiki',0,'知識庫附件']]]];
  const logs=[],SRE='示範員工E(B019)';
  const caAdd=(a,xno,at,state,rs)=>{a.exec=state;a.saves.push({xno,at,by:SRE,state,reason:''});rs.forEach(([t,rid,o,note])=>logs.push({xno,at,type:CA_TYPES[t],rid,act:CA_ACTS[o],note,no:a.no,by:SRE}))};
  done.forEach(([no,rq,pf,fee,ow,ap,d,av,at,rs],n)=>{const a=app(no,rq,pf,fee,ow,ap,d,av);apps.push(a);caAdd(a,caExecNo(n+1),at,'已執行',rs)});
  /* 分次執行中的範例：已登記一次，還沒做完 */
  caAdd(apps[2],caExecNo(done.length+1),'2026/12/22 10:36:14','分次執行中',[[0,'demo-gce-coupon-01',0,'折價券服務主機'],[3,'demo-fw-coupon',0,'']]);
  return{apps,logs,types:CA_TYPES.map(name=>({name,on:true}))};
}
function caLoad(){try{return JSON.parse(sessionStorage.getItem(CA_KEY))||caSeed()}catch(e){return caSeed()}}
function caSave(db){try{sessionStorage.setItem(CA_KEY,JSON.stringify(db))}catch(e){}}
