# Mathematical Definitions

From the computation graph to measurements of individual modules

<!-- section: graph | Computation graph -->
## Computation graph

We represent a forward pass of a neural network as a directed graph with a set of vertices and a set of edges. Each vertex represents an operation. Each directed edge carries an activation tensor from one operation to another.

$$
\mathcal G=(\mathcal V,\mathcal E),\qquad e=(u,v)\in\mathcal E.
$$

For an edge *e* from *u* to *v*, operation *v* takes an output of *u* as an input.

Fix an input *x* and a scalar attribution objective *F*. For grokking, we explain the log odds of the correct answer. For adversarial transfer, we explain the Euclidean distance between the normalized source embeddings of the current and clean images.

Internal attribution assigns credit for *F* to selected coordinates of the activation tensors carried by these edges. We study how that credit is distributed where several routes meet.

<!-- section: node | Aggregation -->
## Aggregation node

An **aggregation node** combines several incoming routes into one output tensor. For example, an attention head combines values from source tokens at a given query position.

At node *i*, let *y* index output coordinates and *z* index incoming routes. Each route supplies a feature value *X* and a routing weight *w*. The node sums their products over routes for each output coordinate.

$$
\mathbf O_{i,y}(x)=\sum_z w_{i,y,z}(x)\,X_{i,y,z}(x).
$$

The input-edge attribution field assigns a contribution to each pair of coordinates for the chosen objective. Routing weights already enter the construction of these contributions. The attribution aggregation operator therefore sums directly over routes.

$$
\mathbb A_i[\mathbf S_i^F]_y=\sum_z\mathbf S^F_{i,y,z}.
$$

For a compatible attribution rule, this sum recovers the corresponding output attribution (attribution preservation). With route-resolved Neuron Conductance, this follows from summing the changes of all routed inputs along the same path, with the same output gradient. Because both sides account for the same output credit, their structural complexity before and after aggregation is directly comparable.

<!-- section: local | Local statistics -->
## Local statistics

### From attribution to a probability distribution

Suppose we pick a coordinate at random, giving each coordinate a chance proportional to the magnitude of its attribution. For a nonzero vector $\boldsymbol v$ with $n$ coordinates, dividing each magnitude by the total gives a probability distribution.

$$
p_j=\frac{|v_j|}{\lVert\boldsymbol v\rVert_1},
\qquad p_j\geq 0,\qquad \sum_{j=1}^{n}p_j=1.
$$

Now draw twice, independently, from this distribution. The chance of picking coordinate $j$ both times is $p_j^2$. Summing over all coordinates gives the **collision probability**. A more concentrated distribution makes a repeat more likely.

$$
\Pr(J=J')=\sum_{j=1}^{n}p_j^2
=\frac{\lVert\boldsymbol v\rVert_2^2}{\lVert\boldsymbol v\rVert_1^2}.
$$

**Rényi-2 entropy** measures the negative base-2 logarithm of that probability in bits.

$$
H_2(p)=-\log_2\sum_{j=1}^{n}p_j^2.
$$

If $k$ coordinates share the entire magnitude equally, the probability of a repeat is $1/k$. Its reciprocal gives exactly $k$. For unequal contributions, the same rule defines the **Rényi-2 effective dimensionality**, the number of equally weighted coordinates that would give the same collision probability.

$$
\mathrm D(\boldsymbol v)=2^{H_2(p)}
=\frac{1}{\sum_j p_j^2}
=\frac{\lVert\boldsymbol v\rVert_1^2}{\lVert\boldsymbol v\rVert_2^2}.
$$

### Attribution Vergence at a node

Before aggregation, flatten the field over output and route coordinates. After aggregation, sum over routes first, then normalize the magnitudes of the resulting output attributions. Apply the same rule to each field separately. Local **Attribution Vergence** is the difference between their log effective dimensionalities, in bits.

<!-- formula: local -->
$$
\mathbb V_{\mathbb A_i}(\mathbf S_i^F)=\log_2\mathrm D(\mathbf S_i^F)-\log_2\mathrm D(\mathbb A_i[\mathbf S_i^F]).
$$

**Local output importance** is the absolute attribution mass after the contributions to each output coordinate have been combined.

$$
I_i(\mathbf S^F)=\lVert\mathbb A_i[\mathbf S_i^F]\rVert_1=\sum_y\left|\sum_z\mathbf S_{i,y,z}^F\right|.
$$

Contributions of opposite sign can cancel within a coordinate. Taking absolute values after the route sum accounts for this cancellation.

<!-- section: module | Module statistics -->
## Four module statistics

For one sample, select the local nodes of module *m* under the chosen measurement protocol. For instance, a measurement at the final token of an attention layer can include all heads at that query position. The superscript in parentheses identifies the module.

### Module output importance

$$
I^{(m)}(\mathbf S^F)=\sum_{i\in\mathcal I_m} I_i(\mathbf S^F),\qquad\omega_i^{(m)}=\frac{I_i(\mathbf S^F)}{I^{(m)}(\mathbf S^F)}.
$$

The first quantity sums local output importance. The second normalizes it to obtain the weights for the three complexity statistics. This post-aggregation attribution-mass weighting suppresses low-mass nodes that are more sensitive to attribution estimation error.

### Pre-aggregation local complexity

$$
\log_2\mathrm D^{(m)}(\mathbf S^F)=\sum_{i\in\mathcal I_m}\omega_i^{(m)}\log_2\mathrm D(\mathbf S_i^F).
$$

### Post-aggregation local complexity

$$
\log_2\mathrm D^{(m)}(\mathbb A[\mathbf S^F])=\sum_{i\in\mathcal I_m}\omega_i^{(m)}\log_2\mathrm D(\mathbb A_i[\mathbf S_i^F]).
$$

Both quantities average local log effective dimensionalities. Exponentiating either average gives a weighted geometric mean of local effective dimensionalities.

### Attribution Vergence

$$
\begin{aligned}\mathbb V_{\mathbb A}^{(m)}(\mathbf S^F)&=\sum_{i\in\mathcal I_m}\omega_i^{(m)}\mathbb V_{\mathbb A_i}(\mathbf S_i^F)\\&=\log_2\mathrm D^{(m)}(\mathbf S^F)-\log_2\mathrm D^{(m)}(\mathbb A[\mathbf S^F]).\end{aligned}
$$

With identical sites and weights, the difference of the two module complexities equals the weighted mean of local Attribution Vergence. We compute these statistics separately for each sample, then average the sample values.

*A node with zero output importance has undefined post-aggregation local complexity and Attribution Vergence. Omit these terms from weighted means. If the module has zero total importance, the weights are undefined and the default implementation returns zero as a placeholder.*

<!-- section: example | Example -->
## A worked example

Consider two nodes with one output coordinate each. At the first node, two routes contribute equally. At the second, a single route carries all the attribution.

| Node | Route contributions | Pre (bits) | Post (bits) | Vergence (bits) | Importance |
| --- | --- | --- | --- | --- | --- |
| First | (1, 1) | 1 | 0 | 1 | 2 |
| Second | (1, 0) | 0 | 0 | 0 | 1 |

The module has total output importance 3. With weights 2/3 and 1/3, its Attribution Vergence is 2/3 bits.

$$
\mathbb V_{\mathbb A}^{(m)}(\mathbf S^F)=\tfrac23\cdot 1+\tfrac13\cdot 0=\tfrac23\ \mathrm{bits}.
$$

### Interpreting the measurement

A positive value indicates lower effective dimensionality after aggregation; for non-negative attributions, Attribution Vergence lies in $[0, \log_2 K]$ for $K$ routes and equals a conditional Rényi-2 entropy reduction. Negative values arise only from signed cancellation across routes, where both directions remain bounded within $[\min\{0, 1-\log_2 d\}, \log_2(Kd)]$ for $d$ output coordinates. To understand a difference between two observations, inspect both complexity terms.

Because our formalization guarantees attribution preservation together with invariances to attribution scaling, inactive-coordinate padding, and matched coordinate duplication, the log effective-dimensionality difference remains comparable across modules and architectures. By contrast, multiplying every attribution by a nonzero constant scales importance by the magnitude of that constant; comparisons of importance therefore require a common objective scale, reference, path and site selection.

*Local complexity describes attribution organization. Module output importance measures magnitude. Neither quantity alone establishes a causal effect on behavior.*
