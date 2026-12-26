const scenes = [...document.querySelectorAll('iframe.scene')];
let active=null, queued=false;
function focusScene(next) {
  if(active===next)return;
  active?.contentWindow?.postMessage('av:pause','*');
  active=next;
  active?.contentWindow?.postMessage('av:enter','*');
}
function update(){
  queued=false;
  if(document.hidden)return focusScene(null);
  const visible=scenes.map(frame=>{
    const {top,bottom,height}=frame.getBoundingClientRect();
    const amount=Math.max(0,Math.min(bottom,innerHeight)-Math.max(top,0));
    return {frame,ratio:amount/Math.max(1,Math.min(innerHeight,height)),distance:Math.abs((top+bottom-innerHeight)/2)};
  });
  const best=visible.filter(v=>v.ratio>=.5).sort((a,b)=>a.distance-b.distance)[0];
  const previous=visible.find(v=>v.frame===active);
  if(previous?.ratio>.15&&(!best||previous.distance<=best.distance+32))return;
  focusScene(best?.frame??null);
}
function queueUpdate(){
  if(!queued){queued=true;requestAnimationFrame(update)}
}
window.addEventListener('message', e => {
  const current = scenes.find(f => f.contentWindow === e.source);
  if(!current)return;
  if(e.data==='av:play')focusScene(current);
  if(e.data==='av:ready'&&active===current)current.contentWindow.postMessage('av:enter','*');
});
window.addEventListener('scroll',queueUpdate,{passive:true});
window.addEventListener('resize',queueUpdate);
document.addEventListener('visibilitychange',update);
const observer=new IntersectionObserver(queueUpdate,{threshold:[0,.15,.5,1]});
scenes.forEach(f=>observer.observe(f));
queueUpdate();
const copy=document.getElementById('copy');
if(copy)copy.onclick=async()=>{
  const code=document.querySelector('#citation code');
  try{
    await navigator.clipboard.writeText(code.textContent);
    copy.textContent='Copied';
  }catch{
    const selection=window.getSelection();
    selection.selectAllChildren(code);
    copy.textContent='Selected · Copy manually';
  }
  setTimeout(()=>copy.textContent='Copy BibTeX',2200);
};
