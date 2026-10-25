# Collaboration guide

Keep `main` usable as the shared preview baseline. Create a branch for each focused change, such as `content/core-question`, `figure/convolution-labels`, or `layout/mobile-reading`. Open a draft pull request early when another author's scientific input would help.

Describe the problem and the final change in the pull request. For scientific prose, explain which argument, assumption, or interpretation changed and identify the source. For diagrams or layout, attach screenshots of the changed views. State the checks actually completed. Authors should review scientific claims, equations, and empirical interpretations before merging.

Split work by files or components when possible. One collaborator can edit `content/article.md`, another can work on architecture drawing code, and another can adjust typography. Coordinate changes to the shared figure JavaScript before two people edit it at once. Each collaborator or agent should use its own checkout or Git worktree.

After pulling another contributor's changes, run `node scripts/check.cjs` and open the preview. Inspect any affected interaction before continuing. Keep generated files out of commits. Current browser coverage should include the four architecture tabs, local-node and route selection, the three foundations views, experimental image zoom and Escape dismissal, mathematical rendering, and a narrow mobile viewport.

A useful agent task specifies:

1. The reader-facing problem and expected outcome.
2. Relevant files or components.
3. Scientific and visual constraints.
4. What evidence will establish that the change works.

For example: “Rewrite the transition into the theory section so the reader understands why incoming and outgoing credit must correspond. Preserve the claims and equation. Follow the scientific conventions, run the source checks, and review the rendered paragraph.”

Deployment is a separate author decision. This repository has no deployment automation. A private Git remote is for authorized collaborators; local `127.0.0.1` previews are accessible only on the machine running them.
