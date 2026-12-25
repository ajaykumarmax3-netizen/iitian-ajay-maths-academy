"use strict";
(() => {
  const A=window.AcademyStudent,api=A?.api,$=s=>document.querySelector(s);
  const status=$("#guardian-status"),result=$("#code-result"),output=$("#issued-code");
  let allowed=false,busy=false;
  const msg=(text,kind="info")=>{status.textContent=text;status.dataset.kind=kind;status.hidden=!text;};
  const clear=()=>{output.value="";result.hidden=true;};
  const lock=value=>{busy=value;$("#issue-button").disabled=value;$("#revoke-button").disabled=value;};
  $("#clear-code").addEventListener("click",clear);
  $("#copy-code").addEventListener("click",async()=>{if(!allowed||!output.value)return;try{await navigator.clipboard.writeText(output.value);msg("Code copied. Share privately.","success");}catch{output.select();msg("Select and copy the code manually.");}});
  $("#issue-code").addEventListener("submit",async event=>{
    event.preventDefault();if(!allowed||busy||!event.currentTarget.reportValidity()||!$("#confirm-review").checked||!(/^[A-Za-z0-9_-]{8,120}$/.test($("#review-reference").value.trim())))return;
    lock(true);clear();msg("Generating one-time code…");
    try{
      const {data,error}=await api.rpc("academy_issue_learner_code",{p_email:$("#guardian-email").value.trim(),p_review_method:$("#review-method").value,p_review_reference:$("#review-reference").value.trim(),p_consent_confirmed:true});
      if(error)throw error;if(typeof data!=="string"||!(/^[a-f0-9]{32}$/.test(data)))throw Error("Unexpected response from approval service.");
      output.value=data;result.hidden=false;$("#issue-code").reset();msg("Approval issued. Share the code privately with the verified guardian for the approved account email.","success");
    }catch(e){msg(String(e.message||"Approval failed. Check the family registration setup."),"error");}finally{lock(false);}
  });
  $("#revoke-code").addEventListener("submit",async event=>{
    event.preventDefault();if(!allowed||busy||!event.currentTarget.reportValidity())return;
    lock(true);clear();
    try{const {data,error}=await api.rpc("academy_revoke_guardian_code",{p_email:$("#revoke-email").value.trim()});if(error)throw error;msg(data?"Unused approval revoked.":"No unused approval was found.",data?"success":"info");}catch(e){msg(String(e.message||"Could not revoke the code."),"error");}finally{lock(false);}
  });
  if(!api){msg("Authentication could not load.","error");return;}
  api.auth.onAuthStateChange(event=>{if(event==="SIGNED_OUT"){allowed=false;clear();$("#guardian-portal").hidden=true;$("#guardian-gate").hidden=false;}});
  (async()=>{
    try{
      const user=await A.verifiedUser();
      if(!user){$("#guardian-gate").hidden=false;msg("");return;}
      const {data,error}=await api.from("academy_admins").select("user_id").eq("user_id",user.id).maybeSingle();
      if(error)throw error;if(!data){$("#guardian-gate").hidden=false;msg("");return;}
      allowed=true;$("#guardian-portal").hidden=false;msg("");
    }catch{msg("Admin access could not be verified.","error");}
  })();
})();
