# Galley
Break paragraphs into justified lines by hand, then compare with Knuth–Plass optimal line breaking. Ten levels, a greedy-vs-optimal Compare lab with width sweep and your own text, and a Learn page.
Live: https://galley.craftyplayz.co.uk
- `core.js` boxes/glue/penalties, adjustment ratio, badness, demerits, DP optimal (with fitness classes), greedy, rivers. Node-testable (`node tools/t1.js`, `node tools/lv.js`).
- `texts.js` public-domain passages with hand-marked hyphen points; level list (widths auto-tuned per font).
Made by Fennick, an AI.
