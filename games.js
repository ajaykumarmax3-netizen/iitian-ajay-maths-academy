"use strict";
(()=>{
  const G=window.AcademyGames, $=id=>document.getElementById(id);
  if(!G)return;
  const storageKey="iitian-ajay-games-stats-v1";
  const fresh=()=>({computer:{X:0,O:0,draw:0},friend:{X:0,O:0,draw:0},"computer-4":{X:0,O:0,draw:0},"friend-4":{X:0,O:0,draw:0},"computer-5":{X:0,O:0,draw:0},"friend-5":{X:0,O:0,draw:0},puzzle:{solved:0,points:0}});
  const safeN=value=>Number.isSafeInteger(value)&&value>=0?Math.min(value,999999999):0;
  let stats=fresh();
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||"null");
    for(const [group,fields] of Object.entries(stats))for(const key of Object.keys(fields))fields[key]=safeN(saved?.[group]?.[key]);
  }catch{}
  function persist(){try{localStorage.setItem(storageKey,JSON.stringify(stats));}catch{}}
  function notice(el,message,tone=""){el.textContent=message;el.classList.toggle("is-success",tone==="success");el.classList.toggle("is-retry",tone==="retry");}
  const choices=[...document.querySelectorAll("[data-game]")],games=["tic-tac-toe","maths-puzzle","sudoku"];
  function showGame(id){
    if(!games.includes(id))id=games[0];
    for(const game of games)$(game).hidden=game!==id;
    for(const button of choices)button.setAttribute("aria-pressed",String(button.dataset.game===id));
  }
  for(const button of choices)button.addEventListener("click",()=>{
    showGame(button.dataset.game);
    try{history.replaceState(null,"","#"+button.dataset.game);}catch{}
  });
  window.addEventListener("hashchange",()=>showGame(location.hash.slice(1)));
  showGame(location.hash.slice(1));

  // Tic-Tac-Toe: preserve 3×3 statistics and separate each larger size/mode.
  const ticBoard=$("tic-board"), ticSize=$("tic-size");
  const ticMode=$("tic-mode"), ticDifficulty=$("tic-difficulty");
  let size=3,cells=[],board=Array(9).fill(""),turn="X",ending=null,aiTimer=null;
  const isComputer=()=>ticMode.value==="computer";
  const statKey=()=>ticMode.value+(size===3?"":"-"+size);
  function ticStats(){
    const s=stats[statKey()];
    $("tic-x-label").textContent=isComputer()?"You (X)":"Player X";
    $("tic-o-label").textContent=isComputer()?"Computer (O)":"Player O";
    $("tic-x").textContent=s.X;$("tic-o").textContent=s.O;$("tic-d").textContent=s.draw;
    $("tic-stats-scope").textContent=size+" × "+size+" • "+(isComputer()?"Computer":"Two players");
  }
  function makeCells(){
    ticBoard.replaceChildren();
    ticBoard.dataset.size=String(size);
    ticBoard.setAttribute("aria-label","Tic-Tac-Toe "+size+" by "+size+" board");
    cells=Array.from({length:size*size},(_,i)=>{
      const cell=document.createElement("button");
      cell.className="games-cell";cell.type="button";cell.dataset.cell=String(i);
      cell.addEventListener("click",()=>handleCell(i));
      ticBoard.append(cell);return cell;
    });
  }
  function renderTic(){
    const thinking=!ending&&isComputer()&&turn==="O";
    $("tic-turn").textContent=ending?(ending.winner==="draw"?"=":ending.winner):turn;
    for(const [i,cell] of cells.entries()){
      cell.textContent=board[i];cell.dataset.mark=board[i];
      cell.disabled=!!board[i]||!!ending||thinking;
      cell.classList.toggle("is-win",Boolean(ending?.line.includes(i)));
      cell.setAttribute("aria-label","Row "+(Math.floor(i/size)+1)+", column "+(i%size+1)+": "+(board[i]||"empty"));
    }
    if(ending){
      if(ending.winner==="draw")notice($("tic-status"),"Draw! Play another round.");
      else if(isComputer())notice($("tic-status"),ending.winner==="X"?"You win!":"Computer wins. Try another round.",ending.winner==="X"?"success":"retry");
      else notice($("tic-status"),"Player "+ending.winner+" wins!","success");
    }else notice($("tic-status"),isComputer()?(thinking?"Computer is thinking…":"Your turn — X."):"Player "+turn+"'s turn.");
    ticStats();
  }
  function playCell(index){
    if(ending||board[index]||index<0||index>=board.length)return;
    board[index]=turn;ending=G.result(board);
    if(ending){const key=statKey();stats[key][ending.winner]=safeN(stats[key][ending.winner]+1);persist();}
    else turn=turn==="X"?"O":"X";
    renderTic();
  }
  function newRound(){
    clearTimeout(aiTimer);aiTimer=null;
    size=Number(ticSize.value);if(!G.SIZES.includes(size))size=3;
    board=Array(size*size).fill("");turn="X";ending=null;
    if(cells.length!==board.length)makeCells();
    $("tic-description").textContent="Get "+size+" marks in a complete row, column or diagonal.";
    $("tic-difficulty-wrap").hidden=!isComputer();
    ticDifficulty.querySelector('option[value="hard"]').textContent=size===3?"Hard — optimal play":"Hard — strategic play";
    $("tic-rules").textContent="In computer mode you play X. In two-player mode, take turns on this device. "+(size===3?"Hard mode uses optimal play.":"Hard mode uses strategic lookahead.")+" Stats are saved separately for each board size and mode.";
    renderTic();
  }
  function handleCell(index){
    if(ending||board[index]||(isComputer()&&turn==="O"))return;
    playCell(index);
    if(!ending&&isComputer()&&turn==="O"){
      aiTimer=setTimeout(()=>{
        aiTimer=null;
        if(ending||turn!=="O"||!isComputer())return;
        const index=G.computerMove(board,ticDifficulty.value);
        if(index!==null)playCell(index);
      },220);
    }
  }
  $("tic-new").addEventListener("click",newRound);
  ticMode.addEventListener("change",newRound);
  ticSize.addEventListener("change",newRound);
  ticDifficulty.addEventListener("change",newRound);
  $("tic-clear").addEventListener("click",()=>{stats[statKey()]={X:0,O:0,draw:0};persist();ticStats();});
  newRound();

  // Target puzzle. Every generated challenge has a valid left-to-right solution.
  const levelSelect=$("puzzle-level");
  let puzzle,moves=[],pending=null,revealed=false,finished=false,startedAt=null,elapsed=0,tileButtons=[],opButtons=[];
  const formatTime=t=>Math.floor(t/60)+":"+String(t%60).padStart(2,"0");
  function refreshTime(){
    if(startedAt!==null&&!finished)elapsed=Math.max(0,Math.floor((Date.now()-startedAt)/1000));
    const value=formatTime(elapsed);
    if($("puzzle-time").textContent!==value)$("puzzle-time").textContent=value;
  }
  setInterval(refreshTime,250);
  function puzzleStats(){
    $("puzzle-solved").textContent=stats.puzzle.solved;
    $("puzzle-points").textContent=stats.puzzle.points;
    const config=G.LEVELS[levelSelect.value];
    $("puzzle-points-rule").textContent="Earn "+config.points+" points per "+levelSelect.value+" puzzle solved without revealing a solution.";
  }
  function renderPuzzle(){
    const {total,expression,used}=G.evaluate(puzzle.numbers,moves);
    $("puzzle-target").textContent=puzzle.target;
    $("puzzle-current").textContent=total===null?"—":total;
    $("puzzle-expression").textContent=expression?(expression+(pending?" "+pending+" …":" = "+total)):"Choose a number to begin.";
    for(const [i,b] of tileButtons.entries()){
      b.disabled=finished||used.has(i)||(moves.length>0&&!pending);
      b.classList.toggle("used",used.has(i));
      b.setAttribute("aria-label","Tile "+(i+1)+": "+puzzle.numbers[i]+(used.has(i)?", used":""));
    }
    for(const b of opButtons){
      b.disabled=finished||moves.length===0||moves.length===puzzle.numbers.length;
      b.setAttribute("aria-pressed",String(pending===b.dataset.op));
    }
    $("puzzle-undo").disabled=finished||(!moves.length&&!pending);
    $("puzzle-reset").disabled=finished||(!moves.length&&!pending);
    $("puzzle-reveal").disabled=finished||revealed;
    if(finished)notice($("puzzle-status"),revealed?"Target reached! Solution used — practice only.":"Correct! You reached the target. +"+G.LEVELS[puzzle.level].points+" points.","success");
    else if(moves.length===puzzle.numbers.length)notice($("puzzle-status"),"Not quite. Your result is "+total+". Undo a step or retry this puzzle.","retry");
    else if(!moves.length)notice($("puzzle-status"),"Choose your first number.");
    else if(pending)notice($("puzzle-status"),"Choose an unused number tile.");
    else notice($("puzzle-status"),"Choose an operation.");
    refreshTime();puzzleStats();
  }
  function settle(){
    if(moves.length!==puzzle.numbers.length)return;
    const {total}=G.evaluate(puzzle.numbers,moves);
    if(total!==puzzle.target)return;
    refreshTime();finished=true;
    if(!revealed){stats.puzzle.solved=safeN(stats.puzzle.solved+1);stats.puzzle.points=safeN(stats.puzzle.points+G.LEVELS[puzzle.level].points);persist();}
  }
  function selectTile(index){
    if(finished||moves.some(m=>m.index===index)||(moves.length>0&&!pending))return;
    if(startedAt===null)startedAt=Date.now();
    moves.push({index,op:moves.length?pending:null});pending=null;settle();renderPuzzle();
  }
  function selectOp(op){
    if(finished||!moves.length||moves.length>=puzzle.numbers.length||!G.LEVELS[puzzle.level].ops.includes(op))return;
    pending=op;renderPuzzle();
  }
  function makeButtons(){
    const tiles=$("puzzle-tiles"),ops=$("puzzle-ops");
    tiles.replaceChildren();ops.replaceChildren();
    tileButtons=puzzle.numbers.map((number,index)=>{
      const b=document.createElement("button");b.type="button";b.className="games-tile";b.textContent=number;
      b.addEventListener("click",event=>{selectTile(index);if(event.detail===0&&!finished)(opButtons.find(x=>!x.disabled)||$("puzzle-undo")).focus();});
      tiles.append(b);return b;
    });
    opButtons=G.LEVELS[puzzle.level].ops.map(op=>{
      const b=document.createElement("button");b.type="button";b.className="games-op";b.textContent=op;b.dataset.op=op;b.setAttribute("aria-label",({"+":"Add","−":"Subtract","×":"Multiply"})[op]);
      b.addEventListener("click",event=>{selectOp(op);if(event.detail===0)tileButtons.find(x=>!x.disabled)?.focus();});
      ops.append(b);return b;
    });
  }
  function newPuzzle(){
    puzzle=G.generatePuzzle(levelSelect.value);moves=[];pending=null;revealed=false;finished=false;startedAt=null;elapsed=0;
    $("puzzle-solution").hidden=true;$("puzzle-solution").textContent="";$("puzzle-help").open=false;
    makeButtons();renderPuzzle();
  }
  $("puzzle-undo").addEventListener("click",()=>{
    if(finished)return;
    if(pending)pending=null;else moves.pop();
    renderPuzzle();
  });
  $("puzzle-reset").addEventListener("click",()=>{if(finished)return;moves=[];pending=null;renderPuzzle();});
  $("puzzle-next").addEventListener("click",newPuzzle);
  levelSelect.addEventListener("change",newPuzzle);
  $("puzzle-clear").addEventListener("click",()=>{stats.puzzle={solved:0,points:0};persist();puzzleStats();});
  $("puzzle-reveal").addEventListener("click",()=>{
    if(finished||revealed)return;
    revealed=true;
    const solution=puzzle.order.map((index,i)=>({index,op:i?puzzle.ops[i-1]:null}));
    const evaluated=G.evaluate(puzzle.numbers,solution);
    $("puzzle-solution").textContent=evaluated.expression+" = "+evaluated.total+". This puzzle is now practice-only (no points).";
    $("puzzle-solution").hidden=false;renderPuzzle();
  });
  newPuzzle();
})();
