"use strict";
(() => {
  const A=window.AcademyStudent,api=A?.api;
  const $=s=>document.querySelector(s);
  const status=$("#auth-status"),form=$("#auth-form"),title=$("#auth-title"),description=$("#auth-description");
  const email=$("#auth-email"),password=$("#auth-password"),name=$("#auth-name"),course=$("#auth-course"),privacy=$("#privacy-ack");
  const confirmPassword=$("#auth-confirm-password"),showPassword=$("#show-password");
  const setPasswordVisible=visible=>{
    password.type=visible?"text":"password";
    if(confirmPassword)confirmPassword.type=visible?"text":"password";
    if(showPassword){showPassword.textContent=visible?"Hide password":"Show password";showPassword.setAttribute("aria-pressed",String(visible));}
  };
  const modeButtons=Array.from(document.querySelectorAll("[data-auth-mode]"));
  const query=new URLSearchParams(location.search),fragment=new URLSearchParams(location.hash.slice(1));
  const recovery=query.get("mode")==="reset",requestedSignup=query.get("mode")==="signup";
  const isOAuthReturn=query.get("oauth")==="google";
  let mode="login",busy=false,registrationMode="closed",googleReady=false,availabilityLoaded=false;
  let captchaKey="",captchaToken="",captchaWidget=null,captchaLoading=false;
  const captchaNeeded=()=>!!captchaKey&&mode!=="reset";
  const resetCaptcha=()=>{captchaToken="";if(captchaWidget!==null){try{window.turnstile.reset(captchaWidget)}catch{}}};
  const showCaptcha=()=>{
    $("#captcha-area").hidden=!captchaNeeded();
    if(!captchaNeeded())return;
    if(captchaWidget!==null||captchaLoading)return;
    const render=()=>{captchaLoading=false;if(!captchaNeeded()||captchaWidget!==null)return;
      try{const widgetWidth=$("#captcha-widget").clientWidth;
      const widgetSize=window.matchMedia("(max-width: 1024px)").matches || (widgetWidth>0&&widgetWidth<300) ? "compact" : "flexible";
      captchaWidget=window.turnstile.render("#captcha-widget",{sitekey:captchaKey,appearance:"interaction-only",size:widgetSize,
        callback:t=>{captchaToken=t;$("#captcha-hint").textContent="";},
        "expired-callback":()=>{captchaToken="";$("#captcha-hint").textContent="Security check expired. Try again.";},
        "error-callback":()=>{captchaToken="";$("#captcha-hint").textContent="Security check unavailable. Refresh and try again.";}});
      }catch{$("#captcha-hint").textContent="Security check unavailable. Refresh and try again.";}
    };
    if(window.turnstile?.render){render();return;}
    captchaLoading=true;const script=document.createElement("script");script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async=true;script.onload=render;script.onerror=()=>{captchaLoading=false;$("#captcha-hint").textContent="Security check unavailable. Refresh and try again.";};document.head.append(script);
  };
  const refreshSignupFields=()=>{
    const signup=mode==="signup";
    $("#privacy-field").hidden=!signup;privacy.required=signup;$("#public-consent-note").hidden=!(signup&&registrationMode==="public");
    $("#name-field").hidden=!signup;name.required=signup;
    $("#course-field").hidden=!signup;course.required=signup;
    $("#email-label").textContent="Email address";
    $("#email-field").hidden=mode==="reset";
    email.required=!$("#email-field").hidden;
    $("#password-field").hidden=["forgot","resend"].includes(mode);
    password.required=!$("#password-field").hidden;
    const newPassword=signup||mode==="reset";
    if(confirmPassword){$("#confirm-password-field").hidden=!newPassword;confirmPassword.required=newPassword;confirmPassword.disabled=!newPassword;}
    if($("#password-tools"))$("#password-tools").hidden=$("#password-field").hidden;
    if($("#password-label"))$("#password-label").textContent=newPassword?"New academy password":"Academy password";
    if($("#password-hint"))$("#password-hint").textContent=newPassword?"Choose at least 12 characters. Type the same password in both boxes.":"Use your academy password, not your email account password.";
    $("#auth-terms").hidden=!signup;
  };
  const msg=(text,type="info")=>{status.textContent=text;status.dataset.kind=type;status.hidden=!text;};
  const canSignup=()=>["test","adult","family_test","family","public"].includes(registrationMode)&&(!["family","public"].includes(registrationMode)||!!captchaKey)&&(registrationMode!=="public"||Date.now()<Date.parse("2027-05-01T00:00:00+05:30"));
  const updateAvailability=()=>{
    $("#registration-availability").hidden=mode!=="login"&&mode!=="signup";
    $("#registration-availability").textContent=!availabilityLoaded?"Checking registration availability…":registrationMode==="test"?"Registration pilot: use your approved email. Public study materials are available without an account.":registrationMode==="adult"?"Use your approved email to register. Public resources are available to everyone.":registrationMode==="family_test"?"Registration pilot: use your approved email. No age selection or approval code is needed.":registrationMode==="public"?(canSignup()?"Create a free academy account using your email. All study resources are also available without an account.":"New registrations are paused for review. Existing accounts can sign in.") :registrationMode==="family"?"Use your approved email to create an account. Public lessons and practice are available without an account.":"New student registration is not open yet. Existing academy accounts can sign in.";
    $("#signup-tab").disabled=busy||!canSignup();
    $("#google-section").hidden=mode!=="login";
    $("#google-signin").disabled=busy||!googleReady;
    $("#google-hint").textContent=googleReady?"Use Google with the same verified email as your existing academy account. New learners should register by email first.":"Google sign-in will be available after the academy completes provider configuration.";
    $("#auth-submit").disabled=busy||!availabilityLoaded;$("#resend-btn").disabled=busy;showCaptcha();
  };
  const setMode=m=>{
    if(m==="signup"&&!canSignup()){mode="login";m="login";}
    mode=m;const signup=m==="signup",forgot=m==="forgot",reset=m==="reset",resend=m==="resend";
    title.textContent=signup?"Create your student account":resend?"Verify your email":forgot?"Reset your password":reset?"Choose a new password":"Welcome back";
    description.textContent=signup?"Choose your class and create your personal study dashboard.":resend?"Enter the email you used to register to request a fresh verification link.":forgot?"Enter your email to request a password reset link.":reset?"Set a new password for your academy account.":"Sign in to your personal learning dashboard.";
    privacy.checked=false;
    $("#name-field").hidden=!signup;name.required=signup;
    $("#course-field").hidden=!signup;course.required=signup;
    $("#email-field").hidden=reset;email.required=!reset;
    $("#password-field").hidden=forgot||resend;password.required=!forgot&&!resend;
    password.autocomplete=m==="login"?"current-password":"new-password";
    password.minLength=m==="login"?1:12;
    password.placeholder=signup?"Create a new academy password (12+ characters)":reset?"Create a new academy password":"Enter your academy password";
    $("#auth-submit").textContent=signup?"Create account":resend?"Send verification email":forgot?"Send reset link":reset?"Update password":"Sign in";
    modeButtons.forEach(b=>{b.classList.toggle("active",b.dataset.authMode===m);b.setAttribute("aria-pressed",String(b.dataset.authMode===m));b.hidden=reset});
    $("#forgot-btn").hidden=m!=="login";$("#resend-btn").hidden=m!=="login";$("#back-btn").hidden=m!=="forgot"&&m!=="reset"&&m!=="resend";$("#auth-terms").hidden=!signup;
    if(!signup){name.value="";course.value="class11";}
    password.value="";if(confirmPassword)confirmPassword.value="";setPasswordVisible(false);refreshSignupFields();resetCaptcha();msg("");updateAvailability();
  };
  const fail=e=>{
    const message=String(e?.message||"Something went wrong.");
    if(e?.code==="invalid_credentials"||/invalid login credentials/i.test(message))return "Check your exact registered email and academy password. Use Show password to check what you typed. If you forgot it, select Forgot password.";
    if(e?.code==="user_already_exists"||/user already registered/i.test(message))return "If you already registered, use Sign in or Forgot password. Creating an account again does not change the existing password.";
    if(e?.code==="email_not_confirmed"||/email not confirmed/i.test(message))return "Please verify your email address before signing in. If the email is missing, select Resend verification email.";
    if(/email rate limit|over_email/i.test(message))return "Too many verification or reset emails have been requested. Please wait and try again later.";
    if(/email address not authorized|email_address_not_authorized|error sending/i.test(message))return "Email delivery is not available for this address yet. Please contact the academy.";
    if(/register and verify|signup.*not allowed|provider.*not enabled|unsupported provider/i.test(message))return "Please create and verify your academy email account first, or contact the academy about registration.";
    if(/captcha|security check/i.test(message))return "Complete the security check and try again.";
    if(/registration.*closed|approved adult|adult registration|registration not eligible/i.test(message))return registrationMode==="public"?"Registration is unavailable for this email. Contact the academy for help. You can continue studying without an account.":"This email is not approved for the current registration pilot. Contact the academy for eligibility or consent review. You can continue studying without an account.";
    if(/fetch|network/i.test(message))return "Cannot reach the login service. Check your connection and try again.";
    return message;
  };
  if(!api){msg("Authentication service could not load. Refresh the page and try again.","error");form.hidden=true;$("#registration-availability").hidden=true;$("#google-section").hidden=true;return;}
  showPassword?.addEventListener("click",()=>{setPasswordVisible(password.type!=="text")});
  modeButtons.forEach(b=>b.addEventListener("click",()=>{if(!busy)setMode(b.dataset.authMode)}));
  $("#forgot-btn").addEventListener("click",()=>{if(!busy)setMode("forgot")});
  $("#resend-btn").addEventListener("click",()=>{if(!busy)setMode("resend")});
  $("#back-btn").addEventListener("click",()=>{if(!busy){setMode("login");history.replaceState(null,"",A.config.base+"login.html")}});
  $("#google-signin").addEventListener("click",async()=>{
    if(busy||!googleReady||mode!=="login")return;
    busy=true;updateAvailability();msg("Opening Google sign-in…");
    try{
      const {error,data}=await api.auth.signInWithOAuth({provider:"google",options:{redirectTo:A.config.base+"login.html?oauth=google",queryParams:{prompt:"select_account"}}});
      if(error)throw error;if(!data?.url)throw Error("Google sign-in could not start.");
      // Supabase handles the browser redirect; the returned page resumes session detection.
    }catch(e){busy=false;updateAvailability();msg(fail(e),"error")}
  });
  form.addEventListener("submit",async e=>{
    e.preventDefault();if(busy||!availabilityLoaded||!form.reportValidity())return;
    if(mode==="signup"||mode==="reset"){
      if(password.value.length<12){msg("Choose a password of at least 12 characters.","error");return;}
      if(confirmPassword&&password.value!==confirmPassword.value){msg("The two passwords do not match. Type the same password in both boxes.","error");return;}
    }
    busy=true;updateAvailability();msg("Please wait…");
    try{
      if(captchaNeeded()&&!captchaToken)throw Error("Complete the security check.");
      const captchaOptions=captchaNeeded()?{captchaToken}:{};
      if(mode==="signup"){
        if(!canSignup())throw Error("Registration is not open.");
        if(password.value.length<12)throw Error("Choose a password of at least 12 characters.");
        const nickname=name.value.trim();
        if(!nickname||nickname.length>60||!Object.hasOwn(A.courseNames,course.value))throw Error("Enter a non-identifying study nickname and select a course.");
        if(!privacy.checked)throw Error("Please read and acknowledge the privacy notice.");
        const metadata={display_name:nickname,course:course.value,privacy_notice_version:registrationMode==="public"?"2026-12-26-v6":"2026-12-26-v5",registration_path:registrationMode==="public"?"public_email":"email",privacy_ack:true};
        const accountEmail=email.value.trim();
        const {data,error}=await api.auth.signUp({email:accountEmail,password:password.value,options:{emailRedirectTo:A.config.base+"login.html?confirmed=1",...captchaOptions,data:metadata}});
        if(error)throw error;
        // Account creation must not skip verified email. Sign out if the provider is misconfigured.
        if(data.session){await api.auth.signOut();setMode("login");msg("Registration needs verified email. Please contact the academy before continuing.","error");return;}
        email.value=accountEmail;
        setMode("login");msg("Check "+accountEmail+" (inbox and spam) for your account verification link. After verifying, sign in with the exact academy password you just chose. If you already have an account, use your existing password or Forgot password: signing up again does not reset it.","success");
      }else if(mode==="resend"){
        const {error}=await api.auth.resend({type:"signup",email:email.value.trim(),options:{emailRedirectTo:A.config.base+"login.html?confirmed=1",...captchaOptions}});
        if(error)throw error;
        setMode("login");msg("If this email has an eligible unconfirmed account, a fresh verification link will arrive shortly. Check inbox and spam.","success");
      }else if(mode==="forgot"){
        const {error}=await api.auth.resetPasswordForEmail(email.value.trim(),{redirectTo:A.config.base+"login.html?mode=reset",...captchaOptions});
        if(error)throw error;
        msg("If this address has an account and email delivery is configured, a reset link will arrive shortly.","success");
      }else if(mode==="reset"){
        if(password.value.length<12)throw Error("Choose a password of at least 12 characters.");
        const {error}=await api.auth.updateUser({password:password.value});if(error)throw error;
        await api.auth.signOut();history.replaceState(null,"",A.config.base+"login.html");setMode("login");msg("Password updated. Sign in with your new password.","success");
      }else{
        const {error}=await api.auth.signInWithPassword({email:email.value.trim(),password:password.value,options:captchaOptions});if(error)throw error;
        password.value="";location.replace("dashboard.html");return;
      }
    }catch(e){password.value="";if(confirmPassword)confirmPassword.value="";setPasswordVisible(false);msg(fail(e),"error");}
    finally{busy=false;resetCaptcha();updateAvailability();}
  });
  setMode(recovery?"reset":"login");
  (async()=>{
    try{
      const {data,error}=await api.auth.getSession();
      if(error)throw error;
      if(recovery){if(!data.session){setMode("forgot");msg("Your recovery link is invalid or expired. Request a fresh link.","error");}}
      else if(data.session){location.replace("dashboard.html");return;}
      else if(query.has("confirmed")){msg("If your email has been verified, sign in to continue.","success");}
      else if(isOAuthReturn&&(query.has("error")||fragment.has("error"))){msg("Google sign-in did not complete. Use the same verified email as your academy account, or register by email first.","error");}
    }catch(e){msg(fail(e),"error")}
    try{
      const r=await api.from("academy_auth_settings").select("registration_mode,google_login_ready").eq("id",1).maybeSingle();
      if(!r.error&&r.data){registrationMode=["test","adult","family_test","family","public"].includes(r.data.registration_mode)?r.data.registration_mode:"closed";googleReady=r.data.google_login_ready===true;}
      // Separate query keeps the current database compatible before migration.
      const c=await api.from("academy_auth_settings").select("turnstile_site_key").eq("id",1).maybeSingle();
      if(!c.error&&typeof c.data?.turnstile_site_key==="string")captchaKey=c.data.turnstile_site_key.trim();
    }catch{/* Keep existing email sign-in and password recovery available. */}
    availabilityLoaded=true;
    if(requestedSignup&&mode==="login"&&canSignup()&&!isOAuthReturn&&!busy)setMode("signup");else updateAvailability();
  })();
})();
