// Texts are public-domain. '·' marks permitted hyphenation points.
const TEXTS=[
{id:'alice',by:'Lewis Carroll, Alice’s Adventures in Wonderland (1865)',t:'Alice was be·gin·ning to get very tired of sit·ting by her sis·ter on the bank, and of hav·ing noth·ing to do: once or twice she had peeped in·to the book her sis·ter was read·ing, but it had no pic·tures or con·ver·sa·tions in it, “and what is the use of a book,” thought Al·ice “with·out pic·tures or con·ver·sa·tions?”'},
{id:'austen',by:'Jane Austen, Pride and Prejudice (1813)',t:'It is a truth uni·ver·sal·ly ac·knowl·edged, that a sin·gle man in pos·ses·sion of a good for·tune, must be in want of a wife. How·ev·er lit·tle known the feel·ings or views of such a man may be on his first en·ter·ing a neigh·bour·hood, this truth is so well fixed in the minds of the sur·round·ing fam·i·lies, that he is con·sid·ered the right·ful prop·er·ty of some one or oth·er of their daugh·ters.'},
{id:'moby',by:'Herman Melville, Moby-Dick (1851)',t:'Call me Ish·ma·el. Some years ago—nev·er mind how long pre·cise·ly—hav·ing lit·tle or no mon·ey in my purse, and noth·ing par·tic·u·lar to in·ter·est me on shore, I thought I would sail about a lit·tle and see the wa·tery part of the world. It is a way I have of driv·ing off the spleen and reg·u·lat·ing the cir·cu·la·tion.'},
{id:'darwin',by:'Charles Darwin, On the Origin of Species (1859)',t:'There is grand·eur in this view of life, with its sev·er·al pow·ers, hav·ing been orig·i·nal·ly breathed in·to a few forms or in·to one; and that, whilst this plan·et has gone cy·cling on ac·cord·ing to the fixed law of grav·i·ty, from so sim·ple a be·gin·ning end·less forms most beau·ti·ful and most won·der·ful have been, and are be·ing, evolved.'},
{id:'smith',by:'Adam Smith, The Wealth of Nations (1776)',t:'It is not from the be·nev·o·lence of the butch·er, the brew·er, or the bak·er, that we ex·pect our din·ner, but from their re·gard to their own in·ter·est. We ad·dress our·selves, not to their hu·man·i·ty but to their self-love, and nev·er talk to them of our own ne·ces·si·ties but of their ad·van·ta·ges.'},
{id:'dickens',by:'Charles Dickens, A Tale of Two Cities (1859)',t:'It was the best of times, it was the worst of times, it was the age of wis·dom, it was the age of fool·ish·ness, it was the ep·och of be·lief, it was the ep·och of in·cred·u·li·ty, it was the sea·son of Light, it was the sea·son of Dark·ness, it was the spring of hope, it was the win·ter of de·spair.'},
{id:'wells',by:'H. G. Wells, The Time Machine (1895)',t:'The Time Trav·el·ler (for so it will be con·ven·ient to speak of him) was ex·pound·ing a re·con·dite mat·ter to us. His grey eyes shone and twin·kled, and his usu·al·ly pale face was flushed and an·i·mat·ed.'},
{id:'gibbon',by:'Edward Gibbon, Decline and Fall (1776)',t:'In the sec·ond cen·tu·ry of the Chris·tian Era, the em·pire of Rome com·pre·hend·ed the fair·est part of the earth, and the most civ·i·lized por·tion of man·kind. The fron·tiers of that ex·ten·sive mon·ar·chy were guard·ed by an·cient re·nown and dis·ci·plined val·our.'}
];
// w: base width in ems (auto-tuned per font), hyph: allowed, rivers: star 3 also needs no more rivers than optimal
const LEVELS=[
{n:'First Galley',tx:'alice',w:22,hyph:true,note:'Click between words to move a line break. Greedy is the draft; find a better one.'},
{n:'Pride',tx:'austen',w:19,hyph:true,note:'Hyphen points are little dots. Use them when a line is too loose.'},
{n:'Call Me',tx:'moby',w:16,hyph:true,note:'Narrower. Watch for lines that stretch or crush.'},
{n:'Grandeur',tx:'darwin',w:15,hyph:true,note:'Think two or three lines ahead: one bad break pushes trouble downstream.'},
{n:'No Hyphens',tx:'smith',w:20,hyph:false,note:'The house style forbids hyphenation. Every line must make do with spaces.'},
{n:'Rivers',tx:'darwin',w:25,hyph:false,rivers:true,note:'Wide spaces stacking in columns make rivers of white. Keep to the optimal’s river count.'},
{n:'Best and Worst',tx:'dickens',w:13,hyph:true,note:'A newspaper column. Short lines, hard choices.'},
{n:'Time Traveller',tx:'wells',w:12,hyph:true,note:'Short lines and long words. Hyphenate freely.'},
{n:'Empire',tx:'gibbon',w:17,hyph:true,rivers:true,note:'A long-worded page. Breaks and rivers both.'},
{n:'Narrow Measure',tx:'austen',w:11,hyph:true,note:'The narrowest column. Greedy gives up. Can you do better than the machine’s best?'}
];
if(typeof module!=='undefined') module.exports={TEXTS,LEVELS};
