"use strict";
(()=>{
  const A=window.AcademyStudent,E=window.AcademyCoverage,api=A?.api,chapters=window.ACADEMY_CHAPTERS;
  const $=id=>document.getElementById(id),panel=$("cvg-panel"),status=$("cvg-status"),gate=$("cvg-gate"),refresh=$("cvg-refresh");
  const n=(tag,value,cls)=>{const e=document.createElement(tag);if(value!=null)e.textContent=String(value);if(cls)e.className=cls;return e;};
  const fmt=value=>new Intl.NumberFormat("en-IN").format(value);
  const PAGE=500,MAX=50000;
  const stateNames={ready:"Ready",partial:"Partial",pending:"Pending"};
  let serial=0,owner=null,controller=null,model=null,t=E?{...E.DEFAULTS}:null;
  function message(value,error=false){status.textContent=value;status.hidden=!value;status.classList.toggle("cvg-error",error);}
  function clear(){
    panel.hidden=true;model=null;
    ["cvg-metrics","cvg-courses","cvg-chapter-list"].forEach(id=>$(id).replaceChildren());
    ["cvg-asof","cvg-unmatched","cvg-result-count","cvg-target-status"].forEach(id=>$(id).textContent="");
    $("cvg-unmatched").hidden=true;
  }
  function cancel(){++serial;controller?.abort();controller=null;owner=null;clear();gate.hidden=false;refresh.disabled=false;message("Account changed or signed out. Sign in as an administrator and refresh.",true);}
  function current(request,signal){if(request!==serial||signal.aborted)throw Error("Cancelled");}
  async function authorized(){
    const user=await A.verifiedUser();
    if(!user)return null;
    const r=await api.from("academy_admins").select("user_id").eq("user_id",user.id).maybeSingle();
    if(r.error)throw r.error;
    return r.data?.user_id===user.id?user:null;
  }
  async function read(table,fields,request,signal){
    let last=null,expected=null,rows=[];
    while(true){
      current(request,signal);
      let q=api.from(table).select(fields,expected===null?{count:"exact"}:undefined).order("id",{ascending:true}).limit(PAGE);
      if(last!==null)q=q.gt("id",last);
      if(typeof q.abortSignal==="function")q=q.abortSignal(signal);
      const r=await q;
      current(request,signal);
      if(r.error)throw r.error;
      if(expected===null){expected=r.count;if(!Number.isInteger(expected)||expected<0)throw Error("Could not verify exact content count.");if(expected>MAX)throw Error("This library exceeds the 50,000-record per-table review limit. No partial totals are shown.");}
      if(!Array.isArray(r.data)||r.data.length>PAGE)throw Error("Unexpected content response.");
      for(const x of r.data){
        if(typeof x?.id!=="string"||(last!==null&&x.id<=last))throw Error("Content pagination could not be verified. Refresh and try again.");
        last=x.id;rows.push(x);
      }
      if(rows.length>expected)throw Error("Content changed while loading. Refresh and try again.");
      if(rows.length===expected)break;
      if(!r.data.length)throw Error("Content changed or could not be fully loaded. Refresh and try again.");
    }
    // Count again to detect insertions/deletions during paging. The dashboard is not a locked snapshot.
    let check=api.from(table).select("id",{count:"exact",head:true});
    if(typeof check.abortSignal==="function")check=check.abortSignal(signal);
    const lastCount=await check;current(request,signal);
    if(lastCount.error)throw lastCount.error;
    if(lastCount.count!==expected)throw Error("Content changed while loading. Refresh and try again.");
    return rows;
  }
  function metric(label,value,note){const e=n("article",null,"cvg-metric");e.append(n("h3",label),n("strong",value),n("p",note));return e;}
  function bar(pct,label){const e=n("div",null,"cvg-bar"),fill=n("span");e.setAttribute("role","progressbar");e.setAttribute("aria-label",label);e.setAttribute("aria-valuemin","0");e.setAttribute("aria-valuemax","100");e.setAttribute("aria-valuenow",String(pct));fill.style.width=pct+"%";e.append(fill);return e;}
  function link(text,href){const a=n("a",text,"text-link");a.href=href;return a;}
  const route=(page,row,hash="")=>page+"?level="+encodeURIComponent(row.course)+"&topic="+encodeURIComponent(row.topic)+hash;
  const evaluate=()=>model.rows.map(row=>E.evaluate(row,t));
  function drawOverview(){
    if(!model)return;
    const rows=evaluate(),all=E.totals(rows);
    $("cvg-metrics").replaceChildren(
      metric("Overall content coverage",all.percent+"%","Average of "+all.chapters+" listed chapters/topics"),
      metric("Ready chapters",all.ready+" / "+all.chapters,all.partial+" partial · "+all.pending+" pending"),
      metric("Published MCQs",fmt(all.publishedMcq),fmt(all.counts.mcq.draft)+" draft MCQs"),
      metric("Published study materials",fmt(all.publishedMaterials),fmt(all.counts.notes.published)+" notes · "+fmt(all.counts.pdf.published)+" PDFs · "+fmt(all.counts.video.published)+" lectures"),
      metric("Draft entries",fmt(all.drafts),"Questions and study materials"),
      metric("Chapters needing content",fmt(all.partial+all.pending),"Below one or more enabled targets")
    );
    const cards=[];
    for(const [course,label] of Object.entries(E.COURSES)){
      const x=E.totals(rows.filter(r=>r.course===course)),card=n("article",null,"cvg-course-card");
      card.append(n("h3",label),n("strong",x.percent+"% content coverage"),bar(x.percent,label+" coverage"),n("p",x.ready+" ready / "+x.chapters+" chapters · "+x.partial+" partial · "+x.pending+" pending"),n("p",fmt(x.publishedMcq)+" published MCQs · "+fmt(x.publishedMaterials)+" materials · "+fmt(x.drafts)+" drafts"));cards.push(card);
    }
    $("cvg-courses").replaceChildren(...cards);
    const u=model.unmatched,warning=$("cvg-unmatched");
    warning.hidden=!(u.mcq||u.materials);
    warning.textContent=warning.hidden?"":fmt(u.mcq)+" question records and "+fmt(u.materials)+" material records have course/topic names outside the current catalogue. They are excluded from chapter coverage; review their course and topic in the content editors.";
    drawRows();
  }
  function chapterCard(row){
    const card=n("article",null,"cvg-row"),header=n("div",null,"cvg-row-header"),title=n("div"),caption=n("div",row.courseLabel,"cvg-course-label"),badge=n("span",stateNames[row.state]+" · "+row.percent+"%","cvg-badge cvg-"+row.state);
    title.append(caption,n("h3",row.topic));header.append(title,badge);card.append(header,bar(row.percent,row.topic+" coverage"));
    const grid=n("div",null,"cvg-count-grid");
    for(const k of E.TYPES){
      const c=row.counts[k],box=n("div",null,"cvg-count");
      box.append(n("h4",E.LABELS[k]),n("strong",fmt(c.published)),n("small","Published · "+fmt(c.draft)+" draft"+(c.draft===1?"":"s")));grid.append(box);
    }
    card.append(grid,n("p",row.missing.length?"Still needed: "+row.missing.map(x=>fmt(x.count)+" "+E.LABELS[x.type]).join(", ")+".":"All enabled content targets met.","cvg-missing"));
    const actions=n("div",null,"cvg-links");
    actions.append(link("Add questions →",route("question-admin.html",row,"#qa-bulk")),link("Add resources →",route("admin.html",row,"#material-form")),link("View chapter →",route("article.html",row)));card.append(actions);return card;
  }
  function drawRows(){
    if(!model)return;
    const c=$("cvg-course").value,state=$("cvg-state").value,sort=$("cvg-sort").value,q=$("cvg-search").value.trim().toLowerCase();
    const rows=evaluate().filter(r=>(c==="all"||r.course===c)&&(state==="all"||(state==="drafts"?E.TYPES.some(k=>r.counts[k].draft>0):r.state===state))&&(!q||[r.topic,r.courseLabel,r.category].join(" ").toLowerCase().includes(q)));
    if(sort==="missing"||sort==="ready")rows.sort((a,b)=>(sort==="missing"?1:-1)*(a.fraction-b.fraction)||a.topic.localeCompare(b.topic));
    $("cvg-result-count").textContent=rows.length+" of "+model.rows.length+" chapters/topics";
    $("cvg-chapter-list").replaceChildren(...(rows.length?rows.map(chapterCard):[n("p","No chapters match your filters. Try a different course or status.","cvg-small")]));
  }
  function targetInputs(){for(const k of E.TARGETS)$("target-"+k).value=String(t[k]);}
  function apply(e){e?.preventDefault();if(!model)return;try{
      t=E.targets(Object.fromEntries(E.TARGETS.map(k=>[k,$("target-"+k).value])));targetInputs();$("cvg-target-status").classList.remove("cvg-error");$("cvg-target-status").textContent="Targets applied for this page session only.";drawOverview();
    }catch(error){$("cvg-target-status").classList.add("cvg-error");$("cvg-target-status").textContent=error.message;}
  }
  async function load(){
    const request=++serial;controller?.abort();controller=new AbortController();const signal=controller.signal;
    clear();gate.hidden=true;refresh.disabled=true;message("Checking administrator access…");
    try{
      if(!A||!api||!E||!chapters)throw Error("The academy service could not load. Refresh and try again.");
      const user=await authorized();current(request,signal);
      if(!user){owner=null;gate.hidden=false;message("Administrator access required.",true);return;}
      owner=user.id;message("Reading question and study material counts…");
      const [questions,materials]=await Promise.all([
        read("academy_questions","id,course,topic,published",request,signal),
        read("academy_materials","id,course,topic,kind,published",request,signal)
      ]);
      const verified=await authorized();current(request,signal);
      if(verified?.id!==owner){cancel();return;}
      model=E.summarize(chapters,questions,materials);
      $("cvg-asof").textContent="Updated "+new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(new Date())+" IST";
      targetInputs();$("cvg-target-status").classList.remove("cvg-error");$("cvg-target-status").textContent="Targets apply for this page session only.";
      drawOverview();panel.hidden=false;message("");
    }catch(error){
      if(request===serial){controller?.abort();clear();message("Coverage could not load. "+(error?.message||"Refresh and try again."),true);}
    }finally{if(request===serial)refresh.disabled=false;}
  }
  refresh.addEventListener("click",load);
  $("cvg-target-form").addEventListener("submit",apply);
  $("cvg-reset").addEventListener("click",()=>{if(!model)return;t={...E.DEFAULTS};targetInputs();apply();});
  for(const id of ["cvg-course","cvg-state","cvg-sort"])$(id).addEventListener("change",drawRows);
  $("cvg-search").addEventListener("input",drawRows);
  if(api)api.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"||(owner&&session?.user?.id&&session.user.id!==owner))cancel();});
  load();
})();
