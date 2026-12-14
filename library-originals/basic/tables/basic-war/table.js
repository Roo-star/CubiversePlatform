(() => {
  const game = document.body.dataset.game;
  const output = document.getElementById('output');
  const board = document.getElementById('board');
  const actions = document.getElementById('actions');
  const status = document.getElementById('status');
  const transcript = document.getElementById('transcript');
  const scoreline = document.getElementById('scoreline');
  const names = {B:'Black', W:'White', R:'Red', G:'Green', O:'Orange', Y:'Yellow', P:'Purple', T:'Tan'};
  const pigment = {B:'#303745',W:'#f3efe1',R:'#db5361',G:'#48a88a',O:'#f1964e',Y:'#efd45c',P:'#986fc8',T:'#c7a271'};
  const suits = {S:'♠',H:'♥',D:'♦',C:'♣'};
  const words = {JACK:'J',QUEEN:'Q',KING:'K',ACE:'A'};
  const rouletteSelections = ['1–12','13–24','25–36','Column one','Column two','Column three','1–18','19–36','Even','Odd','Red','Black','0','00'];
  const redNumbers = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
  const escape = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const last = (text, rx) => [...text.matchAll(rx)].at(-1);
  let colorCount=6, positions=4, currentGuess='', selectedBet=47, selectedStake=5;
  let previousPrompt, previousText;
  const lastDice=[];
  if(game==='basic-craps'){
    const originalRandom=Math.random;
    Math.random=function(){const sample=originalRandom();lastDice.push(1+Math.floor(sample*6));if(lastDice.length>2)lastDice.shift();return sample;};
  }
  function btn(value,label,secondary=false,attr='') {
    return '<button type="button" data-answer="'+escape(value)+'" '+attr+' class="'+(secondary?'secondary':'')+'">'+escape(label)+'</button>';
  }
  function answer(value) {
    const input=output.querySelector('input');
    if(!input) return;
    input.value=String(value);
    input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:13,which:13,bubbles:true,cancelable:true}));
  }
  function card(from,caption) {
    const parts=from?.split('-')??[];
    const suit=parts.length===2?suits[parts[0]]:'';
    const rank=words[parts.at(-1)]||parts.at(-1)||'';
    return '<div class="hand"><div data-face class="card '+(!from?'back':suit==='♥'||suit==='♦'?'red':'')+'">'+(from?'<span class="corner">'+escape(rank)+'</span>'+escape(suit||rank):'')+'</div><div class="caption">'+escape(caption)+'</div></div>';
  }
  function die(n) {
    const cells=[[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]][n]||[];
    return '<div class="die" aria-label="'+escape(n)+'">'+cells.map(i=>'<i class="pip" style="grid-column:'+(((i-1)%3)+1)+';grid-row:'+Math.ceil(i/3)+'"></i>').join('')+'</div>';
  }
  function dots(code) {
    return '<div class="pegrow">'+Array.from(code,c=>'<i aria-label="'+escape(names[c]||'Open position')+'" class="peg" style="--peg:'+escape(pigment[c]||'#24203c')+'"></i>').join('')+'</div>';
  }
  function fallback(prompt,inputMode='text',minimum=1,maximum){
    const bounds=inputMode==='number'?' type="number" step="1" min="'+minimum+'"'+(maximum===undefined?'':' max="'+maximum+'"'):'';
    return '<form data-raw><label>'+escape(prompt)+' <input required name="value" aria-label="'+escape(prompt)+'" autocomplete="off"'+bounds+'></label> <button>Submit</button></form>';
  }
  function update() {
    const text=output.textContent;
    const active=output.querySelector('input');
    if(text===previousText&&active===previousPrompt) return;
    previousPrompt=active;previousText=text;
    const trimmed=text.trimEnd();
    const tail=trimmed.split('\n').filter(Boolean).at(-1)||'';
    transcript.textContent=text;
    let picture='', buttons='', message='', score='';
    if(game==='basic-war') {
      const pairs=[...text.matchAll(/YOU:\s*([SHDC]-[2-9AJQK]|[SHDC]-10)\s+COMPUTER:\s*([SHDC]-(?:10|[2-9AJQK]))/g)];
      const pair=pairs.at(-1);
      picture='<div class="cards">'+card(pair?.[1],'Your card')+card(pair?.[2],"Dealer’s card")+'</div>';
      const tallies=last(text,/YOU (?:HAVE|:)\s*(\d+).*?(?:COMPUTER HAS|COMPUTER:)\s*(\d+)/gi);
      score=pair?'Hand '+pairs.length+' of 26 · You '+(tallies?.[1]||0)+' · Dealer '+(tallies?.[2]||0):'A standard 52-card deck';
      message=pair?(text.slice(pair.index).includes('TIE.')?'Same rank · no point.':text.slice(pair.index).includes('YOU WIN.')?'Your card wins the hand.':'The dealer takes the point.'):'Flip two cards. The higher rank takes one point.';
      buttons=active?(pair?btn('YES','Next hand',false,'data-flip')+btn('NO','Finish',true):btn('NO','Deal the first hand',false,'data-start')):'';
    } else if(game==='basic-acey-ducey') {
      const pair=last(text,/HERE ARE YOUR NEXT TWO CARDS:\s*([0-9A-Z]+)\s+([0-9A-Z]+)/g);
      picture='<div class="cards">'+card(pair?.[1],'Low card')+card(null,'Next draw')+card(pair?.[2],'High card')+'</div>';
      const bank=last(text,/YOU NOW HAVE (\d+) DOLLARS/g);
      const prior=last(text,/HERE IS THE CARD WE DREW:\s*([0-9A-Z]+)\s*(YOU WIN!!!|SORRY, YOU LOSE)/g);
      score='Bank · '+(bank?.[1]||100)+' chips'+(prior?'  /  Last draw · '+prior[1]+'  '+(prior[2].startsWith('YOU')?'won':'lost'):'');
      message='Will the next rank fall strictly between the two cards?';
      const amount=Number(bank?.[1]||100);
      buttons=active?(/TRY AGAIN \(YES OR NO\)/.test(tail)?btn('YES','Play again')+btn('NO','Finish',true):btn(0,'Pass',true)+[1,5,10,25].filter(n=>n<=amount).map(n=>btn(n,'Bet '+n)).join('')+fallback('Custom stake','number',0,amount)):'';
    } else if(game==='basic-craps') {
      const seriesStart=text.lastIndexOf('I WILL NOW THROW THE DICE');
      const recent=seriesStart<0?'':text.slice(seriesStart);
      const rolls=[...recent.matchAll(/(?:^|\n)\s*(\d{1,2})\s+(?:IS THE POINT|-\s*(?:NATURAL|SNAKE EYES|CRAPS|NO POINT|A WINNER))/g)];
      const total=Number(rolls.at(-1)?.[1]||0);
      const visibleDice=total&&lastDice.length===2&&lastDice[0]+lastDice[1]===total?lastDice:total?[]:[5,2];
      const display='<div class="dice" aria-label="Two dice">'+visibleDice.map(die).join('')+'</div>'+(total?'<div class="caption">Total '+total+'</div>':'');
      picture=display;
      const point=last(recent,/(\d+) IS THE POINT/g);
      message=total?(recent.includes('YOU LOSE')?'The roll loses.':'The roll wins.'):'Roll two dice. A first-roll 7 or 11 wins.';
      score=rolls.length?'Last series · '+rolls.slice(-6).map(r=>r[1]).join(' / ')+(point&&recent.includes('IS THE POINT')?' · Point '+point[1]:''):'A 4, 5, 6, 8, 9 or 10 sets the point';
      buttons=active?(/PLAY AGAIN/.test(tail)?btn(5,'Next round')+btn(2,'Finish',true):[1,5,10,25].map(n=>btn(n,'Roll for '+n)).join('')+fallback('Custom stake','number')):'';
    } else if(game==='basic-mastermind') {
      const setup=n=>'<div class="pegboard">'+dots('BWRG')+dots('GOYP')+dots(n||'••••')+'</div>';
      const valid='BWRGOYPT'.slice(0,colorCount);
      const current=last(text,/MOVE #\s*(\d+)\s*GUESS/g);
      const result=last(text,/YOU HAVE (\d+) BLACKS AND (\d+) WHITES/g);
      const feedback=last(text,/MY GUESS IS:\s*([BWRGOYPT]+)|(?:^|\n)\s*([BWRGOYPT]{2,})\s*BLACKS, WHITES/g);
      const makePalette=()=>'<div class="palette">'+Array.from(valid,c=>'<button type="button" class="swatch" data-peg="'+c+'" aria-label="'+names[c]+'" title="'+names[c]+'" style="--peg:'+pigment[c]+';--letter:'+('WYOT'.includes(c)?'#201828':'#fff')+'">'+c+'</button>').join('')+'</div>';
      if(/NUMBER OF COLORS/.test(tail)){message='Choose the number of colors.';buttons=[4,5,6,7,8].map(n=>btn(n,n+' colors')).join('');picture=setup();}
      else if(/NUMBER OF POSITIONS/.test(tail)){message='Choose the length of the secret code.';buttons=[3,4].map(n=>btn(n,n+' positions')).join('');picture=setup();}
      else if(/NUMBER OF ROUNDS/.test(tail)){message='How many rounds would you like to play?';buttons=[1,2,3].map(n=>btn(n,n+' '+(n===1?'round':'rounds'))).join('');picture=setup();}
      else if(/GUESS\s*\?\s*$/.test(tail)){
        message='Choose a peg for each position, then check the code.';
        const history=[...text.matchAll(/MOVE #\s*\d+ GUESS\s*\?\s*([BWRGOYPT]+)[^\n]*\n\s*YOU HAVE (\d+) BLACKS AND (\d+) WHITES/g)].slice(-3);
        picture='<div class="pegboard">'+history.map(m=>'<div class="row">'+dots(m[1])+' <small>'+m[2]+' exact · '+m[3]+' misplaced</small></div>').join('')+dots(currentGuess.padEnd(positions,'•'))+'</div>';
        score='Guess '+(current?.[1]||1)+' of 10'+(result?' · Last result '+result[1]+' exact, '+result[2]+' misplaced':'');
        buttons=makePalette()+'<button type="button" class="secondary" data-undo>Undo peg</button><button data-submitguess '+(currentGuess.length===positions?'':'disabled')+'>Check code</button>';
      } else if(/HIT RETURN/.test(tail)){picture=setup();message='The roles switch. Think of a code for the computer.';buttons=btn('','My code is ready');}
      else if(/BLACKS, WHITES/.test(tail)){
        const guess=feedback?.[1]||feedback?.[2]||'';
        picture=dots(guess||'•'.repeat(positions));
        message='Score the computer’s guess against your secret code.';
        buttons='<form data-score><label>Exact <input name="exact" type="number" min="0" max="'+positions+'" value="0"></label> <label>Misplaced <input name="misplaced" type="number" min="0" max="'+positions+'" value="0"></label> <button>Score guess</button></form>';
      } else {picture=setup();message=active?'Continue the round.':'Round complete.';buttons=active?fallback(tail.replace(/\?$/,'').trim()||'Your response'):'';}
    } else if(game==='basic-roulette') {
      const spin=last(text,/(?:^|\n)\s*(00|0|[1-3]?\d)\s+(RED|BLACK|GREEN)/g);
      const zero = last(text,/SPINNING\s+(00|0)(?:\s*\n)/g);
      const landed=zero&&(!spin||zero.index>spin.index)?[zero[0],zero[1],'GREEN']:spin;
      const controls=active&&/NUMBER\s+\d+\s*\?\s*$/.test(tail);
      const grid=Array.from({length:36},(_,i)=>'<button type="button" data-number="'+(i+1)+'" '+(controls?'':'disabled')+' class="'+(redNumbers.has(i+1)?'scarlet':'')+'" aria-pressed="'+(selectedBet===i+1)+'">'+(i+1)+'</button>').join('');
      picture='<div class="ruletable"><div class="wheel"><span>'+escape(landed?.[1]||'00')+'</span></div><div class="boardnumbers">'+grid+'</div></div>';
      const totals=last(text,/TOTALS:\s*ME\s*YOU\s+[\d-]+\s+([\d-]+)/g);
      score=(landed?'Last pocket · '+landed[1]+' '+landed[2].toLowerCase():'American wheel')+' · '+(totals?.[1]||1000)+' chips';
      if(/INSTRUCTIONS/.test(tail)){message='Pick a pocket, a color or a group of numbers.';buttons=btn('NO','Take a seat');}
      else if(/HOW MANY BETS/.test(tail)){message='How many bets for this spin?';buttons=[1,2,3].map(n=>btn(n,n+' '+(n===1?'bet':'bets'))).join('')+'<form data-count><label>Other count <input name="count" type="number" min="1" max="50" required></label> <button>Set</button></form>';}
      else if(controls){message='Pick a number on the table or choose an outside bet.';buttons='<form data-bet><label>Bet <select name="kind">'+[...Array.from({length:36},(_,i)=>[i+1,''+(i+1)]),...rouletteSelections.map((n,i)=>[i+37,n])].map(([k,v])=>'<option value="'+k+'" '+(k===selectedBet?'selected':'')+'>'+escape(v)+'</option>').join('')+'</select></label> <label>Chips <input name="stake" type="number" min="5" max="500" value="'+selectedStake+'" required></label> <button>Place bet</button></form>';}
      else if(/AGAIN/.test(tail)){message=landed?'The wheel stopped on '+landed[1]+' '+landed[2].toLowerCase()+'.':'The spin is complete.';buttons=btn('YES','Next spin')+btn('NO','Finish',true);}
      else {message=active?'Complete the round.':'The table is closed.';buttons=active?fallback(tail.replace(/\?$/,'').trim()||'Your response'):'';}
    }
    if(!active){buttons='<button data-restart>Play again</button>'; if(!message)message='Game complete.';}
    board.innerHTML=picture;
    actions.innerHTML=buttons;
    status.textContent=message;
    scoreline.textContent=score;
    scoreline.hidden=!score;
  }
  function redraw(){previousText=null;update();}
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(button.hasAttribute('data-answer')){
      const prompt=(output.textContent||'').trimEnd().split('\n').at(-1);
      const v=button.dataset.answer;
      if(game==='basic-mastermind'&&/NUMBER OF COLORS/.test(prompt))colorCount=Number(v);
      if(game==='basic-mastermind'&&/NUMBER OF POSITIONS/.test(prompt))positions=Number(v);
      answer(v);
    } else if(button.hasAttribute('data-peg')){if(currentGuess.length<positions)currentGuess+=button.dataset.peg;redraw();}
    else if(button.hasAttribute('data-undo')){currentGuess=currentGuess.slice(0,-1);redraw();}
    else if(button.hasAttribute('data-submitguess')){const v=currentGuess;currentGuess='';answer(v);}
    else if(button.hasAttribute('data-number')){selectedBet=Number(button.dataset.number);redraw();}
    else if(button.hasAttribute('data-restart')) location.reload();
  });
  actions.addEventListener('submit',e=>{
    e.preventDefault();
    const values=new FormData(e.target);
    if(e.target.hasAttribute('data-score')){const a=Number(values.get('exact')),b=Number(values.get('misplaced'));if(a+b<=positions)answer(a+','+b);else status.textContent='Exact and misplaced pegs together cannot exceed the code length.';}
    else if(e.target.hasAttribute('data-bet')){selectedBet=Number(values.get('kind'));selectedStake=Number(values.get('stake'));answer(selectedBet+','+selectedStake);}
    else if(e.target.hasAttribute('data-count'))answer(values.get('count'));
    else answer(values.get('value'));
  });
  new MutationObserver(update).observe(output,{childList:true,subtree:true});
  update();
})();
