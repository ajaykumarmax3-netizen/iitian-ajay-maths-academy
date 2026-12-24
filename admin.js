"use strict";
(() => {
  const A=window.AcademyStudent, api=A?.api, chapters=window.ACADEMY_CHAPTERS;
  const $=s=>document.querySelector(s), el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
  const kinds={video:"Video lecture",notes:"Notes",pdf:"PDF",pyq:"PYQ",question:"Practice question"};
  const form=$("#material-form"), status=$("#admin-status"), list=$("#material-list");
  let items=[], editing=null, busy=false;
  const message=(text,kind="info")=>{status.hidden=!text;status.dataset.kind=kind;status.textContent=text};
  function options(select, values){select.replaceChildren(...values.map(([v,t])=>{const o=el("option",t);o.value=v;return o}));}
  function topics(){options($("#material-topic"),chapters[$("#material-course").value].map(x=>[x[0],x[0]]));}
  function reset(){editing=null;form.reset();topics();$("#editor-heading").textContent="Add study material";$("#save-material").textContent="Save material";$("#cancel-edit").hidden=true;}
  function url(value){if(!value)return null;let u;try{u=new URL(value)}catch{throw Error("Enter a valid HTTPS link.");}if(u.protocol!=="https:"||!u.hostname||u.username||u.password)throw Error("Use a valid HTTPS link without credentials.");return u.href;}
  function button(text,cls,handler){const b=el("button",text,"btn "+cls);b.type="button";b.onclick=handler;return b;}
  function render(){
    const q=$("#material-search").value.trim().toLowerCase(), course=$("#filter-course").value;
    const rows=items.filter(x=>(!course||course===x.course)&&(!q||[x.title,x.topic,x.body,kinds[x.kind]].join(" ").toLowerCase().includes(q)));
    $("#resource-count").textContent=items.length+" total · "+items.filter(x=>x.published).length+" published";
    list.replaceChildren();
    if(!rows.length){list.append(el("p",items.length?"No matching materials.":"No materials yet. Add a lecture, notes or PYQ to get started.","admin-empty"));return;}
    rows.forEach(x=>{
      const card=el("article",null,"admin-item"), badge=el("span",x.published?"Published":"Draft","material-status"+(x.published?" live":""));
      card.append(badge,el("h3",x.title),el("small",A.courseNames[x.course]+" • "+x.topic+" • "+kinds[x.kind]));
      if(x.body)card.append(el("p",x.body.length>180?x.body.slice(0,180)+"…":x.body));
      const actions=el("div",null,"admin-actions");
      actions.append(button("Edit","navy",()=>edit(x)),button(x.published?"Unpublish":"Publish","gold",()=>changePublished(x)),button("Delete","admin-danger",()=>remove(x)));
      card.append(actions);
      if(x.published){const a=el("a","View chapter →","text-link admin-preview");a.href="article.html?level="+encodeURIComponent(x.course)+"&topic="+encodeURIComponent(x.topic);a.target="_blank";a.rel="noopener";card.append(a);}
      list.append(card);
    });
  }
  async function load(){const r=await api.from("academy_materials").select("id,course,topic,kind,title,body,url,published,created_at").order("created_at",{ascending:false});if(r.error)throw r.error;items=r.data||[];render();}
  function edit(x){if(busy)return;editing=x.id;$("#material-course").value=x.course;topics();$("#material-topic").value=x.topic;$("#material-kind").value=x.kind;$("#material-title").value=x.title;$("#material-body").value=x.body;$("#material-url").value=x.url||"";$("#material-published").checked=x.published;$("#editor-heading").textContent="Edit material";$("#save-material").textContent="Save changes";$("#cancel-edit").hidden=false;$("#material-title").focus();}
  async function write(action,success){if(busy)return;busy=true;$("#save-material").disabled=true;try{message("Saving…");const result=await action();if(result.error)throw result.error;reset();await load();message(success,"success");}catch(e){message("Could not save. "+String(e.message||"Please try again."),"error");}finally{busy=false;$("#save-material").disabled=false;}}
  function changePublished(x){write(()=>api.from("academy_materials").update({published:!x.published}).eq("id",x.id).select("id").single(),x.published?"Material unpublished.":"Material published to the chapter page.");}
  function remove(x){if(busy||!confirm("Delete this material permanently?"))return;write(()=>api.from("academy_materials").delete().eq("id",x.id).select("id").single(),"Material deleted.");}
  async function init(){
    if(!api||!chapters){$("#admin-loading").hidden=true;message("The admin service could not load. Refresh the page.","error");return;}
    try{
      const user=await A.verifiedUser();
      if(!user){$("#admin-gate").hidden=false;$("#gate-heading").textContent="Sign in as academy owner";$("#gate-body").textContent="Use your authorized academy account on the student login page, then return here.";return;}
      const role=await api.from("academy_admins").select("user_id").eq("user_id",user.id).maybeSingle();
      if(role.error){message("Admin database setup is incomplete. Run admin-setup.sql in Supabase, then refresh.","error");return;}
      if(!role.data){$("#admin-gate").hidden=false;$("#gate-heading").textContent="Admin access required";$("#gate-body").textContent="Your account does not have permission to manage academy content.";return;}
      $("#admin-email").textContent=user.email||"Academy owner";
      options($("#material-course"),Object.entries(A.courseNames));options($("#filter-course"),[["","All courses"],...Object.entries(A.courseNames)]);
      options($("#material-kind"),Object.entries(kinds));reset();await load();
      $("#admin-portal").hidden=false;$("#sign-out-admin").hidden=false;
      api.auth.onAuthStateChange(event=>{if(event==="SIGNED_OUT"){location.replace("login.html")}});
    }catch(e){message("Admin dashboard unavailable. "+String(e.message||"Please try again."),"error");}
    finally{$("#admin-loading").hidden=true;}
  }
  $("#material-course").addEventListener("change",topics);
  $("#material-search").addEventListener("input",render);
  $("#filter-course").addEventListener("change",render);
  $("#cancel-edit").addEventListener("click",()=>{if(!busy)reset()});
  $("#sign-out-admin").addEventListener("click",async()=>{if(!api)return;const result=await api.auth.signOut();if(result.error)message("Could not sign out. Try again.","error");else location.replace("login.html")});
  form.addEventListener("submit",e=>{
    e.preventDefault();if(busy)return;
    try{
      const course=$("#material-course").value,topic=$("#material-topic").value,kind=$("#material-kind").value;
      const title=$("#material-title").value.trim(),body=$("#material-body").value.trim(),resourceUrl=url($("#material-url").value.trim());
      if(!chapters[course]?.some(x=>x[0]===topic)||!Object.hasOwn(kinds,kind)||!title)throw Error("Choose a chapter, content type and title.");
      if(!body&&!resourceUrl)throw Error("Enter notes, a question or a resource link.");
      if(["video","pdf"].includes(kind)&&!resourceUrl)throw Error("Video and PDF resources need an HTTPS link.");
      const data={course,topic,kind,title,body,url:resourceUrl,published:$("#material-published").checked};
      const id=editing;write(()=>id?api.from("academy_materials").update(data).eq("id",id).select("id").single():api.from("academy_materials").insert(data).select("id").single(),data.published?"Material saved and published.":"Draft saved. It is not visible to students.");
    }catch(e){message(e.message,"error");}
  });
  init();
})();
