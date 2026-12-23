// Galley core: Knuth–Plass line breaking. Works in em units (measure(str) returns width in ems).
(function(root){
const G={};
const SP=0.30, STRETCH=0.15, SHRINK=0.10, HYPH_PEN=50, LINEPEN=10, DOUBLEHY=3000, FITJUMP=100, INF=1e9;
G.SP=SP;
// split a marked word ("grand·eur") into syllables
G.syl=function(w){return w.split('·');};
// rough hyphenator for free text: vowel-consonant-vowel splits, >=2 before, >=3 after
G.autoHyph=function(word){
  const m=word.match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/); if(!m||m[2].length<6) return word;
  const w=m[2], v=/[aeiouy]/i; const cuts=[];
  for(let i=2;i<=w.length-3;i++){
    const a=w[i-1],b=w[i],c=w[i+1];
    if(v.test(a)&&!v.test(b)&&v.test(c)) cuts.push(i);               // V-CV : ba-by -> keep before consonant
    else if(v.test(a)&&!v.test(b)&&!v.test(c)&&!/^(th|ch|sh|ph|gh|wh|ck|ng|st|tr|pr|br|cr|dr|fr|gr|bl|cl|fl|gl|pl|sl)$/i.test(b+c)&&i+1<=w.length-3&&v.test(w[i+2]||'')) cuts.push(i+1); // VC-CV
  }
  // cuts inside a vowel group not allowed (handled), dedupe
  const set=[...new Set(cuts)].sort((a,b)=>a-b); let out='',last=0;
  for(const c of set){ if(c-last>=2){out+=w.slice(last,c)+'·'; last=c;} }
  out+=w.slice(last); return m[1]+out+m[3];
};
// Build item list. opts: hyph (bool)
G.build=function(text,measure,opts){
  opts=opts||{}; const hyph=opts.hyph!==false;
  const items=[]; const words=text.trim().split(/\s+/);
  const hw=measure('-'), sp=SP*(opts.spScale||1);
  words.forEach((wd,wi)=>{
    const syl=G.syl(wd);
    syl.forEach((s,si)=>{
      items.push({t:'box',w:measure(s),s:s,word:wi});
      if(si<syl.length-1) items.push({t:'pen',w:hw,p:HYPH_PEN,flag:true,ok:hyph,word:wi});
    });
    if(wi<words.length-1) items.push({t:'glue',w:sp,y:STRETCH*(opts.spScale||1),z:SHRINK*(opts.spScale||1),word:wi});
  });
  items.push({t:'glue',w:0,y:INF,z:0,fin:true}); items.push({t:'pen',w:0,p:-INF,flag:false,ok:true,fin:true});
  // prefix sums
  const n=items.length,W=new Float64Array(n+1),Y=new Float64Array(n+1),Z=new Float64Array(n+1);
  for(let i=0;i<n;i++){const it=items[i];W[i+1]=W[i]+(it.t==='pen'?0:it.w);Y[i+1]=Y[i]+(it.t==='glue'?it.y:0);Z[i+1]=Z[i]+(it.t==='glue'?it.z:0);}
  // legal breakpoints: glue preceded by box; penalty with ok
  const bp=[];
  for(let i=0;i<n;i++){const it=items[i];
    if(it.t==='glue'&&i>0&&items[i-1].t==='box') bp.push(i);
    else if(it.t==='pen'&&it.ok) bp.push(i);}
  return {items,W,Y,Z,bp,n,hw,words};
};
const cls=r=>r<-0.5?0:r<=0.5?1:r<=1?2:3;
// stats of line from break a (index or -1) to break b (index)
G.line=function(P,a,b,L){
  const it=P.items[b], s=a+1;
  let w=P.W[b]-P.W[s], y=P.Y[b]-P.Y[s], z=P.Z[b]-P.Z[s];
  if(it.t==='pen') w+=it.w;
  let r;
  if(w<L) r=y>0?(L-w)/y:INF; else if(w>L) r=z>0?(L-w)/z:-INF; else r=0;
  const fin=it.fin;
  let bad;
  if(r<-1) bad=10000; else bad=Math.min(10000,100*Math.pow(Math.abs(r),3));
  if(fin&&w<=L){r=0;bad=0;}
  const hy=it.t==='pen'&&it.flag;
  let d=Math.pow(LINEPEN+bad,2);
  if(it.t==='pen'&&it.p>0) d+=it.p*it.p;
  return {a,b,w,r,bad,d,hy,fit:cls(r),over:r<-1,fin};
};
// optimal paragraph. returns {breaks:[...], lines:[...], total}
G.optimal=function(P,L,tol){
  tol=tol||800; const bp=P.bp, m=bp.length;
  // nodes: index in bp plus start (-1). state per (node,class)
  const best=[]; // best[k][c] = {d,prev,pc}
  const start={d:0,prev:null}; 
  const get=(k,c)=>best[k]&&best[k][c];
  // process in order
  for(let k=0;k<m;k++){
    const b=bp[k]; best[k]=[null,null,null,null];
    const consider=(ak,ac,aD,a)=>{
      const ln=G.line(P,a,b,L);
      if(ln.r<-1||ln.bad>tol) return;
      let d=aD+ln.d;
      if(ln.hy&&a>=0&&P.items[a].t==='pen'&&P.items[a].flag) d+=DOUBLEHY;
      if(ac!=null&&Math.abs(ac-ln.fit)>1) d+=FITJUMP;
      const cur=best[k][ln.fit]; if(!cur||d<cur.d) best[k][ln.fit]={d,ak,ac,line:ln};
    };
    consider(null,null,0,-1);
    for(let ak=0;ak<k;ak++){ for(let c=0;c<4;c++){const s=best[ak][c]; if(s) consider(ak,c,s.d,bp[ak]);}}
  }
  const last=m-1; let bc=-1,bd=Infinity;
  for(let c=0;c<4;c++){const s=best[last]&&best[last][c]; if(s&&s.d<bd){bd=s.d;bc=c;}}
  if(bc<0){ if(tol<1e5) return G.optimal(P,L,1e5); return G.greedy(P,L); } // emergency
  const lines=[]; let k=last,c=bc;
  while(k!=null){const s=best[k][c]; lines.unshift(s.line); k=s.ak; c=s.ac;}
  return {breaks:lines.map(l=>l.b),lines,total:bd};
};
// first-fit greedy
G.greedy=function(P,L){
  const lines=[]; let a=-1; const bp=P.bp;
  while(true){
    let bestB=null, lastFit=null;
    for(const b of bp){ if(b<=a) continue;
      const ln=G.line(P,a,b,L);
      if(ln.r>=-1) lastFit=ln; else if(P.items[b].t==='glue') break;
      if(P.items[b].fin) break;
    }
    if(!lastFit){ // overfull forced: first legal break after a
      const b=bp.find(b=>b>a); lastFit=G.line(P,a,b,L);
    }
    lines.push(lastFit); a=lastFit.b; if(P.items[a].fin) break;
  }
  return {breaks:lines.map(l=>l.b),lines,total:G.score(lines)};
};
// score a break list (legal breakpoints, ends with final)
G.score=function(lines){
  let d=0; lines.forEach((ln,i)=>{d+=ln.d; if(ln.over) d+=0; if(i>0&&ln.hy&&lines[i-1].hy) d+=DOUBLEHY; if(i>0&&Math.abs(lines[i-1].fit-ln.fit)>1) d+=FITJUMP;});
  return d;
};
G.fromBreaks=function(P,breaks,L){
  const lines=[]; let a=-1; for(const b of breaks){lines.push(G.line(P,a,b,L)); a=b;}
  return {breaks,lines,total:G.score(lines)};
};
// layout: per line, array of drawn runs {x,s} and gap list {x0,x1}
G.layout=function(P,res,L){
  return res.lines.map(ln=>{
    const runs=[],gaps=[],cand=[]; let x=0; const r=Math.max(-1,ln.r===INF?0:ln.r);
    const rr=ln.fin?0:(ln.r>INF/2?0:r);
    let cur='',curx=0;
    for(let i=ln.a+1;i<ln.b;i++){const it=P.items[i];
      if(it.t==='box'){ if(!cur) curx=x; cur+=it.s; x+=it.w; }
      else if(it.t==='glue'){ if(cur){runs.push({x:curx,s:cur});cur='';}
        const gw=it.w+(rr>=0?rr*it.y:rr*it.z); if(!it.fin){ gaps.push({x0:x,x1:x+gw,w:gw}); cand.push({i,x:x+gw/2}); } x+=gw; }
      else if(it.t==='pen'&&it.ok){ cand.push({i,x:x}); }
    }
    if(cur){ const e=P.items[ln.b]; if(e.t==='pen'&&e.flag) cur+='-'; runs.push({x:curx,s:cur}); x+= e.t==='pen'?e.w:0; }
    cand.push({i:ln.b,x:x,end:true});
    return {runs,gaps,cand,width:x,ln};
  });
};
// rivers: chains of >=3 consecutive lines with overlapping wide gaps
G.rivers=function(lay,minW){
  minW=minW||0.34; const out=[]; const n=lay.length;
  const wide=lay.map(l=>l.gaps.map((g,i)=>({...g,i})).filter(g=>g.w>=minW));
  const id=(i,j)=>i+':'+j; const seen=new Set();
  for(let i=0;i<n-2;i++) for(const g of wide[i]){
    if(seen.has(id(i,g.i))) continue;
    const chain=[{line:i,g}]; let cur=g, li=i;
    while(li+1<n-1){ // exclude last line (ragged)
      const nx=wide[li+1].find(h=>Math.min(h.x1,cur.x1)-Math.max(h.x0,cur.x0)>0.5*Math.min(h.w,cur.w));
      if(!nx) break; chain.push({line:li+1,g:nx}); cur=nx; li++; }
    if(chain.length>=3){ chain.forEach(c=>seen.add(id(c.line,c.g.i))); out.push(chain); }
  }
  return out;
};
G.stats=function(res,lay){
  const ls=res.lines; const body=ls.filter(l=>!l.fin);
  return {lines:ls.length,total:Math.round(res.total),worst:Math.round(Math.max(0,...body.map(l=>l.bad))),hyph:ls.filter(l=>l.hy).length,
    over:ls.filter(l=>l.over).length,loose:body.filter(l=>l.r>1).length,tight:body.filter(l=>l.r<-0.5).length,
    rivers:lay?G.rivers(lay).length:0};
};
if(typeof module!=='undefined') module.exports=G; else root.Galley=G;
})(this);
