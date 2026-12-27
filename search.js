"use strict";
(()=>{
  const E=window.AcademySearchEngine,chapters=window.ACADEMY_CHAPTERS,formulas=window.AcademyFormulaData;
  const $=id=>document.getElementById(id),query=$("academy-query"),course=$("academy-search-course"),category=$("academy-search-type"),status=$("academy-search-coverage"),count=$("academy-search-count"),list=$("academy-search-results"),more=$("academy-search-more");
  if(!E||!chapters||!formulas){status.textContent="Search index could not load. Reload or browse the chapter library.";count.textContent="Unavailable";return;}
  const STATIC=E.build(chapters,formulas),PAGE=20;let index=E.compile(STATIC),shown=PAGE,timer;
  const el=(tag,value,cls)=>{const n=document.createElement(tag);if(value!=null)n.textContent=String(value);if(cls)n.className=cls;return n;};
  function card(r){
    const item=el("article",null,"search-result"),meta=el("div",null,"search-result-meta");
    meta.append(el("span",r.label,"search-kind"),el("span",E.courses[r.course]||"All courses"));
    if(r.login)meta.append(el("span","Sign-in required","search-state"));
    else if(r.offline)meta.append(el("span","Offline after setup","search-state"));
    if(r.fuzzy)meta.append(el("span","Similar spelling","search-state"));
    item.append(meta);
    const h=el("h3"),a=el("a",r.title);a.href=r.href;h.append(a);item.append(h,el("p",r.detail,r.type==="formula"?"search-formula":null));
    if(r.type==="formula"&&course.value==="jee")item.append(el("small","Class 11/12 formula · useful for JEE revision."));
    return item;
  }
  function render(reset=false){
    if(reset)shown=PAGE;
    const q=query.value.trim().slice(0,160),results=E.rank(index,q,{course:course.value,category:category.value});
    const active=E.terms(q).length>0;
    count.textContent=(active?results.length+" matching result"+(results.length===1?"":"s"):results.length+" available entries")+(results.length>shown?" · showing "+shown:"");
    const frag=document.createDocumentFragment();
    if(!results.length){
      const empty=el("div",null,"search-empty");empty.append(el("strong","No matching results"),el("p","Try a shorter topic, select All courses and All content, or look for a chapter name instead of a full question."));
      const a=el("a","Browse chapter library →","text-link");a.href="resources.html";empty.append(a);frag.append(empty);
    }else for(const r of results.slice(0,shown))frag.append(card(r));
    list.replaceChildren(frag);more.hidden=shown>=results.length;
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(()=>render(true),100);}
  $("academy-search-form").addEventListener("submit",e=>{e.preventDefault();clearTimeout(timer);render(true);});
  query.addEventListener("input",schedule);course.addEventListener("change",()=>render(true));category.addEventListener("change",()=>render(true));
  $("academy-search-clear").addEventListener("click",()=>{query.value="";course.value="all";category.value="all";clearTimeout(timer);render(true);query.focus();});
  document.querySelectorAll("[data-query]").forEach(b=>b.addEventListener("click",()=>{query.value=b.dataset.query;clearTimeout(timer);render(true);query.focus();}));
  more.addEventListener("click",()=>{shown+=PAGE;render();});
  status.textContent=STATIC.length+" local chapter, formula and navigation entries indexed. Checking published material titles…";render(true);
  const remote=window.AcademySearchPublic;
  if(!remote){status.textContent=STATIC.length+" local entries available. Published material lookup unavailable.";return;}
  remote.load().then(result=>{
    const added=E.published(result.materials,result.announcements,chapters);index=E.compile([...STATIC,...added]);
    status.textContent=STATIC.length+" local entries · "+added.length+" published material and notice titles"+(result.failed?". Some online titles could not load; local search still works.":".")+(result.limited?" Showing at most the newest 1,000 titles per online source.":"");
    render(true);
  }).catch(()=>{status.textContent=STATIC.length+" local entries available. Published titles could not load; try reopening when online.";});
})();
