/* Original, local-only game logic. No network or student account access. */
"use strict";
(function(root){
  const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function result(board){
    for(const cells of LINES){
      const mark=board[cells[0]];
      if(mark&&cells.every(i=>board[i]===mark))return {winner:mark,line:cells.slice()};
    }
    return board.every(Boolean)?{winner:"draw",line:[]} : null;
  }
  const free=board=>board.flatMap((v,i)=>v?[]:[i]);
  const choose=(values,rng)=>values[Math.min(values.length-1,Math.floor(rng()*values.length))];
  function minimax(board,mark,depth){
    const state=result(board);
    if(state)return state.winner==="O"?10-depth:state.winner==="X"?depth-10:0;
    let score=mark==="O"?-Infinity:Infinity;
    for(const i of free(board)){
      board[i]=mark;
      const s=minimax(board,mark==="O"?"X":"O",depth+1);
      board[i]="";
      score=mark==="O"?Math.max(score,s):Math.min(score,s);
    }
    return score;
  }
  function computerMove(board,difficulty,rng=Math.random){
    const empty=free(board);
    if(!empty.length||result(board))return null;
    if(difficulty==="easy")return choose(empty,rng);
    const work=board.slice();
    if(difficulty==="medium"){
      for(const mark of ["O","X"]){
        for(const i of empty){
          work[i]=mark; const won=result(work)?.winner===mark; work[i]="";
          if(won)return i;
        }
      }
      return choose(empty,rng);
    }
    let best=-Infinity, moves=[];
    for(const i of empty){
      work[i]="O";const score=minimax(work,"X",1);work[i]="";
      if(score>best){best=score;moves=[i];}else if(score===best)moves.push(i);
    }
    return choose(moves,rng);
  }
  const LEVELS=Object.freeze({
    easy:Object.freeze({count:3,max:9,ops:["+", "−"],points:10}),
    medium:Object.freeze({count:4,max:9,ops:["+","−","×"],points:20}),
    hard:Object.freeze({count:5,max:12,ops:["+","−","×"],points:30})
  });
  function apply(a,op,b){
    if(op==="+")return a+b;
    if(op==="−")return a-b;
    if(op==="×")return a*b;
    throw Error("Invalid operation");
  }
  function shuffled(values,rng){
    const a=values.slice();
    for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  }
  function generatePuzzle(level,rng=Math.random){
    const config=LEVELS[level]||LEVELS.easy;
    // A valid construction is retained as a solution; every generated target is reachable.
    for(let trial=0;trial<160;trial++){
      const numbers=Array.from({length:config.count},()=>1+Math.floor(rng()*config.max));
      const order=shuffled(numbers.map((_,i)=>i),rng);
      const ops=Array.from({length:config.count-1},()=>choose(config.ops,rng));
      if(level==="easy"&&!ops.includes("+"))continue;
      if(level!=="easy"&&!ops.includes("×"))continue;
      let target=numbers[order[0]];
      for(let j=1;j<order.length;j++)target=apply(target,ops[j-1],numbers[order[j]]);
      if(target>=2&&target<=(level==="hard"?500:120)&&!numbers.includes(target))
        return {level,numbers,target,order,ops};
    }
    // Deterministic fallback keeps even pathological random streams playable.
    const numbers=level==="hard"?[2,3,4,5,6]:level==="medium"?[2,3,4,5]:[2,3,4];
    const ops=level==="hard"?["+","×","−","+"]:level==="medium"?["+","×","−"]:["+","+"];
    const order=numbers.map((_,i)=>i);
    return {level,numbers,order,ops,target:order.slice(1).reduce((a,i,j)=>apply(a,ops[j],numbers[i]),numbers[0])};
  }
  function evaluate(numbers,moves){
    let total=null, expression="", used=new Set();
    for(const [i,move] of moves.entries()){
      if(!Number.isInteger(move.index)||move.index<0||move.index>=numbers.length||used.has(move.index))throw Error("Invalid tile");
      const n=numbers[move.index];used.add(move.index);
      if(i===0){if(move.op!==null)throw Error("Invalid first operation");total=n;expression=String(n);}
      else {total=apply(total,move.op,n);expression="("+expression+" "+move.op+" "+n+")";}
    }
    return {total,expression,used};
  }
  const api=Object.freeze({LINES,result,computerMove,LEVELS,apply,generatePuzzle,evaluate});
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.AcademyGames=api;
})(typeof globalThis!=="undefined"?globalThis:this);
