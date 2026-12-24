"use strict";
(() => {
  const config = Object.freeze({
    url: "https://fjfxfuduzgexfjfivfvx.supabase.co",
    key: "sb_publishable_AjeqVvIMpXGiSK7DzQXHrA_FuzlceD5",
    base: "https://ajaykumarmax3-netizen.github.io/iitian-ajay-maths-academy/"
  });
  const courseNames={class11:"Class 11 Mathematics",class12:"Class 12 Mathematics",jee:"JEE Mathematics"};
  const api=window.supabase?.createClient ? window.supabase.createClient(config.url, config.key, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}) : null;
  const verifiedUser=async()=> {
    if(!api)return null;
    const {data,error}=await api.auth.getSession();
    if(error || !data.session)return null;
    const result=await api.auth.getUser();
    if(result.error)throw result.error;
    return result.data.user;
  };
  const nameOf=user=>String(user.user_metadata?.display_name||"Student").trim().slice(0,60)||"Student";
  const courseOf=user=>Object.hasOwn(courseNames,user.user_metadata?.course)?user.user_metadata.course:"class11";
  window.AcademyStudent=Object.freeze({api,config,courseNames,verifiedUser,nameOf,courseOf});
})();
