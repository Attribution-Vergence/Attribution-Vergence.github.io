const root = document.querySelector('.definitions');
const controls = root.querySelector('.math-options');
controls.hidden = false;
function setFormat(format) {
  root.dataset.format = format;
  for (const btn of controls.querySelectorAll('button')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.format === format));
  }
}
setFormat(CSS.supports('display', 'math') ? 'mathml' : 'svg');
controls.addEventListener('click', event => {
  if (event.target.dataset.format) setFormat(event.target.dataset.format);
});
root.addEventListener('click', async event => {
  const button = event.target.closest('.copy-tex');
  if (!button) return;
  const code = button.closest('.formula').querySelector('.tex-source');
  try {
    await navigator.clipboard.writeText(code.textContent);
    button.textContent = 'Copied';
  } catch {
    setFormat('tex');
    window.getSelection().selectAllChildren(code);
    code.scrollIntoView({block:'nearest'});
    button.textContent = 'Selected';
  }
  setTimeout(() => { button.textContent = 'Copy TeX'; }, 1800);
});
