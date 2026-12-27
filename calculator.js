"use strict";
(()=>{
const E=window.AcademyCalculator,$=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;};
const expression=$("expression"),angle=$("angle"),sciResult=$("sci-result"),sciError=$("sci-error");
let ans=0,history=[],lastMatrix=null;
function setError(node,message){node.textContent=message||"";node.hidden=!message;}
function scientificStatus(){sciResult.textContent="—";setError(sciError,"");}
function insert(value){
  const start=expression.selectionStart??expression.value.length,end=expression.selectionEnd??start;
  if(expression.value.length-(end-start)+value.length>240)return;
  expression.value=expression.value.slice(0,start)+value+expression.value.slice(end);
  expression.focus();expression.setSelectionRange(start+value.length,start+value.length);scientificStatus();
}
function backspace(){const start=expression.selectionStart??expression.value.length,end=expression.selectionEnd??start;if(start!==end){expression.value=expression.value.slice(0,start)+expression.value.slice(end);expression.setSelectionRange(start,start);}else if(start>0){expression.value=expression.value.slice(0,start-1)+expression.value.slice(end);expression.setSelectionRange(start-1,start-1);}expression.focus();scientificStatus();}
const keys=[
["sin","sin("],["cos","cos("],["tan","tan("],["sin⁻¹","asin("],["cos⁻¹","acos("],["tan⁻¹","atan("],
["√","sqrt("],["∛","cbrt("],["ln","ln("],["log","log("],["eˣ","exp("],["|x|","abs("],
["x²","^2"],["x³","^3"],["xʸ","^"],["n!","!"],["nCr","nCr("],["nPr","nPr("],
["π","pi"],["e","e"],["Ans","Ans"],["(", "("],[")",")"],[",",","],
["7","7"],["8","8"],["9","9"],["÷","/"],["%","%"],["1/x","^(-1)"],
["4","4"],["5","5"],["6","6"],["×","*"],["−","-"],["+","+"],
["1","1"],["2","2"],["3","3"],["0","0"],[".","."]]
for(const [label,value] of keys){const button=el("button",label,"calc-key "+(/^\d$|^\.$/.test(label)?"numeric":["π","e","Ans"].includes(label)?"constant":"operator"));button.type="button";button.setAttribute("aria-label",label==="1/x"?"reciprocal exponent":label);button.addEventListener("click",()=>insert(value));$("keypad").append(button);}
const examples=[
["sqrt(144)+2^3","RAD","20"],["sin(30)","DEG","0.5"],["ln(e)","RAD","1"],["log(1000)","RAD","3"],["5!","RAD","120"],["nCr(10,3)","RAD","120"],["nPr(5,2)","RAD","20"],["2^3^2","RAD","512"]];
for(const [example,unit,result] of examples){const b=el("button",null,"calc-example");b.type="button";b.append(el("code",example),el("span",unit+" · "+result));b.addEventListener("click",()=>{expression.value=example;angle.value=unit;scientificStatus();calculate();});$("sci-examples").append(b);}
function renderHistory(){const list=$("sci-history");list.replaceChildren();if(!history.length){list.append(el("p","No calculations yet.","calc-hint"));return;}
  for(const item of history){const b=el("button",null,"calc-history-item");b.type="button";b.append(el("code",item.expression),el("span",item.angle+" · "+item.result));b.addEventListener("click",()=>{expression.value=item.expression;angle.value=item.angle;ans=item.value;sciResult.textContent=item.result;setError(sciError,"");});list.append(b);}
}
function calculate(){try{const value=E.evaluate(expression.value,{angle:angle.value,ans});ans=value;const result=E.formatNumber(value);sciResult.textContent=result;setError(sciError,"");history.unshift({expression:expression.value,angle:angle.value,result,value});history=history.slice(0,8);renderHistory();}catch(err){sciResult.textContent="—";setError(sciError,err.message||"Invalid expression.");}}
$("scientific-form").addEventListener("submit",ev=>{ev.preventDefault();calculate();});
expression.addEventListener("input",scientificStatus);angle.addEventListener("change",scientificStatus);
$("sci-clear").addEventListener("click",()=>{expression.value="";scientificStatus();expression.focus();});
$("sci-backspace").addEventListener("click",backspace);
$("clear-history").addEventListener("click",()=>{history=[];renderHistory();});renderHistory();

const B_REQUIRED=new Set(["add","subtract","multiply","solve"]);
const descriptions={
determinant:"Use a square matrix. Exact determinant calculated by row elimination.",
inverse:"Use a square matrix. Gauss–Jordan elimination shows the inverse or why it does not exist.",
rank:"Works with rectangular matrices. Count pivots after elimination.",
rref:"Reduce to pivot columns with leading ones and zeros above and below.",
transpose:"Swap rows and columns of A.",trace:"Sum diagonal entries of a square matrix.",
add:"A and B must have equal dimensions.",subtract:"A and B must have equal dimensions.",
multiply:"The column count of A must equal the row count of B.",
solve:"For Ax = b, enter a coefficient matrix A and a single-column vector b.",
eigen:"Works for real 2 × 2 matrices. Real or complex eigenvalues are shown (numerical approximations where needed)."};
const state={a:[["1","2"],["3","4"]],b:[["2","0"],["1","2"]]};
const dimensionIds=["a-rows","a-cols","b-rows","b-cols"];
for(const id of dimensionIds){const node=$(id);for(let i=1;i<=5;i++){const o=el("option",String(i));o.value=String(i);node.append(o);}node.value="2";}
function clearMatrixResult(){lastMatrix=null;setError($("matrix-error"),"");$("matrix-result").replaceChildren(el("p","Choose an operation, enter the matrix and select Calculate.","calc-hint"));$("matrix-steps").replaceChildren();}
function dimensions(key,rows,cols){state[key]=Array.from({length:rows},(_,i)=>Array.from({length:cols},(_,j)=>state[key][i]?.[j]??"0"));$(key+"-rows").value=String(rows);$(key+"-cols").value=String(cols);renderGrid(key);}
function renderGrid(key){
  const grid=$(key+"-grid"),data=state[key],name=key==="b"&&$("matrix-op").value==="solve"?"b":key.toUpperCase();
  grid.replaceChildren();grid.style.setProperty("--matrix-cols",String(data[0].length));
  data.forEach((row,i)=>row.forEach((value,j)=>{
    const input=el("input");input.type="text";input.inputMode="text";input.spellcheck=false;input.autocomplete="off";input.maxLength=42;
    input.value=value;input.setAttribute("aria-label",name+" row "+(i+1)+", column "+(j+1));input.addEventListener("input",()=>{state[key][i][j]=input.value;clearMatrixResult();});grid.append(input);
  }));
}
function syncOperation(){
  const op=$("matrix-op").value,solve=op==="solve";
  $("matrix-op-help").textContent=descriptions[op];$("b-field").hidden=!B_REQUIRED.has(op);
  $("b-label").textContent=solve?"Vector b":"Matrix B";$("b-rows").disabled=solve;$("b-cols").disabled=solve;
  if(solve)dimensions("b",state.a.length,1);else renderGrid("b");
}
for(const id of dimensionIds){$(id).addEventListener("change",()=>{
  const key=id[0];dimensions(key,Number($(key+"-rows").value),Number($(key+"-cols").value));
  if(key==="a"&&$("matrix-op").value==="solve")dimensions("b",state.a.length,1);
  clearMatrixResult();
});}
$("matrix-op").addEventListener("change",()=>{syncOperation();clearMatrixResult();});
function define(key,values){state[key]=values.map(row=>row.map(String));$(key+"-rows").value=String(values.length);$(key+"-cols").value=String(values[0].length);renderGrid(key);}
$("matrix-example").addEventListener("click",()=>{
  const op=$("matrix-op").value;
  if(op==="solve"){define("a",[[2,1],[1,-1]]);define("b",[[5],[1]]);}
  else if(op==="eigen")define("a",[[2,1],[1,2]]);
  else if(op==="rank"||op==="rref")define("a",[[1,2,3],[2,4,6]]);
  else {define("a",[[1,2],[3,4]]);define("b",[[2,0],[1,2]]);}
  syncOperation();clearMatrixResult();
});
$("matrix-clear").addEventListener("click",()=>{for(const key of ["a","b"]){state[key]=state[key].map(row=>row.map(()=>""));renderGrid(key);}clearMatrixResult();});
function displayValue(v){return $("matrix-display").value==="decimal"?E.dec(v):E.str(v);}
function matrixTable(values,title){
  const wrap=el("div",null,"calc-matrix-wrap"),table=el("table",null,"calc-matrix");table.setAttribute("aria-label",title+" ("+values.length+" rows, "+values[0].length+" columns)");const body=el("tbody");
  values.forEach(row=>{const tr=el("tr");row.forEach(v=>tr.append(el("td",displayValue(v))));body.append(tr);});table.append(body);wrap.append(table);return wrap;
}
function renderMatrixResult(){
  if(!lastMatrix)return;const r=lastMatrix,out=$("matrix-result"),steps=$("matrix-steps"),open=steps.querySelector("details")?.open??false;
  out.replaceChildren(el("h3",r.title,"calc-result-label"));steps.replaceChildren();steps.className="calc-steps";
  if(r.matrix)out.append(matrixTable(r.matrix,r.title));else if(r.value)out.append(el("div",displayValue(r.value),"calc-scalar"));else out.append(el("div",r.text,"calc-scalar"));
  if(r.extra){out.append(el("h3",r.extra.title,"calc-result-label"),matrixTable(r.extra.matrix,r.extra.title));}
  out.append(el("p",r.note,"calc-hint"));
  if(r.steps?.length){const detail=el("details");detail.open=open;detail.append(el("summary","Show row operations ("+r.steps.length+")"));const list=el("ol");for(const [i,s] of r.steps.entries()){const li=el("li");li.append(el("strong",s.op),matrixTable(s.matrix,"Row operation "+(i+1)));list.append(li);}detail.append(list);steps.append(detail);}
  else steps.append(el("p","No row operations needed or applicable to this result.","calc-hint"));
}
$("matrix-form").addEventListener("submit",ev=>{ev.preventDefault();try{lastMatrix=E.operate($("matrix-op").value,state.a,state.b);setError($("matrix-error"),"");renderMatrixResult();}catch(error){clearMatrixResult();setError($("matrix-error"),error.message||"Check the matrix entries.");}});
$("matrix-display").addEventListener("change",renderMatrixResult);
renderGrid("a");renderGrid("b");syncOperation();
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>{
  const view=b.dataset.view;document.querySelectorAll("[data-view]").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.view===view)));
  $("scientific-panel").hidden=view!=="scientific";$("matrix-panel").hidden=view!=="matrix";
}));
})();
