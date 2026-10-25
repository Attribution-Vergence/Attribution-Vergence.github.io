# Attribution Vergence research website

Private working draft for the Attribution Vergence article and interactive figures. This repository contains the current English article, local experimental images, diagram components, styles, and preview tools.

**Research in progress · manuscript under review**

## Start a local preview / 启动本地预览

Install Node.js **22 or newer**. No package installation, Ruby, Jekyll, Python, or external model files are required. The Markdown and mathematical renderers are included with their licenses, so the preview works without a network connection.

- **Windows:** double-click `start-preview.cmd`.
- **macOS or Linux:** run `sh start-preview.sh`.
- **Any platform:** run `node scripts/dev.cjs --open` in this directory.
- If npm is installed, `npm run preview` is equivalent.

The launcher opens the article at <http://127.0.0.1:8780/blog/attribution-vergence/>. The interactive figures are at <http://127.0.0.1:8780/figures/>. Save changes to an existing source file to reload the browser automatically. Restart the server after adding a new source directory or changing preview scripts. Press **Ctrl+C** in the preview terminal to stop.

If the port is occupied, run `node scripts/dev.cjs --open --port=8781`. The server listens only on `127.0.0.1`; collaborators run their own copies locally.

## Edit the project / 编辑项目

| Location | Purpose |
| --- | --- |
| `content/article.md` | Article prose, equations, citations, and figure captions |
| `content/article.json` | Title, description, author, date, reading time, and table of contents |
| `components/architecture.html` | Original module → computational graph → attribution field figure |
| `components/foundations.html` | Interactive relationships between axioms, constructions, and results |
| `assets/js/attribution-vergence.js` | Figure data, SVG drawing, selection behavior, and mathematics |
| `assets/js/attribution-vergence-blog.js` | Experimental image zoom dialogs |
| `assets/css/attribution-vergence-blog.css` | Article typography and layout |
| `assets/css/attribution-vergence.css` | Diagram and interaction styling |
| `assets/css/research.css` | Shared base styling, included locally |
| `assets/img/notes/attribution-vergence/` | The three manuscript result images |
| `templates/` | Full article and figures page shells |
| `scripts/` | Rendering, local server, build, and source checks |
| `docs/` | Scientific conventions, collaboration, and source notes |

Insert a figure component in the Markdown with `<!-- include:architecture -->` or `<!-- include:foundations -->`. Raw HTML is supported for details panels, tables, and mathematical blocks. The content is trusted, reviewed repository content; this is not a renderer for untrusted uploads.

Use `\(...\)` for inline mathematics. For a displayed equation, use an HTML block so Markdown cannot interpret subscripts as emphasis:

```html
<div class="equation">\[
\mathbb A_i[\mathbf S_i^F]_y=\sum_z\mathbf S^F_{i,y,z}.
\]</div>
```

## Check and build / 检查与生成

```sh
node scripts/check.cjs
node scripts/build.cjs
```

The first command checks equations at the source/rendered-HTML level, anchors, assets, template expansion, page generation, and preview routes. It does not replace visual inspection of browser mathematics or figure geometry. It also generates the ignored `dist/` directory. Inspect the article at a desktop width and a narrow mobile width after visual changes; exercise all architecture tabs and affected interactions.

The build command writes a static copy to `dist/`, including both pages and their assets. It does not publish anything. Serve this folder over HTTP to inspect it; root-relative asset URLs are not intended for opening `index.html` directly with `file://`.

Equivalent npm commands are `npm run dev`, `npm run preview`, `npm run check`, and `npm run build`. There are no npm runtime dependencies and no install step or lockfile to generate.

## Work with collaborators and Codex / 合作开发

Read [AGENTS.md](AGENTS.md) and [the collaboration guide](docs/CONTRIBUTING.md) before changing content. Use a short branch for each focused task and submit a pull request with the purpose, changed behavior or argument, and relevant checks. Include before/after screenshots for visual changes. Keep scientific revisions distinct enough that authors can review them.

Useful task instructions name the goal, files involved, constraints, and expected result. For example:

> Improve label spacing in the convolution figure. Follow AGENTS.md and docs/SCIENTIFIC_CONVENTIONS.md. Preserve the vector granularity, node indices, and three-stage structure. Check the other architecture tabs and include screenshots.

Scientific conventions live in [docs/SCIENTIFIC_CONVENTIONS.md](docs/SCIENTIFIC_CONVENTIONS.md). Source and dependency notes are in [docs/PROVENANCE.md](docs/PROVENANCE.md) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Private repository / 私有仓库

The shared private repository is <https://github.com/Attribution-Vergence/Attribution-Vergence.github.io>. Collaborators with access can clone it:

```sh
git clone https://github.com/Attribution-Vergence/Attribution-Vergence.github.io.git attribution-vergence-site
cd attribution-vergence-site
node scripts/dev.cjs --open
```

The original local checkout is connected to this repository as `origin`. To push an authorized change after reviewing it:

```sh
git push -u origin main
```

Before pushing, use `git status` to review the files. Keep generated output, credentials, personal materials, and complete unpublished manuscript sources out of this repository unless the authors deliberately decide to share them with its collaborators. GitHub Pages was disabled when this project replaced the former placeholder. No deployment workflow is included; publishing the website is a separate decision.
