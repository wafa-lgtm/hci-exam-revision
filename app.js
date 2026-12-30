{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],M=$('#m');
const S=(()=>{try{return JSON.parse(localStorage.getItem('hci-rev')||'{}')}catch(e){return {}}})();
for(const k of ['ok','bad','read','best','les','box','sort'])S[k]??={};
const save=()=>{try{localStorage.setItem('hci-rev',JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const strip=s=>s.replace(/<[^>]*>/g,'');
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const hid=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return 'k'+h};
const L=id=>LECTURES.find(l=>l.id===id);
const top=()=>{scrollTo(0,0)};
const PIC={ /* 220 x 70 drawings, one per floor */
l1:'<rect x="112" y="12" width="66" height="44" rx="6"/><path d="M132 66h26M133 28v6M157 28v6M134 42c6 6 16 6 22 0"/><path class="y" d="M40 58V34a6 6 0 0 1 12 0V20a6 6 0 0 1 12 0v12a6 6 0 0 1 12 0v4a6 6 0 0 1 12 0v22Z"/>',
l2:'<path class="y" d="M30 50c-14-4-12-24 2-26 4-14 26-14 30-2 14 2 14 24 0 28Z"/><path d="M46 14v36M84 36q28-28 56 0-28 28-56 0Z"/><circle class="y" cx="112" cy="36" r="8"/><path d="M160 60V38a5 5 0 0 1 10 0V18a5 5 0 0 1 10 0v16a5 5 0 0 1 10 0v26Z"/>',
l3:'<path class="y" d="M14 36 60 8l46 28-46 28Z"/><path d="M60 8v56M114 36l46-28 46 28-46 28ZM160 8v56"/>',
l4:'<rect x="16" y="8" width="84" height="54" rx="6"/><path d="M16 22h84M26 34h30M26 46h44"/><rect class="y" x="122" y="12" width="70" height="22" rx="11"/><circle cx="132" cy="52" r="8"/><circle class="y" cx="132" cy="52" r="2"/><path d="M152 52h40"/>',
l5:'<path d="M110 8v54M88 62h44M50 18h120M50 18 32 46h36ZM170 18l-18 28h36Z"/><path class="y" d="M30 46h40a20 12 0 0 1-40 0ZM150 46h40a20 12 0 0 1-40 0Z"/>',
l6:'<circle cx="44" cy="22" r="11"/><path d="M24 62v-8a20 16 0 0 1 40 0v8M76 40h26"/><rect x="112" y="10" width="36" height="52" rx="6"/><path class="y" d="M168 10v18l-12 26a6 6 0 0 0 5 8h28a6 6 0 0 0 5-8l-12-26V10Z"/>'};
const pic=id=>`<svg class="d" viewBox="0 0 220 72" aria-hidden="true">${PIC[id]}</svg>`;

/* ---------- questions ---------- */
const teach='Topic from the course quiz';
const qz=QUIZ.map(([g,q,o,w,t])=>({k:hid(q),g,q,o,w,src:t?teach:''}));
const cr=DESIGN.map(([q,a,v,w,src])=>({k:hid('c'+q),g:'crit',q,o:[a,...NEAR[a]],w:`<b>${v==='V'?'Violated':'Respected'}.</b> ${w}`,src:src==='New'?'':src,v}));
const sortq=(list,g,all,w)=>list.map(([q,a])=>({k:hid(g+q),g,q,o:[a,...mix(all.filter(x=>x!==a)).slice(0,3)],w:w(a),src:''}));
const PH={Discover:'Discover opens: you collect information.',Define:'Define closes: you choose the right problem.',Develop:'Develop opens: you create possible solutions.',Deliver:'Deliver closes: you test, choose and release.'};
const ph=sortq(PHASE,'phase',Object.keys(PH),a=>PH[a]);
const ME={Interview:'Planned questions, answered by a person.',Observation:'You watch the behaviour, without asking.',Brainstorming:'Ideas from the team, not evidence about users.',Discussion:'Informal and open, often with several people.','Card sorting':'Users group and name the content.'};
const me=sortq(METHOD,'method',Object.keys(ME),a=>ME[a]);
const pr=sortq(PROB,'prob',PROBLEM_TYPES,a=>`Problem type: <b>${a}</b>.`);
const V={y:'Respected',p:'Partly respected',n:'Not respected'};
const ALL=[...qz,...cr,...ph,...me,...pr];
const pct=list=>Math.round(list.filter(x=>S.ok[x.k]).length/list.length*100);
const bar=p=>`<div class="bar" role="img" aria-label="${p}% done"><i style="width:${p}%"></i></div>`;

/* ---------- the TDs and their solutions: encrypted, opened with the code given in class ---------- */
let TD=null;const EXTRA={};
const un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function unlock(code){
  const D=await (await fetch('locked.json',{cache:'no-cache'})).json();let raw;
  if(code){const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(code.replace(/\s/g,'').toUpperCase()),'PBKDF2',false,['deriveBits']);
    raw=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:un(D.salt),iterations:D.iter,hash:'SHA-256'},m,256))}
  else{const s=localStorage.getItem('hci-key');if(!s)return false;raw=un(s)}
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  const x=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(D.iv)},key,un(D.data))));
  TD=x.td;
  const c5=x.DESIGN.map(([q,a,v,w,src])=>({k:hid('c'+q),g:'crit',q,o:[a,...NEAR[a]],w:`<b>${v==='V'?'Violated':'Respected'}.</b> ${w}`,src,v}));
  const s1=sortq(x.PROB,'prob',PROBLEM_TYPES,a=>`Problem type: <b>${a}</b>.`),s3=sortq(x.PHASE,'phase',Object.keys(PH),a=>PH[a]),m3=sortq(x.METHOD,'method',Object.keys(ME),a=>ME[a]);
  const V2=Object.values(V),s2=x.SCREENS.flatMap((s,i)=>x.CONCEPTS.map((c,j)=>({k:hid('s'+i+c),g:'td2',img:`screen${i+1}.webp`,q:`${s.n}: is <b>${c}</b> respected?`,o:[V[s.v[j]],...V2.filter(z=>z!==V[s.v[j]])],keep:1,w:s.w[j],src:'TD2'})));
  Object.assign(EXTRA,{td1:['TD1: which problem type?',s1,'The problems of the two TD1 screens.'],td2:['TD2: respected or not?',s2,'44 verdicts: 4 screens, 11 concepts.'],td3:['TD3: phases and methods',[...s3,...m3],'The activities and findings of TD3.'],td51:['TD5.1: which criterion?',c5,'The 15 decisions and the form.']});
  Object.assign(DR,EXTRA);ALL.push(...Object.values(EXTRA).flatMap(d=>d[1]));
  try{localStorage.setItem('hci-key',btoa(String.fromCharCode(...raw)))}catch(e){}
  return true}

/* quiz player; "sure?" before the correction: a confident mistake is remembered best */
function play(title,list,back){
  let i=0,right=0,combo=0;const missed=[];
  const next=()=>{
    if(i>=list.length)return done();
    const x=list[i],op=x.keep?Object.values(V):mix(x.o);
    M.innerHTML=`<div class="row"><a href="#${back}">← Stop</a><span class="mut">${title} · ${i+1} of ${list.length}${combo>2?` · ${combo} in a row`:''}</span></div>${bar(i/list.length*100)}<p></p>${x.img?`<img src="${x.img}" alt="Screens of the application to judge">`:''}
    <p class="q">${x.q}</p>${x.v?'<p class="mut">Which criterion does this concern?</p>':''}<div class="opts">${op.map(a=>`<button data-a="${esc(a)}">${a}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
    let pick=null;
    $$('.opts button').forEach(b=>b.onclick=()=>{pick=b;$$('.opts button').forEach(z=>z.classList.toggle('sel',z===b));
      $('#fb').innerHTML='<div class="row"><b>Are you sure?</b><button class="go" data-s="1">I am sure</button><button data-s="0">I am guessing</button></div>';
      $$('[data-s]').forEach(z=>z.onclick=()=>judge(+z.dataset.s))});
    const judge=sure=>{const ok=pick.dataset.a===x.o[0];
      $$('.opts button').forEach(z=>{z.disabled=true;z.classList.remove('sel');if(z.dataset.a===x.o[0])z.classList.add('y')});
      if(ok){right++;combo++;if(sure){S.ok[x.k]=1;if(S.bad[x.k]&&--S.bad[x.k]<1)delete S.bad[x.k]}else S.bad[x.k]??=1}else{combo=0;pick.classList.add('n');S.bad[x.k]=2;delete S.ok[x.k];missed.push(x)}
      save();i++;
      const h=ok?(sure?'Yes.':'Right, but you were guessing. It will come back once.'):(sure?'Careful: you were sure, and it is something else. This is the best moment to learn it.':'Not this one.');
      $('#fb').innerHTML=`<div class="fb ${ok?'y':'n'}"><b>${h}${ok?'':' The answer: '+x.o[0]+'.'}</b><p>${x.w}</p>${x.src?`<span class="src">${x.src}</span>`:''}</div><div class="row"><button class="go" id="nx">${i<list.length?'Next':'See my result'}</button></div>`;
      $('#nx').onclick=next;$('#nx').focus()};
    if(i)top()};
  const done=()=>{const p=Math.round(right/list.length*100);save();
    M.innerHTML=`<p class="score">${right}/${list.length}</p><p>${p>=80?'This part is solid. Come back tomorrow for a quick check.':p>=50?'Good base. Redo the missed ones now, while they are fresh.':'Play the lessons of this floor again, then retry. The second time is much easier.'}</p>
    <div class="row">${missed.length?'<button class="go" id="again">Redo the missed ones</button>':''}<a class="btn" href="#${back}">Back</a></div>${missed.length?'<h2>To review</h2><div class="grid">'+missed.map(x=>`<div class="card"><h3>${x.q}</h3><b>${x.o[0]}</b><p>${x.w}</p></div>`).join('')+'</div>':''}`;
    if(missed.length)$('#again').onclick=()=>play(title,mix(missed),back);top()};
  list.length?next():(M.innerHTML=`<h1>No mistakes waiting</h1><p>Questions you miss, or guess, wait for you here.</p><a class="btn go" href="#games">Play a game</a>`)}

/* ---------- small figures ---------- */
const VIZ={
hick:[`<h3>Try it: time to decide</h3><label>Number of options: <span id="a1"></span><input type="range" id="r1" min="1" max="32" value="7"></label><output id="o1"></output><p>T = b · log₂(n + 1), here with b = 0.2 s. Going from 1 to 7 options costs more than going from 25 to 32.</p>`,()=>live(['r1'],v=>{$('#a1').textContent=v[0];$('#o1').textContent=(.2*Math.log2(v[0]+1)).toFixed(2)+' s'})],
fitts:[`<h3>Try it: size and distance</h3><label>Width of the button: <span id="a1"></span> px<input type="range" id="r1" min="10" max="200" value="30"></label><label>Distance: <span id="a2"></span> px<input type="range" id="r2" min="100" max="900" value="600"></label><output id="o1"></output><p>Difficulty = log₂(2D / W). Lower is faster. Make the button wider and watch it fall.</p>`,()=>live(['r1','r2'],v=>{$('#a1').textContent=v[0];$('#a2').textContent=v[1];$('#o1').textContent='Difficulty: '+Math.log2(2*v[1]/v[0]).toFixed(1)})],
nielsen:[`<h3>Try it: how many users?</h3><label>Users: <span id="a1"></span><input type="range" id="r1" min="1" max="20" value="5"></label><output id="o1"></output><p>1 − (1 − 0.31)ⁿ. After 5 users the number grows very slowly.</p>`,()=>live(['r1'],v=>{$('#a1').textContent=v[0];$('#o1').textContent=Math.round((1-.69**v[0])*100)+'% of the problems found'})],
contrast:[`<h3>Try it: is the contrast enough?</h3><div class="row"><label>Text <input type="color" id="r1" value="#aaaaaa"></label><label>Background <input type="color" id="r2" value="#ffffff"></label></div><p id="sm" style="padding:14px;border-radius:8px;font-size:18px">Re-registration ends on 15 November</p><output id="o1"></output>`,()=>{const lum=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);const f=()=>{const a=$('#r1').value,b=$('#r2').value,x=lum(a),y=lum(b),r=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);$('#sm').style.color=a;$('#sm').style.background=b;$('#o1').textContent=(Math.floor(r*100)/100).toFixed(2)+' : 1, '+(r>=4.5?'readable':'not enough (4.5 needed)')};$('#r1').oninput=$('#r2').oninput=f;f()}],
sus:[`<h3>SUS calculator</h3><p>Put the 10 answers. It opens with an example.</p><div class="row" id="sl"></div><output id="o1"></output><p id="o2"></p>`,()=>{$('#sl').innerHTML=[5,2,4,1,4,2,5,2,4,3].map((v,i)=>`<label style="width:78px">Item ${i+1}<select id="su${i}">${[1,2,3,4,5].map(n=>`<option ${n===v?'selected':''}>${n}</option>`).join('')}</select></label>`).join('');const f=()=>{const [o,e]=sus($$('#sl select').map(x=>+x.value));$('#o1').textContent=((o+e)*2.5)+' / 100';$('#o2').textContent=`Odd items: ${o}. Even items: ${e}. (${o} + ${e}) × 2.5. Average: 68.`};$('#sl').onchange=f;f()}],
diamond:[`<h3>Tap a phase</h3><svg viewBox="0 0 640 150" role="img" aria-label="Two diamonds: Discover opens, Define closes, Develop opens, Deliver closes" style="width:100%"><g id="dg" stroke="var(--main)" stroke-width="2" fill="none"><path d="M10 75 160 10V140Z"/><path d="M160 10 310 75 160 140Z"/><path d="M330 75 480 10V140Z"/><path d="M480 10 630 75 480 140Z"/></g><g font-size="17" font-weight="700" fill="var(--ink)" text-anchor="middle"><text x="112" y="81">Discover</text><text x="212" y="81">Define</text><text x="432" y="81">Develop</text><text x="532" y="81">Deliver</text></g></svg><div class="dia" id="db"></div><p id="o1"></p>`,()=>{const D=[['Discover','Opens. You interview, observe, sort cards. No solution yet.'],['Define','Closes. Persona, priority matrix, journey map, and one sentence: the real problem.'],['Develop','Opens. You sketch, brainstorm and prototype many solutions.'],['Deliver','Closes. You test with users, keep the best solution and release it.']];tabs(D,0,i=>$$('#dg path').forEach((p,j)=>p.style.fill=i===j?'light-dark(#e3b9c6,#7a2f4a)':'none'))}],
matrix:[`<h3>Try it: which quadrant?</h3><label>Impact: <span id="a1"></span><input type="range" id="r1" min="1" max="5" value="5"></label><label>Effort: <span id="a2"></span><input type="range" id="r2" min="1" max="5" value="2"></label><output id="o1"></output><p>High impact = 4 or 5. Low effort = 1 or 2.</p>`,()=>live(['r1','r2'],v=>{$('#a1').textContent=v[0];$('#a2').textContent=v[1];$('#o1').textContent=quad(...v)})],
reality:[`<h3>From real to virtual</h3><div class="dia" id="db"></div><p id="o1"></p>`,()=>tabs([['Reality','Your room, with nothing added.'],['Augmented reality','Your room, with a virtual sofa on your phone. You only look.'],['Augmented virtuality','A virtual world that contains something real, like your real hands.'],['Virtual reality','A headset: your room has disappeared.']],1)]};
function live(ids,f){const g=()=>f(ids.map(i=>+$('#'+i).value));ids.forEach(i=>$('#'+i).oninput=g);g()}
function tabs(D,s,x){const f=i=>{$$('#db button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));$('#o1').textContent=D[i][1];x?.(i)};$('#db').innerHTML=D.map(d=>`<button>${d[0]}</button>`).join('');$$('#db button').forEach((b,i)=>b.onclick=()=>f(i));f(s)}
function sus(a){return [a.filter((_,i)=>!(i%2)).reduce((s,v)=>s+v-1,0),a.filter((_,i)=>i%2).reduce((s,v)=>s+5-v,0)]}
function quad(im,ef){return im>=4?(ef<=2?'Quick win':'Major project'):(ef<=2?'Fill-in':'Avoid / later')}

/* ---------- lesson: read, uncover, rebuild, remember ---------- */
const tbl=t=>`<div class="tw"><table><tr>${t[0].map(c=>`<th>${c}</th>`).join('')}</tr>${t.slice(1).map(r=>`<tr>${r.map((c,i)=>`<td>${i?c:`<b>${c}</b>`}</td>`).join('')}</tr>`).join('')}</table></div>`;
const hide=h=>`<button class="cov" aria-label="Hidden. Tap to check">${h}</button>`;
const flow=id=>FLOORS[id].rooms.flatMap(r=>r[2]);
function lesson(l,n){
  const s=l.ls[n],order=flow(l.id),pos=order.indexOf(n),room=FLOORS[l.id].rooms.find(r=>r[2].includes(n));
  const key=l.id+'-'+n,names=['Read','Uncover','Rebuild','Remember'];let st=0;
  const frame=(h,btn)=>{M.innerHTML=`<p><a href="#${l.id}">← ${FLOORS[l.id].name}</a> <span class="mut">· ${room[0]} · lesson ${pos+1} of ${order.length}</span></p><h1>${s.t}</h1><div class="steps">${names.map((x,i)=>`<span class="${i===st?'at':i<st?'past':''}">${x}</span>`).join('')}</div>${h}<div class="row">${st?'<button id="bk">Back</button>':''}<button class="go" id="nx">${btn}</button></div>`;
    $('#nx').onclick=()=>{st++;go()};if(st)$('#bk').onclick=()=>{st--;go()};top()};
  const go=()=>{
    if(st===0){frame(`<p class="w">${s.w}</p>${s.tb?tbl(s.tb):''}${s.k?`<ul>${s.k.map(k=>`<li>${k}</li>`).join('')}</ul>`:''}${s.viz?`<div class="viz">${VIZ[s.viz][0]}</div>`:''}${s.tip?`<div class="bx tip"><b class="h">Memory trick</b>${s.tip}</div>`:''}${s.err?`<div class="bx err"><b class="h">Common mistake</b>${s.err}</div>`:''}`,'I read it: hide the words');if(s.viz)VIZ[s.viz][1]()}
    else if(st===1){
      const k=(s.k||[]).map(x=>`<li>${/<b>/.test(x)?x.replace(/<b>(.*?)<\/b>/g,(_,b)=>hide(b)):x}</li>`).join('');
      const t=s.tb?tbl([s.tb[0],...s.tb.slice(1).map(r=>r.map((c,i)=>i?hide(c):c))]):'';
      const extra=!s.tb&&!/<b>/.test((s.k||[]).join(''))&&s.ex?`<p>${s.ex.replace(/([A-Za-zé-]{6,})/g,(m,_,i)=>i%3?m:hide(m))}</p>`:'';
      frame(`<p>Say the hidden words out loud, <b>then</b> tap to check. A wrong try still helps you remember.</p>${t}${k?`<ul>${k}</ul>`:''}${extra}<p class="mut" id="cnt" aria-live="polite"></p>`,'Next: rebuild it');
      const all=$$('.cov'),c=()=>$('#cnt').textContent=`${all.filter(b=>b.classList.contains('up')).length} of ${all.length} checked`;all.forEach(b=>b.onclick=()=>{b.classList.toggle('up');b.setAttribute('aria-label',b.classList.contains('up')?b.textContent:'Hidden. Tap to check');c()});c()}
    else if(st===2){s.ex?build():pairs()}
    else if(st===3){S.les[key]=1;const cd=DECK.find(c=>c.id==='l'+key);save();
      const nx=order[pos+1];
      M.innerHTML=`<p><a href="#${l.id}">← ${FLOORS[l.id].name}</a></p><h1>Without looking: ${s.t}</h1><div class="steps">${names.map((x,i)=>`<span class="${i===3?'at':'past'}">${x}</span>`).join('')}</div><p>Explain it in your own words, out loud, as if to a friend. Include <b>why</b> it matters.</p><div id="an"><button class="go" id="sh">Compare</button></div>`;
      $('#sh').onclick=()=>{$('#an').innerHTML=`<div class="bx ex">${s.ex||s.w}</div>${s.tip?`<div class="bx tip">${s.tip}</div>`:''}<p>How was it?</p><div class="row"><button data-r="0">I forgot</button><button data-r="1">Almost</button><button class="go" data-r="2">I had it</button></div>`;
        $$('[data-r]').forEach(b=>b.onclick=()=>{if(cd)rate(cd,+b.dataset.r);if(nx!==undefined)location.hash=l.id+'-'+(nx+1);else{S.read[l.id]=1;save();location.hash='quiz-'+l.id}})};top()}};
  /* rebuild the exam sentence */
  function build(){const w=strip(s.ex).split(' '),size=Math.max(2,Math.ceil(w.length/9)),ch=[];for(let i=0;i<w.length;i+=size)ch.push(w.slice(i,i+size).join(' '));
    if(ch.length>1&&ch.at(-1).split(' ').length===1&&size>2){const z=ch.pop();ch[ch.length-1]+=' '+z}
    frame(`<p>Rebuild the exam sentence. Tap the pieces in order.</p><div class="line" id="ln" aria-live="polite"></div><div class="chips">${mix(ch.map((c,i)=>[c,i])).map(c=>`<button class="chip" data-i="${c[1]}">${esc(c[0])}</button>`).join('')}</div><div id="ok"></div>`,'Next: remember it');
    let at=0;$$('.chip').forEach(b=>b.onclick=()=>{if(b.textContent===ch[at]){b.classList.add('y');b.disabled=true;$('#ln').append(b);at++;if(at===ch.length)$('#ok').innerHTML='<div class="fb y"><b>Complete.</b> Read it once out loud: this is a sentence you can write in the exam.</div>'}else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),350)}})}
  /* or match the two columns of the table */
  function pairs(){const src=s.tb?s.tb.slice(1).map(r=>[strip(r[0]),strip(r[1])]):(s.k||[]).map(k=>{const m=k.match(/<b>(.*?)<\/b>[:,]?\s*(.*)/);return m?[strip(m[1]),strip(m[2])]:null}).filter(x=>x&&x[1].length>3);
    const p=src.slice(0,8);if(p.length<2){st=3;return go()}
    frame(`<p>Put the pairs back together: tap one on the left, then its partner.</p><div class="match"><div>${mix(p).map(x=>`<button data-l="${esc(x[1])}">${esc(x[0])}</button>`).join('')}</div><div>${mix(p).map(x=>`<button data-v="${esc(x[1])}">${esc(x[1])}</button>`).join('')}</div></div><div id="ok"></div>`,'Next: remember it');
    matcher(p.length,()=>$('#ok').innerHTML='<p></p><div class="fb y"><b>All matched.</b></div>')}
  go()}
function matcher(n,end){let sel=null,left=n;$$('[data-l]').forEach(b=>b.onclick=()=>{sel=b;$$('[data-l]').forEach(z=>z.classList.toggle('sel',z===b))});
  $$('[data-v]').forEach(b=>b.onclick=()=>{if(!sel)return;if(sel.dataset.l===b.dataset.v){[sel,b].forEach(z=>{z.classList.remove('sel');z.classList.add('y');z.disabled=true});sel=null;if(!--left)end()}else{b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),350)}})}

/* ---------- memory cards: 5 boxes, short gaps because the exam is close ---------- */
const DECK=[...LECTURES.flatMap(l=>l.ls.map((s,i)=>({id:'l'+l.id+'-'+i,l:l.id,f:s.t,b:`<p>${s.ex||s.w}</p>${s.tip?`<div class="bx tip">${s.tip}</div>`:''}`}))),
 ...NUMBERS.map((x,i)=>({id:'n'+i,l:'num',f:'Which number: '+x[1]+'?',b:`<b style="font-size:42px">${x[0]}</b><p>${x[1]}</p>`})),
 ...PAIRS.map((x,i)=>({id:'p'+i,l:'pair',f:'How do you tell them apart? '+x[0],b:`<p><b>${x[0]}</b></p><p>${x[1]}</p>`})),
 ...WALK.map((x,i)=>({id:'w'+i,l:'l5',f:`Memory walk, stop ${i+1}: ${x[1]}. Which criterion, and which sub-criteria?`,b:`<p><b>${x[0]}</b></p><p>${x[2]}</p>`}))];
const GAP=[0,10,60*8,60*24,60*48,60*96]; /* minutes */
function rate(c,r){const o=S.box[c.id]?.[0]||0,b=r===2?Math.min(5,o+1):r===1?Math.max(1,o):1;S.box[c.id]=[b,Date.now()+(r?GAP[b]:1)*6e4];save()}
const due=()=>DECK.filter(c=>S.box[c.id]&&S.box[c.id][1]<=Date.now());

/* ---------- pages ---------- */
const TDS=[['td1','TD1','Introduction and history','Interface problems and adaptation situations','l1','Tuto1'],['td2','TD2','Ergonomics theories','Four screens to judge','l2','Tuto2'],['td3','TD3','Design of HCI','Double Diamond, Discover and Define','l3','Tuto3'],['td4','TD4','Interfaces and mock-ups','WIMP, mock-ups, interaction','l4','Tuto4'],['td51','TD5.1','Bastien and Scapin','Ergonomic inspection','l5','Tuto5_1'],['td52','TD5.2','User tests','Every method on one screen','l6','Tuto5_2']];const BASE='https://yousra1991.github.io/Course_materials_yousra_izountar/';
const lp=l=>Math.round(l.ls.filter((_,i)=>S.les[l.id+'-'+i]).length/l.ls.length*100);
const P={
home(){const d=due().length,bad=Object.keys(S.bad).length;
  let nx;for(const l of LECTURES){const n=flow(l.id).find(i=>!S.les[l.id+'-'+i]);if(n!==undefined){nx=[l,n];break}}
  M.innerHTML=`<div class="top"><div><h1>One house, six floors, the whole module</h1><p>Every idea lives in a room. When you look for it in the exam, walk back to its room.</p><div class="row">${nx?`<a class="btn go" href="#${nx[0].id}-${nx[1]+1}">${Object.keys(S.les).length?'Continue':'Start'}: ${nx[0].ls[nx[1]].t}</a>`:'<a class="btn go" href="#exam">Go to the mock exams</a>'}</div>
  <p>${d?`<a href="#cards"><b>${d} card${d>1?'s are':' is'} ready</b></a> to review now.`:'No card to review right now.'} ${bad?`<a href="#quiz-mistakes">${bad} question${bad>1?'s':''}</a> to see again.`:''}</p></div>
  <div class="house"><svg class="roof" viewBox="0 0 600 64" preserveAspectRatio="none" aria-hidden="true"><path fill="#5b2238" d="M300 0 600 64H0Z"/></svg>${[...LECTURES].reverse().map(l=>{const f=FLOORS[l.id];return `<a class="floor" style="--c:${l.c}" href="#${l.id}"><span class="f">${l.n}</span><span><b>${f.name}</b><small>${l.t}. ${f.idea}.</small><span class="lit" style="display:block"><i style="width:${lp(l)}%"></i></span></span>${pic(l.id)}</a>`}).join('')}</div></div>
  <h2>The story of the house</h2><p style="font-size:19px">You <b>meet</b> the machine at the door (1). You learn what the <b>body</b> can do (2). You find the <b>real problem</b> (3). You <b>draw</b> the interface (4). You <b>judge</b> it (5). You <b>test</b> it with people (6). Meet, body, problem, draw, judge, test.</p>
  <h2>Why it works like this</h2><div class="grid">${[['Uncover before you check','Pulling an answer out of your memory fixes it better than reading it again.'],['Cards that come back later','A card you know waits longer. A card you forget comes back soon.'],['Rooms and boxes','Groups of a few items are easier to hold than one long list.'],['A house and a walk','Places and strange pictures are easier to find again than words.'],['Mixed questions','Mixing close topics trains you to choose, which is what the exam asks.'],['"Are you sure?"','A mistake you were sure about is the one you remember best once corrected.']].map(x=>`<div class="card"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div>
  <p class="mut" style="margin-top:28px">Student revision notes, not an official site. Based on the HCI course of Prof. Izountar Yousra (University of Algiers 1), partly adapted from Stéphanie Jean-Daubias (LIRIS, Lyon 1). The Java labs are not covered.</p>`},
floor(l){const f=FLOORS[l.id];M.innerHTML=`<div class="band" style="--c:${l.c}"><div><p><a href="#home">← The house</a> · Floor ${l.n}</p><h1>${f.name}</h1><p>${f.see} This floor is <b>${l.t}</b>: ${l.ls.length} ideas in ${f.rooms.length} rooms.</p></div>${pic(l.id)}</div>${l.note?`<div class="bx tip">${l.note}</div>`:''}
  <div class="grid" style="--c:${l.c}">${f.rooms.map((r,i)=>`<section class="room"><h2 style="margin:0;font-size:23px">${r[0]}</h2><p>${r[1]}, ${r[2].length} idea${r[2].length>1?'s':''}</p>${r[2].map(n=>{const d=S.les[l.id+'-'+n];return `<a class="${d?'done':''}" href="#${l.id}-${n+1}"><i>${d?'✓':''}</i>${l.ls[n].t}</a>`}).join('')}</section>`).join('')}</div>
  <h2>Leave this floor</h2><div class="row"><a class="btn go" href="#quiz-${l.id}">Quiz of the floor</a>${l.id==='l5'?'<a class="btn" href="#walk">Memory walk: the 8 criteria</a>':''}<a class="btn" href="#td">Its TD</a><a class="btn" href="#rooms-${l.id}">Which room was it?</a><a class="btn" href="${BASE}lectures/HCI/${l.src}">Teacher's slides</a></div>`},
games(){const c=(h,t,d,p)=>`<a class="card" href="#${h}"><h3>${t}</h3><p>${d}</p>${p===undefined?'':bar(p)}</a>`;
  M.innerHTML=`<h1>Games</h1><p>Short rounds. Two minutes each is enough, but do several different ones.</p><h2>Memorise</h2><div class="grid">${c('walk','Memory walk','The 8 criteria as 8 strange pictures, in order.')}${c('cards','Memory cards',DECK.length+' cards that come back at the right time.')}${c('pairs','Confusing pairs','Miller or Hick? Prompting or feedback?')}</div>
  <h2>Sort into boxes</h2><div class="grid">${SORTS.map((s,i)=>c('sort-'+i,s[0],`Floor ${L(s[1]).n} · ${Object.keys(s[2]).length} boxes`,S.sort[i]||0)).join('')}</div>
  <h2>Decide</h2><div class="grid">${Object.entries(DR).map(([k,d])=>c('drill-'+k,d[0],d[2],pct(d[1]))).join('')}</div>
  <h2>Quizzes</h2><div class="grid">${LECTURES.map(l=>c('quiz-'+l.id,l.n+'. '+l.t,qz.filter(q=>q.g===l.id).length+' questions',pct(qz.filter(q=>q.g===l.id)))).join('')}${c('quiz-mix','Mix of everything','20 questions from the whole house')}${c('quiz-mistakes','My mistakes',Object.keys(S.bad).length+' waiting')}</div>`},
walk(){M.innerHTML=`<p><a href="#games">← Games</a></p><h1>Memory walk: the 8 criteria</h1><p>Imagine your own way from the gate of the faculty to your classroom. Put one picture at each corner. The stranger you imagine it, the better it stays.</p><div class="walk" tabindex="0">${WALK.map((w,i)=>`<section class="stop"><svg class="d" viewBox="0 0 120 100" aria-hidden="true">${w[3]}</svg><p>Stop ${i+1}: ${w[1]}</p><h3>${w[0]}</h3><p>${w[2]}</p></section>`).join('')}</div>
  <h2>Now without looking</h2><p>Tap the criteria in the order of the walk.</p><div class="line" id="ln"></div><div class="chips">${mix(WALK.map((w,i)=>[w[0],i])).map(w=>`<button class="chip" data-i="${w[1]}">${w[0]}</button>`).join('')}</div><div id="ok" aria-live="polite"></div>`;
  let at=0,er=0;$$('.chip').forEach(b=>b.onclick=()=>{if(+b.dataset.i===at){b.classList.add('y');b.disabled=true;$('#ln').append(b);if(++at===8)$('#ok').innerHTML=`<div class="fb y"><b>${er?`Done, with ${er} wrong turn${er>1?'s':''}. Walk again.`:'Perfect walk.'}</b> Next level: say the sub-criteria at each stop.</div><div class="row"><a class="btn go" href="#sort-1">Sort the sub-criteria</a></div>`}else{er++;b.classList.add('shake');$('#ok').innerHTML=`<p>What do you see at stop ${at+1}? <b>${WALK[at][1]}</b>.</p>`;setTimeout(()=>b.classList.remove('shake'),350)}})},
pairs(){M.innerHTML=`<p><a href="#games">← Games</a></p><h1>Confusing pairs</h1><p>Match each pair with the question that separates it.</p><div class="match"><div>${mix(PAIRS).map(x=>`<button data-l="${esc(x[1])}">${esc(x[0])}</button>`).join('')}</div><div>${mix(PAIRS).map(x=>`<button data-v="${esc(x[1])}">${esc(x[1])}</button>`).join('')}</div></div><div id="ok"></div>`;matcher(PAIRS.length,()=>$('#ok').innerHTML='<p></p><div class="fb y"><b>All separated.</b> Those are the traps of this module.</div>')},
cards(){const fresh=()=>DECK.filter(c=>!S.box[c.id]);
  const home=()=>{const d=due(),n=[1,2,3,4,5].map(b=>DECK.filter(c=>S.box[c.id]?.[0]===b).length);M.innerHTML=`<h1>Memory cards</h1><p>Answer out loud, turn the card, be honest. Cards you know climb to the next box and wait longer: 10 minutes, 8 hours, 1 day, 2 days, 4 days.</p><div class="pile">${n.map((x,i)=>`<div><b>${x}</b>Box ${i+1}</div>`).join('')}</div><div class="row">${d.length?`<button class="go" id="d">Review ${d.length} now</button>`:''}<button ${d.length?'':'class="go"'} id="f">Learn 10 new cards</button><button id="u">Only the numbers</button></div><p class="mut">${fresh().length} cards not seen yet.</p>`;
    if(d.length)$('#d').onclick=()=>run(mix(d).slice(0,30));$('#f').onclick=()=>run(fresh().slice(0,10));$('#u').onclick=()=>run(mix(DECK.filter(c=>c.l==='num')))};
  const run=q=>{q=[...q];const tot=q.length;if(!tot)return home();const f=()=>{if(!q.length){home();return}const c=q[0];M.innerHTML=`<div class="row"><button id="x">Stop</button><span class="mut">${q.length} left</span></div><button class="flip" id="c"><span>${esc(c.f)}</span></button><p class="mut" style="margin-top:12px">Say it first, then tap the card.</p>`;$('#x').onclick=home;
    $('#c').onclick=()=>{M.innerHTML=`<div class="row"><button id="x">Stop</button><span class="mut">${esc(c.f)}</span></div><div class="flip back" id="c">${c.b}</div><div class="row"><button data-r="0">I forgot</button><button data-r="1">Almost</button><button class="go" data-r="2">I had it</button></div>`;$('#x').onclick=home;$$('[data-r]').forEach(b=>b.onclick=()=>{const r=+b.dataset.r;rate(c,r);q.shift();if(!r)q.splice(Math.min(3,q.length),0,c);f()});$('[data-r="2"]').focus()};top()};f()};
  home()},
td(){
  if(TD){M.innerHTML=`<h1>The TDs</h1><p>One exercise at a time. Write something first, even a bad answer, then uncover the solution line by line.</p><div class="grid">${TDS.map(t=>`<a class="card" style="border-color:${L(t[4]).c}" href="#${t[0]}"><h2 style="margin:0">${t[1]}</h2><h3>${t[2]}</h3><p>${t[3]}</p><small>${t[0]==='td52'?'Suggested answers: the teacher gave no solution':'With the teacher\'s solutions'}</small></a>`).join('')}</div><h2>Train on the same exercises</h2><div class="grid">${Object.entries(EXTRA).map(([k,d])=>`<a class="card" href="#drill-${k}"><h3>${d[0]}</h3><p>${d[2]}</p>${bar(pct(d[1]))}</a>`).join('')}</div><p class="mut" style="margin-top:24px"><button id="lk">Lock again on this device</button></p>`;
    $('#lk').onclick=()=>{try{localStorage.removeItem('hci-key')}catch(e){}location.hash='td';location.reload()};return}
  M.innerHTML=`<h1>The TDs</h1><p>The TDs and the teacher's solutions open with the code given in class. You type it once: this browser remembers it.</p><form id="uf" class="card" style="max-width:520px"><label for="cd"><b>Code</b></label><input type="text" id="cd" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="go">Open the TDs</button><p id="um" aria-live="polite"></p></form><h2>No code?</h2><p>The exercises are on the teacher's site. Train first with the game beside each one.</p><div class="grid">${TDS.map((t,i)=>`<section class="card" style="border-color:${L(t[4]).c}"><h3>${t[1]}: ${t[2]}</h3><div class="row"><a class="btn" href="${BASE}Tutos/HCI/${t[5]}.html">Exercises</a><a class="btn" href="#${['drill-prob','sort-0','drill-phase','sort-7','drill-crit','sort-11'][i]}">Train</a></div></section>`).join('')}</div>`;
  $('#uf').onsubmit=async e=>{e.preventDefault();const v=$('#cd').value;if(!v.trim())return;$('#um').textContent='Opening…';try{await unlock(v);route()}catch(x){$('#um').textContent=x.name==='OperationError'?'This code does not work. Check each letter.':'The TDs could not be loaded. Check your connection and try again.'}}},
tdp(t){M.innerHTML=`<p><a href="#td">← All TDs</a> · <a href="#${t[4]}">Its floor</a></p><h1>${t[1]}: ${t[2]}</h1>${t[0]==='td52'?'<div class="bx tip">The teacher\'s page has no solution for this TD. The answers here are suggestions: compare them with your class notes.</div>':''}<iframe id="f" title="${t[1]} exercises and solutions"></iframe>`;$('#f').srcdoc=TD[t[0]]},
sheet(){M.innerHTML=`<h1>The night before</h1><p>Walk through the house once. Say each hidden sentence, tap to check, then sleep: sleep is part of the revision.</p>
  <h2>The numbers</h2>${tbl([['Number','What'],...NUMBERS.map(n=>[hide(n[0]),n[1]])])}
  <h2>The formulas</h2>${tbl([['Name','Formula'],...[['Hick','T = b · log₂(n + 1)'],['Fitts','T = a + b · log₂(2D / W)'],['SUS','(sum of odd − 1, and of 5 − even) × 2.5'],['Nielsen','1 − (1 − L)ⁿ, L = 31%'],['Contrast','(L1 + 0.05) / (L2 + 0.05)']].map(x=>[x[0],hide(x[1])])])}
  <h2>Pairs people confuse</h2>${tbl([['Pair','How to decide'],...PAIRS.map(x=>[x[0],hide(x[1])])])}
  ${LECTURES.map(l=>`<h2>Floor ${l.n}: ${FLOORS[l.id].name}</h2>${l.ls.filter(s=>s.ex).map(s=>`<h3>${s.t}</h3><p>${hide(s.ex)}</p>${s.tip?`<p class="bx tip">${s.tip}</p>`:''}`).join('')}`).join('')}`;
  $$('.cov').forEach(b=>b.onclick=()=>b.classList.toggle('up'))}};
function sortGame(i,data,back){const [title,,box]=data||SORTS[i],names=Object.keys(box);let q=mix(names.flatMap(n=>box[n].map(x=>[x,n]))),tot=q.length,er=0;
  M.innerHTML=`<p><a href="#${back||'games'}">← Back</a></p><h1>${title}</h1><p>Tap the box where it belongs.</p><div class="now" id="it" aria-live="polite"></div><div class="boxes">${names.map(n=>`<button data-n="${esc(n)}"><b>${n}</b></button>`).join('')}</div><div id="ok"></div>`;
  const f=()=>{if(q.length)$('#it').textContent=q[0][0];else{const p=Math.max(0,Math.round((tot-er)/tot*100));if(i!==null){S.sort[i]=Math.max(S.sort[i]||0,p);save()}$('#it').textContent=er?`Sorted, with ${er} mistake${er>1?'s':''}`:'Sorted with no mistake';$('#ok').innerHTML=`<p style="margin-top:16px">Look at the boxes for ten seconds, close your eyes, and count how many items each one holds.</p><div class="row"><button id="ag">Again</button><a class="btn go" href="#${back||'games'}">Another game</a></div>`;$('#ag').onclick=()=>sortGame(i,data,back)}};
  $$('.boxes button').forEach(b=>b.onclick=()=>{if(!q.length)return;if(b.dataset.n===q[0][1]){const s=document.createElement('span');s.textContent=q.shift()[0];b.append(s)}else{er++;b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),350);q.push(q.shift())}f()});f()}

/* ---------- mock exams: answers are corrected only at the end ---------- */
const N=v=>+String(v).replace(',','.').replace(/[^\d.-]/g,'');
const rnd=(a,b)=>a+(Math.random()*(b-a+1)|0);
const X={ /* builders of items: type, pts */
 mcq:(x,p)=>({ty:'mcq',p,q:x.q+(x.v?' <span class="mut">Which criterion?</span>':''),op:mix(x.o),a:x.o[0],w:x.w,k:x.k}),
 tf:(x,p)=>({ty:'tf',p,q:x[0],a:x[1],w:x[2]}),
 write:(q,m,c,p)=>({ty:'write',p,q,m,c}),
 num:(q,a,w,p)=>({ty:'num',p,q,a,w})};
function cloze(p){const pool=LECTURES.flatMap(l=>l.ls.filter(s=>s.ex&&!/^"/.test(s.ex)).map(s=>s.ex));return x=>{const words=[...new Set(x.match(/[A-Za-zé-]{6,}/g))].filter(w=>!/^(system|should|between|through|without|because|before|cannot|several|therefore)$/i.test(w));const h=mix(words).slice(0,2);let t=esc(x);h.forEach((w,i)=>t=t.replace(new RegExp('(^|[^A-Za-zé-])'+w+'(?![A-Za-zé-])'),`$1<b>____(${i+1})</b>`));const pos=h.map(w=>x.search(new RegExp('(^|[^A-Za-zé-])'+w+'(?![A-Za-zé-])')));if(pos[1]<pos[0]){h.reverse();t=t.replace('(1)','(#)').replace('(2)','(1)').replace('(#)','(2)')}return {ty:'blank',p,q:t,a:h,w:x}}}
const clozes=(n,p)=>mix(LECTURES.flatMap(l=>l.ls.filter(s=>s.ex&&!/^"/.test(s.ex)).map(s=>s.ex))).slice(0,n).map(cloze(p));
const course=(n,p)=>mix(LECTURES.flatMap(l=>l.ls.filter(s=>s.ex&&!/^"/.test(s.ex)))).slice(0,n).map(s=>X.write(`${s.t}: define or explain it, and give one example of your own.`,s.ex,['the definition is correct and complete','the key words are there','one relevant example of my own'],p));
const lists=()=>mix([['Name the 8 criteria of Bastien and Scapin.',WALK.map(w=>w[0]).join(', ')+'.',['at least 4','at least 6','all 8']],['Give the four phases of the Double Diamond and say which ones diverge.','Discover (diverges), Define (converges), Develop (diverges), Deliver (converges).',['4 phases','right order','diverge / converge']],['Give the 4 steps of the adaptation method.','Analyse the context, task, user and technology; decide what to adapt; decide who triggers; check the risks.',['analyse','what and who','risks']],['Give the three components of usability and what they apply to.','Effectiveness, efficiency, satisfaction, for identified users, defined goals and a specified context of use.',['3 components','users and goals','context']],['Name four mock-up types from low to high definition.','Paper, wireframe, graphic mock-up, prototype.',['4 types','right order','which one is interactive']],['Give five interaction types.','Natural language, command language, menus, forms, queries, direct manipulation.',['at least 3','5 types','one example']]]);
const audit=(z,p)=>z.a.map((a,i)=>({ty:'aud',p,z,i,q:`Number ${i+1}: which criterion is violated? Explain and propose a fix.`,op:CRIT,a:a[0],w:a[1],fx:a[2]}));
const calc=[
 p=>{const a=Array.from({length:10},(_,i)=>i%2?rnd(1,3):rnd(3,5)),[o,e]=sus(a);return X.num(`A user answers the SUS, items 1 to 10: <b>${a.join(', ')}</b>. Calculate the score.`,(o+e)*2.5,`Odd: ${o}. Even: ${e}. (${o} + ${e}) × 2.5 = ${(o+e)*2.5}. ${(o+e)*2.5>68?'Above':'Not above'} the average of 68.`,p)},
 p=>{const n=rnd(5,10),k=rnd(2,n-1);return X.num(`${n} users try a task and ${k} succeed. Completion rate in %? (round to the nearest whole number)`,Math.round(k/n*100),`${k} / ${n} = ${Math.round(k/n*100)}%.`,p)},
 p=>{const n=rnd(2,6)*100,a=rnd(50,80)*n/100,b=a-rnd(5,20)*n/100;return X.num(`A/B test. A: ${a} successes out of ${n}. B: ${b} out of ${n}. By how many points is A better?`,(a-b)/n*100,`A = ${a/n*100}%, B = ${b/n*100}%. Difference: ${(a-b)/n*100} points. Check also that it is significant.`,p)},
 p=>{const im=rnd(1,5),ef=rnd(1,5),a=quad(im,ef);return {ty:'mcq',p,q:`Priority matrix: impact ${im}, effort ${ef}. (High impact = 4 or 5, low effort = 1 or 2.) Which quadrant?`,op:['Quick win','Major project','Fill-in','Avoid / later'],a,w:`Impact ${im>=4?'high':'low'}, effort ${ef<=2?'low':'high'}: ${a}.`}},
 p=>{const n=rnd(3,8),r=Math.round((1-.69**n)*100);return X.num(`With Nielsen's model (L = 31%), what share of the problems do ${n} users find, in %? (whole number)`,r,`1 − 0.69^${n} = ${r}%.`,p)},
 p=>{const n=[1,3,7,15,31][rnd(0,4)],b=[.1,.2,.3][rnd(0,2)];return X.num(`Hick: T = b · log₂(n + 1), with b = ${b} s and n = ${n} options. T in seconds?`,+(b*Math.log2(n+1)).toFixed(2),`log₂(${n+1}) = ${Math.log2(n+1)}, so T = ${(b*Math.log2(n+1)).toFixed(2)} s.`,p)},
 p=>{const l1=1.05,l2=[.05,.1,.15,.25,.35][rnd(0,4)],r=+(l1/(l2+.05)).toFixed(1);return {ty:'mcq',p,q:`White text (L = 1) on a background with L = ${l2}. Contrast = (L1 + 0.05) / (L2 + 0.05). Is it enough for normal text?`,op:['Yes, at least 4.5 : 1','No, below 4.5 : 1'],a:r>=4.5?'Yes, at least 4.5 : 1':'No, below 4.5 : 1',w:`1.05 / ${(l2+.05).toFixed(2)} = ${r} : 1.`}}];
const EX={
 a:['Multiple choice','40 questions from all six floors, mixed.',30,()=>mix([...LECTURES.flatMap(l=>mix(qz.filter(q=>q.g===l.id)).slice(0,5)),...mix(cr).slice(0,5),...mix([...ph,...me,...pr]).slice(0,5)]).map(x=>X.mcq(x,.5))],
 b:['Course questions','Definitions and lists to write. You mark them with a grid.',40,()=>[...lists().slice(0,3).map(x=>X.write(...x,4)),...course(2,4)]],
 c:['True or false, and why','Say true or false, then justify: half of the mark is the reason.',20,()=>mix(TF).slice(0,10).map(x=>X.tf(x,2))],
 d:['Fill in the blanks','10 sentences of the course, 20 missing words.',20,()=>clozes(10,2)],
 e:['Audit a screen','A new screen with 6 problems, to inspect: criterion, reason, fix.',40,()=>{const z=mix(AUDITS)[0];return [...audit(z,3),X.write('Which problem would you fix first? Give its severity (1 to 4) and justify with frequency, impact and persistence.','Choose the one that can lose data, money or an appointment, or that blocks the task: severity 4 (or 3). Many users meet it, it is hard to recover from, and it comes back every time.',['a severity from 1 to 4','the three factors are used'],2)]}],
 f:['Design case','A new story: real problem, persona, matrix, test.',60,()=>{const c=mix(CASES)[0];return c.q.map(q=>({...X.write(q[0],q[2],q[3],q[1]),story:c}))}],
 g:['Calculations','SUS, rates, A/B, matrix, Hick, contrast. New numbers every time.',25,()=>[...calc,...mix(calc).slice(0,3)].map(f=>f(2))],
 h:['Complete exam','A bit of everything, like a real paper.',90,()=>{const z=mix(AUDITS)[0],c=mix(CASES)[0];return [...LECTURES.map(l=>X.mcq(mix(qz.filter(q=>q.g===l.id))[0],.5)),...mix(TF).slice(0,2).map(x=>X.tf(x,1)),X.write(...lists()[0],2),...course(1,2),...audit(z,1),...mix(calc).slice(0,2).map(f=>f(1)),{...X.write(c.q[0][0],c.q[0][2],c.q[0][3],2),story:c},{...X.write(c.q[1][0],c.q[1][2],c.q[1][3],1),story:c}]}]};
const mock=z=>`<div class="mock"><b>${z.t}</b>${z.l.map((x,i)=>`<div class="${x[1]==='btn'?'btn1':x[1]}"><i>${i+1}</i><span>${esc(x[0])}</span></div>`).join('')}</div>`;
P.exam=()=>{const r=S.run;M.innerHTML=`<h1>Mock exams</h1><p>Eight types. We don't know the real format yet, so train each one. Nothing is corrected before the end, as on the real day.</p>${r?`<div class="bx tip"><b class="h">You have an exam open: ${EX[r.t][0]}</b><div class="row"><button class="go" id="re">Continue</button></div></div>`:''}<div class="grid">${Object.entries(EX).map(([k,e])=>`<button class="card" style="align-items:flex-start;text-align:left;font-weight:400;justify-content:flex-start" data-t="${k}"><h3>${k==='h'?'':'Type '+k.toUpperCase()+'. '}${e[0]}</h3><p>${e[1]}</p><small>${e[2]} minutes · /20${S.best['x'+k]!==undefined?` · your best: ${S.best['x'+k]}`:''}</small></button>`).join('')}</div><p class="mut" style="margin-top:20px">The screens and stories in types E and F were written for this site. They are not from the teacher.</p>`;
  $$('[data-t]').forEach(b=>b.onclick=()=>{const t=b.dataset.t;S.run={t,at:0,s:Date.now(),it:EX[t][3](),an:{}};save();paper()});if(r)$('#re').onclick=paper};
let tick;
function paper(){const r=S.run,e=EX[r.t];clearInterval(tick);
  const x=r.it[r.at],v=r.an[r.at]||{};const pts=x.p===1?'1 point':x.p+' points';
  const story=x.story?`<div class="bx tip"><b class="h">${x.story.t}</b>${x.story.s}</div>`:'';
  let h='';
  if(x.ty==='mcq')h=`<div class="opts">${x.op.map(o=>`<button data-o="${esc(o)}" class="${v.o===o?'sel':''}">${o}</button>`).join('')}</div>`;
  if(x.ty==='tf')h=`<div class="opts"><button data-o="true" class="${v.o==='true'?'sel':''}">True</button><button data-o="false" class="${v.o==='false'?'sel':''}">False</button></div><label for="wr">Because…</label><textarea id="wr">${esc(v.w||'')}</textarea>`;
  if(x.ty==='write')h=`<textarea id="wr" aria-label="Your answer" style="min-height:190px">${esc(v.w||'')}</textarea><p class="mut">You can also write on paper.</p>`;
  if(x.ty==='num')h=`<input type="text" inputmode="decimal" id="wr" aria-label="Your result" value="${esc(v.w||'')}" style="max-width:220px">`;
  if(x.ty==='blank')h=x.a.map((_,i)=>`<label for="b${i}">Word ${i+1}</label><input type="text" id="b${i}" autocomplete="off" value="${esc(v['b'+i]||'')}">`).join('');
  if(x.ty==='aud')h=`<label for="cr">Criterion</label><select id="cr"><option value="">Choose…</option>${x.op.map(o=>`<option ${v.o===o?'selected':''}>${esc(o)}</option>`).join('')}</select><label for="wr" style="display:block;margin-top:12px">Why, and your fix</label><textarea id="wr">${esc(v.w||'')}</textarea>`;
  M.innerHTML=`<div class="row"><b>${e[0]}</b><span class="mut">Question ${r.at+1} of ${r.it.length} · ${pts}</span><span id="tm" class="mut"></span></div>${bar((r.at+1)/r.it.length*100)}<p></p>${story}${x.ty==='aud'?mock(x.z):''}<p class="q">${x.q}</p>${h}<div class="row">${r.at?'<button id="pv">Previous</button>':''}${r.at<r.it.length-1?'<button class="go" id="nx">Next</button>':''}<button ${r.at===r.it.length-1?'class="go"':''} id="fi">Finish and correct</button></div><div id="cf"></div>`;
  const T=()=>{const el=$('#tm');if(!el)return clearInterval(tick);const m=Math.floor((r.s+e[2]*6e4-Date.now())/6e4);el.textContent=m>=0?`${m} min left`:'Time is over, finish calmly'};T();tick=setInterval(T,15e3);
  const set=(k,z)=>{(r.an[r.at]??={})[k]=z;save()};
  $$('[data-o]').forEach(b=>b.onclick=()=>{set('o',b.dataset.o);$$('[data-o]').forEach(z=>z.classList.toggle('sel',z===b))});
  if($('#wr'))$('#wr').oninput=q=>set('w',q.target.value);if($('#cr'))$('#cr').onchange=q=>set('o',q.target.value);(x.a?.forEach?x.a:[]).forEach((_,i)=>{const b=$('#b'+i);if(b)b.oninput=()=>set('b'+i,b.value)});
  const mv=d=>()=>{r.at+=d;save();paper();top()};if($('#pv'))$('#pv').onclick=mv(-1);if($('#nx'))$('#nx').onclick=mv(1);
  $('#fi').onclick=()=>{const em=r.it.length-Object.values(r.an).filter(a=>Object.values(a).some(Boolean)).length;if(!em)return fix();$('#cf').innerHTML=`<div class="bx err"><b>${em} question${em>1?'s':''} without an answer.</b><div class="row"><button class="go" id="y">Correct anyway</button><button id="n">Keep working</button></div></div>`;$('#y').onclick=fix;$('#n').onclick=()=>$('#cf').innerHTML=''}}
function fix(){clearInterval(tick);const r=S.run,e=EX[r.t],tot=r.it.reduce((s,x)=>s+x.p,0),got=r.it.map(()=>0),lc=s=>String(s||'').trim().toLowerCase();
  const crit=(i,list,share)=>list.map((c,j)=>`<label class="ck"><input type="checkbox" data-i="${i}" data-s="${share/list.length}" id="c${i}-${j}">${c}</label>`).join('');
  const auto=[];
  const h=r.it.map((x,i)=>{const v=r.an[i]||{};let a='',ok=null;
    if(x.ty==='mcq'){ok=v.o===esc(x.a)||v.o===x.a;auto[i]=ok?x.p:0;a=`<p>Your answer: ${v.o?esc(v.o):'none'}.${ok?'':` Right answer: <b>${x.a}</b>.`}</p><p>${x.w}</p>`;if(x.k&&!ok){S.bad[x.k]=2;delete S.ok[x.k]}}
    if(x.ty==='tf'){ok=v.o===String(x.a);auto[i]=ok?x.p/2:0;a=`<p>It is <b>${x.a?'true':'false'}</b>. ${x.w}</p><p>You wrote: ${esc(v.w||'nothing')}</p>${ok?crit(i,['My reason says the same thing'],x.p/2):''}`}
    if(x.ty==='num'){ok=v.w!==undefined&&v.w!==''&&Math.abs(N(v.w)-x.a)<=(x.a<10?.011:1);auto[i]=ok?x.p:0;a=`<p>You: ${esc(v.w||'nothing')}. ${x.w}</p>`}
    if(x.ty==='blank'){const g=x.a.map((w,j)=>lc(v['b'+j])===lc(w));auto[i]=g.filter(Boolean).length*x.p/x.a.length;ok=g.every(Boolean);a=`<p>${x.a.map((w,j)=>`${g[j]?'✓':'✗'} <b>${w}</b>${g[j]?'':` (you: ${esc(v['b'+j]||'nothing')})`}`).join(' · ')}</p><p>${x.w}</p>${ok?'':crit(i,['My other words mean exactly the same'],x.p-auto[i])}`}
    if(x.ty==='aud'){ok=v.o===x.a;auto[i]=ok?x.p/3:0;a=`<p>You: ${esc(v.o||'none')}. Expected: <b>${x.a}</b>.</p><p>${x.w} <b>Fix:</b> ${x.fx}</p><p>You wrote: ${esc(v.w||'nothing')}</p>${crit(i,['My reason names the effect on the user','My fix is concrete'],x.p*2/3)}`}
    if(x.ty==='write'){auto[i]=0;a=`<p>You wrote: ${esc(v.w||'nothing here (on paper?)')}</p><div class="bx ex"><b class="h">Model answer</b>${x.m}</div><p>Tick what is really in your answer:</p>${crit(i,x.c,x.p)}`}
    return `<section class="card" style="margin-bottom:16px;border-color:var(--${ok===null?'line':ok?'ok':'ko'})"><h3>${i+1}. ${x.q}</h3>${a}</section>`}).join('');
  M.innerHTML=`<p class="score" id="sc" aria-live="polite"></p><p id="ms"></p><h2>Correction</h2>${h}<div class="row"><button class="go" id="en">Save my mark</button></div>`;
  const total=()=>{let s=0;r.it.forEach((x,i)=>{s+=auto[i]});$$('.ck input:checked').forEach(c=>s+=+c.dataset.s);const m=Math.round(s/tot*20*4)/4;$('#sc').textContent=m+' / 20';$('#ms').textContent=$$('.ck').length?'Mark yourself below: tick only what a strict teacher would accept. The score moves as you tick.':'Read each correction, mostly the ones you got wrong.';return m};
  $$('.ck input').forEach(c=>c.onchange=total);total();
  $('#en').onclick=()=>{S.best['x'+r.t]=Math.max(S.best['x'+r.t]||0,total());delete S.run;save();P.exam();top()};save();top()}

const DR={crit:['Which criterion?',cr,cr.length+' design decisions, with close choices.'],prob:['Which problem type?',pr,'12 situations, 12 types of problem.'],phase:['Which phase?',ph,'Discover, Define, Develop or Deliver.'],method:['Which method?',me,'Interview, observation, card sorting…']};
function route(){clearInterval(tick);
  let h=location.hash.slice(1)||'home';if(['course'].includes(h))h='home';if(['practice','write'].includes(h))h='games';
  const td=TDS.find(t=>t[0]===h),le=L(h),m=h.match(/^(l[1-6])-(\d+)$/),so=h.match(/^sort-(\d+)$/),ro=h.match(/^rooms-(l[1-6])$/);
  if(m&&L(m[1]).ls[m[2]-1])lesson(L(m[1]),m[2]-1);
  else if(so&&SORTS[so[1]])sortGame(+so[1]);
  else if(ro){const l=L(ro[1]);sortGame(null,['Which room was it?',l.id,Object.fromEntries(FLOORS[l.id].rooms.map(r=>[r[0],r[2].map(i=>l.ls[i].t)]))],l.id)}
  else if(h.startsWith('quiz-')){const g=h.slice(5),l=L(g);if(g==='mix')play('Mix',mix(ALL).slice(0,20),'games');else if(l)play('Floor '+l.n,mix(qz.filter(q=>q.g===g)),g);else play('My mistakes',mix(ALL.filter(x=>S.bad[x.k])),'games')}
  else if(h.startsWith('drill-')&&DR[h.slice(6)]){const d=DR[h.slice(6)];play(d[0],mix(d[1]),'games')}
  else if(td)TD?P.tdp(td):P.td();else if(le)P.floor(le);else if(P[h]&&!['floor','tdp'].includes(h))P[h]();else P.home();
  const on=td?'td':/^l[1-6]/.test(h)||/^rooms/.test(h)?'home':/^(quiz|drill|sort|walk|pairs)/.test(h)?'games':h;
  $$('#nav a').forEach(a=>a.classList.toggle('on',a.hash.slice(1)===on));top()}
addEventListener('hashchange',route);
addEventListener('message',e=>{const f=$('#f');if(f&&e.source===f.contentWindow&&e.data){if(+e.data.tdh)f.style.height=+e.data.tdh+'px';if(e.data.top)f.scrollIntoView()}});
unlock().catch(()=>false).then(route);
}
