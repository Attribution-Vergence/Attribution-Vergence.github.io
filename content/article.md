
<div class="lead-summary">
  <p class="eyebrow">The central idea</p>
  <p>How can we measure the internal organization of a model's decision in a way that works across different architectures and behaviors? We study how contributions to a chosen output combine inside neural modules. <strong>Attribution Vergence</strong> measures how their effective diversity changes during aggregation, turning local computations into a profile across the network. The central research question is whether this organization exhibits regularities associated with learning and adversarial transfer.</p>
</div>

<p><strong>Research in progress · manuscript under review</strong></p>

This article introduces the intuition behind *Attribution Vergence: A Mechanistic Indicator across Grokking and Adversarial Transfer*. The illustrations explain the measurement; the experimental figures show observations from the manuscript.

<aside class="av-reading-guide" aria-label="Reading guide">
  <p><strong>A visual route through the idea.</strong> Begin with the need for a common measurement of decision-related organization. Follow familiar neural modules into computational graphs and attribution fields, then see how the theory grounds the measurement. Grokking and adversarial transfer provide two tests of what its profiles reveal. The mathematics is available in expandable sections.</p>
</aside>

<link rel="stylesheet" href="/assets/css/attribution-vergence.css">
<script defer src="/assets/js/attribution-vergence.js"></script>

<h2 id="two-puzzles">The problem: a common view of decisions</h2>

Neural networks can perform well while leaving us with basic questions about how their decisions are formed. Explaining the contributions to an individual prediction is one useful step. A scientific account also needs measurements that let us follow internal organization across layers, training states, tasks, and architectures, and examine how that organization relates to behavior.

The paper asks a specific question: **does the structure of attributed contributions supporting model decisions exhibit regularities across different phenomena, and can we construct a common observable of that structure?** Here, an observable means a quantity we can compute repeatedly and compare under a stated measurement procedure. Two puzzles make the need concrete.

Suppose a model has learned to answer every question in its training set correctly. Its training accuracy is now flat. Has its internal computation also stopped changing?

In a phenomenon called **grokking**, the answer can be surprising. A model first fits the examples it has seen, while performing poorly on new ones. Much later, continued training can bring a sharp improvement on those unseen examples <a id="cite-1" href="#ref-1">[1]</a>. Something relevant to generalization develops during a period that training accuracy describes only weakly.

A second puzzle comes from adversarial examples. A change optimized against one model can also mislead another model that was absent from the optimization. This is **adversarial transfer**. Models with different sizes or architectures can respond to some of the same misleading evidence.

Both puzzles encourage us to look inside the computation. During grokking, we want to follow what changes between memorizing examples and answering new ones. During transfer, we want to examine what the source model does with a perturbation that remains effective elsewhere. The aim is to study both through a common measurement of decision-related organization.

<h3>Why a common measurement is difficult</h3>

Different approaches illuminate different parts of the problem. Simplified theoretical models can explain a phenomenon under tractable assumptions. Detailed circuit studies can identify particular computations, such as structures learned for an arithmetic task. Representation statistics can describe the geometry of activations across examples. These perspectives motivate a further step: a compact description of how contributions to a decision are organized inside modern networks, with a meaning that carries across tasks and architectures.

A structural measurement needs that connection to the decision. The same architecture performs many tasks, and a feature's contribution depends on the output we ask about. Attention and convolution also combine information in different ways. A shared measurement must retain this output-related meaning while respecting each module's native computation.

Three requirements follow. We need to summarize a high-dimensional collection of contributions without discarding the organization of interest. We need a common attribution principle that makes the incoming and outgoing quantities correspond, together with explicit mappings for different architectures. And we need to evaluate the measurement at many locations with practical time and memory costs.

<h3>The proposed bridge: contributions under aggregation</h3>

Attribution Vergence addresses these requirements through a recurring operation: a neural module brings several incoming contributions together. The **Aggregation Node Formulation** identifies this operation in attention, convolution, and projections. Attribution connects its routes to a chosen output objective; preservation results justify comparing credit before and after aggregation. The change in effective contribution diversity then provides a local measurement, and measurements across nodes give a network profile.

This is the paper's proposed common observable. Its theoretical results establish how to construct and interpret it. Its experiments test whether the profiles track behavioral variation in grokking and adversarial transfer, and where associated changes appear inside the model. Those are distinct steps: a well-grounded measurement makes the empirical question possible, while the observed associations establish its indicative value in the evaluated settings.

<h2 id="inside-a-decision">Following a decision inside the model</h2>

A model's internal activations are collections of numbers. They describe signals produced during computation. To study a particular decision, we also need to connect those signals to an output quantity.

**Attribution** assigns contributions to a specified output score. We choose a scalar objective <span>\(F\)</span>, such as a score for a class, and a reference against which to compare the observed input. Integrated Gradients follows a path from that reference to the input and accumulates gradient information <a id="cite-2" href="#ref-2">[2]</a>. Neuron Conductance extends this idea to internal quantities <a id="cite-3" href="#ref-3">[3]</a>.

This gives us a field of signed contributions. Positive and negative values can support or oppose the chosen output change. Their meaning follows the score, reference, and path we selected. A large internal activation and a large contribution to this score are different quantities.

Now consider how the module combines its inputs. Attention combines value vectors from source tokens. Convolution combines features from a spatial neighborhood. An MLP projection combines the outputs of hidden units. These operations have different appearances, but each contains a local **aggregation node**: several routes enter, and one output vector leaves.

A **computational graph** records the operations and the edges carrying values between them. At a chosen aggregation node, we keep track of each incoming route. That route includes a feature value and the weight that maps it into the output. We can then assign output-related credit before the routes are summed, and compare it with the credit at the resulting output.

<!-- include:architecture -->

<strong>Try the picture.</strong> Choose an architecture, select a local node, and follow one highlighted route. The original module shows familiar neural operations. The graph exposes the local combination. The attribution field shows the signed credit assigned to those routes. In attention, the blocks represent complete vectors; a displayed attribution column contains all retained output coordinates.

The key observation is that the same output can hide different incoming organizations. Four routes might each contribute one unit, producing a total of four. Another arrangement might place all four units on one route. Looking only at the total gives the same answer. Looking at the incoming field reveals how the answer was assembled.

Keeping the incoming routes visible preserves the organization that the local sum would otherwise conceal. Comparing their credit with the retained output credit supplies the local building block of the common observable introduced above.

<h2 id="effective-count">Counting contributions that matter</h2>

A simple headcount of nonzero entries gives every entry equal status. Yet a tiny contribution and a dominant one can play very different roles in the distribution.

We therefore ask for an **effective count**. If four coordinates have equal contribution magnitudes, their effective count is four. If one carries nearly all the absolute attribution mass, the effective count is close to one. Less concentrated distributions lie between these cases.

Imagine choosing a coordinate at random, with its chance of being chosen proportional to its absolute contribution. Draw twice. A concentrated distribution makes it likely that both draws land on the same coordinate. A spread-out distribution makes this coincidence less likely. Our effective count is the inverse of that collision probability.

<details>
  <summary>The effective-count formula</summary>
  <p>For a nonzero vector <span>\(\boldsymbol v\)</span>, normalize its absolute magnitudes:</p>
  <div class="equation">\[
    p_{|\boldsymbol v|}(j)=\frac{|v_j|}{\sum_k|v_k|},
    \qquad
    \mathrm D(\boldsymbol v)
    =\frac{1}{\sum_jp_{|\boldsymbol v|}(j)^2}
    =\frac{\lVert\boldsymbol v\rVert_1^2}{\lVert\boldsymbol v\rVert_2^2}.
  \]</div>
  <p>The logarithm of this count is the order-two Rényi entropy of the normalized absolute-mass distribution.</p>
</details>

We compute this count on both sides of the same aggregation node. **Attribution Vergence** expresses how much the count changes, as a logarithmic ratio:

<section class="concept-panel math-panel" aria-labelledby="vergence-definition">
  <h3 id="vergence-definition">A relative change in effective diversity</h3>
  <div class="equation">\[
    \mathbb V_{\mathbb A_i}(\mathbf S_i^F)
    =\log_2\frac{\mathrm D(\mathbf S_i^F)}
    {\mathrm D(\mathbb A_i[\mathbf S_i^F])}.
  \]</div>
  <p>Here <span>\(\mathbf S_i^F\)</span> is the incoming attribution field at node <span>\(i\)</span>, and <span>\(\mathbb A_i\)</span> sums its routes. A value of one means the incoming effective count is twice the output count; two means it is four times as large.</p>
</section>

The word “dimension” here refers to an effective count of attribution coordinates. It concerns how contributions are distributed under the declared mapping. Connecting those coordinates to human-readable concepts takes further analysis.

<div class="result-table-wrap" role="region" aria-label="Illustrative contribution patterns" tabindex="0">
  <table class="result-table">
    <caption>Illustrative arithmetic. Both arrangements produce the same retained contribution, while their incoming effective counts differ.</caption>
    <thead><tr><th scope="col">Incoming contributions</th><th scope="col">Total</th><th scope="col">Effective incoming count</th><th scope="col">Vergence</th></tr></thead>
    <tbody>
      <tr><td>(1, 1, 1, 1)</td><td>4</td><td>4</td><td>2 bits</td></tr>
      <tr><td>(4, 0, 0, 0)</td><td>4</td><td>1</td><td>0 bits</td></tr>
    </tbody>
  </table>
</div>

Signed contributions add an important possibility: cancellation. A large positive contribution and a large negative contribution can cancel, leaving smaller contributions on other coordinates more evenly balanced. The effective output count can then exceed the incoming count, giving negative Vergence.

A negative value describes that dimensional change. Its behavioral meaning depends on the setting. We read Vergence together with the incoming and outgoing organization, then test how these quantities relate to the behavior of interest.

<h2 id="theoretical-intuition">Why the measurement makes sense</h2>

Vergence compares the organization of attribution before and after a local computation. For that comparison to mean something, both fields must describe corresponding contributions to the same output objective. The theory builds this connection first, then studies what the resulting measurement reveals and how reliably we can compute it.

<h3>Give each contribution a place in the computation</h3>

Start with the operation in Figure 1. Several routes contribute to an output vector: source tokens in attention, spatial offsets and channels in convolution, or hidden features in a projection. Each incoming attribution belongs to a particular use of a routing weight and a feature. Two routes remain distinct even if they happen to carry equal values or reuse the same tensor.

This gives the attribution field two kinds of coordinates. The output coordinate tells us where a contribution goes; the route coordinate tells us how it arrives. Aggregation sums over the routes while retaining the output coordinates. The measurement therefore follows a specific reduction already present in the network.

The incoming credit accounts jointly for the routing weight and the feature. This matters especially for attention, where the routing weights can change with the input. Once that credit has been constructed, attribution-space aggregation adds it directly; applying the routing weight again would change the quantity being measured.

<h3>Establish that the two sides account for corresponding credit</h3>

Assigning credit to graph edges gives us a field, but we still need a reason to interpret its route sum as output attribution. The framework states four **compatibility conditions**: credit combines linearly when objectives are combined; an inactive contribution receives zero credit; corresponding contributions receive equal credit when their attribution problems are matched; and incoming credits sum to the independently specified output credit.

The last condition is the crucial bridge. We can ask for the output coordinate's attribution directly, or add the credits assigned to the routes that feed it. Under a compatible pair of attribution rules, those two procedures agree:

<div class="equation" id="attribution-preservation-equation">\[
\mathbb A_i[\mathbf S_i^F]_y
=\sum_z \mathbf S_{i,y,z}^F
=\mathbf S_{\mathrm{post},i,y}^F.
\]</div>

The paper proves this **attribution preservation** in two constructions. In the game-based construction, grouped Owen attribution allocates credit among incoming weight and feature inputs. Switching an entire output-coordinate group to its target state produces the same local output as switching that output coordinate itself. The group's total Owen credit consequently equals the Shapley credit of the corresponding output-coordinate game.

For **Conductance**, the bridge follows from the chain rule along a common attribution path. The change in an output coordinate is the sum of the changes in its route products. Weighting each change by the output's sensitivity to the final objective and integrating along the path preserves that sum. This also accounts for changes in both the routing weight and the feature.

These results depend on matched references, interventions, groups, and paths where applicable. The four conditions describe the desired relationship, and the constructions show when that relationship holds. Local preservation concerns corresponding input and output credits; accounting for the entire network's objective change requires the additional completeness conditions of the chosen attribution problem.

<h3>Measure the organization that aggregation changes</h3>

With that bridge in place, the effective counts on the two sides have a shared interpretation. The incoming count describes credit across output–route pairs; the outgoing count describes the retained output coordinates. Their logarithmic ratio asks how much the operation changes the effective spread of corresponding credit. A value of one bit means that the incoming effective count is twice the outgoing count.

There is a particularly clear interpretation when all incoming credits are nonnegative. Normalize them into a probability distribution over output–route pairs. Summing routes then gives the output marginal of that same distribution. Vergence equals the difference between their order-two Rényi entropies, the entropies associated with collision probability. It measures the effective distinction removed when route labels are merged, and lies between zero and the logarithm of the number of routes.

Signed attribution adds a second effect: contributions can cancel. The computation sums signed credits before measuring the outgoing distribution of absolute credit. Cancellation can concentrate the output, or leave a small residual spread across many coordinates. Vergence can therefore be positive or negative in the signed setting. The paper derives bounds that account for both route count and retained output dimension; the probability-marginal interpretation applies to the nonnegative case.

<h3>Check which changes should leave the measurement alone</h3>

Three tests clarify what this relative measurement tracks. Multiplying every credit by a common nonzero factor leaves both effective counts unchanged. Adding zero-credit coordinates leaves their norms unchanged. Duplicating every retained coordinate and its full incoming pattern in a matched way multiplies both effective counts by the same factor, leaving their ratio unchanged.

The compatibility conditions connect these algebraic facts to attribution problems: linearity handles objective rescaling, while null response and matched-problem consistency handle eligible inactive graph extensions. The results preserve the declared coordinate mapping. Changing the attribution reference, regrouping routes, or choosing a different feature basis can change the measurement.

Magnitude remains useful alongside organization. **Module output importance** records retained attribution mass, while the complexity statistics describe how that mass is distributed. For a module profile, we weight local measurements by retained attribution mass within each sample, then average the sample summaries.

<h3>Make the comparison reliable and feasible to evaluate</h3>

Conductance is estimated along a discretized path, so its fields contain numerical error. The stability theorem bounds the change in Vergence when that error is small relative to both the incoming field and its aggregated output, measured in the norms used by the effective count. Requiring both sides matters: strong cancellation can leave an output whose small retained mass is sensitive to even modest incoming errors. An exactly zero output has no defined normalized effective count.

The same Conductance construction also supports efficient evaluation across many nodes. At a common path position, a shared forward/backward computation supplies the local values and output sensitivities needed by the selected nodes. The paper analyzes schedules that store information across either path states or nodes. Under its execution and storage assumptions, total work scales with the number of integration intervals times the cost of a model forward/backward step, with a corresponding tradeoff in peak memory.

The theoretical contributions thus form a progression: graph-aligned contributions, a proved correspondence between incoming and outgoing credit, an interpretable comparison of their organization, and guarantees about its behavior and evaluation. The experiments examine how this observable relates to learning and adversarial transfer.

<details class="av-theory-explorer">
  <summary>A closer look at the axioms and mathematical relationships</summary>
  <p>Follow the connections from classical attribution axioms to compatible paired rules, then explore which assumptions support preservation, invariance, stability, and computational complexity.</p>
  <!-- include:foundations -->
</details>

<h2 id="grokking">Learning after accuracy stops changing</h2>

For grokking, we followed 100 training trajectories across four small algorithmic tasks. The model was a two-block Transformer, and the profiles were measured on a fixed set of training examples within each run. The experimental question was whether contribution organization follows the later improvement on validation examples.

<figure>
  <img src="/assets/img/notes/attribution-vergence/grokking-trajectories.png" width="3652" height="1562" alt="Training accuracy, validation accuracy, and Attribution Vergence over time in four algorithmic tasks. Several runs show internal changes after training accuracy is high and before or during the later validation rise." loading="lazy">
  <figcaption><strong>Figure 3.</strong> Training and validation accuracy use the left axes; Vergence uses the right axes. Each column shows a task, with earlier and later generalization examples. The horizontal axis is logarithmic, and the Vergence scale varies between panels. Expand the figure to inspect an individual trajectory.</figcaption>
</figure>

<strong>What to look for.</strong> Follow the blue training-accuracy curve until it becomes nearly flat. Then inspect the green Vergence curve over the same interval. In several examples, it continues to move while the red validation curve is still low, and changes accompany the later improvement on new examples.

Because the measured training samples are fixed, these curves follow the evolution of the model's attribution organization on the same inputs. The profile gives us additional resolution into a period that the training score compresses into “already correct.”

Across the studied tasks, Vergence has stronger average responses to learning phase and validation accuracy than the representation-dimension and regularization-importance references. Those references examine representation geometry and training influence respectively <a id="cite-4" href="#ref-4">[4]</a>, <a id="cite-5" href="#ref-5">[5]</a>.

The spatial pattern matters as well. Different modules can change in different directions. Many trajectories reorganize their local contribution diversity across layers, rather than following one universal increase or decrease everywhere.

<figure>
  <img src="/assets/img/notes/attribution-vergence/grokking-phase-portrait.png" width="1000" height="956" alt="An S5 Product training trajectory plotted using Vergence at two attention sites. Colored empirical regions summarize the learning phases associated with different internal organizations." loading="lazy">
  <figcaption><strong>Figure 4.</strong> A two-site view of S5 Product. Each position represents two internal measurements together. Colors summarize fitted phase probabilities, and the curves show training trajectories. The regions describe observations from the experiment.</figcaption>
</figure>

This view turns a training run into a path through internal organizations. In the illustrated setting, regions associated with memorization and generalization are distinguishable. The paths can turn or bend as the model's contributions reorganize.

A useful next question is whether establishing a suitable organization across layers helps explain prolonged memorization. The profiles give us candidate locations and patterns to investigate. Interventions could test what happens when those organizations are changed.

<details>
  <summary>The quantitative comparison and evaluation setting</summary>
  <p>The four tasks are Add P97, S5 Product, S5 Conjugation, and S5 Sandwich. Five configurations and five seeds per task produce 100 runs. Eight attention/MLP sites are measured on 1,024 training examples. Site selection and response evaluation use separate seed subsets. The attribution objective is the correct-class log-odds score.</p>
  <div class="result-table-wrap" role="region" aria-label="Grokking quantitative responses" tabindex="0">
    <table class="result-table">
      <caption>Mean held-out selected-site responses across the four tasks. Phase uses ANOVA effect size; validation uses squared Pearson correlation. These values describe associations with the properties over training.</caption>
      <thead><tr><th scope="col">Measure</th><th scope="col">Phase η²</th><th scope="col">Validation R²</th></tr></thead>
      <tbody>
        <tr><th scope="row">Local intrinsic dimensionality</th><td>0.614</td><td>0.511</td></tr>
        <tr><th scope="row">Reg. Importance</th><td>0.575</td><td>0.522</td></tr>
        <tr><th scope="row">Pre-aggregation local complexity</th><td>0.761</td><td>0.662</td></tr>
        <tr><th scope="row">Post-aggregation local complexity</th><td>0.612</td><td>0.527</td></tr>
        <tr class="highlight-row"><th scope="row">Attribution Vergence</th><td>0.819</td><td>0.769</td></tr>
      </tbody>
    </table>
  </div>
  <p>Whereas the regularization-importance reference has the stronger linear response to training accuracy, Vergence has the stronger mean phase and validation responses in this comparison. With training accuracy and logarithmic training time included as controls, its mean validation responses remain 0.486 for partial absolute rank correlation and 0.618 for partial squared linear correlation.</p>
</details>

<h2 id="transfer">When misleading evidence travels</h2>

In the transfer experiment, we generated clean–adversarial pairs and measured their effects on vision encoders. Each of three models served as a source for the other two, giving six transfer directions. The perturbation construction varied the generator and where a change was introduced along its trajectory.

The core question was whether the source model's contribution organization relates to the target model's response. A perturbation's source effect already tells us something about its strength, so the analysis controls for source similarity when examining target similarity.

A consistent pattern appears in the source profiles. Different perturbation properties are most visible at different depths. Yet the two targets associated with a source share a transfer-response peak within that source in the descriptive full-data analysis.

<figure>
  <img src="/assets/img/notes/attribution-vergence/adversarial-source-profile.png" width="4119" height="887" alt="A ViT-B profile showing generator-dependent response locations and a shared layer-7 association with transfer retention for ViT-L and ConvNeXt targets." loading="lazy">
  <figcaption><strong>Figure 5.</strong> The ViT-B source example. Generation-related profiles and distributions appear on the left; transfer-retention profiles and associations for two targets appear on the right. Outlined peaks are descriptive full-data selections. Transfer retention, cDPR, compares target and source similarity decreases on pairs with a positive source decrease.</figcaption>
</figure>

<strong>What to look for.</strong> In the transfer profile, the two target rows peak at the same source layer. The two plots on the right then show the positive association at that layer. This suggests a shared source-model location where the organization of contributions relates to effects retained across targets.

The generators produce different patterns. Pixel Mean Flow operates in image space, while the Representation Autoencoder and SiT operate in latent spaces. Their injection-position responses localize at different source layers. These differences help separate the structure associated with generation choices from the structure associated with transfer.

Vergence also has stronger average source-controlled target responses than the interaction and feature-displacement references in this experiment. The interaction perspective examines input perturbation units <a id="cite-6" href="#ref-6">[6]</a>. The feature-displacement reference examines how far intermediate activations move, drawing on the motivation of Intermediate Level Attack <a id="cite-7" href="#ref-7">[7]</a>.

One interpretation is that some transferable perturbations engage combinations of contributions that form misleading evidence shared across models. The measured organization and shared source-layer peaks motivate this possibility. Identifying the semantic features and testing their role would require more targeted analysis.

<details>
  <summary>The quantitative comparison and evaluation setting</summary>
  <p>ViT-B/32, ViT-L/14, and ConvNeXt-L are the three sources. Each source has 120 configurations and 100 clean–adversarial pairs per configuration. Measurements use source correct-class image–text similarity as the attribution objective. Class-balanced image subsets separate site selection from evaluation.</p>
  <div class="result-table-wrap" role="region" aria-label="Transfer quantitative responses" tabindex="0">
    <table class="result-table">
      <caption>Mean held-out selected-site responses to target similarity, controlling source similarity. Columns show absolute partial rank correlation and squared partial linear correlation across the six directions.</caption>
      <thead><tr><th scope="col">Measure</th><th scope="col">Partial |ρ|</th><th scope="col">Partial R²</th></tr></thead>
      <tbody>
        <tr><th scope="row">Shapley interaction reference</th><td>0.298</td><td>0.152</td></tr>
        <tr><th scope="row">Intermediate feature displacement</th><td>0.661</td><td>0.497</td></tr>
        <tr><th scope="row">Pre-aggregation local complexity</th><td>0.816</td><td>0.612</td></tr>
        <tr><th scope="row">Post-aggregation local complexity</th><td>0.772</td><td>0.571</td></tr>
        <tr class="highlight-row"><th scope="row">Attribution Vergence</th><td>0.853</td><td>0.622</td></tr>
      </tbody>
    </table>
  </div>
  <p>All five adversarial response differences against each external reference have positive paired 95% resampling intervals. The benefit of the relative formulation varies by property: Vergence has larger mean responses than the pre-aggregation term across all ten evaluated responses, with four corresponding paired intervals entirely above zero.</p>
</details>

<h2 id="what-we-learn">What this lets us see</h2>

A profile of attribution organization connects the opening research question to measurements at concrete locations: where contributions combine, how their effective diversity changes, and which patterns accompany learning or transfer. The framework supplies a common construction across native modules; the experiments find behavioral associations and localized patterns in two different phenomena.

This perspective can complement detailed circuit analysis. Circuit Tracing builds attribution graphs over interpretable features in a local replacement model and tests proposed mechanisms with interventions <a id="cite-8" href="#ref-8">[8]</a>. A general profile could help locate an interesting change; a closer circuit investigation could examine the computations at that location. This is a research direction suggested by the measurements.

The experiments cover controlled algorithmic learning and generative perturbations of vision encoders. Extending the approach to broader reasoning and robustness problems would test how widely the observed patterns apply. Automated coverage of more model operations could also make such comparisons easier.

The evidence supports the structure of attributed contributions as a useful basis for a common observable in these settings. During grokking, the profiles reveal layerwise reorganization after training accuracy saturates. During adversarial transfer, they reveal perturbation-dependent organization and source-layer indicators shared across targets. These findings give us concrete places to investigate how decision-related computations develop and how their patterns relate to behavior across models.

<h2 id="technical-notes">Optional mathematical detail</h2>

The main idea is the comparison of effective contribution diversity across a specified operation. These notes provide the definitions and reporting conventions behind it.

<details>
  <summary>Computation graph, aggregation node, and credit preservation</summary>
  <p>A directed acyclic computation graph <span>\(\mathcal G[F]=(\mathcal V,\mathcal E)\)</span> fixes a scalar objective F and a reference. Vertices are operations; edges identify distinct tensor uses. Two uses remain distinct even if their values coincide or their tensors share storage.</p>
  <p>A local node <span>\(a_i\)</span> receives feature and routing-weight inputs. Output coordinate y is retained and route z is reduced:</p>
  <div class="equation">\[
    \mathbf O_{i,y}=\sum_z w_{i,y,z}X_{i,y,z},
    \qquad
    \mathbb A_i[\mathbf S_i^F]_y=\sum_z\mathbf S^F_{i,y,z}.
  \]</div>
  <p>The logical input edge pairs the corresponding weight and feature uses. Under matched attribution conditions, the summed route credit equals the independently specified output attribution. Conductance accounts for changes in both routing weights and values when both vary along the path.</p>
</details>

<details>
  <summary>Module summaries and output importance</summary>
  <p>At a fixed sample, local output importance is the absolute retained attribution mass. Sum it over the selected sites of module m, then normalize it to form local weights:</p>
  <div class="equation">\[
    I_i(\mathbf S^F)=\lVert\mathbb A_i[\mathbf S_i^F]\rVert_1,
    \qquad
    I^{(m)}(\mathbf S^F)=\sum_{i\in\mathcal I_m}I_i(\mathbf S^F),
    \qquad
    \omega_i^{(m)}=\frac{I_i(\mathbf S^F)}{I^{(m)}(\mathbf S^F)}.
  \]</div>
  <p>For positive total mass and valid local values, the module measurements use the same sites and weights:</p>
  <div class="equation">\[
    \begin{aligned}
    \mathbb V_{\mathbb A}^{(m)}(\mathbf S^F)
    &:=\sum_i\omega_i^{(m)}\mathbb V_{\mathbb A_i}(\mathbf S_i^F),\\
    \log_2\mathrm D^{(m)}(\mathbf S^F)
    &:=\sum_i\omega_i^{(m)}\log_2\mathrm D(\mathbf S_i^F),\\
    \log_2\mathrm D^{(m)}(\mathbb A[\mathbf S^F])
    &:=\sum_i\omega_i^{(m)}\log_2\mathrm D(\mathbb A_i[\mathbf S_i^F]).
    \end{aligned}
  \]</div>
  <p>These are weighted means of local log effective dimensions; the superscripted effective dimension alone denotes the corresponding weighted geometric mean. Module output importance is a sum of masses. Dataset summaries take an arithmetic mean of separately computed sample-level module measurements.</p>
  <p>When local output mass is zero, local post-complexity and Vergence are undefined. Zero total mass leaves normalized weights undefined. The stated masking and numerical policy handles these cases.</p>
</details>

<details>
  <summary>Signs, bounds, and stability</summary>
  <p>With d retained coordinates and K&gt;1 routes, nondegenerate signed fields satisfy</p>
  <div class="equation">\[
    \min\{0,1-\log_2d\}\leq
    \mathbb V_{\mathbb A_i}(\mathbf S_i^F)\leq\log_2(Kd).
  \]</div>
  <p>Nonnegative fields have the tighter range <span>\(0\leq\mathbb V_{\mathbb A_i}\leq\log_2K\)</span> and the entropy identity <span>\(\mathbb V_{\mathbb A_i}=H_2(Y,Z)-H_2(Y)\)</span>. Signed cancellation generally prevents the output absolute-mass distribution from being the incoming distribution's marginal.</p>
  <p>If the largest relative error η in incoming and outgoing L₁/L₂ norms is below one, the measurement perturbation is bounded by <span>\(4\log_2[(1+\eta)/(1-\eta)]\)</span>. Both sides enter this condition, including a potentially small retained output norm.</p>
</details>

<details>
  <summary>Computational cost</summary>
  <p>Let <span>\(n\)</span> count attribution-path intervals and <span>\(N_{\mathrm{node}}\)</span> the selected aggregation nodes. Under the paper's execution and storage conditions, relative to an ordinary forward/backward step at the same batch and precision,</p>
  <div class="equation">\[
    T_{\mathrm{total}}=O(nT_{\mathrm{step}}),
    \qquad
    \mathrm{Mem}_{\mathrm{peak}}
    =O\!\left(\min\{n,N_{\mathrm{node}}\}\mathrm{Mem}_{\mathrm{step}}\right).
  \]</div>
  <p>Streaming across nodes and caching path states exchange storage axes. The integration resolution is checked against numerical refinement in the paper.</p>
</details>

<h2 id="references">Sources and further reading</h2>

<p><strong>Source manuscript.</strong> <em>Attribution Vergence: A Mechanistic Indicator across Grokking and Adversarial Transfer.</em> Research in progress · manuscript under review. The experimental images and numerical results in this article come from that manuscript.</p>

<ol class="references">
  <li id="ref-1">Alethea Power, Yuri Burda, Harri Edwards, Igor Babuschkin, and Vedant Misra (2022). <a href="https://arxiv.org/abs/2201.02177">Grokking: Generalization Beyond Overfitting on Small Algorithmic Datasets</a>. arXiv:2201.02177. <a href="#cite-1" aria-label="Back to citation 1">↩</a></li>
  <li id="ref-2">Mukund Sundararajan, Ankur Taly, and Qiqi Yan (2017). <a href="https://proceedings.mlr.press/v70/sundararajan17a.html">Axiomatic Attribution for Deep Networks</a>. <em>ICML</em>, PMLR 70:3319–3328. <a href="#cite-2" aria-label="Back to citation 2">↩</a></li>
  <li id="ref-3">Kedar Dhamdhere, Mukund Sundararajan, and Qiqi Yan (2018). <a href="https://arxiv.org/abs/1805.12233">How Important Is a Neuron?</a> arXiv:1805.12233. <a href="#cite-3" aria-label="Back to citation 3">↩</a></li>
  <li id="ref-4">Benjamin Matthias Ruppik et al. (2025). <a href="https://proceedings.neurips.cc/paper_files/paper/2025/hash/61c2c6338033da68885e0226881cbe71-Abstract-Conference.html">Less is More: Local Intrinsic Dimensions of Contextual Language Models</a>. <em>NeurIPS</em>. <a href="#cite-4" aria-label="Back to citation 4">↩</a></li>
  <li id="ref-5">Florian Eichin, Yupei Du, Philipp Mondorf, Maria Matveev, Barbara Plank, and Michael A. Hedderich (2026). <a href="https://proceedings.mlr.press/v306/eichin26a.html">ExPLAIND: Unifying Model, Data, and Training Attribution to Study Model Behavior</a>. <em>ICML</em>, PMLR 306:27688–27719. <a href="#cite-5" aria-label="Back to citation 5">↩</a></li>
  <li id="ref-6">Xin Wang, Jie Ren, Shuyun Lin, Xiangming Zhu, Yisen Wang, and Quanshi Zhang (2021). <a href="https://arxiv.org/abs/2010.04055">A Unified Approach to Interpreting and Boosting Adversarial Transferability</a>. <em>ICLR</em>. <a href="#cite-6" aria-label="Back to citation 6">↩</a></li>
  <li id="ref-7">Qian Huang, Isay Katsman, Horace He, Zeqi Gu, Serge Belongie, and Ser-Nam Lim (2019). <a href="https://openaccess.thecvf.com/content_ICCV_2019/papers/Huang_Enhancing_Adversarial_Example_Transferability_With_an_Intermediate_Level_Attack_ICCV_2019_paper.pdf">Enhancing Adversarial Example Transferability With an Intermediate Level Attack</a>. <em>ICCV</em>, pp. 4733–4742. <a href="#cite-7" aria-label="Back to citation 7">↩</a></li>
  <li id="ref-8">Emmanuel Ameisen et al. (2025). <a href="https://transformer-circuits.pub/2025/attribution-graphs/methods.html">Circuit Tracing: Revealing Computational Graphs in Language Models</a>. <em>Transformer Circuits</em>, March 27. <a href="#cite-8" aria-label="Back to citation 8">↩</a></li>
</ol>
