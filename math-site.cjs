const fs=require("fs"),path=require("path");
const {chromium}=require(process.env.AV_PLAYWRIGHT||'playwright');
const MarkdownIt=require(process.env.AV_MARKDOWN_IT||'markdown-it');
const md=new MarkdownIt({html:false});
const escape=md.utils.escapeHtml;
const source=fs.readFileSync(path.join(__dirname,'source/definitions.md'),'utf8').replace(/\r\n/g,'\n');
const output=__dirname;
const math=new Map();
function addMath(key,tex,display){
 if(!tex.trim()||math.has(key)) throw Error('Empty or duplicate formula: '+key);
 math.set(key,{tex,display});
 return '<'+(display?'div class="formula"':'span class="inline-math"')+' data-math="'+key+'">@@MATH_'+key+'@@</'+(display?'div':'span')+'>';
}
// Parse formulas before Markdown can interpret subscripts or backslashes.
md.block.ruler.before('fence','display_math',(state,start,end,silent)=>{
 const line=i=>state.src.slice(state.bMarks[i]+state.tShift[i],state.eMarks[i]).trim();
 const marker=line(start).match(/^<!--\s*formula:\s*([\w-]+)\s*-->$/);
 const open=start+Number(!!marker);
 if(open>=end||line(open)!=='$$')return false;
 if(silent)return true;
 let close=open+1;
 while(close<end&&line(close)!=='$$')close++;
 if(close===end)throw Error('Missing closing $$ at line '+(open+1));
 const tex=state.getLines(open+1,close,0,false).trim();
 const token=state.push('html_block','',0);
 token.content=addMath(marker?.[1]||'block'+math.size,tex,true)+'\n';
 state.line=close+1;
 return true;
},{alt:['paragraph']});
md.inline.ruler.before('escape','inline_math',(state,silent)=>{
 const pos=state.pos;
 if(state.src[pos]!=='$'||state.src[pos+1]==='$')return false;
 let end=pos+1;
 while(end<state.posMax&&(state.src[end]!=='$'||state.src[end-1]==='\\'))end++;
 if(end===state.posMax||end===pos+1)return false;
 if(!silent)state.push('html_inline','',0).content=addMath('inline'+math.size,state.src.slice(pos+1,end),false);
 state.pos=end+1;return true;
});
md.renderer.rules.table_open=()=>'<div class="table-wrap"><table>\n';
md.renderer.rules.table_close=()=>'</table></div>\n';

const headings=[...source.matchAll(/^(?:<!--\s*section:\s*([\w-]+)\s*\|\s*(.+?)\s*-->\n)?## (.+)$/gm)];
const title=source.match(/^# (.+)$/m);
if(!title||!headings.length)throw Error('Expected a title and at least one section');
const intro=md.render(source.slice(title.index+title[0].length,headings[0].index));
const ids=new Set(['top']);
const links=[];
const sections=headings.map((match,i)=>{
 const heading=match[3].trim();
 const id=match[1]||heading.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 if(!id||ids.has(id))throw Error('Invalid or duplicate section: '+id);
 ids.add(id);
 links.push('<a href="#'+id+'">'+escape(match[2]||heading)+'</a>');
 const content=source.slice(match.index+match[0].length,headings[i+1]?.index);
 return '<section id="'+id+'"><h2>'+(i+1)+'. '+md.renderInline(heading)+'</h2>\n'+md.render(content)+'</section>';
});
const pageTitle=escape(title[1]);
const template=fs.readFileSync(path.join(__dirname,'source/definitions.template.html'),'utf8');
const fields={title:pageTitle,intro,links:links.join(''),sections:sections.join('\n')};
const page=template.replace(/\{\{(\w+)\}\}/g,(_,key)=>fields[key]);
(async()=>{
 const browser=await chromium.launch({timeout:45000,args:["--disable-gpu"],executablePath:process.env.AV_CHROMIUM});
 try{
 const p=await browser.newPage();
 await p.evaluate(()=>{window.MathJax={startup:{typeset:false},svg:{fontCache:'none'}}});
 await p.addScriptTag({path:process.env.AV_MATHJAX||require.resolve('mathjax/es5/tex-svg-full.js')});
 const rendered=await p.evaluate(async entries=>{
  await MathJax.startup.promise;
  const result={};
  for(const [key,{tex,display}] of entries){
   const node=await MathJax.tex2svgPromise(tex,{display});
   if(node.querySelector('[data-mml-node=merror]'))throw Error('Invalid TeX: '+tex);
   const svg=node.querySelector('svg');
   svg.setAttribute('aria-label',tex);svg.removeAttribute('aria-hidden');svg.setAttribute('role','img');
   const mml=await MathJax.tex2mmlPromise(tex,{display});
   if(mml.includes('<merror'))throw Error('Invalid MathML: '+tex);
   // MathML Core browsers need Unicode glyphs for math alphabets other than normal.
   const glyphs={script:{G:'𝒢',V:'𝒱',E:'ℰ',I:'ℐ'},'double-struck':{V:'𝕍',A:'𝔸'},
     bold:{S:'𝐒',O:'𝐎'},'bold-italic':{v:'𝒗'}};
   const native=mml.replace(/>\s+</g,'><').replace(/<mi [^>]*mathvariant="([^"]+)"[^>]*>([A-Za-z])<\/mi>/g,
     (raw,variant,letter)=>glyphs[variant]?.[letter]?'<mi mathvariant="normal">'+glyphs[variant][letter]+'</mi>':raw);
   result[key]={svg:svg.outerHTML,mml:native};
  }
  return result;
 },[...math]);
 const html=page.replace(/@@MATH_([\w-]+)@@/g,(_,key)=>{
  const {mml,svg}=rendered[key],{tex,display}=math.get(key);
  const body=mml+svg+'<code class="tex-source">'+escape(tex)+'</code>';
  if(!display)return body;
  return '<div class="expression">'+body+'</div><button type="button" class="copy-tex" title="Copy LaTeX" aria-label="Copy LaTeX equation">Copy TeX</button>';
 });
 if(!process.argv.includes('--definitions')){
  const file=path.join(output,'index.html');
  const original=fs.readFileSync(file,'utf8');
  const home=original.replace(/<div class="formula" data-math="([\w-]+)">.*?<\/div>/gs,(_,key)=>{
   if(!rendered[key])throw Error('Missing shared formula: '+key);
   return '<div class="formula" data-math="'+key+'">'+rendered[key].svg+'</div>';
  });
  if(home!==original)fs.writeFileSync(file,home);
 }
 fs.writeFileSync(path.join(output,'definitions.html'),html);
 console.log('Rendered',sections.length,'sections and',math.size,'formulas.');
 if(process.argv.includes('--check')){
  fs.mkdirSync(path.join(__dirname,'preview'),{recursive:true});
  const assert=require('node:assert/strict');
  const url=require('node:url').pathToFileURL(path.join(output,'definitions.html')).href;
  for(const width of [1440,820,390]){
   await p.setViewportSize({width,height:880});
   await p.goto(url);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
     [...document.querySelectorAll('.jump a')].every(a=>document.getElementById(a.hash.slice(1))) &&
     !document.querySelector('[data-mml-node=merror]')));
   assert.equal(await p.locator('[data-math] math').count(),math.size);
   assert.equal(await p.locator('[data-math] svg[role=img]').count(),math.size);
   assert(await p.evaluate(()=>[...document.querySelectorAll('[data-math] math')].every(el=>el.getBoundingClientRect().width>0)));
   await p.locator('#local').evaluate(el=>el.scrollIntoView());
   await p.screenshot({path:path.join(__dirname,'preview','renyi-'+width+'.jpg'),quality:90});
   await p.click('[data-format=svg]');
   assert.equal(await p.locator('.expression > svg:visible').count(),[...math.values()].filter(x=>x.display).length);
   await p.click('[data-format=tex]');
   assert(await p.evaluate(()=>window.find('mathcal G=')));
   await p.click('[data-format=mathml]');
   assert(await p.evaluate(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('#local .expression math'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);return sel.toString().includes('=')}));
   await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>window.testTex=s}}));
   await p.locator('#local .copy-tex').first().click();
   assert(await p.evaluate(()=>window.testTex===document.querySelector('#local .expression .tex-source').textContent));
   console.log('Verified width',width);
  }
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
