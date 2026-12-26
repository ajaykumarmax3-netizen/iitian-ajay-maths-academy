(() => {
"use strict";
const $=id=>document.getElementById(id), mode=$("math-mode"), input=$("math-input"), output=$("math-output"), examples=$("math-examples");
const config={
 equation:{label:"Equation",help:"Use = between both sides. Rational coefficients; linear or quadratic after expansion. The quadratic solver includes complex roots.",examples:["2x + 3 = 7","x^2 - 5x + 6 = 0","x^2 + 4 = 0"],course:"class11",chapter:"Complex Numbers & Quadratic Equations"},
 differentiate:{label:"Function of x",help:"Use polynomials and sums of constant multiples of sin(ax+b), cos(ax+b), tan(ax+b), exp(ax+b), ln(ax+b). The coefficients a and b must be rational; a ≠ 0.",examples:["3x^4 - 2x + 5","3sin(2x+1) + ln(x)","exp(3x)"],course:"class12",chapter:"Continuity & Differentiability"},
 integrate:{label:"Integrand",help:"Enter only the expression to integrate. Supported: polynomials, sin(ax+b), cos(ax+b), exp(ax+b), c/(ax+b), and sums or rational constant multiples of these; a ≠ 0.",examples:["4x^3 + 2x","3cos(2x) + 1/(x+1)","exp(2x)"],course:"class12",chapter:"Integrals"},
 calculate:{label:"Numerical expression",help:"Use pi, e, sin(), cos(), tan(), sqrt(), abs(), exp(), ln(), log10(). Angles in radians. Use * for multiplication and ( ) to group fractions.",examples:["1/3 + 1/6","sin(pi/6) + sqrt(9)","(2+3)^4"],course:"class11",chapter:"Trigonometric Functions"},
 determinant:{label:"Matrix entries",help:"Separate entries with commas and rows with semicolons. Use a square 2×2 or 3×3 matrix with rational entries.",examples:["2,3;1,4","1,2,3;0,4,5;0,0,6","1/2,1;3,4"],course:"class12",chapter:"Determinants"},
 combination:{label:"n, r",help:"Enter n, r separated by a comma. Use integers 0 ≤ r ≤ n ≤ 500.",examples:["10,3","8,2","20,5"],course:"class11",chapter:"Permutations & Combinations"},
 permutation:{label:"n, r",help:"Enter n, r separated by a comma. Use integers 0 ≤ r ≤ n ≤ 500.",examples:["10,3","8,2","6,6"],course:"class11",chapter:"Permutations & Combinations"}
};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const resetOutput=()=>output.replaceChildren(el("h2","Solution"),el("p","Choose a problem type and enter an expression to see worked steps."));
function refresh(){const c=config[mode.value];$("math-input-label").textContent=c.label;input.placeholder=c.examples[0];$("math-help").textContent=c.help;input.value="";examples.replaceChildren();for(const sample of c.examples){const b=el("button",sample);b.type="button";b.addEventListener("click",()=>{input.value=sample;resetOutput();input.focus();});examples.append(b);}const a=el("a",c.chapter+" · Study chapter","btn outline");a.href="article.html?level="+encodeURIComponent(c.course)+"&topic="+encodeURIComponent(c.chapter);$("math-context").replaceChildren(el("p","Recommended chapter"),a);resetOutput();}
mode.addEventListener("change",refresh);
$("math-clear").addEventListener("click",()=>{input.value="";resetOutput();input.focus();});
input.addEventListener("input",resetOutput);
$("math-form").addEventListener("submit",e=>{
 e.preventDefault();output.replaceChildren(el("h2","Solution"));
 let result;try{if(!window.AcademyMath)throw new Error("The solver did not load. Refresh the page.");result=window.AcademyMath.solve(mode.value,input.value);}catch(err){output.append(el("p",err.message||"Unsupported expression; check the examples.","math-error"));return;}
 output.append(el("p",input.value),el("h3","Answer"),el("div",result.answer,"math-answer"),el("h3","Worked steps"));
 const list=el("ol",undefined,"math-steps");for(const s of result.steps)list.append(el("li",s));output.append(list);
 const copy=el("button","Copy solution","btn outline"),status=el("p","","math-copy-status");copy.type="button";copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(input.value+"\nAnswer: "+result.answer+"\n"+result.steps.map((s,i)=>(i+1)+". "+s).join("\n"));status.textContent="Solution copied.";}catch{status.textContent="Copy unavailable. Select the solution text and copy it manually.";}});output.append(copy,status);
});
refresh();
})();
