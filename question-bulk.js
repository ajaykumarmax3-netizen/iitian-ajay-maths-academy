"use strict";
// Pure parser: JSON, quoted CSV, or the seven TSV columns copied from Excel.
(function(root){
 const HEAD=["question","a","b","c","d","correct","solution"], MAX=100, MAX_TEXT=1200000;
 const promptKey=s=>s.normalize("NFC").trim().replace(/\s+/gu," ");
 const fail=m=>{throw new Error(m)};
 function delimited(text,sep){
   const rows=[];let row=[],field="",state="unquoted";
   function fieldEnd(){row.push(field);field="";state="unquoted";}
   function rowEnd(){fieldEnd();if(row.some(v=>v.trim()))rows.push(row);row=[];}
   for(let i=0;i<text.length;i++){
     const c=text[i];
     if(state==="quoted"){
       if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else state="closed";}
       else field+=c;
     }else if(c===sep){fieldEnd();}
     else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;rowEnd();}
     else if(state==="closed")fail("Invalid quoted field near row "+(rows.length+1)+". Use double quotes around fields containing separators or line breaks.");
     else if(c==='"'&&!field){state="quoted";}
     else if(c==='"'&&sep===","){fail("Unexpected quote near CSV row "+(rows.length+1)+". Escape quotes by doubling them inside a quoted field.");}
     else field+=c;
   }
   if(state==="quoted")fail("A quoted field is missing its closing quote.");
   if(field||row.length||state==="closed")rowEnd();
   return rows;
 }
 function parse(raw){
   if(typeof raw!=="string")fail("Paste the questions first.");
   if(raw.length>MAX_TEXT)fail("Import is too large. Split it into smaller batches.");
   const text=raw.replace(/^\uFEFF/,"").trim();
   if(!text)fail("Paste or upload questions first.");
   let entries;
   if(text.startsWith("[")||text.startsWith("{")){
     try{entries=JSON.parse(text);}catch{fail("Invalid JSON. Use the sample format; remove code fences and trailing commas.");}
     if(!Array.isArray(entries))fail("JSON must be an array of question objects.");
   }else{
     const sep=text.split(/\r?\n/,1)[0].includes("\t")?"\t":",";
     const rows=delimited(text,sep);
     const header=rows.shift();
     if(!header||header.length!==7||header.some((h,i)=>h.trim().toLowerCase()!==HEAD[i]))fail("Use the header: Question, A, B, C, D, Correct, Solution (CSV or Excel columns).");
     entries=rows.map((r,i)=>{
       if(r.length!==7)fail("Data row "+(i+1)+": expected exactly 7 columns. Quote fields containing commas or line breaks.");
       return {question:r[0],options:r.slice(1,5),correct:r[5],solution:r[6]};
     });
   }
   if(!entries.length||entries.length>MAX)fail("Import 1–100 questions at a time.");
   const out=[],errors=[],seen=new Set();
   entries.forEach((entry,i)=>{
     const prefix="Question "+(i+1)+": ";
     try{
       if(!entry||typeof entry!=="object"||Array.isArray(entry))fail("Expected a question object.");
       function value(v,name,max){
         if(typeof v!=="string"||!v.trim())fail(name+" is required and must be text.");
         const s=v.trim();if([...s].length>max)fail(name+" exceeds "+max+" characters.");return s;
       }
       const prompt=value(entry.question,"Question",2000),explanation=value(entry.solution,"Solution",4000);
       if(!Array.isArray(entry.options)||entry.options.length!==4)fail("Exactly four options are required.");
       const options=entry.options.map((x,i)=>value(x,"Option "+"ABCD"[i],500));
       if(new Set(options.map(promptKey)).size!==4)fail("All four options must be different.");
       const correct=typeof entry.correct==="string"?entry.correct.trim().toUpperCase():"";
       if(!/^[ABCD]$/.test(correct))fail("Correct must be A, B, C or D.");
       const key=promptKey(prompt);if(seen.has(key))fail("Duplicate question in this batch.");
       seen.add(key);out.push({prompt,options,correct_index:"ABCD".indexOf(correct),explanation});
     }catch(e){errors.push(prefix+e.message);}
   });
   if(errors.length)fail(errors.join("\n"));
   return out;
 }
 const sample=[
  {question:"If A = {1, 2} and B = {2, 3}, find A ∪ B.",options:["{1, 2, 3}","{2}","{1, 3}","∅"],correct:"A",solution:"The union contains every element belonging to A or B. Hence A ∪ B = {1, 2, 3}."}
 ];
 const api=Object.freeze({parse,promptKey,sample,MAX_TEXT});
 if(typeof module==="object"&&module.exports)module.exports=api;else root.AcademyBulkQuestions=api;
})(typeof window==="object"?window:globalThis);
