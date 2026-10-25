# Scientific conventions

## Framing and evidence

The framework studies the organization of attributed contributions supporting a chosen model output. Its goal is a common observable across native architectures. Theoretical results ground the construction and characterize its behavior; experiments examine associations in algorithmic grokking and generative adversarial transfer. Keep these contributions connected and distinguish their evidence.

Experimental associations do not by themselves establish causal mechanisms. Distinguish descriptive full-data selections from held-out evaluation, mean improvements from paired intervals, and hypothesis-generating interpretations from tested mechanisms. Do not imply that every task, direction, or response improves. Keep the manuscript status **Research in progress · manuscript under review**.

## Notation and interpretation

The signed input-edge field is `\mathbf S_i^F`: objective `F` is a superscript and local aggregation node `i` is a subscript. Output coordinate `y` is retained and route `z` is summed. The attribution-space operator is `\mathbb A_i[\mathbf S_i^F]_y=\sum_z\mathbf S^F_{i,y,z}`. Routing weights are already accounted for in the assigned credits; do not apply them again when summing attributions.

For a nonzero vector, `\mathrm D(v)=\lVert v\rVert_1^2/\lVert v\rVert_2^2`. Flatten the incoming field over `(y,z)` for its effective count. Local Vergence is `\log_2\mathrm D(\mathbf S_i^F)-\log_2\mathrm D(\mathbb A_i[\mathbf S_i^F])`. It compares effective support across that declared aggregation mapping. It is not an invariant of every feature basis or arbitrary route regrouping.

Use module superscript `(m)` on module statistics. Local retained mass is `I_i=\lVert\mathbb A_i[\mathbf S_i^F]\rVert_1`; module output importance sums those masses. Within each sample, use normalized retained mass to weight local log-complexities and Vergence. The corresponding effective count is a weighted geometric mean. Average module summaries arithmetically across samples. Undefined zero-mass cases must be handled explicitly.

The nonnegative field has the order-two entropy difference `H_2(Y,Z)-H_2(Y)`, between zero and `\log_2 K`. Signed cancellation can produce negative Vergence; do not extend the probability-marginal interpretation to arbitrary signed fields. Stability assumes small relative errors on both incoming and outgoing fields. Strong cancellation can make output normalization sensitive.

Attribution preservation uses compatible paired attribution rules under matched references, interventions, routing groups, and paths where applicable. The four compatibility conditions cover linearity, null response, matched-problem symmetry/consistency, and local aggregation consistency. Grouped Owen input credits and output-game Shapley credits provide one paired construction; input-edge and output Conductance provide another. Ordinary input Shapley attribution alone does not supply a universal claim of the fourth condition.

## Diagram conventions

Show Original module → Computational graph → Attribution field together. Use actual graph vertices, edges, and ellipses. Retain coarse vector units: attention feature/credit blocks represent full head vectors. Convolution uses a spatial neighborhood and channel-aware routes; the first two displayed routes may share a spatial location while differing by channel. Depthwise convolution uses separate thin kernels for channels. The MLP original module shows neuron layers and their connections.

The selected local node, graph vertex `a_i`, operator `\mathbb A_i`, and field `\mathbf S_i^F` must share the same index. Keep the aggregation node visually prominent and preserve readable label sizes. Diagram outputs are schematic and omit bias subtraction. This simplification does not alter formal definitions in prose.

## Sources for further revisions

The article carries citations and the three experimental result images. Full manuscript sources, private research records, and experimental datasets are not bundled. Obtain an authorized source before updating a numerical result or extending a proof claim. The original archive remains a historical baseline outside this project.
