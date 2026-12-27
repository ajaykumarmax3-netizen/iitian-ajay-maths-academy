/* Original daily spaced-repetition scheduler. Dates use India Standard Time. */
"use strict";
(function(root){
  const ratings=["hard","medium","easy"],courseNames={class11:"Class 11 Mathematics",class12:"Class 12 Mathematics",jee:"JEE · Class 11 & 12"};
  const dateFmt=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"});
  const validDate=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+"T00:00:00Z"))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;
  function today(now=new Date()){const p=Object.fromEntries(dateFmt.formatToParts(now).map(x=>[x.type,x.value]));return p.year+"-"+p.month+"-"+p.day;}
  function plusDays(date,days){if(!validDate(date)||!Number.isInteger(days))throw Error("Invalid review date.");const d=new Date(date+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
  function interval(previous,rating){
    const prev=Number.isInteger(previous?.interval_days)?Math.max(1,Math.min(90,previous.interval_days)):0;
    if(rating==="hard")return 1;
    if(rating==="medium")return Math.min(90,Math.max(3,Math.ceil(prev*1.5)));
    if(rating==="easy")return Math.min(90,Math.max(7,prev*2));
    throw Error("Invalid review rating.");
  }
  function schedule(cardId,previous,rating,date=today()){
    const days=interval(previous,rating);
    return {card_id:cardId,rating,interval_days:days,last_reviewed_on:date,due_on:plusDays(date,days),review_count:Math.min(1000000,Math.max(0,Number.isInteger(previous?.review_count)?previous.review_count:0)+1)};
  }
  function trustedRow(row,known,owner){
    if(!row||!known.has(row.card_id)||(owner&&row.student_id!==owner)||!ratings.includes(row.rating)||!Number.isInteger(row.interval_days)||row.interval_days<1||row.interval_days>90||!Number.isInteger(row.review_count)||row.review_count<1||row.review_count>1000000||!validDate(row.last_reviewed_on)||!validDate(row.due_on)||plusDays(row.last_reviewed_on,row.interval_days)!==row.due_on)return null;
    return {card_id:row.card_id,rating:row.rating,interval_days:row.interval_days,last_reviewed_on:row.last_reviewed_on,due_on:row.due_on,review_count:row.review_count};
  }
  const progressMap=(rows,known,owner)=>new Map(rows.map(row=>trustedRow(row,known,owner)).filter(Boolean).map(row=>[row.card_id,row]));
  function select(deck,course,topic="all"){
    return deck.filter(c=>(course==="jee"||c.course===course)&&(topic==="all"||c.course+"|"+c.topic===topic));
  }
  function counts(cards,progress,date=today()){
    const a={total:cards.length,reviewed:0,due:0,new:0,hard:0,reviews:0};
    for(const c of cards){const row=progress.get(c.id);if(!row){a.new++;continue;}a.reviewed++;a.reviews+=row.review_count;if(row.due_on<=date)a.due++;if(row.rating==="hard")a.hard++;}
    return a;
  }
  function queue(cards,progress,mode,date=today(),limit=10){
    const ranked=cards.map((card,i)=>({card,row:progress.get(card.id),i})).filter(x=>mode==="all"||(mode==="hard"?x.row?.rating==="hard":!x.row||x.row.due_on<=date));
    // Overdue or due first, then new cards, then future-due cards in manual practice.
    const group=x=>!x.row?1:x.row.due_on<=date?0:2;
    ranked.sort((a,b)=>group(a)-group(b)||((a.row?.due_on||"").localeCompare(b.row?.due_on||""))||Number(b.row?.rating==="hard")-Number(a.row?.rating==="hard")||a.i-b.i);
    return ranked.slice(0,limit==="all"?ranked.length:Math.max(1,Math.min(80,Number(limit)||10))).map(x=>x.card);
  }
  root.AcademyReviewEngine=Object.freeze({ratings,courseNames,today,plusDays,interval,schedule,trustedRow,progressMap,select,counts,queue});
})(typeof window==="object"?window:globalThis);
