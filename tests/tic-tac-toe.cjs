const assert=require('node:assert/strict');
const G=require('../games-engine.js');
assert.deepEqual(G.SIZES,[3,4,5]);
for(const n of G.SIZES){
 const empty=()=>Array(n*n).fill('');
 const lines=[];
 for(let i=0;i<n;i++){lines.push(Array.from({length:n},(_,j)=>i*n+j));lines.push(Array.from({length:n},(_,j)=>j*n+i))}
 lines.push(Array.from({length:n},(_,i)=>i*(n+1)),Array.from({length:n},(_,i)=>(i+1)*(n-1)));
 assert.equal(G.result(empty()),null);
 for(const cells of lines)for(const mark of ['X','O']){
  const b=empty();cells.forEach(i=>b[i]=mark);assert.equal(G.result(b).winner,mark);assert.deepEqual(G.result(b).line,cells);
  b[cells.at(-1)]='';assert.equal(G.result(b),null);
  for(const level of ['medium','hard'])assert.equal(G.computerMove(b,level,()=>0),cells.at(-1));
 }
 let draw=null;let seed=3;const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/2**32);
 for(let k=0;k<500&&!draw;k++){const b=Array.from({length:n*n},()=>rng()<.5?'X':'O');if(G.result(b)?.winner==='draw')draw=b}
 assert.ok(draw);assert.equal(G.computerMove(draw,'hard'),null);
 const b=empty();b[0]='X';const copy=b.slice();
 for(const difficulty of ['easy','medium','hard']){const t=Date.now(),move=G.computerMove(b,difficulty,()=>.3);assert.ok(Number.isInteger(move)&&!b[move]);assert.deepEqual(b,copy);assert.ok(Date.now()-t<1500)}
 console.log(n+'x'+n+': all '+lines.length+' lines, incomplete lines, win/block AI, draw, move validity and board immutability passed');
}
for(const level of Object.keys(G.LEVELS)){
 const p=G.generatePuzzle(level,Math.random);
 assert.equal(G.evaluate(p.numbers,p.order.map((index,i)=>({index,op:i?p.ops[i-1]:null}))).total,p.target);
}
console.log('Arithmetic puzzles regression passed');
