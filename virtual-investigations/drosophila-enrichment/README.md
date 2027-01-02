# Advanced Drosophila Genetics Investigations

SAC Science · SBI3U · Phases 5D.1 through 5D.7 formally approved · Phase 5D.8 consolidation complete locally · Phase 5D formally approved.

## Approved investigations

| Investigation | Learning objective | Difficulty | Provisional minutes |
|---|---|---|---|
| [01 · Does Parental Sex Matter?](parental-sex/index.html) | Evaluate competing models using reciprocal crosses and within-sex frequencies. | Intermediate | 60–90 |
| [02 · The Missing Offspring](missing-offspring/index.html) | Distinguish transmission, survival and phenotype frequencies among classified adults. | Intermediate | 75–105 |
| [03 · When Phenotype Is Not Enough](phenotype-and-genotype/index.html) | Infer possible genotypes from individual test crosses and evaluate finite-sample uncertainty. | Intermediate | 90–120 |
| [04 · Do Genes Always Assort Independently?](independent-assortment/index.html) | Test independence using paired observations and pedigree evidence. | Advanced | 90–120 |
| [05 · Mapping Genes in Drosophila](genetic-mapping/index.html) | Estimate recombination frequency and assess the limits of two-point distance estimates. | Advanced | 90–120 |

All 45 sections are available locally. All five investigations allow excellent reasoning through the core work alone. Timing, physical and touch devices, assistive technology, additional browsers, printing and handwriting, shared-device privacy and recovery, and authentic student reasoning remain for Phase 5G.

## Review

The teacher visual review is complete. Both final refinements are verified and approved. Card 01 clarifies reversal of parental sexes and uses a dedicated red-eyed female and white-eyed male pair. The framework retains its original pair. Card 05 combines the existing head view with a local schematic of unequal genetic intervals. Its generic loci do not represent any specific chromosome or physical scale.

From the repository root run `node virtual-investigations/drosophila-genetics/preview.mjs`. Open the [collection](http://127.0.0.1:8173/virtual-investigations/drosophila-enrichment/index.html) and [teacher framework preview](http://127.0.0.1:8173/virtual-investigations/drosophila-enrichment/framework.html). Use HTTP for native modules. Open [Investigation 01](parental-sex/index.html) from the collection. [Investigation 02](missing-offspring/index.html) is also active locally. [Investigation 03](phenotype-and-genotype/index.html) is approved. [Investigation 04](independent-assortment/index.html) is approved. [Investigation 05](genetic-mapping/index.html) received formal approval after all ten visual checkpoints. The homepage is unchanged.

## Does Parental Sex Matter?

Students test competing autosomal and X-linked models by reversing parental sex in two controlled eye-colour crosses. The supplied stocks have defined genotypes in both sexes. Students justify their own dominance and stock assumptions, preserve predictions before viewing offspring and score each survivor individually. The guide supplies no genotype key, expected outcomes or automated conclusions.

Compare counts across both crosses. Divide by all eligible classified adults for combined frequencies and by the corresponding classified sex total for within-sex frequencies. A zero denominator leaves the frequency undefined. Evaluate deviations against each model using matching populations. Sample composition, classification gaps and assumptions can limit interpretation. Include supplementary prediction tables and calculations with the existing report. The optional extension is independent of achievement on the core comparison.

## Instructional progression

Learn in orientation, apply skills in the guided investigation, investigate independently and extend by evaluating competing models. Equivalent preparation is at the teacher’s discretion. The independent inquiry is optional. Difficulty describes conceptual demands only. Durations require classroom validation. The existing laboratory README documents the SBI3U probability and inheritance connections. Students should be able to defend or revise a model using their own observations and quantitative predictions.

## The Missing Offspring

Students compare two wing pairings with a common paternal phenotype. They construct equal and differential survival models, save predictions before observation and use individual adult records to evaluate both models. Keep original cohort counts separate from the classified adult population. Survival and loss frequencies use fertilizations as the denominator. Adult wing frequencies use eligible classified adults. A missing classification is not a loss. Preserve both models and survival predictions separately from the active Wings distribution. Submit supplementary calculations with the existing report.

## When Phenotype Is Not Enough

Students generate F₁ and F₂ populations, select at least two similar-looking individuals by visible traits and trace each through an independent test cross. They justify tester choice, save predictions and evaluate each unknown separately. The probability of missing a diagnostic phenotype assumes independent observations with a common model probability. It does not establish the probability of a genotype.

The provisional four-vial plan can require 64 individual classifications and 320 trait entries. Preserve work after the F₂ population if splitting sessions. Allow extra time for cohort variation or additional parent selection. The 90–120 minute estimate requires classroom validation.

## Do Genes Always Assort Independently?

Students compare joint eye and body colour counts with two predeclared inheritance models. The pedigree informs their parental and recombinant assignments. Frequency alone cannot establish those assignments. The provisional plan uses 10 fertilizations to obtain F₁ candidates and 50 for the diagnostic cross, with an optional reciprocal extension. Allow time for five observations per adult. The 90–120 minute duration needs classroom validation. Investigation 04 focuses on evidence for linkage.

## Mapping Genes in Drosophila

This standalone investigation requires no earlier enrichment activity. Students use a pedigree to classify paired observations, calculate an informative denominator and assess whether a short-interval distance approximation is defensible. The conceptual map is illustrative only. An independent repeat or justified pooling can probe reliability. Allow 90–120 minutes provisionally for two cohorts, individual scoring and analysis. Verify classroom timing in Phase 5G.

## Authoring contract

- Use framework.html as the static guide template. Its header, hero, laboratory link, reflection panels and optional extension work without a new data model. Reuse the shared stylesheet and approved guide layout without editing them. In nested routes adjust relative links and stylesheet/module paths up one level. Preserve the skip link and use a single h1.
- Match each section ID to a pathway fragment in order. The module uses those links for current-step state, focus and previous/next navigation. With scripting off, all instructions remain in document order. The renderer requires scripting for artwork. Use named data-view presets with an equivalent accessible description.
- Keep the phenomenon open. Require students to define symbols, design crosses, save written and numerical predictions before viewing offspring, classify individuals, select informative evidence and interpret uncertainty. Keep original predictions and subsequent revisions. Introduce optional statistical methods only when warranted. Do not supply answers, genotype data, automatic assessment or laboratory storage.
- Link to the existing laboratory without parameters. Ask students to reuse one tab. Inquiry and Reference mode stay under laboratory control. The guide does not access the laboratory window or browser saves.
- Preserve section structure for future print styles. Complete printable guides and homepage integration remain outside the revised verification-only 5D.8 scope. No individual routes or empty directories are needed until their approved stage. Use the card ID for its future directory. Replace the status with an accessible Start investigation link only when the route is available and update availability tests at that point.

## Verification and next gate

After the visual refinements, 96 automated tests and five standalone scripts passed. Chrome and Edge checks covered seven viewport widths from 320 to 1360 CSS pixels, including image alignment, navigation and isolation from laboratory storage. Verification used disposable profiles. Physical devices and screen readers remain outstanding.

Run `node --test virtual-investigations/drosophila-enrichment/enrichment.test.mjs`. See [verification records](../drosophila-genetics/TESTS.md) and [scope and sequence](../drosophila-genetics/ROADMAP.md). Phase 5D.3 passed 102 tests and five standalone scripts. All ten Phase 5D.3 review components were approved. Phase 5D.4 passed 108 tests and five standalone scripts. Phase 5D.4 was formally approved without modification. Phase 5D.5 received formal approval after 115 tests and five standalone scripts passed. Phase 5D.6 passed 121 tests and five standalone scripts. Phase 5D.6 received formal teacher approval. Phase 5D.7 passed 127 tests and five standalone scripts. Phase 5D.8 repeated the full suite with 127 passes, zero failures or skips and five passing standalone scripts. The teacher granted final approval to Phase 5D following consolidation. Phase 5E.1 is formally approved. Phase 5E.2 awaits teacher review. Printed enrichment guides, homepage integration and classroom verification are outstanding.
