/* 申請原因／用途 HTML 簡易編輯器：雲端服務與資源申請／雲端權限申請／系統連線申請／AI 工具使用申請共用（欄位名稱由 .reason-box 的 data-label 指定）。
   與請款單「補充說明」同一套（粗體、斜體、項目清單、大小、顏色、連結、拖曳圖片），但本欄為必填：
   送出簽核時沒有文字也沒有圖片即擋下（儲存草稿不檢核）。 */
(function(){
  const box=document.querySelector('.reason-box');if(!box)return;
  const ed=box.querySelector('.rich-editor'),msg=box.querySelector('.reason-msg'),size=box.querySelector('.reason-size'),color=box.querySelector('.reason-color');
  const lab=box.dataset.label||'申請原因／用途';
  const filled=()=>!!(ed.textContent.trim()||ed.querySelector('img'));
  box.addEventListener('click',e=>{
    const b=e.target.closest('[data-command]');if(!b||!ed.isContentEditable)return;
    let v=null;if(b.dataset.command==='createLink')v=prompt('請輸入連結網址');
    if(b.dataset.command!=='createLink'||v)document.execCommand(b.dataset.command,false,v);
    ed.focus();
  });
  size.onchange=()=>{document.execCommand('fontSize',false,size.value);ed.focus()};
  color.oninput=()=>{document.execCommand('foreColor',false,color.value);ed.focus()};
  ['dragenter','dragover'].forEach(t=>ed.addEventListener(t,e=>{if(ed.isContentEditable){e.preventDefault();ed.classList.add('drag-over')}}));
  ['dragleave','drop'].forEach(t=>ed.addEventListener(t,()=>ed.classList.remove('drag-over')));
  ed.addEventListener('drop',e=>{
    if(!ed.isContentEditable)return;
    e.preventDefault();msg.hidden=true;
    const files=[...(e.dataTransfer?.files||[])],imgs=files.filter(f=>f.type.startsWith('image/'));
    if(files.length>imgs.length){msg.textContent=lab+'只能拖曳圖片，不支援其他檔案類型。';msg.hidden=false}
    imgs.forEach(f=>{const r=new FileReader();r.onload=()=>{ed.focus();document.execCommand('insertImage',false,r.result)};r.readAsDataURL(f)});
  });
  window.ReasonEditor={
    filled,
    html:()=>filled()?ed.innerHTML:'',
    set:h=>{ed.innerHTML=h||''},
    focus:()=>ed.focus(),
    /* 查看／簽核／執行等唯讀情境：不可編輯、隱藏工具列與邊框，直接顯示內容 */
    lock:ro=>{ed.contentEditable=ro?'false':'true';box.classList.toggle('desc-ro',!!ro);msg.hidden=true},
    /* 列印表格：保留基本格式與圖片；沒有內容顯示「—」 */
    fillPrint:el=>{el.classList.add('print-rich');if(filled())el.innerHTML=ed.innerHTML;else el.textContent='—'}
  };
})();
