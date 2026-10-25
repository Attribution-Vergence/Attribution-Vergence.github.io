# Initial validation — 2026-10-25

The independent Node.js preview was checked after extracting the current article and assets. The original archived files and public website were not changed.

`node scripts/check.cjs` passed checks for source rendering, protected mathematics, resolved internal anchors, included assets, static page generation, preview page routes, and rejection of source-file requests.

A separate local Chromium/Playwright browser run passed the article checks: nine main sections, resolved contents and citation anchors, three loaded experimental images, the rendered attribution-preservation equation, no MathJax error nodes, centered and justified desktop prose, image zoom and Escape dismissal, and no page overflow at a 390-pixel viewport.

The figures page passed the existing four-architecture interaction checks: three stages shown together, consistent local-node indices, route selection, channel and spatial selection in convolution, expansion/Escape dismissal, vector granularity, and mobile layout. No browser page errors were observed.

These browser checks were run with the workspace's existing local browser tooling; those machine-specific tools are not runtime dependencies of this repository. Screenshots and generated test reports remain outside tracked source. Future visual changes still require a new browser review.

A clean local Git clone was also used to confirm that the committed project can run its portable source/build/server checks without the original archive or personal website paths.
