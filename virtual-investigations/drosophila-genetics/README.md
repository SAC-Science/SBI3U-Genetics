# The Drosophila Genetics Laboratory

SAC Science · SBI3U Genetics · Virtual Investigation · Final local regression review

The Phase 5A [orientation](../../pre-labs/drosophila-orientation/README.md) is approved. The standalone Phase 5B [wing morphology guide](../drosophila-wing-morphology/README.md) has formal teacher approval. The [Phase 5C independent inquiry](../drosophila-independent-inquiry/README.md) is formally approved. Phase 5D.1 is formally approved. The [Phase 5D.2 collection and framework](../drosophila-enrichment/README.md) are formally approved. [Phase 5D.3](../drosophila-enrichment/parental-sex/index.html) uses the existing laboratory for reciprocal crosses and has formal teacher approval. [Phase 5D.4](../drosophila-enrichment/missing-offspring/index.html) has formal teacher approval. [Phase 5D.5](../drosophila-enrichment/phenotype-and-genotype/index.html) has formal teacher approval. [Phase 5D.6](../drosophila-enrichment/independent-assortment/index.html) has formal teacher approval. [Phase 5D.7](../drosophila-enrichment/genetic-mapping/index.html) received formal approval following all ten review checkpoints. All five investigations are individually approved. [Phase 5D.8 verification](TESTS.md#phase-5d8-consolidation-and-final-verification) is complete locally. Phase 5D has final formal teacher approval. Phase 5E.1 is formally approved. Phase 5E.2 is formally approved. Phase 5E.3A awaits teacher review outside the student repository. Distribution has not begun. Phase 5G classroom validation remains pending. The local library includes the guide and the laboratory now offers a display preference and a held-parent stereomicroscope. See the [roadmap](ROADMAP.md) for approval gates.

**Driving question** — How can the offspring of reciprocal crosses help us distinguish sex linkage, chromosomal linkage and loss of a genotype before adulthood?

**Learning goal** — I can predict the outcomes of a cross, compare them with simulated counts and explain why the ratio among adult flies may differ from the ratio at fertilization.

This foundation supports [Ontario SBI3U D2.3 and D2.4, p. 56](https://www.edu.gov.on.ca/eng/curriculum/secondary/2009science11_12.pdf#page=56), especially probability, monohybrid, dihybrid and sex-linked reasoning. Mapping and interference are proposed enrichment. Phase 3 adds open observation and manual recording. The guide is a separate resource. There is no automatic assessment.

## Information display

Inquiry mode opens by default. Students can inspect stock IDs, appearances and eligibility while developing their own models. Reference mode reveals the original stock information after confirmation. Cancel keeps Inquiry active. Switch back using Information display. The preference lasts only in the current page. Starting fresh, resuming or importing a version 1 file defaults to Inquiry. Student hypotheses and predictions remain available in both modes.

This is a pedagogical safeguard. Source code, developer tools, Reference mode and internal JSON files can disclose genetics. Do not use this as a secure examination environment. Only share appropriate reports or CSV files.

## Planning and analysis walkthrough

1. Open **Planning**. Draft an investigation, then save a cross prediction for V1. Select the trait or ordered pair and enter a numeric distribution separately. Use zero for absent categories. Percentages must sum to 100. Create more vials at the bench.
2. Examine and classify offspring. Revise the prediction and inspect both snapshots. Timing follows the first offspring microscope display for that vial, including visits without a saved observation. A saved cross plan captures the investigation fields. Drafts alone are editable and have no timestamp.
3. Open **Data Analysis**. Compare two vials, expand their lineages and change traits. An adult belongs to its original cohort even after transfer. Recorded progress includes partial records. Frequency denominators require valid entries only for selected traits. Counts in table order form the observed ratio.
4. Saved distributions apply to the primary vial and ordered traits. The newest valid save drives the comparison. Previous versions remain visible. Check the optional χ² panel using independent observations and a fixed prediction. Structural zeroes and small expected counts need special attention.
5. For two non-sex traits, assign the classes yourself. Explain whether the cross is informative, enter your calculation and justify any map estimate. Review the calculation again after revising observations. Interpretation fields belong to the primary vial. Include comparison IDs in your responses.

The controller in `investigation.mjs` manages one locally saved investigation with vial-specific drafts, version history, interpretations and per-trait settings. `analysis.mjs` derives structured results from current records on each visit. No observations are automatically classified. Use **Laboratory Report** to select vials and analyses, preview student responses and export evidence.

## Teacher review before classroom readiness

1. Use one browser tab per investigation. Confirm the local save time. Draft a question, hypothesis and controls. Record predicted parental genotypes freely. Save written predictions and numerical distributions separately for each vial.
2. Transfer parents. Try advancing time before establishing the cross. Return to the bench to mate them manually. The alternative advances all vials without initiating any cross.
3. Remove parents, incubate and classify individual adults. Transfer mature offspring into another vial, checking their IDs and original cohort. The pedigree label is independent of the editable name. Known stocks and observations are labelled separately.
4. Compare recorded characteristics, including a partially scored specimen. Use the zero filter only for descriptive results. The comparison, calculation inputs, linkage roles and exports retain full category lists. Ratios use full category order. In linkage analysis justify suitability before interpreting phenotypes. The check compares a numeric count and percentage against your own assignments, with 0.05 percentage point rounding tolerance.
5. Download a JSON backup and reload. Resume the local copy or import a compatible file. Review predictions, transfers and your conclusion before continuing the next cross.
6. Select vials and analysis combinations in **Laboratory Report**. Visit combinations in Data Analysis first to make them available. Confirm selections before printing. Select Letter or A4 and Save as PDF in the browser. The optional detailed appendix may span many pages. The two UTF-8 CSV files include selected released cohorts only. Classifications are drawn from each original cohort once. The optional name, section and date appear in the preview, local saves and backups. Leave them blank on shared devices.

## Local saves and evidence boundaries

One version-1 auto-save per browser storage location. Work is written on laboratory actions and after a short pause in typing, with an additional save on hiding or leaving. Quota, private browsing, clearing site data or moving the standalone file can interrupt persistence. Use **Download investigation** between classes. A conflicting change in another tab blocks overwriting it. A failed save leaves work in memory and shows a warning. Start new investigation offers a backup before asking separately to clear work. Cancel or press Escape at either step to retain the current session. An import is checked before the separate replacement dialogue. Cancel is the initial focus. Complete backups are for restoration only. Use the PDF or CSV files for student submissions.

The JSON file includes internal genetic data. It is readable and unsuitable for secure assessment. It has a format marker, schema version and accidental-corruption checksum, not cryptographic authentication. Imports validate a separate candidate before replacement. The action journal reconstructs transfers, time, stages and matings using saved haplotypes. No historical cohort is resampled. The restoration adapter in `session.mjs` verifies possible gametes and compares the reconstructed population and counts. Version 1 advances the engine's initial Mulberry32 seed by two steps per historical fertilization. Changes to the random algorithm, draws per offspring or biological rules require revisiting compatibility and schema version.

Reports and CSVs use observable student records. Avoid entering sensitive information in responses. For enrichment, the [NIST upper-tail reference](https://www.itl.nist.gov/div898/handbook/eda/section3/eda3674.htm) supplies critical values for 1–11 degrees of freedom at α = 0.05. Use only with appropriate independent counts and fixed predictions. An after-view prediction is exploratory.

## Review materials

- [Visual laboratory](VISUAL.md) — walkthrough, references, evidence boundaries and teacher review checklist.

- [Scientific reference and mutation database](SCIENCE.md) — eight selected markers, primary evidence, classroom assumptions and unresolved combinations.
- [Engine architecture](ARCHITECTURE.md) — data contract, probabilities, configuration and boundaries.
- [Laboratory state](LABORATORY.md) — Stock Centre, vial workflow, timing, mating rules, records and review decisions.
- [Test summary](TESTS.md) — reference calculations, seeds, outcomes and limitations.
- [Proposed roadmap](ROADMAP.md) — teacher decisions and future work.

## Run locally

From the repository root with Node.js 24, start the local static preview.

```sh
node virtual-investigations/drosophila-genetics/preview.mjs
```

Open [the laboratory](http://127.0.0.1:8173/virtual-investigations/drosophila-genetics/) and use **Lab guide**. The preview serves static files on this computer only. Stop it with Ctrl+C in its terminal. Native module imports usually require HTTP. No installation or application backend is needed. The local resource library links to the orientation under Pre-Laboratory Activities.

Run the automated suites separately.

```sh
node --test virtual-investigations/drosophila-genetics/*.test.mjs
```

The following example runs in Node’s interactive console from the repository root. It creates only simulated records.

```js
const {createLab} = await import("./virtual-investigations/drosophila-genetics/engine.mjs");
const lab = createLab({seed: 17});
const mother = lab.founder("female", {3: [["se", "e"], []]});
const father = lab.founder("male", {3: [["se", "e"], ["se", "e"]]});
const expected = lab.predict(mother, father);
const eggs = lab.breed(mother, father, 100);
const viable = eggs.filter(fly => fly.viable);
console.log(expected.survival, viable.length, eggs[0].genotype);
```

The two markers in the mother are on the same chromosome copy. Moving e to the other copy changes the phase. Compare the gametes with `lab.gametes(mother)`. Predictions never consume random draws.

This developer example exercises the Phase 1 engine directly and exposes internal data. Student-facing results use the student facade of the [Phase 2 laboratory](LABORATORY.md). No observations or identities are sent to a server.
