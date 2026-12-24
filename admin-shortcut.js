"use strict";
(async()=>{try{const A=window.AcademyStudent,u=await A.verifiedUser();if(!u)return;const r=await A.api.from("academy_admins").select("user_id").eq("user_id",u.id).maybeSingle();if(!r.error&&r.data)document.querySelector("#admin-shortcut").hidden=false;}catch{}})();
