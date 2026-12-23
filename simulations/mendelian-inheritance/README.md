# Mendelian Inheritance: Probability and Genetic Variation

[Open the simulation](index.html) · [Resource library](../../index.html#library)

**Driving question** — How accurately can we predict the inheritance of traits from one generation to the next?

## Learning objectives

This resource supports SBI3U Genetic Processes, overall expectation D2, particularly the analysis of monohybrid and dihybrid cross data. See [Ontario, The Ontario Curriculum, Grades 11 and 12, Science (2008), SBI3U, Genetic Processes](https://www.edu.gov.on.ca/eng/curriculum/secondary/2009science11_12.pdf#page=56). It does not cover the full meiosis component of D2.

Students predict gametes and their probabilities, construct and interpret Punnett squares, distinguish genotype from phenotype, apply the product rule and use repeated trials to evaluate sampling variation and evidence for a parental genotype.

## Student instructions

1. Choose a cross and learning mode. **Explore** displays the illustrated Punnett square immediately. In **Guided Investigation**, select an activity, choose parents and enter a prediction before building or revealing the square or beginning a test cross.
2. Read parent A down the side of the square and parent B across the top. Each cell gives the offspring genotype, phenotype and probability of that gamete pairing. Add probabilities across matching outcomes.
3. Select 10, 50, 100 or 1,000 offspring. Run a trial. Each pair of bars compares expected (upper solid bar) and observed (lower striped bar) percentages on the same 0–100% scale. Read exact percentages and counts alongside the bars. Scroll wide tables horizontally.
4. Choose **Record trial** before repeating or changing parents. Changing the sample size affects the next run. Reset clears the current result. The log retains recorded trials until you confirm clearing it or leave the page.
5. Open a recorded trial to inspect its data. Export a CSV before leaving. Copy written responses separately. Avoid names or personal details. Nothing is transmitted or saved to an account.

## Construct a Punnett square

Use **Guided Investigation** with monohybrid activity 1 or dihybrid activity 2. Enter a prediction and choose **Build Punnett square**. List each distinct gamete once for each parent, in any order. Fill each cell with the offspring genotype from the two intersecting gametes. Capitalization matters. Equivalent allele orders such as Pp and pP, or RrYy and YyRr, are accepted. Use letters and optional spaces.

Choose **Check Answers** for text and symbol feedback. Correct missing, repeated or incorrect headers before reviewing their cells. Edit and check again as needed. A correct square keeps your gamete order. **Reveal Solution** displays the standard order instead. Both routes show genotype, labelled phenotype illustration and cell probability, then enable trials. On narrow screens scroll the table sideways.

Changing parents starts a fresh square. Switching activities or modes preserves unfinished entries. Recorded trials remain available.

## Inspect individual offspring

Expand **View offspring** above the latest results or inside a recorded trial. The view shows each phenotype in fertilization order for trials of 10 or 50 and the first 50 for trials of 100 or 1,000. The model reports each actual draw to the interface, which retains only the first 50 phenotype labels. Opening the view makes no additional draws. Use the full table and graph for conclusions. Ask students how the first 50 compare with the complete trial. Blind test crosses show phenotypes only until submission.

## Teaching sequence

Have students sketch the square and justify a prediction before using the model. Ask pairs to compare repeated trials of the same cross at different sizes. Use the range of percentages across trials to discuss variation. Ask why a single large sample might still deviate from expectations.

| Monohybrid investigation | Dihybrid investigation |
| --- | --- |
| Predicting inheritance and building a Punnett square | Predicting gametes |
| Parental genotypes | Building a Punnett square |
| Sample size and probability | Independent assortment |
| Scientific communication | Sample size and probability |
| Test-cross challenge | Product rule |
| | Test-cross challenge |
| | Genetic variation |

Each activity has its own workspace. Switching modes, activities or cross types preserves the latest trial and responses in memory. The trial log is shared. Changing parents clears the current result and prompts a new prediction. Previous prediction text for that pairing is restored on return.

For test crosses, a randomly chosen dominant-phenotype plant is paired with a fully recessive tester. The same unknown persists for that challenge during the session. Until submission, the log and CSV show the unknown as **Unknown**, with only observed phenotype data. Students must cite a correct count from the latest trial, provide reasoning and select a genotype. After submission, review the revealed probabilities and genotype data, then export again for complete records. The tool checks the count but does not grade the explanation. An all-dominant sample cannot establish homozygosity with certainty. A teacher should evaluate how students express uncertainty. Export before reloading to start a fresh challenge.

## Scientific model and limits

| Locus | Dominant phenotype | Recessive phenotype |
| --- | --- | --- |
| Flower colour | PP or Pp, purple | pp, white |
| Seed shape | RR or Rr, round | rr, wrinkled |
| Seed colour | YY or Yy, yellow | yy, green |

A diploid parent contributes one allele per locus. Both copies are equally likely to segregate into a gamete. The two seed loci assort independently. We enumerate allele choices and pool identical gametes. Each square cell has probability equal to the product of the two gamete probabilities. Summing cells gives genotype probabilities. Summing genotypes by visible trait gives phenotype probabilities.

For each offspring, the engine independently samples one copy per parent per locus with the browser's pseudorandom generator. Repeated fertilizations do not change the odds. Results are never adjusted to match theory.

The model assumes complete dominance, random fertilization, equal viability, no mutation and no environmental effects. Linked genes can give different patterns. The illustrations are schematic. No physical meiosis, linkage calculations or non-Mendelian interactions are modelled.

## Technical implementation

Open index.html directly in a modern browser with JavaScript enabled. The static files also work under a GitHub Pages project path. Keep the repository directory structure intact.

- **model.js** implements the shared probability and sampling functions.
- **simulation.js** manages per-activity state, diagrams, guided prompts, tables, graphs and CSV generation. One CSV row represents one outcome per trial. Percentages use a scale of 0 to 100. Written notes are excluded.
- **simulation.css** extends the shared SAC Science styles. Inline SVG illustrations have adjacent text equivalents.
- **model.test.js** is an optional developer test. Run `node model.test.js` in this directory with an existing Node.js installation. Students only need a browser.

## Quality assurance

| Check performed | Result |
| --- | --- |
| All 9 and 81 ordered crosses | Passed independent per-locus calculations, parent reversal, probability sums, gamete membership, Punnett cells and weights. |
| Four sizes for each cross | Passed 360 samples. Totals matched and impossible genotypes had zero observations. |
| Benchmark phenotype ratios | Passed Pp × Pp (3:1), RrYy × RrYy (9:3:3:1), RrYy × rryy (1:1:1:1), RrYY × RrYY and RRYy × RRYy (3:1 in the varying trait). |
| Uniform outcomes | RRYY × rryy gave only RrYy. Two rryy parents gave only rryy. |
| Sampling | For each heterozygous self-cross, 100 trials of 1,000 varied and pooled genotype frequencies were within one percentage point of theory. Random checks are statistical. |
| Invalid inputs | Empty and mixed crosses and zero sample size rejected. Blank predictions and missing or incorrect evidence counts blocked. |
| Local headless Chrome | All 90 crosses matched displayed percentages, counts, bar widths and square dimensions. A downloaded CSV matched all 1,098 outcome rows across mixed sample sizes. |
| Guided workflow | Exercised all 12 activities, masked trials and reveals, mode and cross changes, recording, reset, and both confirmation branches using simulated responses. |
| Navigation and layout | Library round trip, crest, Tab sequence and arrow-key cross selection passed. No page overflow at 1280, 1024, 768, 375 or 320 CSS pixels with a dihybrid trial open. |

### Refinement checks

The automated model suite also checks reversed gamete and allele order, blank and invalid entries, duplicate headers and agreement between individual draws and aggregate counts across all 90 crosses. Local Chrome checks covered both builders, withheld answers, correction and retry, solution reveal, draft retention, parent changes, illustrated cells, preview lengths and counts, and unchanged CSV data after toggling the view. All passed.

Live GitHub Pages hosting, physical tablets, other browser engines, screen readers, zoom and a full keyboard-only classroom workflow remain untested. Before classroom use, review curriculum alignment, the reading level of the prompts, model assumptions and students’ interpretation of finite test-cross evidence.

## Possible extensions

Add a printable investigation sheet, comparison plots across recorded trials or a class discussion activity using anonymous pooled counts.
