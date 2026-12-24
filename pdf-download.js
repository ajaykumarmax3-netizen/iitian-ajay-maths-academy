"use strict";
(() => {
  const bucket="academy-pdfs", maxBytes=20*1024*1024;
  const formatSize=n=>n>=1024*1024?(n/(1024*1024)).toFixed(1)+" MB":Math.max(1,Math.ceil(n/1024))+" KB";
  const safeName=s=>{let t=String(s||"study-material.pdf").replace(/[\\/\u0000-\u001f\u007f]/g,"_").trim();if(!t.toLowerCase().endsWith(".pdf"))t+=".pdf";return t;};
  const download=async(api,path,name,button,status)=>{
    if(button.disabled)return;button.disabled=true;
    status.textContent="Downloading PDF…";
    try{
      const r=await api.storage.from(bucket).download(path);
      if(r.error||!r.data)throw r.error||Error("File unavailable");
      const objectUrl=URL.createObjectURL(r.data);
      const a=document.createElement("a");a.href=objectUrl;a.download=safeName(name);a.style.display="none";document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(objectUrl),60000);
      status.textContent="Download started.";
    }catch{status.textContent="PDF unavailable or no longer published. Refresh and try again.";}
    finally{button.disabled=false;}
  };
  window.AcademyPDF=Object.freeze({bucket,maxBytes,formatSize,safeName,download});
})();
