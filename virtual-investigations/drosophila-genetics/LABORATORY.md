# Phase 2 · Laboratory state

The learning goal for future work is to distinguish evidence from inference. Given two adults that look alike, can offspring counts show whether the parents carried the same combination of alleles? This release supplies the underlying records only.

## Developer example

From a Node interactive console at the repository root, use a fresh session.

```js
const {createLaboratory} = await import("./virtual-investigations/drosophila-genetics/laboratory.mjs");
const session = createLaboratory({seed: 42});
const s = session.student;
const vial = s.createVial("Parental reciprocal A");
s.transfer(s.selectStock("w", "female"), vial);
s.transfer(s.selectStock("wild", "male"), vial);
s.establish(vial, 96);
s.removeParents(vial);
s.advance(264);
const cohort = s.snapshot().vials[0].cross;
console.log(cohort.counts);
const daughter = cohort.offspring.find(f => f.sex === "female");
const son = cohort.offspring.find(f => f.sex === "male");
const second = s.createVial("Sibling cross");
s.transfer(daughter.id, second);
s.transfer(son.id, second);
s.establish(second, 96);
s.removeParents(second);
s.advance(264);
console.log(s.history().map(v => [v.label, v.cross.counts]));
```

The example's seed gives both sexes. A finite cohort need not contain a suitable pair. Check availability before selecting parents. Lab hours advance instantly when requested. There is no real-time process.

## Modules and ownership

- [stocks.mjs](stocks.mjs) builds frozen female and male founder templates with the existing engine. A separate template session consumes no experimental identifiers or draws.
- [laboratory.mjs](laboratory.mjs) owns a single [engine](ARCHITECTURE.md), fly registry, vial registry and shared virtual clock per session. No global experiment or persistent storage is used.
- [incubation.mjs](incubation.mjs) assigns developmental milestones at fertilization. A deterministic mix of seed, individual ID and phase gives bounded variation without advancing the genetic random stream. Calling the clock once or in parts gives the same outcomes at the same time.
- [laboratory.test.mjs](laboratory.test.mjs) is the developer harness. The public resource library does not import it.

IDs are unique within a session. Each individual has one location. A null location means individual isolation, never a shared container. An origin vial is a historical reference. A fly can appear in an original cohort and in the current adult list with the same ID. Count it once. Transferring an adult changes location only. The registry retains its exact engine object and ordered chromosome copies.

## Stock Centre

`student.stocks` lists the known template genotype and observable characteristics for each sex. `selectStock(key, sex)` issues a new, individually held, mature virgin adult and returns its ID. The Stock Centre represents an unlimited supply of virtual reference individuals. A mated stock female retains her stock identity. A new request produces a different fly.

| Key | Reference stock | Genetic convention |
|---|---|---|
| wild | Wild type | Wild type at every selected locus |
| w, y, sn, f | White, yellow, fertile singed or forked | Females homozygous, males hemizygous at the selected X locus |
| vg, se, e | Vestigial, sepia or ebony | Homozygous at the selected autosomal locus |
| Cy | Curly | Cy/+ only, no CyO or lethal adult. Selected heterozygotes do not breed true. |
| se-e | Linked double-recessive tester | Homozygous se and e on chromosome III. A synthetic combination of two approved markers, not a verified physical stock. |

See [the mutation database](SCIENCE.md) for phenotype assumptions. Pure breeding refers to the selected markers only.

## Vial workflow and records

1. `createVial(label)` returns a stable vial ID. Labels may repeat. `renameVial(id, label)` changes the display name. Labels allow 1–80 trimmed characters.
2. `inspect(flyId)` returns a student view of an available adult. `transfer(flyId, vialId)` moves that adult to an open vial with room for up to two adults. Pass null to isolate. Duplicate placement, unknown IDs, immature flies and transfers into an established cross are rejected.
3. `establish(vialId, count)` requires exactly one mature virgin female and one mature male. It registers the participants, hour, depth and one cohort of 1–100,000 fertilizations. The count is a configurable simulation batch, not an estimate of a female's fecundity. Random draws follow the sequence of explicit crosses. Separate vials share time and the session random stream but never exchange parents or offspring automatically.
4. `advance(hours)` accepts positive whole hours. Before removal, stage names show progression. Counts and individual offspring are withheld even if adults emerge. `removeParents(vialId)` returns both parents to individual isolation. This is allowed immediately after the single batch. Subsequent breeding needs a new vial.
5. `snapshot()` gives the hour, active vials and accessible adults. Each cross includes its parents, start and removal times, generation, fertilizations, development, status, stage counts and cumulative adult offspring list after separation. Egg + larva + pupa + adult + lost equals fertilizations. Adult totals count all emergences, including subsequently transferred individuals. During emergence, use current location to distinguish residents from the historical total.
6. `observe(vialId, text)` appends an observation of up to 2,000 characters with its hour. `classify(flyId, text)` stores the latest student label of up to 300 characters for an emerged offspring. This text never changes the biological record. Render free text as text in any later interface. Avoid personal information.
7. `deleteVial(id)` removes a vial from active work, isolates its remaining adults and preserves its record in `history()`. An established cross must have separated parents and completed development first. Vial IDs are never recycled. History includes the latest fly and classification state plus recorded transfers, observations and matings. It is not a frozen snapshot of every previous decision.

## Timing and mating assumptions for approval

The [Ashburner and Roote overview hosted by the University at Buffalo](https://halfonlab.ccr.buffalo.edu/StudentResources/lab_members_readings/Maintenance_of_a_Drosophila_lab.pdf#page=6) supports approximate milestones near 24, 120 and 216 hours at 25 °C. The virtual stages below are simplified teaching intervals. They are not fitted biological distributions.

| Event | Virtual rule |
|---|---|
| Egg batch | All fertilizations in one cross share a start time. |
| Hatching | 24 ± 2 hours after start. Modelled Cy/Cy losses are recorded at this boundary instead of hatching. |
| Pupation | 96 ± 8 hours after hatching. Larval instars are combined. |
| Adult emergence | 96 ± 8 hours after pupation. Combined possible range 198–234 hours. |
| Parent eligibility | Emerging adults can be isolated immediately. Both sexes wait 24 virtual hours after individual emergence before breeding. This conservative common threshold is a classroom rule. Stock adults arrive mature. |

All eligible explicit matings succeed. Co-location and time alone never cause mating. Parents left in a vial block counting but do not generate overlapping cohorts. The virgin flag is known from the simulation history, not inferred visually. A newly emerged female stays virgin until an explicit cross. A previously mated male can be reused after separation.

Female flies can retain sperm for extended periods and may mate again in nature. See [the review of seminal fluid and sperm storage](https://pmc.ncbi.nlm.nih.gov/articles/PMC3925388/). The simulator stores the sire ID in the mating history and excludes the female from every subsequent controlled cross. Isolation and time never restore virgin status. This conservative rule avoids pretending the next male is necessarily the sire. It does not simulate a sperm reservoir, later egg batches, remating or sperm competition.

No adult ageing, mortality after emergence, density effects, environment changes, fecundity limits or delays specific to a marker are modelled. Backcrosses are possible with an eligible parent, such as an F₁ daughter and her original father. A fresh virgin of the original stock may represent a parental line when the original female is ineligible. The actual parent ID is always recorded. Generation is pedigree depth, so a backcross and an F₂ intercross can have the same depth. Use the parent records and vial labels to distinguish them.

## Information boundary

Pass only `session.student` to future student code. The read methods construct detached records, with frozen phenotype and stock genotype data. Only founders have knownGenotype. No offspring genotype, internal expression list, future timing, seed or individual lethal record is returned. Lost individuals contribute to aggregate counts. A masked trait remains inherited. A combined unresolved bristle or wing score sets assessable to false for future automatic identification. No grading is implemented.

`session.validation()` is a separate developer snapshot with the seed, all actual genotypes, predicted viability, schedules and lineage. For a nonviable fertilization, lost becomes true at its scheduled boundary. The engine's underlying egg stage does not progress. This is a presentation boundary within a local program, not secure access control. Do not serialize the validation view into student reports. A determined user with developer tools could inspect client-side code.

Teacher review should confirm the synthetic tester, eligibility delay, one-batch mating policy, count visibility, timing ranges and archive behaviour before any later phase.
