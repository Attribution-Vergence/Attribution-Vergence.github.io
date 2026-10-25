# Agent instructions

## Start here

Read `README.md`, `docs/SCIENTIFIC_CONVENTIONS.md`, and the files relevant to the task. Check `git status --short` before editing. This is an independent private research website; all required article and preview resources belong inside this repository.

## Collaboration and scope

- Follow the human's current instructions. Communicate non-everyday technical terms bilingually in Chinese/English when replying in Chinese. The article itself is English.
- Make focused changes that are easy for authors to review. Preserve other contributors' work. Before changing substantial existing prose or several files, make a local backup under ignored `.local/backups/` or rely on an explicitly confirmed clean Git baseline.
- Do not use `rm -rf`, destructive Git resets, or force pushes. Do not configure a remote, push, deploy, publish, invite collaborators, or send messages unless the human has authorized that action.
- Keep preview output and screenshots in `dist/`, `test-results/`, or `.local/`. Do not commit `node_modules/`, logs, secrets, local absolute paths, personal application materials, or local machine configuration.
- Keep this project independent: do not read from or write into a personal website checkout, original paper checkout, or an external archive as part of normal rendering or development. Request a source if a scientific revision needs material that is not included here.

## Scientific writing and figures

- Read `docs/SCIENTIFIC_CONVENTIONS.md` before changing mathematics, claims, diagram coordinates, or results.
- The core problem is constructing a common observable of the organization of attributed decision contributions across native architectures, then evaluating its relation to behavior. Grokking and adversarial transfer are the evaluated settings.
- Write precise English paragraphs, each developing one main idea. Explain concepts in order. Prefer concrete words and active verbs. Keep experimental settings brief in the main narrative and place detailed assumptions or statistics in expandable sections.
- Preserve **Research in progress · manuscript under review**. Do not name the submission venue in this work's status. A venue in a cited published reference is a separate bibliographic fact.
- Do not invent results, stronger confidence claims, causal explanations, authorship, or public manuscript URLs. Keep illustrative arithmetic and diagrams distinct from measured experimental results.
- Protect TeX delimiters from Markdown. Put display mathematics in `<div class="equation">\[ ... \]</div>`. Keep notation consistent with the conventions document.
- Diagram changes must preserve Original module → Computational graph → Attribution field, real vertices and edges, vector granularity, and matching local-node indices. Do not shrink labels merely to hide collisions.

## Implementation and validation

- Node.js 22+ is the only runtime requirement. The bundled Markdown and MathJax renderers support an offline preview. Do not introduce runtime downloads or a new framework without a concrete need and human agreement on scope.
- Use `rg` for text searches. Prefer small readable functions and local assets. No source-directory listing or arbitrary file serving is allowed in the preview server.
- Run `node scripts/check.cjs` after source, rendering, or routing changes. Run the local preview and inspect affected desktop/mobile layouts after visual changes. Inspect browser math, console errors, image loading, all affected tabs, node/route selection, and dialogs when relevant.
- The source checker is not a browser renderer. Report browser checks separately and accurately; do not claim a test or screenshot was run when it was not.
- Distinguish source edits, static generation, local preview, Git commits/pushes, and deployment in the final report. No paper compilation is required for website work.
