const fs=require('node:fs'),path=require('node:path');
const dir=__dirname;
const home=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const head=home.slice(0,home.indexOf('<header')).replace('Attribution Vergence · ICLR 2027','Beyond Accuracy · Attribution Vergence');
const text=`<main class="guide"><header id="top"><a href="index.html">← Attribution Vergence</a>
<h1>Beyond Accuracy: How Neural Networks Assemble Decisions</h1></header>
<article>
<section><h2>Two models, one right answer</h2><p>What can we learn about a decision by tracing the routes that contributed to it? Start with one attention head and follow its inputs through the network.</p><a href="index.html#inside-a-decision">Follow a decision →</a></section>
<section><h2>What counts as a contribution?</h2><p>Imagine dividing the same amount of credit between two routes. How would the measurement change if one route received almost all of it?</p><a href="index.html#effective-count">Try the route example →</a></section>
<section id="grokking"><h2>Learning after memorization</h2><p>Why can a model's internal measurements go up in one task and down in another? Compare modular addition with the ordered composition of permutations.</p><a href="index.html#grokking">View the training trajectory →</a></section>
<section id="transfer"><h2>When misleading evidence travels</h2><p>A perturbation is optimized on one model. How do we separate the strength of the original effect from the part that carries over to another model?</p><a href="index.html#transfer">Compare the targets →</a></section>
<section><h2>What can a measurement tell us?</h2><p>Connections between model behavior and internal structure suggest questions we can test with controlled interventions.</p><a href="definitions.html">Mathematical definitions →</a></section>
</article></main><footer><a href="index.html">Project page</a><a href="#top">Back to top ↑</a></footer></body></html>`;
fs.writeFileSync(path.join(dir,'blog.html'),head+text);
