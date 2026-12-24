# Non-Mendelian Inheritance: Beyond Complete Dominance

[Open the simulation](index.html) · [Resource library](../../index.html#library)

**How do interactions between alleles influence the expression of inherited characteristics?**

## Learning objectives

Students use genetic terminology, build Punnett squares, predict frequencies, compare actual samples with theoretical probabilities and use phenotype descriptions to distinguish models. The activity addresses the incomplete dominance and codominance portions of SBI3U Genetic Processes D2.3, with terminology practice for D2.1 and monohybrid inquiry supporting D2.4. See [Ontario Science, Grades 11 and 12, 2008, page 56](https://www.edu.gov.on.ca/eng/curriculum/secondary/2009science11_12.pdf#page=56). This activity covers only a subset of those expectations.

## Student instructions

1. In **Explore**, choose an inheritance pattern and two parents. Read the gamete probabilities beside the parent illustrations. Follow parent A down the square and B across it. Each cell shows one pairing and its probability. Add matching outcomes.
2. Choose 10, 50, 100 or 1,000 offspring. Run and **Record trial** before repeating or changing parents. Compare the upper solid expected bars with lower striped observed bars. Scroll wide tables horizontally. A dash marks unavailable results.
3. Expand **View offspring** for all 10 or 50 individuals or the first 50 of a larger trial. Each image represents an actual fertilization. Base conclusions on the complete counts in the tables.
4. In **Guided Investigation**, predict before revealing results. Activity 2 accepts CR or CW for each gamete and two codes for a genotype. CRCW, CWCR and CᴿCᵂ are equivalent. Use each distinct gamete once per parent. Check Answers, correct the labelled errors or reveal the solution. Changing parents starts a new square.
5. **Comparison** applies the same parents to three expression models. Ratios follow the category order shown, including zeroes. Change one parent at a time.
6. Reopen recorded trials from the log. Reset clears only the current result. Confirming a log clear affects both patterns. Export the CSV and copy written notes before leaving. No account is needed. Do not enter personal information.

## Scientific model and limits

| Genotype | Snapdragon | Simplified cattle model | Conceptual complete dominance |
| --- | --- | --- | --- |
| CᴿCᴿ | Red | Red | Red |
| CᴿCᵂ | Pink | Roan | Red |
| CᵂCᵂ | White | White | White |

The shared symbols allow comparisons across separate examples. They do not imply the same gene across species. Snapdragons show intermediate pigment expression. The coat diagrams magnify separate red and white hairs on a roan animal. They illustrate simultaneous expression at the coat level. Actual cattle coat colour is more complex. The diagrams are schematic and the proportions of hairs have no quantitative meaning.

Each parent contributes one of two equally likely allele copies. Identical gametes are grouped. Independent gamete probabilities multiply within a cell. Summing cells yields genotype probabilities, and pooling genotypes by expression yields phenotype probabilities. Each simulated offspring receives two new independent random draws. Outcomes are never adjusted to force a ratio. The model assumes one locus, two alleles, equal viability and no mutation or environmental variation.

## Teacher guidance

For prediction-first instruction, start in Guided Investigation. Explore and Comparison are available independently. The prediction prompts scaffold inquiry and are not secure assessments.

| Investigation | Suggested evidence |
| --- | --- |
| 1. Predicting incomplete dominance | Record red × white, pink × pink and pink × white. Trace the separate alleles through two generations. |
| 2. Constructing squares | Repeat with each pattern. Ask students to justify the order of their gametes and the probability of one cell. |
| 3. Investigating codominance | Contrast individual coat hairs with the appearance of a pink flower. |
| 4. Experimental probability | Compare ranges across repeated small and large samples with identical parents. |
| 5. Comparing patterns | Start with heterozygotes. Explain which categories merge under complete dominance. |
| 6. Identifying an unknown | Use the fictional breeding data and the expandable descriptions. Ask why the same counts can support different interpretations. |
| 7. Evaluating misconceptions | Require evidence and a revision of unsupported statements. |

Activities 1 and 3 select their relevant organisms automatically. Activities 2 and 4 work in either context. Activities 5–7 span patterns. Written reasoning needs teacher review. Feedback checks selections and requires text for the case and claim activities, without assessing argument quality.

### Misconceptions to discuss

- Pink flowers retain both alleles. Intermediate expression does not permanently blend hereditary information.
- Roan coats show both hair colours. Ask students what magnification adds to their observations.
- Both patterns preserve segregation. In heterozygote crosses the genotype ratio remains 1:2:1. Complete dominance yields a 3:1 phenotype ratio. Both other models yield 1:2:1.
- A ratio alone cannot identify the form of heterozygous expression. Finite data support an explanation with uncertainty.

## Implementation

Open index.html from the intact repository or a GitHub Pages project path. HTML, CSS and classic deferred JavaScript use relative paths to the shared stylesheet and crest. No external libraries or backend are needed. Local model.js handles probability, sampling, normalization and square validation. simulation.js adapts the Mendelian interface patterns, draws original SVGs, manages activity state and creates a UTF-8 CSV with one row per outcome. Percentages are on a 0–100 scale. Written responses are excluded. Data stay in browser memory and can disappear on navigation or reload.

## Quality assurance

Run `node model.test.js` from this directory using an existing Node.js installation. Students do not need Node.js.

- Passed all nine ordered crosses per pattern, including reversals, against independent expected values. Checked probabilities, cell weights, phenotype mapping, impossible outcomes, input errors, reversed headers, equivalent notation, duplicate headers and correction.
- Passed 72 samples across four sizes, comparing individual draws with totals. Across 100 repeated 1,000-offspring heterozygote crosses, results varied and pooled genotype frequencies were within one percentage point of theory. This check is statistical.
- Local headless Chrome passed the library round trip, asset loading, tables, bars, illustrated cells, preview sizes and 108 CSV rows for 18 trials. Exercised all seven activities, prediction gates, square retry and reveal, required responses, mode changes, reset and simulated confirmation and cancellation. Checked all nine comparison layouts and the three heterozygote ratio pairs.
- Tab and arrow-key pattern selection passed. No page-wide horizontal overflow appeared in comparison, results or builder views at 1280, 1024, 768, 375 and 320 CSS pixels. The original Mendelian model suite also passed.
- Live Pages hosting, other browser engines, physical tablets, screen readers, zoom and a full keyboard-only workflow remain untested. Review the illustration scale, superscript readability, fictional cases and written explanations before classroom use.

## Possible extensions

Add a printable evidence sheet or a graph of between-trial variation using the recorded data.
