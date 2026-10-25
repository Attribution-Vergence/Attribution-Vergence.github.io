(() => {
  'use strict';
  const meta = {
    attention:{name:'Multi-head attention',m:'\\mathrm{L0.Attn}',node:'i=(h,q)',route:'k',n:4,rows:4,dim:'d_h',routeCount:'L',native:'\\mathbf O_q^{(h)}=\\sum_k A^{(h)}_{q,k}\\mathbf V_k^{(h)}',field:'\\mathbf S^F_{i,:,k}=\\int_\\gamma\\nabla_{\\mathbf O_q^{(h)}}F\\odot\\mathrm d(A^{(h)}_{q,k}\\mathbf V_k^{(h)})',note:'The original module includes Q/K/V projections, attention routing, concatenation, and the output projection. The measurement is at one head h and query q, before concatenation and output projection. Each source feature and attribution column retains the complete per-head vector.'},
    convolution:{name:'Convolution',m:'\\mathrm{L3.Conv}',node:'i=u',route:'(c,\\delta)',n:18,rows:3,dim:'C_{\\mathrm{out}}',routeCount:'C_{\\mathrm{in}}|\\mathcal K|',native:'\\mathbf O_{u,:}=\\sum_{c,\\delta}\\mathbf W_{:,c,\\delta}X_{c,\\pi(u,\\delta)}',field:'\\mathbf S^F_{i,:,(c,\\delta)}=\\int_\\gamma\\nabla_{\\mathbf O_{u,:}}F\\odot\\bigl(\\mathbf W_{:,c,\\delta}\\,\\mathrm dX_{c,\\pi(u,\\delta)}\\bigr)',note:'Each route (c,δ) combines one input-channel value with a vector of weights across all output channels. The graph displays that route bundle at vector scale. Input channels remain distinct routes; the bias is fixed context.'},
    depthwise:{name:'Depthwise convolution',m:'\\mathrm{L3.DWConv}',node:'i=u',route:'\\delta',n:9,rows:3,dim:'C',routeCount:'|\\mathcal K|',native:'\\mathbf O_{u,:}=\\sum_\\delta\\mathbf W_{:,\\delta}\\odot\\mathbf X_{:,\\pi(u,\\delta)}',field:'\\mathbf S^F_{i,:,\\delta}=\\int_\\gamma\\nabla_{\\mathbf O_{u,:}}F\\odot\\bigl(\\mathbf W_{:,\\delta}\\odot\\mathrm d\\mathbf X_{:,\\pi(u,\\delta)}\\bigr)',note:'Channel-specific kernels act independently, but a local spatial node retains the complete channel vector. Only spatial offset δ is reduced. The route contribution and its attribution column remain full channel vectors.'},
    mlp:{name:'Position-wise MLP',m:'\\mathrm{L0.MLP}',node:'i=t',route:'j',n:5,rows:3,dim:'d_{\\mathrm{model}}',routeCount:'d_{\\mathrm{mlp}}',native:'\\mathbf O_{t,:}=\\sum_j\\mathbf W^{(2)}_{:,j}H_{t,j}',field:'\\mathbf S^F_{i,:,j}=\\int_\\gamma\\nabla_{\\mathbf O_{t,:}}F\\odot\\bigl(\\mathbf W^{(2)}_{:,j}\\,\\mathrm dH_{t,j}\\bigr)',note:'The full MLP contains the first projection, GELU/dropout, and the second projection. The measured operation is the second projection. Route j pairs a hidden-unit scalar with a full model-space weight column; the displayed bundle and output remain vectors.'}
  };
  const conditions = {
    linearity:{name:'Linearity',classic:'Linearity',formula:'\\mathbf S_i^{c_1F_1+c_2F_2}=c_1\\mathbf S_i^{F_1}+c_2\\mathbf S_i^{F_2}',body:'The graph, reference, groups, and path are fixed. Attribution is linear in the downstream scalar objective.'},
    null:{name:'Null response',classic:'Null player',formula:'\\mathbf S^F_{i,y,z}=0\\quad\\text{for a null input edge}',body:'Nullity is defined through the declared interventions. Adding an inactive coordinate supplies zero attribution, while matched consistency preserves the original entries.'},
    symmetry:{name:'Matched symmetry',classic:'Symmetry',formula:'e_{i,y,z}\\longleftrightarrow e^{\\prime}_{i^{\\prime},y^{\\prime},z^{\\prime}}\\quad\\Longrightarrow\\quad\\mathbf S^F_{i,y,z}=\\mathbf S^{F^{\\prime}}_{i^{\\prime},y^{\\prime},z^{\\prime}}',body:'Match intervention responses, references, paths, and routing groups. The correspondence respects output groups; equality is required for these matched problems.'},
    aggregation:{name:'Aggregation consistency',classic:'Efficiency',formula:'\\mathbb A_i[\\mathbf S_i^F]_y=\\sum_z\\mathbf S^F_{i,y,z}=\\mathbf S^F_{\\mathrm{post},i,y}',body:'The summed incoming credits match the independently specified output attribution. The dashed classical-to-local arrow is a design correspondence. Ordinary input Shapley efficiency alone does not establish this paired closure.'}
  };
  const consequences = {
    scale:{label:'Scale invariance',ingredients:['linearity','definition'],formula:'\\mathbb V_{\\mathbb A}^{(m)}(c\\mathbf S^F)=\\mathbb V_{\\mathbb A}^{(m)}(\\mathbf S^F),\\qquad I^{(m)}(c\\mathbf S^F)=|c|I^{(m)}(\\mathbf S^F),\\quad c\\ne0',body:'A common nonzero scale preserves the three complexity statistics and normalized local weights. Module output importance scales with its magnitude.'},
    padding:{label:'Inactive coordinates',ingredients:['null','symmetry','definition'],formula:'\\mathrm D((\\boldsymbol v,0))=\\mathrm D(\\boldsymbol v)',body:'Null response supplies zeros and matched consistency preserves existing entries. The norm identity then gives padding invariance.'},
    replication:{label:'Matched duplication',ingredients:['linearity','symmetry','definition'],formula:'\\mathrm D(\\widetilde{\\mathbf S}_i^F)=r\\,\\mathrm D(\\mathbf S_i^F),\\quad\\mathrm D(\\widetilde{\\mathbb A}_i[\\widetilde{\\mathbf S}_i^F])=r\\,\\mathrm D(\\mathbb A_i[\\mathbf S_i^F])',body:'Under the specified matched replication, both local log effective dimensions increase by log₂r. Their difference is unchanged. Coordinate replication is a separate construction with its own matching assumptions.'},
    entropy:{label:'Entropy and bounds',ingredients:['definition'],formula:'\\mathbb V_{\\mathbb A_i}(\\mathbf S_i^F)=H_2(Y,Z)-H_2(Y)\\quad\\text{if }\\mathbf S_i^F\\geq0',body:'Nonnegative fields produce the marginal-distribution identity. The signed bounds follow from the dimensional ratio and field sizes; cancellation changes the absolute-mass interpretation.'},
    stability:{label:'Error stability',ingredients:['definition'],formula:'\\left|\\mathbb V_{\\mathbb A_i}(\\mathbf S_i^F+\\boldsymbol\\epsilon_i)-\\mathbb V_{\\mathbb A_i}(\\mathbf S_i^F)\\right|\\leq4\\log_2\\frac{1+\\eta}{1-\\eta}',body:'The condition η<1 controls relative L₁ and L₂ errors on both the incoming and output fields. This extra error assumption is essential.'}
  };
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const math=(s,display=true)=>'<div class="av-math">'+(display?'\\[':'\\(')+esc(s)+(display?'\\]':'\\)')+'</div>';
  let sequence=0,svgId=0,typesetQueue=Promise.resolve();
  function clearMath(root){if(window.MathJax&&window.MathJax.typesetClear)window.MathJax.typesetClear([root]);}
  function typeset(root){const mj=window.MathJax;if(!mj||!mj.typesetPromise)return;typesetQueue=typesetQueue.catch(()=>{}).then(()=>mj.startup.promise).then(async()=>{if(!root.isConnected)return;await mj.typesetPromise([root]);for(const holder of root.querySelectorAll('[data-av-tex]')){if(!holder.isConnected)continue;const converted=await mj.tex2svgPromise(holder.getAttribute('data-av-tex'),{display:false});const graphic=converted.querySelector('svg');if(!graphic)continue;const bounds=graphic.getAttribute('viewBox').split(/\s+/).map(Number),width=bounds[2]*22/1000,height=bounds[3]*22/1000;graphic.setAttribute('x',Number(holder.dataset.avX)+(Number(holder.dataset.avWidth)-width)/2);graphic.setAttribute('y',Number(holder.dataset.avY)+Math.max(0,(54-height)/2));graphic.setAttribute('width',width);graphic.setAttribute('height',height);graphic.classList.add('av-svg-formula');graphic.removeAttribute('style');holder.replaceChildren(graphic);}}).catch(error=>console.error('Figure math rendering failed',error));}
  const label=(x,y,s,size=16,anchor='middle',color='#24343e')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+Math.max(16,Math.min(size,22))+'" fill="'+color+'">'+esc(s)+'</text>';
  const labelLines=(x,y,lines,size=16)=>lines.map((line,j)=>label(x,y+22*j,line,size)).join('');
  const edge=(x1,y1,x2,y2,active=false,dash=false,attrs='')=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" fill="none" stroke="'+(active?'#28769a':'#afbec5')+'" stroke-width="'+(active?2.8:1.25)+'" marker-end="url(#ARROW)" '+(dash?'stroke-dasharray="4 6" ':'')+attrs+'/>';
  function vertex(x,y,title,kind='plain',active=false,attrs=''){const fills={plain:'#fff',route:'#e8f2f7',output:'#e7f1ec',node:'#f1edf7'};const words=title.split(' '),middle=Math.ceil(words.length/2);const lines=title.length>20&&words.length>1?[words.slice(0,middle).join(' '),words.slice(middle).join(' ')]:[title];return '<g '+attrs+'><circle cx="'+x+'" cy="'+y+'" r="'+(active?10:7)+'" fill="'+fills[kind]+'" stroke="'+(active?'#28769a':'#758992')+'" stroke-width="'+(active?2.5:1.5)+'"/>'+labelLines(x,y+29,lines,16)+'</g>';}
  function svg(body,title,h=410,w=760){const id='av2-arrow-'+(++svgId);return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(title)+'"><defs><marker id="'+id+'" viewBox="0 0 10 10" refX="10" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker></defs>'+body.replaceAll('ARROW',id)+'</svg>';}
  function matrix(x,y,rows,cols,cw,ch,cell,title){
    let s=label(x+cols*cw/2,y-20,title,23);
    s+='<path d="M'+(x-7)+' '+(y-5)+'h-8v'+(rows*ch+10)+'h8M'+(x+cols*cw+7)+' '+(y-5)+'h8v'+(rows*ch+10)+'h-8" fill="none" stroke="#647780" stroke-width="1.5"/>';
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const style=cell(r,c)||{};s+='<g '+(style.attrs||'')+'><rect x="'+(x+c*cw+2)+'" y="'+(y+r*ch+2)+'" width="'+(cw-4)+'" height="'+(ch-4)+'" rx="2" fill="'+(style.fill||'#eff3f4')+'" stroke="'+(style.stroke||'#dbe3e7')+'" stroke-width="'+(style.stroke?2:0.8)+'"/>'+(style.text?label(x+(c+.5)*cw,y+(r+.5)*ch+5,style.text,13):'')+'</g>';}
    return s;
  }

  function pipelineMath(x,y,w,tex){
    return '<g data-av-tex="'+esc(tex)+'" data-av-x="'+x+'" data-av-y="'+y+'" data-av-width="'+w+'"></g>';
  }
  function tensor(x,y,w,h,color='#dcebf3',active=false,rows=1,attrs='',projection={dx:15,dy:12}){
    const dx=projection.dx,dy=projection.dy,stroke=active?'#28769a':'#637a85';
    let out='<g '+attrs+'><path d="M'+x+' '+y+'l'+dx+' -'+dy+'h'+w+'l-'+dx+' '+dy+'Z" fill="'+color+'" stroke="'+stroke+'" stroke-width="'+(active?2:1)+'"/><path d="M'+(x+w)+' '+y+'l'+dx+' -'+dy+'v'+h+'l-'+dx+' '+dy+'Z" fill="'+color+'" opacity=".72" stroke="'+stroke+'"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="'+(active?2.5:1)+'"/>';
    for(let row=1;row<rows;row++)out+='<path d="M'+x+' '+(y+row*h/rows)+'h'+w+'" stroke="'+stroke+'" opacity=".5"/>';
    return out+'</g>';
  }
  function pipeLabel(x,y,text){return label(x,y,text,20);}
  function featureMap(x,y,w,h,color,active=false,depth=15){let out=tensor(x,y,w,h,color,active,5,'',{dx:depth,dy:depth*.8});for(let col=1;col<5;col++)out+='<path d="M'+(x+col*w/5)+' '+y+'v'+h+'" stroke="#6f8792" opacity=".32"/>';return out;}
  function curve(points,active=false,dash=false){return '<path d="'+points+'" fill="none" stroke="'+(active?'#28769a':'#9caeb7')+'" stroke-width="'+(active?3:1.7)+'" marker-end="url(#ARROW)" '+(dash?'stroke-dasharray="4 7"':'')+'/>';}
  function originalAttention(s){
    const d=meta[s.arch];
    let out=tensor(30,249,62,112,'#e1eee6',false,4)+pipelineMath(6,378,114,'\\mathbf X');
    const rows=[126,270,414],names=['Q','K','V'],colors=['#eedcec','#f6e7bc','#dcecf4'];
    rows.forEach((y,j)=>{out+=curve('M93 302H112V'+(y+25)+'H132',j===2);out+=tensor(133,y,53,47,colors[j])+pipelineMath(125,y+48,76,'W_'+names[j]);out+=edge(188,y+24,237,y+24,j===2);out+=tensor(238,y,70,54,colors[j],j===2,d.n)+pipelineMath(217,y-53,117,'\\mathbf '+names[j]+'^{(h)}');const chosen=j===0?s.site:s.route;out+='<rect x="238" y="'+(y+chosen*54/d.n)+'" width="70" height="'+(54/d.n)+'" fill="'+(j===0?'#72558a':'#28769a')+'" opacity=".38" data-av-'+(j===0?'query':'route')+'="'+chosen+'"/>';});
    out+=curve('M309 153H324V238H331',true)+curve('M309 296H324V260H331',true);
    out+=tensor(333,220,67,58,'#dcecf4',true,3)+pipelineMath(322,278,100,'A^{(h)}');
    out+=pipeLabel(366,166,'Scores');out+=pipeLabel(366,192,'Softmax');
    out+=curve('M367 337V377',true)+curve('M309 441H319V396H331',true);
    out+=tensor(332,377,67,38,'#d4e9de',true)+pipelineMath(308,422,137,'\\mathbf O_q^{(h)}');
    out+=curve('M366 474V514',false)+label(295,501,'⋯',22);
    out+=tensor(309,516,93,34,'#e8e2f0')+pipeLabel(355,580,'Concat + output');
    out+=pipelineMath(285,590,140,'W_O');
    out+=pipeLabel(135,94,'Q/K/V projections');
    return out;
  }
  function originalConv(s,depth=false){
    if(!depth){
      const point=(row,col)=>[210+(col-row)*28,361+(col+row)*16];
      const offset=s.route%9,row=s.site+Math.floor(offset/3),col=1+offset%3;
      const corners=(r,c)=>[point(r,c),point(r,c+1),point(r+1,c+1),point(r+1,c)].map(p=>p.join(',')).join(' ');
      let out=pipeLabel(250,86,'Output feature');
      out+='<rect x="202" y="114" width="96" height="63" fill="#eef5ef" stroke="#72558a" stroke-width="2"/>';
      out+=pipelineMath(192,119,115,'\\mathbb R^{C_{\\mathrm{out}}}');
      out+=edge(248,258,248,183,true);
      out+='<rect x="43" y="210" width="143" height="91" rx="2" fill="#fafbfd" stroke="#28769a" stroke-width="1.7" stroke-dasharray="5 6"/>';
      const channel=Math.floor(s.route/9);
      out+=pipeLabel(115,238,'Kernel weights')+pipelineMath(49,248,131,'\\mathbf W_{:,c_'+(channel+1)+',\\delta_'+(offset+1)+'}');
      out+=pipelineMath(1,230,40,'\\sum')+edge(189,262,226,278,true,true);
      for(let r=0;r<5;r++)for(let c=0;c<5;c++){
        const inside=r>=s.site&&r<s.site+3&&c>=1&&c<4,selected=r===row&&c===col;
        out+='<polygon points="'+corners(r,c)+'" fill="'+(selected?'#b9d9e9':inside?'#e1edf4':'#f7f9fa')+'" stroke="#637a85" stroke-width="1.1"'+(selected?' data-av-selected-native-route="'+s.route+'"':'')+'/>';
      }
      const bases=[point(row,col),point(row,col+1),point(row+1,col+1),point(row+1,col)],height=72;
      const raised=(p,level)=>[p[0],p[1]-height+level*height/2];
      const polygon=(points,fill)=>'<polygon points="'+points.map(p=>p.join(',')).join(' ')+'" fill="'+fill+'" stroke="#28769a" stroke-width="1.6"/>';
      out+='<g data-av-voxel="true" data-av-channel="'+channel+'" data-av-offset="'+offset+'">';
      for(let c=0;c<2;c++){
        const top=bases.map(p=>raised(p,c)),bottom=bases.map(p=>raised(p,c+1)),selected=c===channel;
        out+='<g data-av-channel-band="'+c+'" data-av-active="'+selected+'">';
        out+=polygon([top[3],top[2],bottom[2],bottom[3]],selected?'#97cbe1':'#e9f2f7');
        out+=polygon([top[2],top[1],bottom[1],bottom[2]],selected?'#6dadca':'#d5e6ef');
        out+='</g>';
      }
      out+=polygon(bases.map(p=>raised(p,0)),channel===0?'#c4e2ee':'#edf5f8')+'</g>';
      const start=raised(bases[0],0);
      out+=curve('M'+start[0]+' '+(start[1]-3)+'L248 298',true);
      out+='<circle cx="248" cy="278" r="18" fill="#edf5f8" stroke="#28769a" stroke-width="2.3"/>';
      out+=pipelineMath(221,251,54,'\\times');
      out+=pipeLabel(209,554,'Spatial feature map');
      out+=pipelineMath(26,578,371,'\\mathbf X_{:,\\pi(u,\\delta)}\\in\\mathbb R^{C_{\\mathrm{in}}}');
      out+=pipelineMath(51,643,321,'\\mathbf O_{u,:}\\in\\mathbb R^{C_{\\mathrm{out}}}');
      return out;
    }
    let out=pipeLabel(75,85,'Channels')+pipeLabel(198,85,'Own kernel')+pipeLabel(326,85,'Output maps');
    const colors=['#eedfec','#e1ecd9','#d9e9f2'];
    [137,301,465].forEach((y,c)=>{
      out+=featureMap(29,y,77,64,colors[c])+edge(124,y+30,170,y+30,true);
      out+=featureMap(174,y+7,45,44,'#e1e3e4',true,5)+edge(226,y+29,278,y+29,true);
      out+=featureMap(281,y,82,64,colors[c],true);
      out+='<rect x="'+(174+(s.route%3)*9)+'" y="'+(y+7+Math.floor(s.route/3)*44/5)+'" width="9" height="'+(44/5)+'" fill="#28769a" opacity=".5" data-av-selected-native-route="'+s.route+'"/>';
      const destination=600+(c+.5)*48/3;
      out+=curve('M378 '+(y+32)+'H'+(385+8*c)+'V'+destination+'H275',true);
    });
    out+=tensor(133,600,127,48,'#dcebe3',true,3);
    out+='<rect x="'+(157+s.site*29)+'" y="600" width="20" height="48" fill="none" stroke="#72558a" stroke-width="3"/>';
    out+=pipelineMath(101,661,203,'\\mathbf O_{u,:}');
    return out;
  }
  function originalMLP(s){
    const inputs=[211,340,469],hidden=[155,245,335,425,515],outputs=[215,340,465];
    let out=pipeLabel(69,89,'Input')+pipeLabel(204,89,'Hidden')+pipeLabel(337,89,'Output');
    out+=pipeLabel(204,121,'GELU / dropout');
    inputs.forEach(iy=>hidden.forEach(hy=>{out+=edge(84,iy,187,hy,false);}));
    hidden.forEach((hy,j)=>outputs.forEach(oy=>{out+=edge(221,hy,319,oy,j===s.route);}));
    inputs.forEach(y=>{out+='<circle cx="69" cy="'+y+'" r="14" fill="#dce9f2" stroke="#637a85" stroke-width="2"/>';});
    hidden.forEach((y,j)=>{out+='<circle cx="204" cy="'+y+'" r="15" fill="'+(j===s.route?'#badceb':'#e9e1ef')+'" stroke="'+(j===s.route?'#28769a':'#72558a')+'" stroke-width="2" data-av-selected-native-route="'+j+'" data-av-route="'+j+'" role="button" tabindex="0" aria-label="Hidden neuron '+(j+1)+'"/>';});
    outputs.forEach(y=>{out+='<circle cx="337" cy="'+y+'" r="15" fill="#d5e9df" stroke="#287957" stroke-width="2"/>';});
    out+=label(69,559,'⋮',22)+label(204,559,'⋮',22)+label(337,559,'⋮',22);
    out+=pipelineMath(88,593,97,'W^{(1)}')+pipelineMath(222,593,98,'W^{(2)}');
    out+=pipelineMath(2,647,135,'\\mathbf x_t')+pipelineMath(142,647,125,'\\mathbf H_t')+pipelineMath(264,647,153,'\\mathbf O_t');
    return out;
  }
  function routeIndices(s,d){return d.n<=3?Array.from({length:d.n},(_,j)=>j):[0,s.route===0||s.route===d.n-1?Math.floor(d.n/2):s.route,d.n-1];}
  function nodeIndex(s,site=s.site){return s.arch==='attention'?'(1,'+(site+1)+')':s.arch==='mlp'?String(site+1):'('+(site+1)+',2)';}
  function routeLabel(s,z,compact=false){
    if(s.arch==='convolution')return (compact?'':'z=')+'(c_'+(Math.floor(z/9)+1)+',\\delta_'+(z%9+1)+')';
    return (s.arch==='attention'?'k':s.arch==='mlp'?'j':'\\delta')+'='+(z+1);
  }
  function inputBundle(s,z,d){
    if(s.arch==='attention')return '\\mathbf V_{'+(z+1)+'}^{(h)}';
    if(s.arch==='convolution')return '\\mathbf W_{:,c,\\delta}X_{c,\\pi(u,\\delta)}';
    if(s.arch==='depthwise')return '\\mathbf W_{:,\\delta}\\odot\\mathbf X_{:,\\pi(u,\\delta)}';
    return '\\mathbf W^{(2)}_{:,j}H_{t,j}';
  }
  function vectorGraph(s,d,indices){
    const ys=[145,321,497];let out='';
    if(s.arch!=='attention')out+='<path d="M443 101H788V597H443Z" fill="#f8f5fa" stroke="#b6a8c8" stroke-dasharray="5 7"/>';
    indices.forEach((z,j)=>{
      const y=ys[j],active=z===s.route;
      out+=tensor(454,y-10,92,25,active?'#c3e0ee':'#eaf0f4',active,1,'data-av-route="'+z+'" role="button" tabindex="0" aria-label="Follow vector route '+(z+1)+'"');
      out+=pipelineMath(405,y+17,200,inputBundle(s,z,d));
      out+=pipelineMath(430,y+54,150,'\\in\\mathbb R^{'+d.dim+'}');
      out+=edge(562,y+4,703,319,active);
      out+='<g data-av-route="'+z+'" role="button" tabindex="0" aria-label="Select route vertex '+(z+1)+'"><circle cx="555" cy="'+(y+4)+'" r="9" fill="'+(active?'#c3e0ee':'white')+'" stroke="#28769a" stroke-width="2"/></g>';
      if(s.arch==='attention')out+=pipelineMath(574,y-75,135,'A_{q,'+(z+1)+'}^{(h)}');
      else out+=pipelineMath(570,y-73,137,routeLabel(s,z));
      if(j<2&&indices[j+1]-z>1)out+=label(511,y+150,'⋮',22);
    });
    out+='<circle cx="730" cy="319" r="34" fill="#f0e8f7" stroke="#d4c3e4" stroke-width="1.5"/><circle cx="730" cy="319" r="23" fill="#d6c0e8" stroke="#684388" stroke-width="3"/>'+pipelineMath(671,241,118,'a_{'+nodeIndex(s)+'}');
    out+=curve('M730 345V590',true)+tensor(661,608,113,25,'#d3e9de',true);
    const output=s.arch==='attention'?'\\mathbf O_q^{(h)}':s.arch==='mlp'?'\\mathbf O_{t,:}':'\\mathbf O_{u,:}';
    out+=pipelineMath(603,630,226,output)+pipelineMath(603,680,226,'\\in\\mathbb R^{'+d.dim+'}');
    return out;
  }
  function vectorField(s,d,indices){
    const index=nodeIndex(s);
    let out=pipelineMath(812,101,380,'\\mathbf S_{'+index+'}^F\\in\\mathbb R^{'+d.dim+'\\times '+d.routeCount+'}');
    const xs=[863,967,1071];
    indices.forEach((z,j)=>{
      const x=xs[j],active=z===s.route;
      out+=tensor(x,270,43,140,active?'#b9ddee':'#e6eff4',active,1,'data-av-route="'+z+'" role="button" tabindex="0" aria-label="Select attribution-vector column '+(z+1)+'"');
      out+=pipelineMath(x-27,211,113,routeLabel(s,z,true));
      out+=curve('M'+(x+23)+' 421V481L1002 510',active);
      if(j<2&&indices[j+1]-z>1)out+=label(x+80,317,'⋯',22);
    });
    out+=pipelineMath(812,155,380,'\\mathbf S^F_{'+index+',:,z}\\in\\mathbb R^{'+d.dim+'}');
    out+='<circle cx="1002" cy="525" r="15" fill="#eee6f4" stroke="#72558a" stroke-width="2"/>'+pipelineMath(1042,498,126,'\\mathbb A_{'+index+'}');
    out+=edge(1002,543,1002,607,true)+tensor(949,610,114,26,'#d3e9de',true);
    out+=pipelineMath(812,651,380,'\\mathbb A_{'+index+'}[\\mathbf S_{'+index+'}^F]\\in\\mathbb R^{'+d.dim+'}');
    return out;
  }
  function pipelineDrawing(s,d){
    const indices=routeIndices(s,d);
    let out=pipeLabel(198,41,'01  Original module')+pipeLabel(630,41,'02  Computational graph')+pipeLabel(1005,41,'03  Attribution field');
    out+=label(409,41,'→',22)+label(803,41,'→',22);
    out+='<path d="M420 78V709M805 78V709" stroke="#dce5e9" stroke-width="1"/>';
    out+=s.arch==='attention'?originalAttention(s):s.arch==='mlp'?originalMLP(s):originalConv(s,s.arch==='depthwise');
    out+=vectorGraph(s,d,indices)+vectorField(s,d,indices);
    return svg('<g transform="translate(42,26)">'+out+'</g>','Original '+d.name+', its vector-level computational graph, and its route-vector attribution field shown together.',782,1284);
  }
  function picks(labels,attr,selected){return '<div class="av-picks">'+labels.map((name,j)=>'<button type="button" '+attr+'="'+j+'" aria-pressed="'+(j===selected)+'">'+esc(name)+'</button>').join('')+'</div>';}
  function controls(s,d){
    const siteLabels=Array.from({length:d.rows},(_,j)=>'\\(a_{'+nodeIndex(s,j)+'}\\) · '+(s.arch==='attention'?'query vector '+(j+1):s.arch==='mlp'?'token '+(j+1):'position '+(j+1)));
    const routes=Array.from({length:d.n},(_,z)=>s.arch==='convolution'?'c'+(Math.floor(z/9)+1)+' · δ'+(z%9+1):(s.arch==='attention'?'k':s.arch==='mlp'?'j':'δ')+(z+1));
    return '<div class="av-node-picker" data-av-selected-node="'+nodeIndex(s)+'"><span class="av-node-title">Local aggregation node</span>'+picks(siteLabels,s.arch==='attention'?'data-av-query':'data-av-site',s.site)+'</div><label class="av-route-select">Highlighted route <select data-av-route-select aria-label="Highlighted vector route">'+routes.map((text,z)=>'<option value="'+z+'" '+(z===s.route?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
  }
  function renderArchitecture(root,s){
    const d=meta[s.arch];clearMath(root);s.route=Math.min(s.route,d.n-1);s.site=Math.min(s.site,d.rows-1);
    root.querySelectorAll('[data-av-architecture]').forEach(b=>{const on=b.dataset.avArchitecture===s.arch;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;});
    root.querySelector('[data-av-architecture-chart]').innerHTML=pipelineDrawing(s,d);
    root.querySelector('[data-av-selection]').innerHTML=controls(s,d);
    root.querySelector('[data-av-native-equation]').innerHTML='<div><span class="av-control-label">Native vector aggregation</span>'+math(d.native)+'</div><div><span class="av-control-label">One route-attribution vector</span>'+math(d.field)+'</div>';
    const index=nodeIndex(s);
    root.querySelector('[data-av-architecture-detail]').innerHTML='<p>'+esc(d.note)+'</p>'+math('\\mathbb A_{'+index+'}[\\mathbf S_{'+index+'}^F]=\\sum_z\\mathbf S^F_{'+index+',:,z}')+'<p class="av-small">Every displayed attribution column is a full output-coordinate vector. Ellipses omit routes without pooling them. Effective dimensionality still uses all (y,z) entries locally before aggregation and the complete y vector afterward. Colors identify one route across all three views.</p>';
    typeset(root);
  }
  function foundationDrawing(s){
    if(s.view==='axioms'){
      let out=label(160,26,'Classical attribution',16)+label(556,26,'Local compatibility conditions',16);
      Object.entries(conditions).forEach(([key,c],j)=>{const y=76+j*79,on=s.condition===key;out+=edge(180,y,533,y,on,true);out+=vertex(166,y,c.classic,'plain',on);out+=vertex(545,y,c.name,'node',on,'data-av-condition="'+key+'" role="button" tabindex="0" aria-label="'+c.name+'"');out+=label(355,y-12,key==='symmetry'?'Restrict to matched contexts':key==='aggregation'?'Replace global requirement locally':'Retain',12);});
      return svg(out,'Directed design correspondences from classical attribution requirements to local compatibility conditions.',410);
    }
    if(s.view==='constructions'){
      let out=vertex(100,171,s.pair==='owen'?'Grouped Owen input':'Input-edge Conductance','route',true)+vertex(350,171,'Aggregation','node',true)+vertex(654,171,s.pair==='owen'?'Quotient-game Shapley':'Output Conductance','output',true);
      out+=edge(111,171,339,171,true)+edge(361,171,643,171,true)+label(220,142,'Sum within output groups',13)+label(496,142,s.pair==='owen'?'Owen closure':'Chain rule along γ',13);
      Object.entries(conditions).forEach(([key,c],j)=>{const x=105+j*179;out+=vertex(x,313,c.name,'node',true,'data-av-condition="'+key+'" role="button" tabindex="0" aria-label="'+c.name+'"');});
      out+=label(380,60,'A matched pair gives incoming and outgoing credit',17)+label(380,386,'All four conditions hold under the stated construction assumptions.',14);
      return svg(out,'A paired attribution construction with input credits, aggregation, and independently specified output credits, plus the four satisfied conditions.');
    }
    let out='';
    const sourceNodes={linearity:[105,83,'Linearity'],null:[105,206,'Null response'],symmetry:[105,335,'Matched consistency'],definition:[328,206,'Dimensional definition']};
    const targets={scale:[628,54],padding:[628,126],replication:[628,198],entropy:[628,276],stability:[628,359]};
    const picked=consequences[s.consequence];
    Object.entries(consequences).forEach(([key,c])=>{const [x,y]=targets[key];c.ingredients.forEach(src=>{const [sx,sy]=sourceNodes[src];out+=edge(sx+10,sy,x-11,y,key===s.consequence);});out+=vertex(x,y,c.label,'output',key===s.consequence,'data-av-consequence="'+key+'" role="button" tabindex="0" aria-label="'+c.label+'"');});
    Object.entries(sourceNodes).forEach(([key,v])=>{out+=vertex(v[0],v[1],v[2],key==='definition'?'route':'node',picked.ingredients.includes(key));});
    out+=label(452,302,'Nonnegativity for the entropy identity',11)+label(460,389,'Relative error η < 1 for stability',11);
    return svg(out,'Dependency graph relating attribution conditions and the dimensional definition to scale, padding, duplication, entropy, and stability properties.',430);
  }
  function renderFoundations(root,s){
    clearMath(root);root.querySelectorAll('[data-av-foundation-view]').forEach(b=>{const on=b.dataset.avFoundationView===s.view;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;});
    root.querySelector('[data-av-foundation-chart]').innerHTML=foundationDrawing(s);
    const select=root.querySelector('[data-av-foundation-selection]'),detail=root.querySelector('[data-av-foundation-detail]');
    if(s.view==='constructions'){select.innerHTML='<div class="av-picks"><button type="button" data-av-pair="owen" aria-pressed="'+(s.pair==='owen')+'">Grouped Owen / Shapley</button><button type="button" data-av-pair="conductance" aria-pressed="'+(s.pair==='conductance')+'">Input-edge / output Conductance</button></div>';detail.innerHTML=math(s.pair==='owen'?'\\mathbb A_i[\\mathbf S_i^F]_y=\\phi_y(\\bar v)':'\\mathbb A_i[\\mathbf S_i^F]_y=\\operatorname{Cond}_{i,y}(F;\\gamma)')+'<p>Output credit is assigned by the corresponding output rule. Ordinary input Shapley has the first three established conditions; the grouped construction supplies the stated fourth.</p>';}
    else if(s.view==='axioms'){select.innerHTML='<div class="av-picks">'+Object.entries(conditions).map(([key,c])=>'<button type="button" data-av-condition="'+key+'" aria-pressed="'+(s.condition===key)+'">'+c.name+'</button>').join('')+'</div>';const c=conditions[s.condition];detail.innerHTML='<h5>'+c.name+'</h5>'+math(c.formula)+'<p>'+c.body+'</p>';}
    else{select.innerHTML='<div class="av-picks">'+Object.entries(consequences).map(([key,c])=>'<button type="button" data-av-consequence="'+key+'" aria-pressed="'+(s.consequence===key)+'">'+c.label+'</button>').join('')+'</div>';const c=consequences[s.consequence];detail.innerHTML='<h5>'+c.label+'</h5>'+math(c.formula)+'<p>'+c.body+'</p>';}
    typeset(root);
  }
  function initialize(root,initial){
    const id=++sequence,type=root.dataset.avExplorer,s=initial?Object.assign({},initial):type==='architecture'?{arch:'attention',stage:'original',route:0,output:0,site:0,edge:'feature'}:{view:'axioms',condition:'linearity',consequence:'scale',pair:'owen'};
    const panel=root.querySelector('[role="tabpanel"]');panel.id='av2-panel-'+id;
    root.querySelectorAll('[role="tab"]').forEach((b,j)=>{b.id='av2-tab-'+id+'-'+j;b.setAttribute('aria-controls',panel.id);});
    const render=()=>{if(type==='architecture')renderArchitecture(root,s);else renderFoundations(root,s);panel.setAttribute('aria-labelledby',root.querySelector('[role="tab"][aria-selected="true"]').id);};
    render();
    root.addEventListener('change',event=>{if(event.target.matches('[data-av-route-select]')){s.route=Number(event.target.value);render();}});
    root.addEventListener('click',event=>{
      const b=event.target.closest('[data-av-architecture],[data-av-stage],[data-av-query],[data-av-site],[data-av-channel],[data-av-offset],[data-av-route],[data-av-output],[data-av-condition],[data-av-foundation-view],[data-av-consequence],[data-av-pair],[data-av-expand]');if(!b||!root.contains(b))return;
      if(b.hasAttribute('data-av-expand')){expand(root,s);return;}
      const focusAttr=Array.from(b.attributes).find(a=>a.name.startsWith('data-av-'));
      if(b.dataset.avArchitecture){s.arch=b.dataset.avArchitecture;s.route=0;s.output=0;s.site=0;}
      if(b.dataset.avStage)s.stage=b.dataset.avStage;
      if(b.dataset.avQuery!==undefined)s.site=Number(b.dataset.avQuery);
      if(b.dataset.avSite!==undefined)s.site=Number(b.dataset.avSite);
      if(b.dataset.avRoute!==undefined)s.route=Number(b.dataset.avRoute);
      if(b.dataset.avOutput!==undefined)s.output=Number(b.dataset.avOutput);
      if(b.dataset.avOffset!==undefined)s.route=(s.arch==='convolution'?Math.floor(s.route/9)*9:0)+Number(b.dataset.avOffset);
      if(b.dataset.avChannel!==undefined)s.route=Number(b.dataset.avChannel)*9+s.route%9;
      if(b.dataset.avCondition)s.condition=b.dataset.avCondition;
      if(b.dataset.avFoundationView)s.view=b.dataset.avFoundationView;
      if(b.dataset.avConsequence)s.consequence=b.dataset.avConsequence;
      if(b.dataset.avPair)s.pair=b.dataset.avPair;
      render();if(event.detail===0&&focusAttr){const next=root.querySelector('button['+focusAttr.name+'="'+focusAttr.value+'"]');if(next)next.focus();}
    });
    root.addEventListener('keydown',event=>{
      const b=event.target;if(b.matches('svg [role="button"]')&&(event.key==='Enter'||event.key===' ')){event.preventDefault();b.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}
      const group=b.closest('[role="tablist"]');if(!group||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      const buttons=Array.from(group.querySelectorAll('[role="tab"]')),j=buttons.indexOf(b);if(j<0)return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(j+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next].click();buttons[next].focus();
    });
  }
  function expand(root,state){const dialog=document.createElement('dialog');dialog.className='av-dialog';dialog.setAttribute('aria-label',root.getAttribute('aria-label'));const close=document.createElement('button');close.type='button';close.className='av-dialog-close';close.textContent='Close figure';dialog.append(close);const clone=root.cloneNode(true);clone.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));dialog.append(clone);document.body.append(dialog);initialize(clone,state);close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{clearMath(clone);dialog.remove();root.querySelector('[data-av-expand]').focus();});dialog.showModal();close.focus();}
  document.querySelectorAll('[data-av-explorer]').forEach(root=>initialize(root));
  window.addEventListener('load',()=>document.querySelectorAll('[data-av-explorer]').forEach(root=>typeset(root)),{once:true});
})();
