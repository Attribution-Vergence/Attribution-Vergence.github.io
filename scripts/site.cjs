const fs = require('node:fs');
const path = require('node:path');
const MarkdownIt = require('../vendor/markdown-it-14.1.0.cjs');

const root = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const markdown = new MarkdownIt({ html: true, linkify: false, typographer: false });

// Preserve MathJax delimiters before Markdown processes backslashes and subscripts.
markdown.inline.ruler.before('escape', 'mathjax', (state, silent) => {
  const opening = state.src.slice(state.pos, state.pos + 2);
  if (opening !== '\\(' && opening !== '\\[') return false;
  const closing = opening === '\\(' ? '\\)' : '\\]';
  const end = state.src.indexOf(closing, state.pos + 2);
  if (end < 0) return false;
  if (!silent) state.push('html_inline', '', 0).content = state.src.slice(state.pos, end + 2);
  state.pos = end + 2;
  return true;
});

function template(name, values) {
  return read(`templates/${name}.html`).replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!Object.hasOwn(values, key)) throw new Error(`Missing template value: ${key}`);
    return values[key];
  });
}

function renderContent(source) {
  const expanded = source.replace(/<!--\s*include:([\w-]+)\s*-->/g, (_, name) => {
    if (!['architecture', 'foundations'].includes(name)) throw new Error(`Unknown component: ${name}`);
    return read(`components/${name}.html`);
  });
  const html = markdown.render(expanded);
  if (html.includes('{%') || html.includes('{{')) throw new Error('Unresolved template syntax in article');
  return html;
}

function renderArticle() {
  const meta = JSON.parse(read('content/article.json'));
  const date = String(meta.date).slice(0, 10);
  const dateLabel = new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  return template('article', {
    title: escape(meta.title), description: escape(meta.description), author: escape(meta.author),
    series: escape(meta.series), date: escape(date), dateLabel: escape(dateLabel), year: escape(date.slice(0, 4)),
    readingTime: escape(meta.reading_time),
    toc: meta.sections.map(s => `<a href="#${escape(s.id)}">${escape(s.title)}</a>`).join(''),
    content: renderContent(read('content/article.md'))
  });
}

function renderFigures() {
  return template('figures', { architecture: read('components/architecture.html'), foundations: read('components/foundations.html') });
}

function build(destination = path.join(root, 'dist')) {
  const pages = { 'index.html': renderArticle(), 'blog/attribution-vergence/index.html': renderArticle(), 'figures/index.html': renderFigures() };
  for (const [relative, html] of Object.entries(pages)) {
    const file = path.join(destination, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
  }
  fs.cpSync(path.join(root, 'assets'), path.join(destination, 'assets'), { recursive: true });
  return destination;
}

module.exports = { root, read, escape, renderContent, renderArticle, renderFigures, build };
