// level audit with a fake proportional font: node tools/lv.js
const G=require('../core.js'),{TEXTS,LEVELS}=require('../texts.js');
const wid={i:.28,l:.28,t:.33,f:.33,j:.28,r:.38,' ':.25,m:.8,w:.74,'-':.33};
const meas=s=>[...s].reduce((a,c)=>a+(wid[c]||(c==c.toUpperCase()&&/[A-Z]/.test(c)?.68:.5)),0);
for(const lv of LEVELS){const tx=TEXTS.find(t=>t.id===lv.tx);const P=G.build(tx.t,meas,{hyph:lv.hyph});
 let best=null;for(let w=lv.w-2;w<=lv.w+2;w+=.25){const o=G.optimal(P,w),g=G.greedy(P,w);const r=g.total/o.total;if(!best||r>best.r)best={w,r,o:o.total,g:g.total,n:o.lines.length};}
 console.log(lv.n.padEnd(18),best.w,'ratio',best.r.toFixed(2),'opt',Math.round(best.o),'greedy',Math.round(best.g),'lines',best.n);}
