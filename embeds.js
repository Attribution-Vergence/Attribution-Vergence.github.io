const scenes = [...document.querySelectorAll('iframe.scene')];
function pauseOthers(current) {
  for (const frame of scenes) {
    if (frame !== current && frame.hasAttribute('src')) frame.contentWindow?.postMessage('av:pause', '*');
  }
}
window.addEventListener('message', e => {
  const current = scenes.find(f => f.contentWindow === e.source);
  if (current && e.data === 'av:play') pauseOthers(current);
});
const visible = new IntersectionObserver(entries => {
  for (const e of entries) if (!e.isIntersecting) e.target.contentWindow?.postMessage('av:pause', '*');
});
scenes.forEach(f => visible.observe(f));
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
