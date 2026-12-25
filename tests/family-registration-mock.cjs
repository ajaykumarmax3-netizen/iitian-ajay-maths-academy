const vm=require('vm'),fs=require('fs'),assert=require('assert'),crypto=require('crypto'),path=require('path');
const file=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
class Element{
  constructor(){Object.assign(this,{value:'',checked:false,hidden:false,required:false,disabled:false,handlers:{},dataset:{},textContent:'',classList:{toggle(){}}});}
  setAttribute(){} addEventListener(k,v){this.handlers[k]=v;}
  reportValidity(){return true;} reset(){} select(){}
}
function setup({mode='test',key='',admin=false,screen='login.html'}={}){
  const html=file(screen),elements={};for(const m of html.matchAll(/\bid="([^"]+)"/g))elements[m[1]]=new Element();
  const login=new Element();login.dataset.authMode='login';if(elements['signup-tab'])elements['signup-tab'].dataset.authMode='signup';if(elements['auth-course'])elements['auth-course'].value='class11';
  const calls=[];let token;
  const window={crypto:crypto.webcrypto,turnstile:{render(_,o){token=()=>o.callback('mock-token');return 'widget';},reset(){}},AcademyStudent:{config:{base:'https://example.test/'},courseNames:{class11:'Class11',class12:'Class12'},verifiedUser:async()=>({id:'test'}),api:{
    auth:{getSession:async()=>({data:{session:null}}),signUp:async x=>{calls.push(['signup',x]);return {data:{session:null}}},resend:async x=>{calls.push(['resend',x]);return{}},resetPasswordForEmail:async(...x)=>{calls.push(['reset',x]);return{}},signInWithPassword:async x=>{calls.push(['login',x]);return{}},signInWithOAuth:async x=>{calls.push(['oauth',x]);return{data:{url:'https://example.test/oauth'}}},signOut:async()=>({}),onAuthStateChange(){}},
    from(table){let col;return{select(c){col=c;return this},eq(){return this},maybeSingle:async()=>table==='academy_admins'?{data:admin?{user_id:'test'}:null}:col==='turnstile_site_key'?key?{data:{turnstile_site_key:key}}:{error:{message:'missing column'}}:{data:{registration_mode:mode,google_login_ready:true}}};},
    rpc:async(name,args)=>{calls.push([name,args]);return {data:true};}
  }}};
  const context={window,document:{querySelector:s=>elements[s.slice(1)],querySelectorAll:()=>[login,elements['signup-tab']]},navigator:{clipboard:{writeText:async()=>{}}},TextEncoder,Uint8Array,URLSearchParams,location:{search:'',hash:'',replace(){}},history:{replaceState(){}}};
  vm.createContext(context);vm.runInContext(file(screen==='login.html'?'student-auth.js':'guardian-admin.js'),context);
  return {e:elements,calls,token:()=>token(),click:id=>elements[id].handlers.click(),change:(id,v)=>{elements[id].value=v;elements[id].handlers.change()},submit:id=>elements[id].handlers.submit({preventDefault(){},currentTarget:elements[id]})};
}
const pause=()=>new Promise(r=>setImmediate(r));
(async()=>{
  let t=setup();await pause();
  assert(!t.e['signup-tab'].disabled);t.click('signup-tab');assert(!t.e['registration-path-field']);assert(!t.e['approved-email-field']);assert(!t.e['adult-attested']);assert(!t.e['guardian-attested']);
  t.e['auth-name'].value='Adult';t.e['auth-email'].value='adult@example.test';t.e['auth-password'].value='ExamplePassword123';
  await t.submit('auth-form');assert.equal(t.calls.length,0);
  t.e['auth-password'].value='ExamplePassword123';t.e['privacy-ack'].checked=true;
  await t.submit('auth-form');assert.equal(t.calls[0][1].options.data.privacy_notice_version,'2026-12-26-v5');
  t.click('resend-btn');await t.submit('auth-form');assert.equal(t.calls[1][0],'resend');
  t.click('google-signin');await pause();assert.equal(t.calls[2][0],'oauth');

  t=setup({mode:'family_test'});await pause();t.click('signup-tab');
  assert(!t.e['email-field'].hidden);assert(!t.e['password-field'].hidden);assert(!t.e['course-field'].hidden);assert(!t.e['approved-email']);assert(!t.e['adult-attested']);assert(!t.e['guardian-attested']);
  t.e['auth-name'].value='Learner';t.e['auth-email'].value='learner@example.test';t.e['auth-password'].value='ExamplePassword123';
  await t.submit('auth-form');assert.equal(t.calls.length,0);
  t.e['privacy-ack'].checked=true;t.e['auth-password'].value='ExamplePassword123';
  await t.submit('auth-form');let data=t.calls[0][1];assert.equal(data.email,'learner@example.test');assert.equal(data.options.data.display_name,'Learner');assert.equal(data.options.data.registration_path,'email');assert.equal(data.options.data.privacy_notice_version,'2026-12-26-v5');assert.equal(data.options.data.privacy_ack,true);for(const key of ['adult_attested','guardian_attested','guardian_approval_ack','guardian_proof']) assert(!(key in data.options.data));

  t=setup({mode:'family',key:'mock-site-key'});await pause();t.click('signup-tab');assert(!t.e['email-field'].hidden);assert(!t.e['password-field'].hidden);t.e['auth-name'].value='Adult';t.e['auth-email'].value='adult@example.test';t.e['auth-password'].value='ExamplePassword123';t.e['privacy-ack'].checked=true;
  await t.submit('auth-form');assert.equal(t.calls.length,0);
  t.e['auth-password'].value='ExamplePassword123';t.token();await t.submit('auth-form');data=t.calls[0][1];assert.equal(data.options.captchaToken,'mock-token');assert.equal(data.options.data.privacy_notice_version,'2026-12-26-v5');
  t=setup({mode:'family'});await pause();assert(t.e['signup-tab'].disabled);
  t=setup({mode:'closed'});await pause();assert(t.e['signup-tab'].disabled);t.e['auth-email'].value='existing@example.test';t.e['auth-password'].value='password';await t.submit('auth-form');assert.equal(t.calls[0][0],'login');
  t=setup({screen:'guardian-admin.html'});await pause();assert(!t.e['guardian-gate'].hidden);await t.submit('issue-code');assert.equal(t.calls.length,0);
  t=setup({screen:'guardian-admin.html',admin:true});await pause();assert(!t.e['guardian-portal'].hidden);await t.submit('issue-code');assert.equal(t.calls.length,0);t.e['guardian-email'].value='learner@example.test';t.e['review-method'].value='live_verified_review';t.e['confirm-review'].checked=true;await t.submit('issue-code');assert.equal(t.calls.length,0);t.e['review-reference'].value='consent-001';await t.submit('issue-code');assert.equal(t.calls[0][0],'academy_approve_learner_email');assert.equal(t.calls[0][1].p_email,'learner@example.test');assert.equal(t.calls[0][1].p_review_reference,'consent-001');assert(!t.e['code-result']);assert(t.e['guardian-status'].textContent.includes('no code is needed'));
  console.log('PASS: legacy signup/resend/OAuth, no age controls, signup fields immediately visible, common privacy acknowledgement without fabricated age or guardian attestation, CAPTCHA-required public signup, closed existing login, admin-only UI, review checkbox and approved-email response (mock API)');
})().catch(e=>{console.error(e);process.exit(1)});
