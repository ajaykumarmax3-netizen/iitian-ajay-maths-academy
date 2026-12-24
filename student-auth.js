"use strict";
(() => {
  const A=window.AcademyStudent,api=A?.api;
  const $=s=>document.querySelector(s);
  const status=$("#auth-status"), form=$("#auth-form"), title=$("#auth-title"), description=$("#auth-description");
  const email=$("#auth-email"), password=$("#auth-password"), name=$("#auth-name"), course=$("#auth-course");
  const modeButtons=Array.from(document.querySelectorAll("[data-auth-mode]"));
  let mode="login",busy=false;
  const query=new URLSearchParams(location.search);
  const recovery=query.get("mode")==="reset";
  const msg=(text,type="info")=>{status.textContent=text;status.dataset.kind=type;status.hidden=!text;};
  const setMode=m=>{
    if(m==="signup")m="login";
    mode=m;
    const signup=m==="signup",forgot=m==="forgot",reset=m==="reset";
    title.textContent=signup?"Create your student account":forgot?"Reset your password":reset?"Choose a new password":"Welcome back";
    description.textContent=signup?"Choose your class and get a personal study dashboard.":forgot?"Enter your email to request a password reset link.":reset?"Set a new password for your academy account.":"Sign in to your personal learning dashboard.";
    $("#name-field").hidden=!signup;name.required=signup;
    $("#course-field").hidden=!signup;course.required=signup;
    $("#email-field").hidden=reset;email.required=!reset;
    $("#password-field").hidden=forgot;password.required=!forgot;
    password.autocomplete=m==="login"?"current-password":"new-password";
    password.minLength=m==="login"?1:8;
    $("#auth-submit").textContent=signup?"Create account":forgot?"Send reset link":reset?"Update password":"Sign in";
    $("#auth-submit").disabled=busy;
    modeButtons.forEach(b=>{b.classList.toggle("active",b.dataset.authMode===m);b.setAttribute("aria-pressed",String(b.dataset.authMode===m));b.hidden=reset});
    $("#forgot-btn").hidden=m!=="login";$("#back-btn").hidden=m!=="forgot"&&m!=="reset";$("#auth-terms").hidden=!signup;
    if(!signup){name.value="";course.value="class11";}
    password.value="";msg("");
  };
  const fail=e=>{
    const message=String(e?.message||"Something went wrong.");
    if(/invalid login credentials/i.test(message))return "Email or password is incorrect. Check your details and try again.";
    if(/email not confirmed/i.test(message))return "Please verify your email address before signing in.";
    if(/email address not authorized|email rate limit|error sending|over_email/i.test(message))return "Email delivery is not available for this address yet. Please contact the academy.";
    if(/fetch|network/i.test(message))return "Cannot reach the login service. Check your connection and try again.";
    return message;
  };
  if(!api){msg("Authentication service could not load. Refresh the page and try again.","error");form.hidden=true;return;}
  modeButtons.forEach(b=>b.addEventListener("click",()=>{if(!busy)setMode(b.dataset.authMode)}));
  $("#forgot-btn").addEventListener("click",()=>{if(!busy)setMode("forgot")});
  $("#back-btn").addEventListener("click",()=>{if(!busy){setMode("login");history.replaceState(null,"",A.config.base+"login.html")}});
  form.addEventListener("submit",async e=>{
    e.preventDefault();if(busy)return;
    if(!form.reportValidity())return;
    busy=true;$("#auth-submit").disabled=true;msg("Please wait…");
    try{
      if(mode==="signup"){
        const {data,error}=await api.auth.signUp({email:email.value.trim(),password:password.value,options:{emailRedirectTo:A.config.base+"login.html?confirmed=1",data:{display_name:name.value.trim(),course:course.value}}});
        if(error)throw error;
        password.value="";
        if(data.session){location.replace("dashboard.html");return;}
        setMode("login");msg("Check your inbox for a verification link. Once verified, sign in here.","success");
      }else if(mode==="forgot"){
        const {error}=await api.auth.resetPasswordForEmail(email.value.trim(),{redirectTo:A.config.base+"login.html?mode=reset"});
        if(error)throw error;
        msg("If this address has an account and email delivery is configured, a reset link will arrive shortly.","success");
      }else if(mode==="reset"){
        const {error}=await api.auth.updateUser({password:password.value});if(error)throw error;
        await api.auth.signOut();history.replaceState(null,"",A.config.base+"login.html");setMode("login");msg("Password updated. Sign in with your new password.","success");
      }else{
        const {error}=await api.auth.signInWithPassword({email:email.value.trim(),password:password.value});if(error)throw error;
        password.value="";location.replace("dashboard.html");return;
      }
    }catch(e){password.value="";msg(fail(e),"error");}
    finally{busy=false;$("#auth-submit").disabled=false;}
  });
  setMode(recovery?"reset":query.get("mode")==="signup"?"signup":"login");
  (async()=>{try{
    const {data,error}=await api.auth.getSession();
    if(error)throw error;
    if(recovery){
      if(!data.session){setMode("forgot");msg("Your recovery link is invalid or expired. Request a fresh link.","error");}
    }else if(data.session){location.replace("dashboard.html");}
    else if(query.has("confirmed")){msg("If your email has been verified, sign in to continue.","success");}
  }catch(e){msg(fail(e),"error")}})();
})();
