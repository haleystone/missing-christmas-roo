(() => {
  "use strict";
  const KEY = "christmas-roo-v1";
  const app = document.getElementById("app");
  const dialog = document.getElementById("modal");
  const modalContent = document.getElementById("modal-content");
  const toast = document.getElementById("toast");
  const fresh = () => ({started:false,room:"veranda",solved:[],evidence:[],items:[],rooms:[],hints:{},attempts:{},startedAt:null,finished:false});
  let state;
  try {
    const saved=JSON.parse(localStorage.getItem(KEY)||"null");
    state=saved && typeof saved==="object" ? {...fresh(),...saved} : fresh();
  } catch { state=fresh(); }
  // A completed older build can resume at the new scrapbook and final lock.
  if(state.solved.includes("final")&&!state.solved.includes("scrapbook")){state.solved=state.solved.filter(id=>id!=="final");state.finished=false;}
  let saveAvailable=true, toastTimer, previousFocus;
  const escape = value => String(value ?? "").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const e = escape;
  const roomById = id => GAME.rooms.find(r=>r.id===id);
  const solved = id => state.solved.includes(id);
  const requirementsMet = p => (p.requires||[]).every(solved);
  const access = room => (room.requires||[]).every(solved) && (!room.gate || state.rooms.includes(room.id));
  function save(){
    try { localStorage.setItem(KEY,JSON.stringify(state)); }
    catch {saveAvailable=false;}
  }
  function announce(message){
    toast.textContent=message; toast.classList.add("visible");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove("visible"),3400);
  }
  function addEvidence(id){
    if(!state.evidence.includes(id)){state.evidence.push(id);save();return true;}
    return false;
  }
  function showModal(html){
    if(!dialog.open)previousFocus=document.activeElement;
    modalContent.innerHTML='<button class="close-button" data-action="close" aria-label="Close dialog">×</button>'+html;
    if(!dialog.open)dialog.showModal();
    const target=modalContent.querySelector(".answer-input, .close-button");
    if(target)target.focus();
  }
  function closeModal(){if(dialog.open)dialog.close();}
  dialog.addEventListener("close",()=>{ if(previousFocus?.isConnected)previousFocus.focus(); });
  function makeTable(headers, rows, cls=""){
    return '<div class="table-wrap"><table class="'+cls+'"><thead><tr>'+headers.map(x=>'<th scope="col">'+e(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+e(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
  }
  function evidenceMarkup(id){
    const item=GAME.evidence[id];
    if(!item)return "";
    let extra="";
    if(item.kind==="grid"){
      extra='<div class="map-grid">'+makeTable(["","A","B","C","D","E","F"],item.grid.map((row,i)=>[i+1,...row]),"number-grid")+'</div><p class="muted">↑ NORTH</p>';
    }else if(item.kind==="table"){extra=makeTable(item.headers,item.rows);}
    return '<article class="paper '+(item.kind==="letter"?"letter":"")+'"><p class="eyebrow ink">Evidence</p><h2>'+e(item.title)+'</h2><p class="evidence-body">'+e(item.body)+'</p>'+extra+(item.foot?'<p class="stamp">'+e(item.foot)+'</p>':'')+'</article>';
  }
  function openEvidence(id,fromNotebook=false){
    const added=addEvidence(id);
    render();
    showModal(evidenceMarkup(id)+'<div class="modal-actions">'+(fromNotebook?'<button class="secondary" data-action="notebook">← Casebook</button>':'<span class="saved-indicator">✓ '+(added?'Added to casebook':'Already in your casebook')+'</span>')+'<button class="primary" data-action="close">Continue investigating</button></div>');
  }
  function notebook(){
    showModal('<div class="modal-head"><p class="eyebrow">Investigation</p><h2>Casebook</h2><p class="muted">Revisit every clue you have discovered. The original evidence is preserved here.</p></div>'+
      (state.evidence.length?'<div class="case-list">'+state.evidence.map(id=>'<button class="case-entry" data-action="evidence" data-id="'+e(id)+'"><span class="case-icon">✎</span><span><strong>'+e(GAME.evidence[id].title)+'</strong>'+(GAME.evidence[id].stamp?'<small>Case stamp attached</small>':'<small>Collected evidence</small>')+'</span><span>→</span></button>').join("")+'</div>':'<p class="empty-note">No evidence yet. Explore a room and inspect an object.</p>'));
  }
  function inventory(){
    showModal('<div class="modal-head"><p class="eyebrow">Equipment</p><h2>Inventory</h2></div>'+(state.items.length?'<div class="case-list">'+state.items.map(id=>'<div class="inventory-entry"><span class="inventory-emoji">'+e(GAME.items[id].icon)+'</span><div><strong>'+e(GAME.items[id].name)+'</strong><p>'+e(GAME.items[id].description)+'</p></div></div>').join("")+'</div>':'<p class="empty-note">Your inventory is empty.</p>'));
  }
  function unavailable(room){
    if(room.gate && !state.items.includes(room.gate)){
      showModal('<div class="modal-head"><p class="eyebrow">Locked location</p><h2>'+e(room.name)+'</h2><p>The door is locked. You need to find its key.</p></div><button class="primary" data-action="close">Keep searching</button>');
    } else if(room.gate && !state.rooms.includes(room.id)){
      showModal('<div class="modal-head"><p class="eyebrow">Locked location</p><h2>'+e(room.name)+'</h2><p>The brass key from your inventory appears to fit the lock.</p></div><button class="primary" data-action="unlock" data-id="'+e(room.id)+'">Use the brass key</button>');
    } else {
      showModal('<div class="modal-head"><p class="eyebrow">Unknown location</p><h2>'+e(room.name)+'</h2><p>You have not discovered the directions to this location yet.</p></div><button class="primary" data-action="close">Keep investigating</button>');
    }
  }
  function goRoom(id){
    const room=roomById(id);if(!room)return;
    if(!access(room)){unavailable(room);return;}
    state.room=id;save();closeModal();render();
  }
  function inspect(id){
    const room=roomById(state.room);
    const obj=room?.objects.find(o=>o.id===id);
    if(!obj)return;
    if(obj.action==="evidence")openEvidence(obj.evidence);
    if(obj.action==="puzzle")openPuzzle(obj.puzzle);
    if(obj.action==="notice")showModal('<div class="modal-head"><p class="eyebrow">Inspection</p><h2>'+e(obj.name)+'</h2><p>'+e(obj.text)+'</p></div><button class="primary" data-action="close">Continue</button>');
  }
  function puzzleExtra(p){
    if(p.dice){
      return '<div class="dice-grid">'+p.dice.map(d=>'<div class="die '+e(d.color)+'"><span>'+e(d.name)+'</span><strong>'+e(d.face)+'</strong><small>'+e(d.color)+'</small></div>').join("")+'</div>';
    }
    if(p.type==="photoMatch"){
      return '<div class="caption-slips"><p class="eyebrow">Loose caption slips</p>'+p.captions.map(c=>'<div class="caption-slip"><span class="caption-letter">'+e(c.id)+'</span><span>'+e(c.text)+'</span><span class="wax-number" title="Purple wax seal digit">'+e(c.digit)+'</span></div>').join("")+'</div>';
    }
    if(p.strategy){
      return makeTable(p.strategy.headers,[...p.strategy.rows,["AVAILABLE",...p.strategy.budget]],"strategy-table");
    }
    return "";
  }
  function hintMarkup(id,p){
    const n=state.hints[id]||0;
    return '<div class="hint-box" id="hint-box"><button class="secondary small" data-action="hint" data-id="'+e(id)+'" '+(n>=p.hints.length?'disabled':'')+'>'+(n?'Next hint':'Reveal a hint')+' ('+n+'/'+p.hints.length+')</button><div id="hint-content">'+p.hints.slice(0,n).map((h,i)=>'<p><strong>Hint '+(i+1)+'.</strong> '+e(h)+'</p>').join("")+'</div></div>';
  }
  function openPuzzle(id){
    const p=GAME.puzzles[id];if(!p)return;
    if(solved(id)){
      const rewards=p.rewards||{};
      showModal('<div class="modal-head"><p class="eyebrow solved-text">✓ Solved</p><h2>'+e(p.title)+'</h2><p>This puzzle has already been solved.</p></div>'+
        (rewards.evidence||[]).map(ev=>'<button class="case-entry" data-action="evidence" data-id="'+e(ev)+'"><strong>'+e(GAME.evidence[ev].title)+'</strong><span>→</span></button>').join("")+
        '<button class="primary" data-action="close">Continue</button>');
      return;
    }
    if(!requirementsMet(p)){
      showModal('<div class="modal-head"><p class="eyebrow">Not ready</p><h2>'+e(p.title)+'</h2><p>'+e(p.prompt)+'</p><p class="muted">You are missing information from another unsolved puzzle.</p></div><button class="secondary" data-action="notebook">Open casebook</button><button class="primary" data-action="close">Keep investigating</button>');
      return;
    }
    if((p.requiredEvidence||[]).some(ev=>!state.evidence.includes(ev))){
      showModal('<div class="modal-head"><p class="eyebrow">Not ready</p><h2>'+e(p.title)+'</h2><p>'+e(p.missingEvidenceMessage||"You are missing some of the evidence needed for this puzzle. Revisit the rooms and collect the clues.")+'</p></div><button class="secondary" data-action="notebook">Open casebook</button><button class="primary" data-action="close">Keep investigating</button>');
      return;
    }
    let input;
    if(p.type==="photoMatch"){
      const capOptions='<option value="">Choose a caption…</option>'+p.captions.map(c=>'<option value="'+e(c.id)+'">Slip '+e(c.id)+'</option>').join("");
      const rankOptions='<option value="">Choose order…</option>'+p.photos.map((_,i)=>'<option value="'+(i+1)+'">'+(i+1)+(i===0?" (earliest)":i===p.photos.length-1?" (latest)":"")+'</option>').join("");
      input='<div class="photo-grid">'+p.photos.map((photo,i)=>'<article class="photo-card"><img src="'+e(photo.src)+'" alt="'+e(photo.alt)+'" loading="lazy"><div class="photo-fields"><strong>Photograph '+(i+1)+'</strong><label>Matching caption<select name="caption'+i+'" required>'+capOptions+'</select></label><label>Chronological position<select name="rank'+i+'" required>'+rankOptions+'</select></label></div></article>').join("")+'</div><label class="input-label" for="answer">Five-digit keepsake combination</label><input id="answer" name="answer" class="answer-input" autocomplete="off" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" placeholder="00000" required>';
    }else if(p.type==="logic"){
      const opts=arr=>'<option value="">Select…</option>'+arr.map(x=>'<option>'+e(x)+'</option>').join("");
      input='<div class="logic-form">'+p.suspects.map((s,i)=>'<div class="logic-row"><strong>'+e(s)+'</strong><label>Location<select name="loc'+i+'" required>'+opts(p.locations)+'</select></label><label>Object<select name="obj'+i+'" required>'+opts(p.objects)+'</select></label></div>').join("")+'</div>';
    }else{
      input='<label class="input-label" for="answer">Combination ('+e(p.length)+' '+(p.type==="number"?"digits":"letters")+')</label><input id="answer" name="answer" class="answer-input" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="'+p.length+'" '+(p.type==="number"?'inputmode="numeric" pattern="[0-9]{'+p.length+'}"':'')+' placeholder="'+(p.type==="number"?"0".repeat(p.length):"—".repeat(p.length))+'" required>';
    }
    showModal('<div class="modal-head"><p class="eyebrow">Puzzle • '+String(Object.keys(GAME.puzzles).indexOf(id)+1).padStart(2,"0")+'</p><h2>'+e(p.title)+'</h2><p>'+e(p.prompt)+'</p></div>'+puzzleExtra(p)+'<form id="puzzle-form" data-id="'+e(id)+'">'+input+'<p id="feedback" class="feedback" role="status"></p><div class="modal-actions"><button type="button" class="secondary" data-action="notebook">Casebook</button><button class="primary" type="submit">Check answer</button></div></form>'+hintMarkup(id,p));
  }
  function reward(id,p){
    const rewards=p.rewards||{};
    state.solved.push(id);
    for(const ev of rewards.evidence||[])addEvidence(ev);
    for(const item of rewards.items||[])if(!state.items.includes(item))state.items.push(item);
    if(rewards.win)state.finished=true;
    save();render();
    if(rewards.win){closeModal();return;}
    showModal('<div class="modal-head"><p class="eyebrow solved-text">✓ Correct</p><h2>Unlocked!</h2><p>The investigation moves forward.</p></div>'+
      (rewards.evidence||[]).map(ev=>evidenceMarkup(ev)).join("")+
      (rewards.items||[]).map(item=>'<div class="reward"><span class="inventory-emoji">'+e(GAME.items[item].icon)+'</span><div><strong>'+e(GAME.items[item].name)+'</strong><p>'+e(GAME.items[item].description)+'</p></div></div>').join("")+
      '<div class="modal-actions"><span class="saved-indicator">✓ Rewards saved</span><button class="primary" data-action="close">Continue investigating</button></div>');
  }
  function checkAnswer(form){
    const id=form.dataset.id,p=GAME.puzzles[id];if(!p||solved(id)||!requirementsMet(p))return;
    const fd=new FormData(form);
    const correct=p.type==="photoMatch"?p.photos.every((photo,i)=>fd.get("caption"+i)===photo.caption&&fd.get("rank"+i)===String(photo.rank))&&String(fd.get("answer")||"").trim()===p.answer:p.type==="logic"?p.answer.every((row,i)=>fd.get("loc"+i)===row[0]&&fd.get("obj"+i)===row[1]):String(fd.get("answer")||"").trim().toUpperCase()===p.answer;
    state.attempts[id]=(state.attempts[id]||0)+1;
    save();
    if(correct)reward(id,p);
    else{document.getElementById("feedback").textContent="Not quite. Check your evidence and try again.";form.querySelector("input")?.select();}
  }
  function render(){
    if(!state.started){
      app.innerHTML='<section class="opening"><div class="opening-art"><div class="opening-art-caption">Christmas Eve · Australia</div></div><div class="opening-panel"><p class="eyebrow">An Australian Christmas mystery</p><h1>The Case of the<br>Missing <em>Christmas Roo</em></h1><p class="intro-text">'+GAME.opening.map(e).join('</p><p class="intro-text">')+'</p><button class="primary start-button" data-action="start">Begin investigation <span>→</span></button><p class="muted small-text">12 interconnected puzzles · Casebook and hints · Progress saved on this device</p></div></section>';
      return;
    }
    if(state.finished){
      const mins=Math.max(1,Math.round((Date.now()-(state.startedAt||Date.now()))/60000));
      app.innerHTML='<section class="ending"><div class="ending-art"><span>✦</span><div class="roo">🦘</div><span>✦</span></div><div class="ending-panel"><p class="eyebrow solved-text">Case closed · Merry Christmas</p><h1>Kevin has been found!</h1><p>Kevin wasn’t kidnapped. He has been hiding in the bush, guarding the presents and masterminding the most complicated Christmas escape room imaginable. Apparently, the real crime was the amount of effort put into this.</p><article class="paper letter"><h2>'+e(GAME.personal.recipient?("Dear "+GAME.personal.recipient+","):"Merry Christmas!")+'</h2><p>'+e(GAME.personal.ending)+'</p><p>From '+e(GAME.personal.sender)+'</p></article><p class="muted">Solved '+state.solved.length+' puzzles · '+mins+' min elapsed · '+Object.values(state.hints).reduce((a,b)=>a+b,0)+' hints used</p><div class="modal-actions"><button class="secondary" data-action="notebook">View casebook</button><button class="primary" data-action="reset">Play again</button></div></div></section>';
      return;
    }
    let room=roomById(state.room);
    if(!room||!access(room)){state.room="veranda";room=roomById("veranda");}
    const complete=state.solved.length,total=Object.keys(GAME.puzzles).length;
    const objButtons=room.objects.map((o,i)=>{
      const checked=o.action==="evidence"?state.evidence.includes(o.evidence):o.action==="puzzle"?solved(o.puzzle):false;
      return '<button class="object-entry '+(checked?"inspected":"")+'" data-action="inspect" data-id="'+e(o.id)+'"><span class="object-icon">'+e(o.icon)+'</span><span>'+e(o.name)+'</span><span class="object-status">'+(checked?'✓':'→')+'</span></button>';
    }).join("");
    const hotspots=room.objects.map((o,i)=>'<button class="hotspot '+((o.action==="puzzle"&&solved(o.puzzle))?"hotspot-done":"")+'" style="left:'+o.x+'%;top:'+o.y+'%" data-action="inspect" data-id="'+e(o.id)+'" aria-label="Inspect '+e(o.name)+'"><span>'+e(o.icon)+'</span><b>'+e(o.name)+'</b></button>').join("");
    app.innerHTML='<header class="topbar"><a class="brand" href="#" data-action="home"><span class="brand-icon">✦</span><span><strong>Missing Christmas Roo</strong><small>Christmas Eve, Australia</small></span></a><div class="progress"><span><strong>'+complete+'</strong> / '+total+' puzzles</span><div class="progress-track"><i style="width:'+complete/total*100+'%"></i></div></div><button class="secondary small" data-action="reset">Restart</button></header>'+
      '<div class="game-shell"><nav class="rooms" aria-label="Locations">'+GAME.rooms.map(r=>'<button class="room-tab '+(r.id===room.id?'selected':'')+'" data-action="room" data-id="'+e(r.id)+'" aria-current="'+(r.id===room.id?'page':'false')+'"><span aria-hidden="true">'+e(r.icon)+'</span><span>'+e(r.name)+'</span>'+(!access(r)?'<small>Locked</small>':'')+'</button>').join("")+'</nav>'+
      '<section class="room-heading"><div><p class="eyebrow">Location</p><h1>'+e(room.name)+'</h1><p>'+e(room.description)+'</p></div><div class="case-controls"><button class="secondary" data-action="inventory">Inventory <span class="count">'+state.items.length+'</span></button><button class="primary" data-action="notebook">Casebook <span class="count">'+state.evidence.length+'</span></button></div></section>'+
      '<div class="room-layout"><div class="scene-wrap"><div class="scene '+e(room.scene)+'" aria-label="'+e(room.name)+' room illustration">'+hotspots+'</div><div class="scene-caption">Inspect an object or select it from the investigation list.</div></div><aside class="object-panel"><h2>Investigate</h2><div class="object-list">'+objButtons+'</div><div class="inventory-strip"><h3>Collected items</h3>'+(state.items.length?state.items.map(i=>'<button class="inventory-chip" data-action="inventory">'+e(GAME.items[i].icon)+' '+e(GAME.items[i].name)+'</button>').join(""):'<p class="muted">Nothing collected yet.</p>')+'</div></aside></div>'+
      '<footer class="game-footer"><span><i class="save-dot"></i> '+(saveAvailable?'Progress saved on this device':'Browser storage unavailable')+'</span><button class="text-button" data-action="instructions">How to play</button></footer></div>';
  }
  function actions(event){
    const button=event.target.closest("[data-action]");if(!button)return;
    const act=button.dataset.action,id=button.dataset.id;
    if(act==="home"){event.preventDefault();return;}
    if(act==="start"){state.started=true;state.startedAt=Date.now();save();render();}
    if(act==="room")goRoom(id);
    if(act==="inspect")inspect(id);
    if(act==="close")closeModal();
    if(act==="notebook")notebook();
    if(act==="evidence")openEvidence(id,true);
    if(act==="inventory")inventory();
    if(act==="unlock"){
      const room=roomById(id);if(room&&state.items.includes(room.gate)){state.rooms.push(id);save();goRoom(id);}
    }
    if(act==="hint"){
      const p=GAME.puzzles[id];if(!p)return;
      state.hints[id]=Math.min(p.hints.length,(state.hints[id]||0)+1);save();
      const node=document.getElementById("hint-box");if(node)node.outerHTML=hintMarkup(id,p);
    }
    if(act==="reset")showModal('<div class="modal-head"><p class="eyebrow">Start over</p><h2>Reset investigation?</h2><p>This will remove all saved clues, answers and progress.</p></div><div class="modal-actions"><button class="secondary" data-action="close">Cancel</button><button class="primary danger" data-action="confirm-reset">Reset game</button></div>');
    if(act==="confirm-reset"){state=fresh();save();closeModal();render();}
    if(act==="instructions")showModal('<div class="modal-head"><h2>How to play</h2><p>Click the room tabs to explore. Inspect objects, collect evidence and check your casebook. Some locks need clues from other rooms. Use your inventory to enter locked locations. Hints are available inside each active puzzle. There is no forced countdown.</p></div><button class="primary" data-action="close">Continue</button>');
  }
  document.addEventListener("click",actions);
  document.addEventListener("submit",event=>{
    if(event.target.id==="puzzle-form"){event.preventDefault();checkAnswer(event.target);}
  });
  render();
})();
