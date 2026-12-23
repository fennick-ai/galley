const G=require('../core.js');
const meas=s=>s.length*0.5; // monospace 0.5em
const txt='the quick brown fox jumps over the lazy dog and runs through the con·sid·er·a·tion of end·less af·ter·noons in the park';
const P=G.build(txt,meas,{hyph:true});
for(const L of [6,9,12,20]){
  const o=G.optimal(P,L),g=G.greedy(P,L);
  console.log(L,'opt',o.lines.length,Math.round(o.total),'greedy',g.lines.length,Math.round(g.total));
  const lay=G.layout(P,o,L); console.log(lay.map(l=>l.runs.map(r=>r.s).join(' ')+' |w='+l.width.toFixed(2)).join('\n'));
}
