# Engine architecture

## Phase 5E.1 approved teacher resource boundary

The architecture was formally approved. Phase 5E.2 established the separate teacher project and a preliminary review edition. No distribution was initiated. Keep the public student project independent. No private guide text, answer tables, experimental backups, generated teacher files or private build inputs belong in this repository or a Pages artefact. Public client code and JSON restoration data can reveal model details. Inquiry mode is an instructional setting, not an access control.

Maintain modular teacher sources in a separately permissioned, school-managed project outside this checkout. Generate versioned, accessible PDFs in private staging and release through a staff-only library. Keep history, drafts, previews, logs and build artefacts private. Review permissions with staff and non-staff test identities before release. Offline copies need managed storage and a replacement procedure.

Track each release against a student resource version or content fingerprint, source citations, review date and named review role. Separate observed software behaviour, supported biology, modelling decisions and unresolved questions. Recheck affected teacher sections after changes to controls, scientific parameters or reporting.

### Proposed companion structure

Use a common set of headings so teachers can reach equivalent material across investigations. The following is an authoring specification only.

| Teacher task | Sections in reading order |
|---|---|
| Prepare | 1. Overview · 2. Learning objectives · 3. Prerequisites · 4. Curriculum connections |
| Understand the experiment | 5. Scientific background · 6. Design rationale · 7. Parental genotypes and models · 8. Theoretical distributions |
| Interpret observations | 9. Representative trials · 10. Evidence interpretation · 11. Sampling and uncertainty · 12. Misconceptions |
| Support inquiry | 13. Questions for students · 14. Differentiation · 15. Extensions |
| Run the activity | 16. Troubleshooting · 17. Classroom implementation · 18. Simulation assumptions and limitations |

Distinguish private explanations from prompts suitable for students with written labels and separate blocks. Lead with an observation prompt, then a request for evidence, then a conditional hint. Recognize competing explanations and well-supported uncertainty. For every trial distinguish the theoretical population from the observed sample, name the denominator and document the source build. Never require students to reproduce a sample.

For Orientation, replace cross-specific modelling and result sections with observation cues, practice decisions and readiness checks. For Independent Inquiry, use proposal, feasibility, preliminary evidence and follow-up checkpoints. Keep the student's question central and allow more than one defensible model.

### Proposed publication and review criteria

Use a shared science reference and operations manual with stable section identifiers and a single source for each maintained procedure. Link companions to these sections. Plan a searchable, tagged PDF with bookmarks, linked contents, page references, running chapter labels, repeated table headings and a version footer. Allow standalone chapter exports. Test Letter and A4 pagination, greyscale, offline navigation and accessibility before release. These are future checks.

Require an evidence register for scientific statements, including allele or stock scope, external source, model behaviour, validation method, limitations and review status. Record the Ontario document edition, exact course and expectation, activity evidence, extent of coverage and gaps. Keep assessment descriptors out of the guide architecture.

## Phase 5D.8 collection checkpoint

Five individually approved static guides share the collection, section links, focus and history controller, styles and local artwork. The 45 sections remain freely navigable. The guides link to the laboratory in a separate tab without passing investigation state. Students should reuse their laboratory tab. The laboratory owns specimen IDs, origin vials, eligibility, prediction history, classification, analysis and export. Report previews and the specimen and summary CSVs serve different evidence needs. JSON restores the session and contains internal state. Keep backups private.

The laboratory compares the most recent saved numerical distribution per vial and trait grouping. Students retain alternative models and calculations in supplementary records. Arithmetic checks rely on student category assignments. No implementation change was made at consolidation. The teacher subsequently approved the collection. Classroom validation remains outstanding.

## Phase 5D.7 two-point mapping

Card 05 opens the [standalone mapping guide](../drosophila-enrichment/genetic-mapping/index.html). The existing head view and conceptual schematic illustrate the question. No marker positions are drawn from the engine. The guide has no laboratory data access.

Students trace two markers through two vials. In Data Analysis they judge suitability and assign categories. The existing calculation uses parental plus recombinant counts and rejects a zero denominator. A sample percentage is preserved even above the theoretical bound. Distance interpretation remains with the student. The existing Linkage analysis report option includes the assignments and calculation. There is no inference of crossover counts or three-gene order.

## Phase 5D.6 joint phenotype investigation

Card 04 opens the [static guide](../drosophila-enrichment/independent-assortment/index.html). The existing contrast artwork and controller render the comparison and nine sections. Two core vials connect an F₁ specimen to its test cross through the original ID. Planning and Data Analysis use Eye colour grouped by Body colour. The latest saved distribution is active for that vial and grouping. Supplementary tables preserve alternative hypotheses and ranges. Students assign categories from pedigree evidence. The guide does not access the laboratory session or infer a model from counts.

## Phase 5D.5 individual test crosses

Card 03 retains the matching head views. Section 1 of [the guide](../drosophila-enrichment/phenotype-and-genotype/index.html) uses a local normal-wings.mjs module to render two matching adult males in dorsal view using the existing anatomy renderer. Neither illustration uses genotype or session data.

Two population vials supply specimens for independent diagnostic vials. Students retain original specimen IDs through Individual holding and link each origin to a destination in Notebook. Maturity is assessed per adult. Each diagnostic record pairs one unknown with its own eligible stock tester. The four blank evidence tables store nothing. Planning, classification, reports and JSON restoration remain in the laboratory.

## Phase 5D.4 survival investigation

Card 02 opens the [static guide](../drosophila-enrichment/missing-offspring/index.html). It shares the wings renderer and navigation with the approved framework. Two blank tables use measures as rows and vials as columns for narrow screens. Students reconcile each original cohort separately from the classified adult sample. Planning compares one active adult distribution per vial and grouping. Written predictions and supplementary tables preserve both models, including fertilization and survival assumptions. No additional state or automatic inference is introduced.

## Phase 5D.3 reciprocal crosses

Only card 01 links to [the static guide](../drosophila-enrichment/parental-sex/index.html). It reuses the approved framework, parents illustration, section controller and relative laboratory links. There is no session exchange. The laboratory retains control of specimen selection, classification, prediction history and reporting. The latest saved distribution for a vial and trait grouping drives comparison. Students preserve both models in writing and derive within-sex percentages from counts. The guide's blank table is a copying aid and stores nothing.

## Phase 5D.2 common instructional framework

The [enrichment collection](../drosophila-enrichment/README.md) uses static cards and a separate framework.html teacher preview. Native relative links, stable section IDs and document order define navigation. The enrichment module imports only the approved illustration renderer. It marks one current step and handles focus, browser history and adjacent section links. Styles extend the shared and Phase 5B stylesheets. Card IDs reserve future directory names without creating dead routes. Experimental state, modes, reporting and backups remain entirely in the existing laboratory.

## Phase 5C independent inquiry

The independent pages reuse the guided stylesheet and render fixed examples with anatomy.mjs. The gallery has no live specimens or engine connection. The card is a static export of the same artwork. Navigation uses fragments and a temporary checklist. The proposal is blank paper space without form data. A plain relative link opens the laboratory without mode, reset or experimental parameters. Planning, Notebook, manual classification, predictions, reports and backups remain exclusively in the laboratory. No schema change was needed.

## Phase 5B display boundary

The page-local display preference begins in Inquiry. Reference requires confirmation through the existing native dialogue. Stock Centre renders genetic details only on opt-in. The stockDisplay projection in records.mjs limits Inquiry descriptions to stock names and ID badges. The workspace supplies the same filtered description to investigation and evidence views for parent lists, lineage diagrams and report preview. Student input is preserved verbatim. CSV continues to use student observations and saved distributions. Linkage arithmetic uses student assignments, never model parameters.

Preference changes do not call breeding, movement, time advancement or classification. The mode is absent from the journal, engine, prediction versions and version 1 backup. Restore and reset select Inquiry. Complete genetic data remain in local JSON for restoration.

Held stock adults use inspect and the same stereomicroscope artwork as offspring. This path accepts founders only and never calls the offspring timing hook. Notes are entered manually against the chosen vial. Offspring continue to use the origin cohort and its first-view timestamp.

## Boundaries

`markers.mjs` defines the selected variants, classical order, dominance, lethal dose and phenotype scoring. `engine.mjs` imports that catalogue and owns meiosis, fertilization, identity and lineage. Neither runtime module imports Node APIs, browser UI, storage or a network service. The Node test file is separate.

## Data contract

A lab has its own random stream, monotonically increasing integer identifiers and private membership records. IDs are unique **within a lab**. Independent labs can replay the same IDs. Each backup represents one complete investigation. Import replaces the session after confirmation. There is no cross-session merge. The engine rejects parents from other labs.

- `founder(sex, genotype)` creates a viable unmated adult at generation 0 (P₁) with null maternalId and paternalId. Sex is female or male. There is no stock catalogue.
- Each genotype has keys X, 2, 3 and 4. Each value is [maternal copy, paternal copy]. Each copy is a list of selected mutant symbols in map order. Absence means wild type. The two copies may carry the same marker. An omitted pair is wild type. A male X pair must have null in its second slot for Y. Chromosome 4 is present with no markers.
- Mutation lists preserve phase. For example, `[["se","e"],[]]` is coupling and `[["se"],["e"]]` is repulsion. Unknown or misplaced symbols, duplicate symbols on a copy, wrong ploidy and invalid sex chromosome inputs fail validation.
- Fly records expose id, sex, genotype, generation, maternalId, paternalId, stage, viable, lethal, expressed, phenotype and matingStatus. A child’s generation is one plus the higher parental generation. F₁ and F₂ therefore have depths 1 and 2. In mixed-generation crosses depth is a bookkeeping convention. Track actual parents by ID.
- `expressed` lists loci meeting their dose rule before masking. A recessive allele needs two copies in a diploid pair or the single X copy in XY. A dominant allele needs one. Viability is evaluated independently. `phenotype` predicts the adult appearance of viable flies even at the egg stage. A lethal outcome has a null adult phenotype. See [scoring limits](SCIENCE.md).
- `advance(fly, stage)` updates a viable lab member to a later stage in egg → larva → pupa → adult order. Jumps are allowed for genetic tests. A nonviable egg is a recorded fertilization predicted to fail before adulthood. No time of death is simulated. Immutable genotype copies can be shared safely. Stage and mating status are read-only getters backed by private state.
- Adult mating status changes from virgin to mated after a successful simulated batch. Earlier stages return null. This is a record of use. The caller explicitly supplies parents each time. Reuse is allowed and stored sperm, competing fathers, age and courtship are outside this model.

## Probability model

1. `gametes(fly)` accepts a viable adult. For each chromosome choose one homolog with probability ½. In males that choice is final. X and Y are alternatives. In females follow one chromosome copy across the ordered marker positions. At each interval, branch into same-origin and switched-origin paths with probabilities 1 − r and r.
2. Default r = (1 − exp(−2d/100))/2 for adjacent distance d in cM. This models parity of exchanges along a transmitted chromatid. A switch is not a count of physical crossovers. For two intervals the endpoint fraction is r₁(1 − r₂) + (1 − r₁)r₂. The engine preserves switches through homozygous intermediate markers and merges matching transmitted haplotypes only after traversal. Identical homologs yield one observable copy with certainty.
3. Different chromosome distributions combine by multiplication. `gametes` returns {gamete, p} entries. In `predict(mother, father)` each egg–sperm pair contributes its product probability. Egg chromosomes occupy the first slots. The sperm determines whether the second sex chromosome is X or Y in the restricted model.
4. `predict` returns {survival, rows}. Each row includes the ordered genotype, sex, locus effects, viability, phenotype, fertilization probability p and pAmongViable. Sum rows sharing a visible phenotype when comparing with counts. Conditional probabilities divide viable mass by total viable mass. Nonviable rows get zero or, if no survivors are possible, null. Calculations enumerate paths without sampling and use floating-point arithmetic. Predictions do not create flies or change parental state.
5. `breed(mother, father, count)` makes two independent categorical draws per fertilization using the same distributions, then creates one egg record. Count is 1–100,000 per request to bound memory. Lethal outcomes are retained. There is no resampling or ratio correction. Mulberry32 uses an unsigned 32-bit seed including zero. If omitted, record the returned lab.seed for replay. Reproduce the same model configuration, parent choices and batch order. This generator is for simulation only.

## Configuration and extension

Pass a pure `intervalRate(left, right)` to createLab. It receives adjacent marker descriptors once at setup and returns a finite fraction in [0, 0.5]. For example, `createLab({seed: 7, intervalRate: () => 0})` models complete linkage. The callback never changes male transmission. Adjacent rates remain independent. Substituting an interval function alone cannot model interference or enforce arbitrary pairwise rates. A validated joint distribution of crossover paths would require replacing the chromosome transmission step.

The eight-marker panel has at most 256 distinct egg and eight sperm haplotypes per pair of parents. Exhaustive prediction can therefore reach 2,048 ordered rows. Enumeration grows exponentially. Review that cost before adding markers. To add another biallelic marker, supply a catalogue row, scoring and interaction rules, scientific references and tests. Multiple alternative mutant alleles at one locus need explicit per-locus allele identities and a dominance matrix. Partial survival needs a probabilistic survival rule shared by prediction and sampling. Neither extension is implemented.

## Final review · state and presentation

The controller saves significant laboratory mutations immediately. View changes and typing share a 350 ms trailing save with a final write on page hide. A conflicting tab or unavailable local storage triggers a warning. The saved journal reconstructs logistics against stored chromosome copies. Engine v1 consumes two random draws per offspring. Re-run the continuation and large-cohort tests before changing the generator. Internal mating status is translated to female-only virgin terminology in the interface.

Backup format 1 retains the ordered trait keys, current draft and latest saved numerical snapshot per selection. The validator checks their association with the vial history. The checksum detects accidental changes only. The user confirms replacement after validation. A cancelled file picker or management dialogue leaves the active session in place. Deletion requires a separate explicit choice after the backup offer.

Frequency calculations use only recorded responses for the requested traits. Export uses the full category list independently of the descriptive zero filter. The report opens its selected details for native printing and restores collapsed sections afterwards. Report metadata is optional and remains local. JSON backups contain private experimental state including genotypes. CSV and print views exclude hidden answers.
