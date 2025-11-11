// NovaCalc — script.js (enhanced)
(function() {
  const displayEl = document.getElementById('result');
  const backBtn = document.getElementById('backBtn');
  const clearBtn = document.getElementById('clearBtn');
  const delBtn = document.getElementById('delBtn');
  const equalsBtn = document.getElementById('equals');
  const degToggleBtn = document.getElementById('degToggleBtn');
  const ansBtn = document.getElementById('ansBtn');
  const percBtn = document.getElementById('percBtn');
  const memEl = document.getElementById('memory-indicator');
  const mPlus = document.getElementById('mPlus');
  const mMinus = document.getElementById('mMinus');
  const mRecall = document.getElementById('mRecall');
  const mClear = document.getElementById('mClear');
  const historyList = document.getElementById('historyList');
  const copyBtn = document.getElementById('copyBtn');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const lpar = document.getElementById('lpar');
  const rpar = document.getElementById('rpar');
  const factBtn = document.getElementById('factBtn');
  const modBtn = document.getElementById('modBtn');
  const plusminus = document.getElementById('plusminus');
  const piBtn = document.getElementById('piBtn');
  const eBtn = document.getElementById('eBtn');

  let expr = '';
  let lastAnswer = null;
  const STORAGE_KEY = 'nova_calc_history_v1';
  const MEM_KEY = 'nova_calc_mem_v1';
  const THEME_KEY = 'nova_calc_theme_v1';

  let history = loadHistory(); // newest first
  let retrievalIndex = -1; // -1 means not currently retrieving older entries
  let memory = loadMemory();

  // attach button handlers (numbers/operators)
  document.querySelectorAll('.pad-right .op, .pad-right .row .btn.op').forEach(b => b.addEventListener('click', ()=> onInput(b.textContent)));
  document.querySelectorAll('.pad-left .sci').forEach(b => b.addEventListener('click', ()=> onSci(b)));

  document.getElementById('powBtn').addEventListener('click', ()=> onInput('^'));
  equalsBtn.addEventListener('click', evaluate);
  clearBtn.addEventListener('click', clearAll);
  delBtn.addEventListener('click', delChar);
  backBtn.addEventListener('click', onBack);
  ansBtn.addEventListener('click', insertAns);
  percBtn.addEventListener('click', ()=> onInput('/100'));

  // new controls
  mPlus.addEventListener('click', memAdd);
  mMinus.addEventListener('click', memSub);
  mRecall.addEventListener('click', memRecall);
  mClear.addEventListener('click', memClear);
  copyBtn.addEventListener('click', copyResult);
  clearHistoryBtn.addEventListener('click', clearHistory);
  themeToggleBtn.addEventListener('click', toggleThemeBtn);
  degToggleBtn.addEventListener('click', toggleDegBtn);
  factBtn.addEventListener('click', ()=> onInput('fact('));
  modBtn.addEventListener('click', ()=> onInput('%'));
  plusminus.addEventListener('click', toggleLastNumberSign);
  piBtn.addEventListener('click', ()=> onInput('pi'));
  eBtn.addEventListener('click', ()=> onInput('e'));

  // helpers
  function onInput(text){
    // if we were retrieving history, stop retrieval and reset
    retrievalIndex = -1;
    expr += text;
    refresh();
  }

  function onSci(btn){
    const token = btn.textContent.trim();
    retrievalIndex = -1;
    switch(token){
      case '√': expr += 'sqrt('; break;
      case 'x^y': expr += '^('; break;
      case 'π': expr += 'pi'; break;
      default: expr += token + '('; break;
    }
    refresh();
  }

  function insertAns(){
    if(lastAnswer === null) return showTemp('No ANS stored');
    expr += String(lastAnswer);
    refresh();
  }

  function delChar(){
    if(expr.length>0) expr = expr.slice(0,-1);
    refresh();
  }

  function clearAll(){ expr=''; retrievalIndex=-1; refresh(); }

  function refresh(){
    displayEl.textContent = expr || '0';
  }

  function showTemp(msg, tm=1600){
    memEl.textContent = msg;
    setTimeout(()=>{ if(memEl.textContent===msg) memEl.textContent=''; }, tm);
  }

  function evaluate(){
    // if user clicked back and is just viewing, allow evaluate of that display
    if(!expr && lastAnswer!==null) { displayEl.textContent = formatNumber(lastAnswer); return; }
    if(!expr) return;

    // Prepare expression for evaluation: '^' -> '**', keep % operator, ensure 'pi' 'e' and 'fact' are available
    let e = expr.replace(/\^/g, '**').trim();

    // Auto-close any unmatched opening parentheses so expressions like "sqrt(9" still run
    const openCount = (e.match(/\(/g) || []).length;
    const closeCount = (e.match(/\)/g) || []).length;
    if(openCount > closeCount){
      e += ')'.repeat(openCount - closeCount);
    }

    try{
  const deg = degToggleBtn.classList.contains('active');
      const helpers = makeHelpers(deg);

      // Build and evaluate
      const argNames = Object.keys(helpers);
      const argVals = Object.values(helpers);

      const fn = new Function(...argNames, 'with (Math) { return ' + e + '; }');
      const raw = fn(...argVals);
      if(typeof raw === 'number' && !isFinite(raw)) throw new Error('Non-finite result');
      const formatted = formatNumber(raw);
      displayEl.textContent = formatted;

      // store last answer and push to history
      lastAnswer = raw;
      pushHistory(raw);
      retrievalIndex = -1; // reset retrieval mode
    }catch(err){
      displayEl.textContent = 'Error';
      showTemp(err.message || 'Invalid');
    }
    expr = '';
  }

  function formatNumber(n){
    if(n===null || n===undefined) return '';
    if(Number.isInteger(n)) return String(n);
    return parseFloat(n.toFixed(10)).toString();
  }

  function makeHelpers(deg){
    function convIn(x){ return deg ? x * Math.PI / 180 : x; }
    function convOut(x){ return deg ? x * 180 / Math.PI : x; }

    // factorial (supports integer >=0)
    function fact(n){
      n = Math.floor(Number(n));
      if(n < 0) throw new Error('fact: negative');
      let r = 1;
      for(let i=2;i<=n;i++) r *= i;
      return r;
    }

    return {
      sin: (x)=> Math.sin(convIn(+x)),
      cos: (x)=> Math.cos(convIn(+x)),
      tan: (x)=> Math.tan(convIn(+x)),
      asin: (x)=> convOut(Math.asin(+x)),
      acos: (x)=> convOut(Math.acos(+x)),
      atan: (x)=> convOut(Math.atan(+x)),
      ln: (x)=> Math.log(+x),
      log: (x)=> Math.log(+x)/Math.LN10,
      sqrt: (x)=> Math.sqrt(+x),
      exp: (x)=> Math.exp(+x),
      abs: (x)=> Math.abs(+x),
      fact: fact,
      pi: Math.PI,
      e: Math.E
    };
  }

  // History utilities
  function loadHistory(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(!raw) return [];
      const arr = JSON.parse(raw);
      if(!Array.isArray(arr)) return [];
      return arr.slice(0,10);
    }catch(e){ return []; }
  }

  function saveHistory(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(history)); }

  function pushHistory(value){
    history.unshift(value);
    if(history.length>10) history.length = 10;
    saveHistory();
    renderHistory();
    showTemp('Saved to history');
  }

  function renderHistory(){
    historyList.innerHTML = '';
    history.forEach((h, idx) => {
      const li = document.createElement('li');
      li.textContent = formatNumber(h);
      li.title = `Click to recover #${idx+1}`;
      li.addEventListener('click', ()=>{
        lastAnswer = h;
        expr = '';
        displayEl.textContent = formatNumber(h);
        showTemp(`Recovered #${idx+1}`);
      });
      historyList.appendChild(li);
    });
  }

  function clearHistory(){
    history = [];
    saveHistory();
    renderHistory();
    showTemp('History cleared');
  }

  // Back behavior (recover older results one-by-one)
  function onBack(){
    if(history.length===0) return showTemp('No results stored');
    if(retrievalIndex < history.length - 1){
      retrievalIndex++;
      const val = history[retrievalIndex];
      displayEl.textContent = formatNumber(val);
      showTemp(`Recovered #${retrievalIndex+1}`);
      if(retrievalIndex === history.length - 1) {
        setTimeout(()=> showTemp('No more results stored'), 600);
      }
    } else {
      showTemp('No more results stored');
    }
    lastAnswer = history[retrievalIndex] ?? lastAnswer;
    expr = '';
  }

  // Memory utilities
  function loadMemory(){
    try{ return Number(localStorage.getItem(MEM_KEY)) || 0; }catch(e){return 0}
  }
  function saveMemory(){ localStorage.setItem(MEM_KEY, String(memory)); updateMemBadge(); }
  function updateMemBadge(){
    if(memory && Number(memory) !== 0){
      memEl.textContent = `M: ${formatNumber(memory)}`;
      memEl.classList.add('has-memory');
    } else {
      memEl.textContent = '';
      memEl.classList.remove('has-memory');
    }
  }
  function memAdd(){
    const cur = (lastAnswer !== null && lastAnswer !== undefined) ? lastAnswer : (Number(expr) || 0);
    memory = (Number(memory) || 0) + Number(cur || 0);
    saveMemory();
    showTemp('Added to memory');
  }
  function memSub(){
    const cur = (lastAnswer !== null && lastAnswer !== undefined) ? lastAnswer : (Number(expr) || 0);
    memory = (Number(memory) || 0) - Number(cur || 0);
    saveMemory();
    showTemp('Subtracted from memory');
  }
  function memRecall(){
    if(!memory) return showTemp('Memory empty');
    expr += String(memory);
    refresh();
  }
  function memClear(){ memory = 0; saveMemory(); showTemp('Memory cleared'); }

  // copy result
  async function copyResult(){
    try{
      const text = displayEl.textContent || '';
      if(navigator.clipboard && navigator.clipboard.writeText){
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      showTemp('Copied');
    }catch(e){ showTemp('Copy failed'); }
  }

  // theme toggle handler for button
  function toggleThemeBtn(){
    const active = themeToggleBtn.classList.toggle('active');
    themeToggleBtn.setAttribute('aria-pressed', String(active));
    if(active){ document.body.setAttribute('data-theme','light'); localStorage.setItem(THEME_KEY,'light'); }
    else { document.body.removeAttribute('data-theme'); localStorage.removeItem(THEME_KEY); }
  }

  // DEG/RAD toggle handler button
  function toggleDegBtn(){
    const active = degToggleBtn.classList.toggle('active');
    degToggleBtn.setAttribute('aria-pressed', String(active));
    showTemp(active ? 'DEG' : 'RAD');
  }

  // plus/minus toggle for last number
  function toggleLastNumberSign(){
    const m = expr.match(/(\d+\.?\d*|\([^()]*\))$/);
    if(!m) return;
    const token = m[0];
    const start = m.index;
    if(token.startsWith('(-') && token.endsWith(')')){
      // unwrap
      expr = expr.slice(0,start) + token.slice(2,-1);
    } else {
      expr = expr.slice(0,start) + '(-' + token + ')';
    }
    refresh();
  }

  // initial render
  renderHistory();
  updateMemBadge();
  const savedTheme = localStorage.getItem(THEME_KEY);
  if(savedTheme === 'light'){ themeToggleBtn.classList.add('active'); themeToggleBtn.setAttribute('aria-pressed','true'); document.body.setAttribute('data-theme','light'); }

  // keyboard support (numbers and basic ops)
  window.addEventListener('keydown', (e)=>{
    const k = e.key;
    if(/^[0-9.+\-*/()%]$/.test(k)) { onInput(k); e.preventDefault(); }
    if(k==='Enter') { evaluate(); e.preventDefault(); }
    if(k==='Backspace') delChar();
    if(k==='Escape') clearAll();
    // shortcuts
    if(k==='p') { onInput('pi'); e.preventDefault(); }
    if(k==='!') { onInput('fact('); e.preventDefault(); }
  });

  // add brief key highlight for matching button
  window.addEventListener('keydown', (e)=>{
    const k = e.key;
    // map some keys to button text
    const map = {Enter: '=', Backspace: '⌫', '%':'%', p: 'π', '!':'fact'};
    const targetText = map[k] ?? k;
    flashButtonByText(String(targetText));
  });

  function flashButtonByText(text){
    if(!text) return;
    const btns = Array.from(document.querySelectorAll('.btn'));
    // match by trimmed text or aria-label
    const match = btns.find(b => b.textContent.trim() === text || (b.getAttribute('aria-label') || '').toLowerCase() === text.toLowerCase());
    const el = match || document.querySelector(`#${text}`);
    if(el){
      el.classList.add('kbd-press');
      setTimeout(()=> el.classList.remove('kbd-press'), 120);
    }
  }

})();
