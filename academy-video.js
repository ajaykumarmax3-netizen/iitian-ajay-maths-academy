(() => {
"use strict";
function safeLink(raw) { try { const u=new URL(raw); return u.protocol==="https:"&&!u.username&&!u.password?u:null; } catch {return null;} }
function videoId(raw) {
 const u=safeLink(raw); if(!u)return null; let id;
 if(u.hostname==="youtu.be") id=u.pathname.split("/")[1];
 else if(["youtube.com","www.youtube.com","m.youtube.com","www.youtube-nocookie.com"].includes(u.hostname)) {
  if(u.pathname==="/watch")id=u.searchParams.get("v");
  else if(/^\/(embed|shorts|live)\//.test(u.pathname))id=u.pathname.split("/")[2];
 }
 return /^[A-Za-z0-9_-]{11}$/.test(id||"")?id:null;
}
function add(container,raw,title="Video lecture") {
 const u=safeLink(raw); if(!u)return false;
 const id=videoId(raw), a=document.createElement("a");a.className="btn navy";a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent=id?"Watch on YouTube ↗":"Open lecture ↗";
 if(id){ const b=document.createElement("button");b.type="button";b.className="btn outline";b.textContent="Play here";b.addEventListener("click",()=>{const frame=document.createElement("iframe");frame.className="academy-video";frame.title=title;frame.src="https://www.youtube-nocookie.com/embed/"+id;frame.allowFullscreen=true;frame.loading="lazy";frame.referrerPolicy="strict-origin-when-cross-origin";b.replaceWith(frame);},{once:true}); container.append(b," "); }
 container.append(a);return true;
}
window.AcademyVideo=Object.freeze({safeLink,videoId,add});
})();
