"use strict";
(() => {
  // Only explicit math delimiters are typeset. The original text remains the data source.
  // KaTeX is fetched once, only when needed; official version-pinned assets use SRI.
  const VERSION="0.19.2", CDN="https://cdn.jsdelivr.net/npm/katex@"+VERSION+"/dist/";
  const INTEGRITY={css:"sha384-pHXqrv3W6LFGpC4ffQEL90CJmTBI3rdcCWFOTfFiHrD3lMEY5zC3v4hYBhS2YGIi",js:"sha384-e3vlPAvhDRdkx+oYeJja1PD+npQ2/+zdMck4nH0/fqHOCK2iDt9S3/RYjeuZwKFJ"};
  const MAX_SOURCE=20000,MAX_EXPR=2000,MAX_BLOCKS=64;
  const DELIMS=[["\\[","\\]",true],["\\(","\\)",false],["$$","$$",true],["$","$",false]];
  const excluded=new Set(["INPUT","TEXTAREA","SELECT","OPTION","SCRIPT","STYLE","CODE","PRE"]);
  const stamp=new WeakMap(),previewClears=new WeakMap();
  let loading=null;
  const escaped=(s,i)=>{let n=0;while(i>0&&s[--i]==="\\")n++;return n%2===1;};
  function split(value){
    const s=String(value??"");
    if(s.length>MAX_SOURCE)return [{text:s}];
    const parts=[];let i=0,plain=0,blocks=0,attempts=0;
    while(i<s.length&&blocks<MAX_BLOCKS&&attempts<128){
      const d=DELIMS.find(([open])=>s.startsWith(open,i)&&!escaped(s,i)&&
        (open!=="$"||(!s.startsWith("$$",i)&&i+1<s.length&&!/\s/.test(s[i+1]))));
      if(!d){i++;continue;}attempts++;
      const [open,close,display]=d,start=i+open.length;
      let j=start,found=-1;
      while(j<s.length&&j-start<=MAX_EXPR){
        if(open==="$"&&s[j]==="\n")break;
        if(open==="$"&&s.startsWith("$$",j)&&!escaped(s,j))break;
        if(s.startsWith(close,j)&&!escaped(s,j)){
          if(open==="$"&&(/\s/.test(s[j-1]||"")||/\d/.test(s[j+1]||""))){j++;continue;}
          found=j;break;
        }
        j++;
      }
      if(found<0||!s.slice(start,found).trim()){i+=open.length;continue;}
      if(i>plain)parts.push({text:s.slice(plain,i)});
      const end=found+close.length;
      parts.push({text:s.slice(i,end),tex:s.slice(start,found),display});blocks++;plain=end;i=end;
    }
    if(plain<s.length)parts.push({text:s.slice(plain)});
    return parts.length?parts:[{text:s}];
  }
  function load(){
    if(loading)return loading;
    if(typeof navigator!=="undefined"&&navigator.onLine===false)return Promise.resolve(null);
    loading=new Promise(resolve=>{
      let done=false,cssOK=false,jsOK=false;
      const css=document.createElement("link"),script=document.createElement("script");
      const finish=result=>{if(done)return;done=true;clearTimeout(timer);resolve(result);};
      const check=()=>{if(cssOK&&jsOK)finish(window.katex?.render?window.katex:null);};
      const timer=setTimeout(()=>finish(null),12000);
      css.rel="stylesheet";css.href=CDN+"katex.min.css";css.integrity=INTEGRITY.css;css.crossOrigin="anonymous";css.referrerPolicy="no-referrer";
      script.src=CDN+"katex.min.js";script.integrity=INTEGRITY.js;script.crossOrigin="anonymous";script.referrerPolicy="no-referrer";script.async=true;
      css.onload=()=>{cssOK=true;check();};script.onload=()=>{jsOK=true;check();};
      css.onerror=script.onerror=()=>finish(null);
      document.head.append(css,script);
    });
    return loading;
  }
  async function setText(node,value,fallback){
    const s=String(value??""),visible=fallback===undefined?s:String(fallback);
    node.textContent=visible;node.classList.remove("academy-math-content");
    const key={};stamp.set(node,key);
    if(excluded.has(node.tagName)||node.isContentEditable)return {rendered:0,invalid:0,unavailable:false};
    const parts=split(s),math=parts.filter(p=>p.tex!==undefined);
    if(!math.length)return {rendered:0,invalid:0,unavailable:false};
    const katex=await load();
    // Do not write stale content after a question change, a new preview or account sign-out.
    if(stamp.get(node)!==key||node.isConnected===false||node.textContent!==visible)return {rendered:0,invalid:0,stale:true};
    if(!katex)return {rendered:0,invalid:0,unavailable:true};
    const fragment=document.createDocumentFragment();let rendered=0,invalid=0;
    parts.forEach(p=>{
      if(p.tex===undefined){fragment.append(document.createTextNode(p.text));return;}
      const span=document.createElement("span");
      span.className=p.display?"academy-math-display":"academy-math-inline";
      try{
        katex.render(p.tex,span,{displayMode:p.display,output:"htmlAndMathml",trust:false,strict:"error",throwOnError:true,maxExpand:500,maxSize:20,macros:{}});
        rendered++;
      }catch{
        invalid++;span.className="academy-math-invalid";span.textContent=p.text;span.title="Unsupported or invalid LaTeX; source is shown.";
      }
      fragment.append(span);
    });
    if(fallback!==undefined&&invalid){return {rendered:0,invalid,unavailable:false};}
    node.replaceChildren(fragment);node.classList.add("academy-math-content");
    return {rendered,invalid,unavailable:false};
  }
  // The original input values, including JSON escapes, are not changed.
  function addPreview(mount,fields){
    if(!mount||!fields.length)return;
    const button=document.createElement("button"),box=document.createElement("div"),status=document.createElement("p");
    button.type="button";button.className="btn academy-math-preview-btn";button.textContent="Preview mathematics";
    box.className="academy-math-preview";box.hidden=true;
    status.className="academy-math-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
    mount.append(button,status,box);
    let generation=0;
    const clear=()=>{generation++;box.hidden=true;box.replaceChildren();status.textContent="";button.disabled=false;};
    previewClears.set(mount,clear);
    fields.forEach(({field})=>field?.addEventListener("input",clear));
    button.addEventListener("click",async()=>{
      const g=++generation;box.hidden=false;box.replaceChildren();status.textContent="Preparing preview…";button.disabled=true;
      const tasks=[];
      for(const {field,label} of fields){
        const raw=String(field?.value||"").trim();if(!raw)continue;
        const title=document.createElement("strong"),body=document.createElement("div");title.textContent=label;body.className="academy-math-preview-value";box.append(title,body);tasks.push(setText(body,raw));
      }
      const results=await Promise.all(tasks);if(g!==generation||!mount.isConnected)return;
      button.disabled=false;
      if(!tasks.length){box.hidden=true;status.textContent="Type a question or formula first.";return;}
      if(results.some(r=>r.unavailable))status.textContent="Math renderer is unavailable. Original text is shown; try reloading online.";
      else if(results.some(r=>r.invalid))status.textContent="Some LaTeX could not be rendered. Check the source shown below.";
      else if(results.some(r=>r.rendered))status.textContent="Preview ready. Your original input has not changed.";
      else status.textContent="Plain text preview. Use \\( … \\), \\[ … \\], $ … $ or $$ … $$ for equations (no spaces just inside single dollar signs).";
    });
    return clear;
  }
  window.AcademyMath=Object.freeze({split,setText,addPreview,clearPreview:mount=>previewClears.get(mount)?.()});
  function connect(){
    document.querySelectorAll("[data-math-preview]").forEach(mount=>{
      const fields=mount.dataset.mathPreview.split("|").map(pair=>{const [id,label]=pair.split(":");return {field:document.getElementById(id),label};}).filter(x=>x.field);
      addPreview(mount,fields);
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",connect,{once:true});else connect();
})();
