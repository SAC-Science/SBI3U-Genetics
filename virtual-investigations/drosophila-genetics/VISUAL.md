# Phase 3 · Visual laboratory

## Local walkthrough

Use the [preview instructions](README.md). The clock starts at day 0 with one empty vial. The guide is available from every station. The page uses the shared institutional styles, crest and helix without changing them.

1. **Stock Centre** — Choose a stock, inspect its reference views and select a mature adult. Choose a vial or individual holding and add the specimen. Repeat for the other parent. In Inquiry mode the reference code is hidden. For held stock parents, choose Examine parent in Breeding vials, then save observations manually in Notebook. In Reference mode the known code shows the chromosome and the two marker lists separated by a slash. Y indicates the paternal sex chromosome in males. The sepia–ebony stock is a synthetic reference.
2. **Breeding vials** — Create and name additional vials as needed. Each open vial accepts two adults. Move flies into individual holding using Isolate. Establish one controlled cross with 1–1,000 fertilizations. Remove the parents to unlock offspring counts. The engine retains the original eligibility and sperm-storage rules. Completing a vial and deleting it archives its record.
3. **Incubator** — All stations share one clock at 25 °C. Advance time in hours or days. From a fresh cross, try 1 day, 4 more days, then another 4 days. Individual schedules vary. Observe emergence over the following hours. A further day after an individual's emergence makes it mature. Stage icons represent the kinds of organisms present. Adult symbols are capped at five. The table counts the original cohort including adults transferred out.
4. **Stereomicroscope** — Choose a cohort by origin vial. Navigate by specimen ID or use Previous and Next. A specimen retains its identity even after transfer. Use whole views first and choose a region before increasing the digital zoom. Physical cues in words describe observable evidence for readers who need nonvisual or colour-independent support.
5. **Record** — Choose sex, eye colour, wings, body colour and bristles manually. Record specimen saves one entry. Update record replaces that specimen's entry. The progress counter measures recorded classifications, not correctness. Unsaved selections follow the specimen in this tab. Select a new vial, another open vial or individual holding to move the adult.
6. **Notebook** — Compare saved classifications against the number emerged. Totals group identical, fully scored student responses. Add observations without personal information. Expand incubation and transfers to inspect clock steps and movement records. Notebook entries never affect a specimen. Check the local save indicator and download a backup before switching devices.

## Representation and sources

All images are original local SVG geometry. No reference photographs or external illustration assets are embedded. The shapes are instructional, not calibrated for morphometry or physical magnification.

- [California State University, Sacramento, linkage mapping, p. 2](https://www.csus.edu/indiv/p/peavyt/184/experiment%201%20linkage%20mapping%20in%20drosophila.pdf#page=2) informed the dorsal terminal pigmentation, abdominal outline and male sex combs on the proximal foreleg tarsus. Both sexes use the same scale. Use several cues because pigmentation varies across stocks and newly emerged adults can be pale.
- [Roote and Prokop, university teaching guide](https://halfonlab.ccr.buffalo.edu/courses/BCH512/Roote%2BProkop-SupplMat-1v2.2.pdf#page=13) and the eight FlyBase allele reports in [SCIENCE.md](SCIENCE.md) inform the scored appearances. Compare [Curly](https://flybase.org/reports/FBal0002196.html), [vestigial](https://flybase.org/reports/FBal0017868.html), [singed](https://flybase.org/reports/FBal0015773.html) and [forked](https://flybase.org/reports/FBal0003944.html). Wing venation, eye facets, cuticular texture, bristle count and male comb teeth are schematic.
- [Developmental assumptions](LABORATORY.md) determine the stage inputs for the glass vial drawing. Eggs sit above the food, larvae are drawn near the medium, pupae on the vial surface and adults in the upper space. The visual clock adds no independent timing rules.

## Data flow

The page controller in workspace.mjs obtains only createLaboratory().student. It calls the original state methods for stock selection, crosses, transfers, clock changes, eligibility, parental separation, observations and classification. It keeps visual choices, unsaved drafts and a log of actual advance calls in memory. The browser caps batch input at 1,000 to keep specimen selection manageable. The approved engine remains unchanged.

anatomy.mjs accepts only sex and the derived phenotype for rendering. The reference adapter supplies the sex selected for a known template. Dorsal and ventral layering reorders legs and wings, changes visible body surfaces and shows the abdominal terminus. Magnified views crop the same geometry. The plate uses consistent lighting and spread wings. Curly is drawn with a rolled end to suggest upward curvature. Neither age-specific pigmentation nor variation in expressivity is rendered. Strong yellow or dark backgrounds can reduce the contrast of markings. The foreleg view helps distinguish the sexes.

Unresolved double structures get a crossed symbol rather than a speculative combined anatomy. The renderer does not infer the genes masked in a white eye or convert an observation into a genotype. Specimen SVG labels name only the view. The words option supplies cues, not an answer check. The genetic state remains inspectable by developers in a local browser and is unsuitable for secure assessment.

records.mjs encodes a complete response into the existing classification field. The five controlled labels contain no delimiter. Counts use one record per specimen ID. The report uses these student observations. It does not grade them.

## Teacher decisions

- Confirm that the colour contrasts, consistent mature pigmentation, abdominal bands and sex combs are recognizable under classroom projection.
- Review the simplified wing curvature, bristle tips, brown body category and crossed symbols for ambiguous structures. Consider whether a later side view is warranted.
- Review the text cues with students using accessibility supports, including whether the descriptions offer appropriate scaffolding.
- Check the preliminary notebook and the 1,000-fertilization interface limit against classroom timing. Only the latest classification is retained per individual. Plan for local storage limits on shared devices.

## Phase 4A review

- Compare the ten Stock Centre entries and their written cues. Red, white and sepia eyes, normal, vestigial and curly wings, tan, yellow and ebony bodies, and normal, singed and forked bristles all have reference specimens. Inspect the thorax for gently curved, twisted or split shafts. Compare the abdomen and foreleg for tip shape and sex combs, especially on dark flies.
- Expand **Body colour reference** for the additional combined appearance. [FlyBase's yellow allele report](https://flybase.org/reports/FBal0018607) documents brown pigmentation in a yellow–ebony combination. The illustration simplifies the shade and banding. It adds no stock or locus.
- The engine's internal `unresolved` flags an uncertain combined appearance for singed with forked or Curly with vestigial. [Published bristle observations](https://pmc.ncbi.nlm.nih.gov/articles/PMC2172841/) involve a different forked allele from this model. A crossed mark represents a gap in the model. Choose **Cannot score** for that structure. The notebook retains the observation and counts it towards progress. Complete phenotype totals exclude that row until revised.
- A day-eight reminder covers all affected vials before the earliest possible emergence at 198 hours. Cancel to separate parents manually. Try advancing with parents present and inspect the notebook after removal. [The Carnegie fly guide](https://publicationsonline.carnegiescience.edu/publications_online/Drosophila_Guide2.pdf#page=23) discusses removal before emergence. The simulation preserves identities and only models deliberate matings. It does not estimate contamination or adjust counts for late separation.
- Unknown offspring show maturity alone to avoid giving away sex. Unmated females remain virgin through isolation. The 24-hour threshold and single mating rule are classroom abstractions. Previously mated females remain ineligible.
- Each stock pairing starts a local P₁ series. Sibling pairings from one labelled cohort continue it. Try an F₁ daughter with her original father and compare the record with an F₁ sibling cross. Other pairings retain depth and parent references. This conservative convention leaves some valid crosses between separate replicate vials unnumbered.
