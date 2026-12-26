# Attribution Vergence

Project website for [Attribution Vergence: A Mechanistic Indicator across Grokking and Adversarial Transfer](https://arxiv.org/abs/2612.40643), ICLR 2027.

[Project](https://attribution-vergence.github.io/) · [Toolkit](https://github.com/Attribution-Vergence/toolkits)

The repository root contains the static website. Open `index.html` to preview it. The five interactive figures share `interactive.html`, which contains the drawing functions, figure data and controls. The mathematical definitions are available in MathML, SVG and LaTeX.

## Editing

- Edit the project page in `index.html` and the shared styles in `site.css`.
- Edit the illustrated article outline in `blog.cjs`, then run `node blog.cjs`.
- Edit [source/definitions.md](source/definitions.md) for the mathematical definitions. Run the following commands with Node.js 22 or newer to regenerate the page and its shared equation.

```sh
npm install --no-save --package-lock=false markdown-it@14.1.0 mathjax@3.2.2 playwright
npx playwright install chromium
node math-site.cjs --check
```

Commit the generated HTML alongside any source changes. The deployed pages need no build step.
