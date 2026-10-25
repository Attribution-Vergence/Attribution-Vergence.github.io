# Initial source record

Prepared on 2026-10-25 from the current private Attribution Vergence blog and figures. The source snapshot was the workspace archive `notes-archive-20261008/private-drafts/attribution-vergence`, with the matching archived base stylesheet and existing local MathJax distribution.

The article prose, diagram components, diagram JavaScript, CSS, and three experimental PNGs were carried into this repository. The prose uses `content/article.md`; its original page metadata is stored in `content/article.json`. Component includes and asset URLs were converted from the prior site template syntax into local includes and root-relative asset URLs. Unused layout copies, historical move manifests, unused schematic assets, and private manuscript sources were not copied.

The preview now uses an included Markdown renderer and Node.js scripts. It does not use the former workstation-specific Ruby renderer, external archive paths, a personal homepage checkout, or a second server for figures. The article and figure routes share one local server.

`INITIAL_ASSET_HASHES.json` records SHA-256 hashes for the copied diagram components, CSS, JavaScript, and PNGs at project creation. It is a historical snapshot, not a requirement to keep those files frozen. Article metadata and rendering conventions may evolve through normal reviewed commits.

The initial validation consists of the portable source/build/server checks and a separate local browser pass for mathematics, figure interactions, image dialogs, and responsive layout. See the initial Git commit for the baseline files. No deployment workflow is included.

On 2026-10-25, the user authorized replacing the contents of the private repository `Attribution-Vergence/Attribution-Vergence.github.io` with this project. Its previous `main` commit was `5ce87fe46cf731de965987978d440fa84208deb8`; the replacement merge retains that history and the independent project's initial history. The repository was private and GitHub Pages was disabled at synchronization time.
