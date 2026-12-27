# ABO Blood Group Inheritance

SAC Science · SBI3U Genetics · Version 1.0 teacher review

[Open simulation](index.html) · [Resource library](../../index.html#library)

**What can a blood type tell us about inheritance and identity?**

## Learning objectives

Students should be able to explain multiple alleles and codominance, connect a genotype to its phenotype, predict gametes, construct and interpret Punnett squares and compare expected and experimental frequencies. They use evidence to narrow unknown genotypes, evaluate possible parentage, interpret virtual agglutination and explain the limits of an ABO match.

The activity supports terminology in D2.1, monohybrid Punnett squares and codominance in D2.3, and the monohybrid inquiry component of D2.4 in [Ontario Science, Grades 11 and 12, SBI3U Genetic Processes, page 56](https://www.edu.gov.on.ca/eng/curriculum/secondary/2009science11_12.pdf#page=56). The fictional forensic case applies these skills. This resource addresses selected portions of the strand.

## Scientific model

In this model of the ABO blood group system, three alleles occur in the population. Each diploid individual has two copies of the ABO gene. Each parent contributes one copy per offspring. Iᴬ and Iᴮ are codominant and each is dominant over i.

| Genotype | Blood type | A/B markers shown | Anti-A | Anti-B |
| --- | --- | --- | --- | --- |
| IᴬIᴬ or Iᴬi | Type A | A | Clumps | Separate |
| IᴮIᴮ or Iᴮi | Type B | B | Separate | Clumps |
| IᴬIᴮ | Type AB | A and B | Clumps | Clumps |
| ii | Type O | Neither | Separate | Separate |

A and B antigens are carbohydrate structures on the surface of red blood cells. They occur on membrane proteins and lipids. In the tray, reagent antibodies bind matching antigens and link cells into visible clusters. Triangles and squares distinguish the markers in the inheritance diagrams. Type O red blood cells lack A and B antigens but carry other surface antigens. The drawings omit other surface molecules. Symbol and cluster counts are illustrative.

Each parental allele copy segregates with probability one half. Identical gametes are pooled. Independent gamete probabilities multiply within each cell of the square. Summing corresponding cells gives genotype probabilities. Summing genotype probabilities by blood type gives phenotype probabilities. Each experimental offspring uses two independent pseudorandom draws. Finite counts can differ from theoretical ratios.

The simulation assumes random fertilization, equal survival, accurate observations and single-source, unmixed specimens. It excludes Rh inheritance, rare exceptions, mutation, contamination and laboratory error. Its parentage and forensic conclusions apply only to the conventional model and fictional data. Use it for classroom reasoning only. Never ask students to analyse their own family, collect blood or enter personal information.

## Student workflow

### Explore

Select both parental genotypes. Parent A labels the rows and parent B the columns. Predict the offspring before running 10, 50, 100 or 1,000 fertilizations. Compare the upper solid expected bars with the lower striped observed bars and the exact values alongside them. Wide tables scroll within their panels.

View offspring displays the first 50 actual draws or the whole trial if smaller. Tables and graphs include all offspring. Choose **Record trial** before repeating or changing parents. Reset results clears the current result. Clearing the log requires confirmation. Expand a recorded trial to compare results. Export CSV saves one row per outcome per trial, including zero counts. Percentages use a scale of 0 to 100.

### Guided Investigation

| Activity | Student evidence |
| --- | --- |
| 1. Identifying blood types | Match each genotype with its red cell markers. |
| 2. Predicting gametes | Compare probabilities for homozygous and heterozygous parents. |
| 3. Constructing Punnett squares | Enter distinct gametes in any order and combine one allele from each parent. |
| 4. Investigating codominance | Explain expression of both antigens and the possible offspring of Type AB parents. |
| 5. Determining unknown genotypes | Distinguish an informative observation from an outcome missing in a small sample. |
| 6. Investigating parentage | Consider every genotype permitted by the parents’ reported blood types. |
| 7. Experimental probability | Compare the ranges of Type O percentages across three small and three large trials. |
| 8. Evaluating scientific claims | Support judgements with a cross, a probability calculation or an observation. |

Type IA, IB and lowercase i. For example, IAi and iIA describe the same genotype. The builder normalizes valid entries, supports superscripts and checks the student's own header order. Check Answers flags incomplete, duplicate or incorrect entries. Students can retry or choose Reveal Solution. Changing parents starts a new square.

In activities 5, 6 and 8, the form requires predictions and reasoning. Feedback checks the selections. Review the written evidence separately. For other activities students compare their predictions with the revealed model and reflect in writing. The prediction gates support practice. Students can independently visit Explore at any time.

### Forensic Investigation — The Genetic Evidence

A fictional research laboratory has a broken window. Start with the window sample, then test the four fictional references in any order. The extra practice sample is unrelated to the case and is never included in the exclusion decisions.

1. Apply anti-A and anti-B to separate wells. Each shows 36 equal-sized red blood cells. Scattered cells with gaps represent a negative reaction. Irregular aggregates represent a positive reaction. Image descriptions convey the spatial arrangement. The cell positions remain stable when switching samples.
2. Select a positive or negative observation for each well and predict the blood type. Submit to record both observations and your prediction alongside the verified reactions and blood type. Feedback explains how each pattern relates to antigen detection. The verification uses the synthetic sample, independently of student entries.
3. After submitting all five case samples, compare each reference with the window sample. Choose **Exclude as Source** or **Cannot Exclude** and check the decisions. A different blood type excludes a person as the single source under the model. Matching blood types cannot identify a person, establish when the blood was left or prove guilt. This remains true when just one reference matches.
4. Write a claim, cite specific evidence, explain the antigen–antibody interactions and discuss limitations and further investigation. Only the structured decisions are checked. Written responses are for teacher review.
5. Choose **Print / Save Investigation Report** after making all four decisions. Use the browser’s print dialogue to print or choose Save as PDF where available. The report includes the case ID, student and verified observations and blood types, suspect decisions and the full written responses. Blank responses are marked. Omit personal information.

Each case has a random 96-bit identifier for matching a report to a session. It is not a retrieval code. The generator assigns one or two matching references and at least two exclusions. The distribution is intentionally constrained for learning and does not estimate real population frequencies or the probability of guilt. The cell diagrams show idealized appearances only. Numbers, sizes and positions of cells and aggregates do not measure antigen density or reaction strength.

**Reset sample** repeats the same specimen and clears its observations. Repeating a required sample locks the evaluation and report until resubmission. **Generate New Case** asks for confirmation if work would be lost. It replaces the case and clears all forensic observations, decisions, feedback and report text. Neither action clears inheritance trials or Guided Investigation work. The trial CSV excludes forensic records. All session work is in memory. Save your report before leaving, reloading or changing cases.

## Lab — All About Blood

[Virtual Blood Typing](../../pre-labs/virtual-blood-typing/index.html) is a standalone pre-lab. It reuses model.js and wells.js. See the [pre-lab guide](../../pre-labs/README.md) for ABO/Rh assumptions and instructions. The forensic tray remains ABO-only.

## Technical implementation

Open index.html directly in a modern browser with JavaScript enabled. Keep the repository folders together for the relative crest and stylesheet paths. Static HTML, CSS, inline SVGs and deferred classic scripts require no build, server, account, network service or external library.

- **index.html** provides semantic page structure, mode controls, labelled forms and the virtual laboratory.
- **model.js** contains genotype normalization, crosses, sampling, grading, family compatibility, typing and synthetic case generation.
- **simulation.js** manages activity state, SVGs, tables, charts, CSV downloads and laboratory interactions.
- **simulation.css** adds local responsive styles to the SAC Science framework.
- **model.test.js** runs with Node.js for development. Students only need a browser.
- **README.md** documents classroom use and quality assurance.

## Verification

The additional model tests cover eight antigen patterns, ABO antibodies and genotype sets, 64 donor–recipient combinations and sample selection. Local Chrome checks covered all eight simulated reactions across two sets, retries, retention, reset and PDF generation.

From the repository root, run the following with an existing Node.js installation.

```text
node simulations/abo-blood-group-inheritance/model.test.js
node simulations/mendelian-inheritance/model.test.js
node simulations/non-mendelian-inheritance/model.test.js
```

| Check | Result |
| --- | --- |
| All 36 ordered parental genotype pairs | Passed against an independent four-pair enumeration. Checked gametes, weights, reversal, genotype and phenotype totals, alternative notation, missing answers and duplicate headers. |
| Benchmark crosses | Passed Iᴬi × Iᴮi (four equally likely blood types), IᴬIᴮ × ii (equal Type A and Type B), IᴬIᴮ × IᴬIᴮ (Type A, Type AB and Type B in a 1:2:1 ratio), IᴬIᴬ × IᴮIᴮ (all Type AB), Iᴬi × ii (equal Type A and Type O) and ii × ii (all Type O). |
| Sampling | Passed 144 trials over the four sizes, individual draw totals and impossible-outcome checks. Across 100 trials of 1,000 offspring from Iᴬi × Iᴮi, results varied and each pooled frequency was within one percentage point of 25%. The latter check is statistical. |
| Applied reasoning | Passed all 64 ordered combinations of parental and child blood types, eight reagent reactions and 100 randomized cases. Invalid model inputs were rejected. |
| Earlier simulations | Both existing model suites passed. |
| Local headless Chrome | Passed library round trip, asset loading, tables, bars, previews, 360 downloaded CSV outcome rows from 36 crosses, eight guided activities, prediction gates, retries, switching, trial recording, reset and clear confirmation branches. |
| Forensic regression | Automated checks passed all four paired reactions, rejected incomplete submissions, checked fresh sample state, verified 100 distinct case IDs and both match counts, and checked correct and inverted decisions with the practice sample omitted. |
| Virtual laboratory | Local Chrome checks passed six sample submissions, stable diagrams, 36 cells per well, independent observations, hidden verification, incorrect and correct feedback, required-sample gating, sample reset, new-case cancellation and confirmed clearing. Inheritance records survived the case change. |
| Report | Checked the print action with a test substitute for the dialogue. Verified four long responses and literal text in the print layout and generated PDF data using headless Chrome. The system print dialogue, physical printing and PDF saving on school devices require manual review. |
| Layout and keyboard | Checked Tab and arrow-key mode switching. No page-wide overflow at 1280, 1024, 768, 375 and 320 CSS pixels for the forensic, experiment and builder views. |

## Manual teacher review before approval

- Confirm that students can distinguish the antigen symbols and cluster patterns at classroom projection size. Check the superscripts and plain-text entry hints.
- Check whether students can interpret both wells independently and distinguish a single compatible suspect from a unique identification. Review the printed table, page breaks and long responses in the school browser’s PDF preview.
- Review the scientific language, curriculum mapping, challenge level and expectations for written evidence. Listen for confusion between exclusion, compatibility, identification and guilt.
- Test physical tablets in both orientations, touch, browser zoom, screen-reader labels, the complete keyboard-only workflow and CSV import into the department's spreadsheet software.
- Live GitHub Pages, Safari, Firefox and physical device testing remain outstanding. No deployment took place.
