(() => {
  'use strict';
  const article=document.querySelector('.av-longform');
  if(!article)return;
  article.querySelectorAll('.note-content>figure').forEach(figure=>{
    const image=figure.querySelector('img');if(!image)return;
    const button=document.createElement('button');button.type='button';button.className='av-image-action';button.textContent='Explore this figure';
    figure.append(button);
    button.addEventListener('click',()=>{
      const dialog=document.createElement('dialog');dialog.className='av-image-dialog';dialog.setAttribute('aria-label',image.alt||'Research figure');
      const toolbar=document.createElement('div');toolbar.className='av-image-toolbar';
      const title=document.createElement('strong');title.textContent='Figure details';toolbar.append(title);
      const label=document.createElement('label');label.textContent='Zoom';const zoom=document.createElement('input');zoom.type='range';zoom.min='100';zoom.max='300';zoom.step='25';zoom.value='100';zoom.setAttribute('aria-label','Figure zoom');label.append(zoom);const value=document.createElement('span');value.textContent='100%';label.append(value);toolbar.append(label);
      const close=document.createElement('button');close.type='button';close.textContent='Close figure';toolbar.append(close);dialog.append(toolbar);
      const viewport=document.createElement('div');viewport.className='av-image-viewport';const large=image.cloneNode(true);large.removeAttribute('loading');large.removeAttribute('width');large.removeAttribute('height');large.style.width='100%';viewport.append(large);dialog.append(viewport);
      const caption=figure.querySelector('figcaption');if(caption)dialog.append(caption.cloneNode(true));
      document.body.append(dialog);dialog.showModal();
      zoom.addEventListener('input',()=>{const scale=Number(zoom.value);large.style.width=scale+'%';value.textContent=scale+'%';});
      close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{dialog.remove();button.focus();});close.focus();
    });
  });
})();
