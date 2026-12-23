(function(){
const G=Galley, FONT='Georgia,"Times New Roman","DejaVu Serif",serif';
const $=(s,r=document)=>r.querySelector(s);
const mc=document.createElement('canvas').getContext('2d'); mc.font='100px '+FONT;
const measure=s=>mc.measureText(s).width/100;
const save=(()=>{let d={};try{d=JSON.parse(localStorage.galley1||'{}')}catch(e){} d.stars=d.stars||{};return{get:()=>d,put:()=>{try{localStorage.galley1=JSON.stringify(d)}catch(e){}}}})();
let muted=false,AC=null;
function audio(){if(!AC)try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}return AC}
function tick(f=1){if(muted)return;const a=audio();if(!a)return;const n=a.sampleRate*0.03,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=a.createBufferSource();s.buffer=b;const h=a.createBiquadFilter();h.type='bandpass';h.frequency.value=2200*f;h.Q.value=1.2;const g=a.createGain();g.gain.value=.5;s.connect(h);h.connect(g);g.connect(a.destination);s.start();}
function chime(n){if(muted)return;const a=audio();if(!a)return;[0,1,2].slice(0,n).forEach(i=>{const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=[523,659,784][i];const t=a.currentTime+i*.12;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+1);});}

// ---------- paragraph drawing ----------
function drawPara(cv,P,res,L,o){
  o=o||{};const dpr=window.devicePixelRatio||1;
  const cssW=cv.parentNode.clientWidth-12, pad=14, rightPad=o.badges===false?10:50;
  const fpx=Math.max(11,Math.min(o.maxPx||26,(cssW-pad-rightPad)/L));
  const lay=G.layout(P,res,L), lh=1.6*fpx, H=Math.ceil(lay.length*lh+pad*2);
  cv.style.height=H+'px'; cv.width=Math.round(cssW*dpr); cv.height=Math.round(H*dpr);
  const c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,cssW,H);
  const x0=pad, base=i=>pad+i*lh+lh*0.68;
  c.fillStyle='#e7e0cb'; c.fillRect(x0+L*fpx,0,1,H); c.fillRect(x0,0,1,H);
  c.font=fpx+'px '+FONT; c.textBaseline='alphabetic';
  const hov=o.hover;
  lay.forEach((ly,i)=>{const ln=ly.ln, y=base(i);
    if(o.heat!==false&&!ln.fin) ly.gaps.forEach(g=>{const r=ln.r; if(Math.abs(r)<0.02)return;
      c.fillStyle=r>0?`rgba(42,91,138,${Math.min(.55,r*.28)})`:`rgba(184,53,43,${Math.min(.6,-r*.5)})`;
      c.fillRect(x0+g.x0*fpx,y-fpx*0.75,g.w*fpx,fpx*0.95);});
    c.fillStyle=ln.over?'#b8352b':'#1d1a16';
    ly.runs.forEach(r=>c.fillText(r.s,x0+r.x*fpx,y));
    if(o.badges!==false&&!ln.fin){c.font=Math.max(10,fpx*0.55)+'px '+FONT;c.fillStyle=ln.over?'#b8352b':ln.bad>100?'#c26a1a':'#9a917e';c.fillText(ln.over?'over':Math.round(ln.bad),x0+L*fpx+8,y);c.font=fpx+'px '+FONT;}
    if(o.diff&&o.diff[i]){c.fillStyle='#c8962a';c.fillRect(2,y-fpx*.8,3,fpx*1.0);}
    if(o.cands) ly.cand.forEach(cd=>{ if(ly.ln.b===cd.i&&!cd.end) return; const it=P.items[cd.i];
      if(it.t==='pen'){c.fillStyle='#8a806a';c.beginPath();c.arc(x0+cd.x*fpx,y+fpx*.18,2,0,7);c.fill();}});
    if(hov&&hov.li===i){const cd=ly.cand[hov.ci];c.strokeStyle=cd.end?'#b8352b':'#2a5b8a';c.lineWidth=2;c.beginPath();c.moveTo(x0+cd.x*fpx,y-fpx*.95);c.lineTo(x0+cd.x*fpx,y+fpx*.35);c.stroke();
      c.fillStyle=cd.end?'#b8352b':'#2a5b8a';c.font=(fpx*.42)+'px '+FONT;c.fillText(cd.end?'join':'break',x0+cd.x*fpx+4,y-fpx*.95);c.font=fpx+'px '+FONT;}
  });
  if(o.rivers){const rv=G.rivers(lay);c.strokeStyle='rgba(184,53,43,.75)';c.lineWidth=Math.max(3,fpx*.22);c.lineCap='round';
    rv.forEach(ch=>{c.beginPath();ch.forEach((p,k)=>{const x=x0+(p.g.x0+p.g.x1)/2*fpx,y=base(p.line)-fpx*.28;k?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();});}
  return {lay,fpx,lh,x0,pad,base};
}

// ---------- level tuning ----------
const tuned={};
function build(text,hyph,auto){ if(auto) text=text.trim().split(/\s+/).map(G.autoHyph).join(' '); return G.build(text,measure,{hyph}); }
function tuneLevel(i){
  if(tuned[i]) return tuned[i]; const lv=LEVELS[i], tx=TEXTS.find(t=>t.id===lv.tx); const P=build(tx.t,lv.hyph);
  let best=null;
  for(let w=lv.w-3;w<=lv.w+3.01;w+=0.25){ if(w<6)continue; const op=G.optimal(P,w), gr=G.greedy(P,w);
    const body=op.lines.filter(l=>!l.fin); if(body.some(l=>l.over||l.bad>700)) continue;
    let sc=gr.total/op.total; if(gr.lines.some(l=>l.over)) sc*=0.5; if(lv.rivers){const rv=G.rivers(G.layout(P,gr,w)).length;sc*=1+rv*0.3;}
    sc-=Math.abs(w-lv.w)*0.02; if(!best||sc>best.sc) best={w,sc,op,gr}; }
  if(!best){const w=lv.w;best={w,op:G.optimal(P,w),gr:G.greedy(P,w)};}
  return tuned[i]={P,tx,lv,...best};
}
function starsFor(yours,T,rv){
  const y=yours.lines; if(y.some(l=>l.over)) return 0;
  const ref=Math.min(T.op.total,yours.total), ratio=yours.total/ref;
  let s=ratio<=1.0005?3:ratio<=1.35?2:ratio<=2.2?1:0;
  if(T.lv.rivers&&s>=2){const orv=G.rivers(G.layout(T.P,T.op,T.w)).length; if(rv>orv) s=Math.min(s,1);}
  return s;
}

// ---------- UI ----------
const main=$('#main'); let mode='set',lvl=0,cur=null,anim=null;
const tabs=[['set','Set'],['compare','Compare'],['learn','Learn']];
function nav(){ $('#tabs').innerHTML=tabs.map(([k,n])=>`<button data-k="${k}" class="${mode===k?'on':''}">${n}</button>`).join('');
  $('#lv').innerHTML=mode==='set'?LEVELS.map((l,i)=>{const s=save.get().stars[i]||0;return `<button data-i="${i}" class="${i===lvl?'on':''}" title="${l.n}"><span class="st">${[1,2,3].map(k=>`<svg class="sv" viewBox="0 0 20 20"><path fill="${k<=s?'#c8962a':'#5a5445'}" d="M10 1l2.7 6.2 6.7.6-5.1 4.4 1.6 6.6L10 15.3 4.1 18.8l1.6-6.6L.6 7.8l6.7-.6z"/></svg>`).join('')}</span>${i+1}</button>`}).join(''):'';
  $('#tabs').onclick=e=>{const k=e.target.dataset.k;if(k)go(k)}; $('#lv').onclick=e=>{const b=e.target.closest('button');if(b){lvl=+b.dataset.i;setLevel()}};}
function go(m){mode=m;stopAnim();nav();({set:setLevel,compare:compare,learn:learn})[m]();}
function stopAnim(){if(anim){cancelAnimationFrame(anim);anim=null}}

function setLevel(){
  stopAnim(); mode='set'; nav(); const T=tuneLevel(lvl);
  cur={T,breaks:T.gr.breaks.slice(),hist:[],peek:false,hover:null,heat:true,riv:false,done:false};
  main.innerHTML=`<p class="note"><b>${lvl+1}. ${T.lv.n}</b> — ${T.lv.note}</p>
  <div class="row"><div><div class="paper" id="pp"><canvas id="cv"></canvas></div><p class="small" id="by">${T.tx.by} · column ${T.w.toFixed(2)} em${T.lv.hyph?'':' · no hyphens'}</p></div>
  <div class="side"><div class="box"><h3>Demerits</h3><div class="sc"><span class="big-n" id="yo">–</span><small>yours (lower is better)</small></div>
   <div class="bar"><i id="bi"></i><b id="bo"></b></div>
   <div class="sc"><small>optimal</small><span id="op">–</span></div><div class="sc"><small>greedy draft</small><span id="gr">–</span></div>
   <div class="stars" id="stars"></div></div>
   <div class="box msg" id="msg"></div>
   <div class="btns"><button class="btn alt" id="undo">Undo</button><button class="btn alt" id="reset">Back to greedy</button><button class="btn alt" id="peek">Show optimal</button><button class="btn" id="next" hidden>Next level →</button></div>
   <div class="box"><label class="chk"><input type="checkbox" id="heat" checked> colour the stretch</label><label class="chk"><input type="checkbox" id="riv"> mark rivers</label>
   <div class="small legend"><span style="background:#2a5b8a88"></span>stretched <span style="background:#b8352bcc"></span>squeezed · number = badness</div></div></div></div>`;
  const pp=$('#pp');
  $('#op').textContent=Math.round(T.op.total).toLocaleString(); $('#gr').textContent=Math.round(T.gr.total).toLocaleString();
  $('#undo').onclick=()=>{if(cur.hist.length){cur.breaks=cur.hist.pop();refresh();tick(.7)}};
  $('#reset').onclick=()=>{cur.hist.push(cur.breaks);cur.breaks=T.gr.breaks.slice();refresh()};
  $('#peek').onclick=()=>{cur.peek=!cur.peek;refresh()};
  $('#heat').onchange=e=>{cur.heat=e.target.checked;refresh()}; $('#riv').onchange=e=>{cur.riv=e.target.checked;refresh()};
  $('#next').onclick=()=>{if(lvl<LEVELS.length-1){lvl++;setLevel()}};
  const cv=$('#cv');
  const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  const hit=e=>{const g=cur.geo; if(!g)return null;const [x,y]=pos(e);const li=Math.floor((y-g.pad)/g.lh); if(li<0||li>=g.lay.length)return null;
    const ly=g.lay[li]; let bi=-1,bd=1e9; ly.cand.forEach((cd,k)=>{const it=cur.T.P.items[cd.i]; if(it.t==='pen'&&!it.ok)return;const d=Math.abs(g.x0+cd.x*g.fpx-x);if(d<bd){bd=d;bi=k}});
    if(bi<0||bd>Math.max(14,g.fpx*.7))return null; const cd=ly.cand[bi]; if(cd.i===cur.T.P.n-1)return null; return {li,ci:bi,i:cd.i,end:!!cd.end};};
  cv.onpointermove=e=>{const h=hit(e);const old=cur.hover;if(!h&&!old)return;if(h&&old&&h.li===old.li&&h.ci===old.ci)return;cur.hover=h;draw();cv.style.cursor=h?'pointer':'default'};
  cv.onpointerleave=()=>{cur.hover=null;draw()};
  cv.onclick=e=>{const h=hit(e);if(!h)return;cur.hist.push(cur.breaks.slice());
    if(h.end){cur.breaks=cur.breaks.filter(b=>b!==h.i)}else{cur.breaks=[...cur.breaks,h.i].sort((a,b)=>a-b)}
    tick(h.end?.8:1.2);cur.hover=null;refresh();};
  window.addEventListener('resize',draw);
  refresh();
}
function eval_(){const T=cur.T;cur.res=G.fromBreaks(T.P,cur.breaks,T.w);return cur.res}
function draw(){ if(mode!=='set'||!cur)return; const T=cur.T; const cv=$('#cv'); if(!cv)return;
  cur.geo=drawPara(cv,T.P,cur.res,T.w,{heat:cur.heat,rivers:cur.riv,hover:cur.hover,cands:true});
  let ex=$('#cv2'); if(cur.peek){ if(!ex){const d=document.createElement('div');d.className='paper';d.style.marginTop='10px';d.innerHTML='<canvas id="cv2"></canvas>';$('#pp').parentNode.insertBefore(d,$('#by'));ex=$('#cv2');} drawPara(ex,T.P,T.op,T.w,{heat:cur.heat,rivers:cur.riv});}
  else if(ex) ex.parentNode.remove(); }
function refresh(){
  const T=cur.T,res=eval_(); const lay=G.layout(T.P,res,T.w); const rv=G.rivers(lay).length;
  const yo=res.total; $('#yo').textContent=Math.round(yo).toLocaleString();
  const mx=Math.max(T.gr.total,yo,T.op.total)*1.05; $('#bi').style.width=Math.min(100,yo/mx*100)+'%'; $('#bo').style.left=T.op.total/mx*100+'%';
  const s=starsFor(res,T,rv); const best=save.get().stars[lvl]||0;
  const over=res.lines.filter(l=>l.over).length;
  let m='';
  if(over) m=`<span class="warn">${over} line${over>1?'s':''} overfull — the text sticks out of the margin.</span>`;
  else if(yo<=T.op.total*1.0005) m='<b>That is optimal.</b> No arrangement of breaks scores lower.';
  else m=`${(yo/T.op.total).toFixed(2)}× the optimum. ${res.lines.filter(l=>!l.fin&&l.bad>150).length?'Worst line badness '+Math.round(Math.max(...res.lines.filter(l=>!l.fin).map(l=>l.bad)))+'.':''}`;
  m+=` <span class="small">${res.lines.length} lines · ${res.lines.filter(l=>l.hy).length} hyphens${T.lv.rivers?' · '+rv+' rivers (optimal has '+G.rivers(G.layout(T.P,T.op,T.w)).length+')':rv?' · '+rv+' rivers':''}</span>`;
  if(cur.peek) m+='<br><span class="small">Peeking: no stars this time.</span>';
  $('#msg').innerHTML=m;
  const shown=cur.peek?0:s; $('#stars').innerHTML=[1,2,3].map(k=>`<svg class="sv big" viewBox="0 0 20 20"><path fill="${k<=shown?'#c8962a':'#d6ccb2'}" d="M10 1l2.7 6.2 6.7.6-5.1 4.4 1.6 6.6L10 15.3 4.1 18.8l1.6-6.6L.6 7.8l6.7-.6z"/></svg>`).join('');
  if(!cur.peek&&s>best){save.get().stars[lvl]=s;save.put();chime(s);nav();}
  $('#next').hidden=!(s>=1&&lvl<LEVELS.length-1);
  draw();
}

// ---------- compare ----------
let cmp={w:18,tx:'alice',hyph:true,custom:null,play:false};
function compare(){
  stopAnim(); mode='compare'; nav();
  main.innerHTML=`<p class="note">Same text, same column. Left: greedy first-fit, as most browsers do it. Right: Knuth–Plass. Gold bars mark lines that end differently.</p>
  <div class="box" style="margin-bottom:12px"><div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">
  <label>Passage <select id="tx">${TEXTS.map(t=>`<option value="${t.id}">${t.by.split(',')[0]}</option>`).join('')}<option value="_c">My own text…</option></select></label>
  <label style="flex:1;min-width:200px">Column <b id="wv"></b> em<input id="w" type="range" min="6" max="40" step="0.05"></label>
  <label class="chk"><input type="checkbox" id="hy"> hyphenate</label><label class="chk"><input type="checkbox" id="rv"> rivers</label>
  <button class="btn alt" id="sweep">▶ Sweep width</button></div>
  <div id="cu" hidden style="margin-top:8px"><textarea id="ta" rows="3" placeholder="Paste a paragraph here (hyphenation is rough)."></textarea><button class="btn alt" id="use" style="margin-top:4px">Set this</button></div></div>
  <div class="cmp"><div><h3>Greedy (first fit)</h3><div class="paper"><canvas id="c1"></canvas></div></div><div><h3>Optimal (Knuth–Plass)</h3><div class="paper"><canvas id="c2"></canvas></div></div></div>
  <div class="box" style="margin-top:12px"><table class="st" id="tb"></table></div>`;
  $('#tx').value=cmp.custom?'_c':cmp.tx; $('#w').value=cmp.w; $('#hy').checked=cmp.hyph;
  $('#cu').hidden=!cmp.custom&&$('#tx').value!=='_c';
  $('#tx').onchange=e=>{ if(e.target.value==='_c'){$('#cu').hidden=false;} else {cmp.custom=null;cmp.tx=e.target.value;$('#cu').hidden=true;cmpDraw();} };
  $('#use').onclick=()=>{const t=$('#ta').value.trim(); if(t){cmp.custom=t;cmpDraw();}};
  $('#w').oninput=e=>{cmp.w=+e.target.value;cmpDraw()}; $('#hy').onchange=e=>{cmp.hyph=e.target.checked;cmpDraw()}; $('#rv').onchange=()=>cmpDraw();
  $('#sweep').onclick=()=>{ if(anim){stopAnim();$('#sweep').textContent='▶ Sweep width';return} $('#sweep').textContent='■ Stop'; let t0=null;
    const f=ts=>{ if(t0==null)t0=ts; const ph=(ts-t0)/9000; cmp.w=23+13*Math.sin(ph*2*Math.PI-Math.PI/2)*(-1)*(-1); cmp.w=Math.max(8,Math.min(38,cmp.w)); $('#w').value=cmp.w; cmpDraw(true); anim=requestAnimationFrame(f);}; anim=requestAnimationFrame(f); };
  window.onresize=()=>{if(mode==='compare')cmpDraw()};
  cmpDraw();
}
const pcache={};
function cmpP(){const k=(cmp.custom?'c'+cmp.custom.length+cmp.custom.slice(0,20):cmp.tx)+cmp.hyph; if(pcache[k])return pcache[k];
  const P=cmp.custom?build(cmp.custom,cmp.hyph,true):build(TEXTS.find(t=>t.id===cmp.tx).t,cmp.hyph); return pcache[k]=P;}
function cmpDraw(){
  const P=cmpP(),L=cmp.w; $('#wv').textContent=L.toFixed(1);
  const gr=G.greedy(P,L), op=G.optimal(P,L);
  const diff=gr.lines.map((l,i)=>!op.lines[i]||op.lines[i].b!==l.b);
  const rv=$('#rv').checked;
  const a=drawPara($('#c1'),P,gr,L,{rivers:rv,diff,maxPx:22}), b=drawPara($('#c2'),P,op,L,{rivers:rv,maxPx:22});
  const sg=G.stats(gr,a.lay), so=G.stats(op,b.lay);
  const row=(n,k)=>`<tr><td>${n}</td><td>${sg[k].toLocaleString()}</td><td>${so[k].toLocaleString()}</td></tr>`;
  $('#tb').innerHTML=`<tr><th></th><th>greedy</th><th>optimal</th></tr>`+row('Total demerits','total')+row('Lines','lines')+row('Worst badness','worst')+row('Loose lines (r>1)','loose')+row('Tight lines (r<−½)','tight')+row('Hyphens','hyph')+row('Overfull lines','over')+row('Rivers','rivers');
}

// ---------- learn ----------
function learn(){
  stopAnim(); mode='learn'; nav();
  main.innerHTML=`<div class="learn">
  <section><h2>1. Boxes, glue, penalties</h2><p>Knuth’s model of a paragraph: <b>boxes</b> (letters you can’t squash), <b>glue</b> (a space with a natural width and how far it can stretch or shrink) and <b>penalties</b> (places a line may end, such as a hyphen, with a cost). A line break may happen at glue or at a penalty. The rest is arithmetic.</p><canvas id="d1" height="150"></canvas></section>
  <section><h2>2. The adjustment ratio r</h2><p>Given a line from one break to the next, add up its natural width W and the glue’s stretch Y and shrink Z. With target width L: <b>r = (L−W)/Y</b> if W&lt;L, <b>r = (L−W)/Z</b> if W&gt;L. r = 0 is perfect, r = 1 means every space is stretched to its limit, r = −1 means squeezed as far as allowed. Below −1 the line is <i>overfull</i>: it can’t be made to fit.</p></section>
  <section><h2>3. Badness and demerits</h2><p>Badness is 100·|r|³: a gently loose line costs almost nothing, a very loose one costs a fortune. Each line’s demerit is (10 + badness)², plus penalty² for a hyphen, plus 3000 for two hyphenated lines in a row, plus 100 if a tight line is followed by a loose one (or the reverse). The paragraph’s score is the sum. Squaring means that <b>one terrible line costs more than several mildly poor ones</b>, which is why the optimum spreads the slack evenly.</p></section>
  <section><h2>4. Why greedy loses</h2><p>First-fit puts as many words on each line as will go. But the next line inherits whatever is left over. Dynamic programming over all legal break points (the best way to reach each break depends only on the best way to reach earlier ones, plus which fitness class the last line was) finds the global optimum in O(n²) steps. That is the whole algorithm. Try the Compare tab and sweep the column width: greedy’s lines jump around, optimal’s change gently.</p></section>
  <section><h2>5. Rivers</h2><p>Where several consecutive lines have wide spaces that line up, the eye sees a white channel running down the page. Knuth–Plass doesn’t know about them, so it’s not guaranteed to avoid them. Switch on “mark rivers” in Set or Compare to see them.</p></section>
  <section><h2>6. How to play</h2><p>The Set tab starts you with the greedy draft. Click between two words (or at a hyphen dot) to put a line break there; click the end of a line to join it to the next. Beat the draft; match the optimal for three stars.</p></section></div>`;
  const cv=$('#d1'),dpr=window.devicePixelRatio||1,W=cv.clientWidth; cv.width=W*dpr; cv.height=150*dpr; const c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0);
  const P=G.build('grand·eur in this view',measure,{}); const fp=Math.min(34,W/13);c.font=fp+'px '+FONT;c.textBaseline='alphabetic'; let x=14,y=70;
  P.items.forEach(it=>{ if(it.fin)return;
    if(it.t==='box'){const w=it.w*fp;c.strokeStyle='#1d1a16';c.lineWidth=1;c.strokeRect(x,y-fp*.8,w,fp*1.0);c.fillStyle='#1d1a16';c.fillText(it.s,x,y);x+=w;}
    else if(it.t==='glue'){const w=Math.max(it.w*fp,fp*.9);c.strokeStyle='#2a5b8a';c.lineWidth=2;c.beginPath();c.moveTo(x,y-fp*.25);for(let k=1;k<=7;k++)c.lineTo(x+w*k/7,y-fp*.25+(k%2?-7:7)*(k<7?1:0));c.stroke();c.lineWidth=1;x+=w;}
    else if(it.t==='pen'){c.fillStyle='#b8352b';c.beginPath();c.moveTo(x,y-fp*1.05);c.lineTo(x+6,y-fp*.9);c.lineTo(x,y-fp*.75);c.lineTo(x-6,y-fp*.9);c.fill();}});
  c.font='13px '+FONT;c.fillStyle='#7a7264';c.fillText('Boxes are outlined. Blue springs are glue. The red diamond is a penalty: a place a hyphen may go.',14,125);
}

// ---------- title ----------
(function(){
  const cv=$('#tcv'),c=cv.getContext('2d'); const tx=TEXTS[0].t; const P=G.build(tx,measure,{}); let tt=0,run=true,cache={};
  function frame(ts){ if(!run)return; const L=Math.round((13+6*Math.sin(ts/2200))*20)/20; const op=cache[L]||(cache[L]=G.optimal(P,L));
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height); const lay=G.layout(P,op,L); const fp=Math.min(21,(cv.width-40)/19);
    c.font=fp+'px '+FONT; const ox=(cv.width-L*fp)/2; c.fillStyle='#e0d8c2';c.fillRect(ox+L*fp,0,1,cv.height);c.fillRect(ox,0,1,cv.height);
    lay.forEach((ly,i)=>{const y=34+i*fp*1.5; if(y>cv.height-6)return; c.fillStyle='#1d1a16'; ly.runs.forEach(r=>c.fillText(r.s,ox+r.x*fp,y));});
    requestAnimationFrame(frame);} requestAnimationFrame(frame);
  $('#go').onclick=()=>{run=false;$('#title').hidden=true;audio();go('set')};
})();
$('#aboutb').onclick=()=>$('#about').hidden=false; $('#aboutx').onclick=()=>$('#about').hidden=true;
$('#mute').onclick=e=>{muted=!muted;e.target.style.opacity=muted?.4:1};
nav();
window.__galley={G,get cur(){return cur},tune:tuneLevel,go,setLvl:i=>{lvl=i;setLevel()},click:(b)=>{cur.hist.push(cur.breaks);cur.breaks=b;refresh()},measure,build,cmp};
const q=new URLSearchParams(location.search); if(q.get('skip')){$('#title').hidden=true;go(q.get('m')||'set')} else setLevel();
})();
