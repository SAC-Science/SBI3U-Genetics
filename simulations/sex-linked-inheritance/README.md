# Sex-Linked Inheritance v1.0

SAC Science · SBI3U Genetics · Local teacher review

[Open the simulation](index.html) · [Return to the library](../../index.html#library)

**Why can reversing the parental phenotypes change which offspring express an X-linked trait?**

## Learning objectives

Use sex-linked genotype notation, trace chromosome transmission, build a weighted Punnett square, distinguish joint and conditional probability, compare trials with predictions and explain which hypotheses are compatible with fictional evidence.

This resource targets the sex-linked Punnett square component of SBI3U D2.3 and supports terminology in D2.1 and inquiry in D2.4. See [Ontario Science, Grades 11 and 12, page 56](https://www.edu.gov.on.ca/eng/curriculum/secondary/2009science11_12.pdf#page=56).

## Examples and notation

| Example | First allele | Second allele | Model |
| --- | --- | --- | --- |
| Red–green colour vision deficiency | Xᴺ (XN) | Xⁿ (Xn) | Recessive |
| Hemophilia A | Xᴴ (XH) | Xʰ (Xh) | Recessive |
| Drosophila eye colour | Xʷ⁺ (Xw+) for red eyes | Xʷ (Xw) for white eyes | Recessive white eyes |
| Fictional dominant trait | Xᴰ (XD) for expression | Xᵈ (Xd) for absence | Fully penetrant dominant |

The notation is a classroom convention. In each row the first allele is dominant over the second. The human recessive model classifies heterozygous females as unaffected carriers. In the dominant model Xᴰ is the dominant trait-associated allele and Xᵈ is the recessive allele. One Xᴰ produces the affected phenotype. There is no unaffected carrier category. Carrier status is displayed alongside the phenotype but is not counted as a separate visible trait in the phenotype ratio.

## Classroom workflow

Open index.html directly from the intact repository in a modern browser with JavaScript enabled. No server, account or installation is required for students.

- **Explore** — Choose the example and both parents. Examine the white locus bands on X, then read egg probabilities down the side of the square and sperm probabilities across the top. Cells show percentages of all fertilizations. Compare genotype and phenotype ratios. Run several trials at 10, 100, 1,000 or 10,000 offspring. The upper solid bar shows theory and the lower striped bar shows observations. The final two rows pool genotypes by expression. Reset clears the current pairing’s trials.
- **Guided Investigation** — Choose parents, explain a prediction, then enter each distinct gamete once. Combine two complete chromosome codes per cell. Uppercase and lowercase matter. XhXH, XHXh and XᴴXʰ are equivalent. Either chromosome order is accepted. The gamete and genotype fields format allele letters as you type or paste. Xw+Xw becomes Xʷ⁺Xʷ. X and Y remain on the baseline. Formatting does not repair a wrong allele, change its case or reorder the entry. Enter seven percentages for a recessive cross or five for the dominant cross. Check, revise and reveal the theoretical solution. Revealing freezes the submitted entries for comparison. Run a trial to open the conclusion field. Report observed counts and name each denominator.
- **Reciprocal Crosses** — Compare the two homozygous female crosses with opposite male phenotypes. Select the paternal X or Y to trace its destination in both squares. Swap the display order, switch examples and explain what changes. For Drosophila, connect the difference in sons to [Thomas Hunt Morgan’s work on sex linkage](https://www.nature.com/scitable/topicpage/thomas-hunt-morgan-and-sex-linkage-452/).
- **The Genetic Counsellor** — Select a case, choose both parental genotypes and explain the hypothesis. The square opens for a compatible hypothesis. Complete the same calculations and experimental workflow as in Guided Investigation. Use **Required cross** to switch parts. Each part keeps its own prediction, square, calculations, trials and conclusion, even if two generations use identical genotypes. Progress counts a part as complete after a prediction, checked entries, solution reveal, an experimental trial and a written conclusion. This tracks participation, not correctness.

| Fictional case | Teacher discussion prompt |
| --- | --- |
| The Carrier | Which denominator answers the question about a randomly selected son? |
| The Affected Father | Trace the father’s X and distinguish transmission from expression. |
| The Unexpected Daughter | What evidence does an affected daughter give about each parent? |
| The Unknown Genotype | Compare a homozygous and a heterozygous mother given an unaffected son and daughter. In Part B, treat the daughter as a carrier and investigate her children in a separate square. |
| The Fruit Fly Experiment | Recreate the two first-generation reciprocal crosses in *Drosophila melanogaster*. Compare red-eyed carriers and white-eyed males, then use paternal transmission to explain the difference. |

[The Pigeon Breeder](../../pre-labs/pigeon-breeder/index.html) uses the shared model and workspace in a separate [Build-a-Bird pre-lab](../../pre-labs/README.md). Its responses and report are separate from The Genetic Counsellor.

Use only the supplied fictional scenarios. Do not enter, collect or ask students to disclose personal medical, genetic or family information. There is no network submission or persistent storage. Each pairing retains work separately in the current page. Reloading can erase it. Open-ended predictions and conclusions require teacher review. The activities are designed for practice, not secure assessment.

## Reports

Use **Print / Save Current Investigation** for the selected case or **Print / Save All Investigations** for all five. The full sequence contains eight required squares, including three in Investigation 4 and two in Investigation 5. Print before leaving. The portrait layout reproduces entered work, including mistakes, without substituting solutions. Valid percentage entries receive a percent sign. Blank responses and unfinished parts are marked incomplete. Print or save through the browser. Neither action resets the workspace.

## Probabilities, assumptions and limitations

The same order applies to student questions, theoretical results, trial history, reciprocal crosses and reports.

| Denominator | Numerators in order |
| --- | --- |
| All offspring | Affected offspring, affected males, affected females, unaffected carriers where applicable |
| Male offspring | Affected males |
| Female offspring | Affected females, unaffected carriers where applicable |

The dominant model omits both carrier calculations. The fly model uses white-eyed offspring and red-eyed carriers. Count each offspring once in its genotype class. Carrier percentages describe a subset of the unaffected or red-eyed phenotype, not an additional group to add to the phenotype total.

Each XX parent contributes one of two X copies with equal probability. Each XY parent contributes X or Y with equal probability. A homozygous female therefore produces one distinct gamete type at 100%. A heterozygous female produces two at 50% each. The probability of a square cell is the product of its two gamete probabilities. The software sums the cells by genotype and then phenotype. Simulated offspring result from independent draws for both parents. No counts are forced.

The gene is modelled outside regions shared by X and Y. XY individuals are hemizygous because Y has no corresponding allele at that locus. Sons inherit the paternal Y, so there is no direct paternal transmission of this X-linked allele to sons.

For example, a recessive carrier female crossed with an unaffected male gives an expected 25% affected males among **all offspring** and 50% affected among **male offspring**. The numerator is the same. The second denominator excludes females. Experimental percentages use actual subgroup totals. If no offspring of one sex were sampled, its conditional frequency is displayed as **N/A**. A zero numerator with a nonzero denominator remains 0%.

The simplified XX/XY model assumes equal survival, independent fertilizations, no new mutations and predictable expression. It does not cover every chromosome configuration, variation in sex development or mechanism of sex determination. The fly example models transmission at one locus. Human heterozygotes can show variable expression, including through X inactivation. Colour vision deficiency has more complex genetic causes than this one-locus example. These percentages are not personal risk estimates. See MedlinePlus Genetics on [colour vision deficiency](https://medlineplus.gov/genetics/condition/color-vision-deficiency/) and [hemophilia](https://medlineplus.gov/genetics/condition/hemophilia/).

## Implementation and QA

The Z-linked tests check all six parental combinations, sex, gametes, carrier status, unequal subgroup sizes and case-sensitive notation. Chrome checks covered the pigeon square, ratio, responses and standalone report.

- **index.html** provides the shared SAC Science header, relative links, labelled controls, workspace and report container.
- **simulation.css** extends the shared styles with responsive chromosome, square, probability, feedback and print layouts.
- **model.js** provides interface-independent genetic calculations, notation parsing, grading, case constraints and sampling with an injected random source.
- **simulation.js** draws original SVGs, manages per-pairing work, calculates feedback from model results and prepares safe text for browser printing.
- **model.test.js** uses Node’s built-in assertions. Run the following from the repository root with an existing Node.js installation.

```text
node simulations/sex-linked-inheritance/model.test.js
node simulations/mendelian-inheritance/model.test.js
node simulations/non-mendelian-inheritance/model.test.js
node simulations/abo-blood-group-inheritance/model.test.js
```

| Check | Result |
| --- | --- |
| Genetics | All six parental combinations in each of four examples passed independent probability tables, chromosome origin, expression, carrier, gamete weight, reciprocal and sex-specific checks. All seven recessive and five dominant percentages, phenotype and genotype ratios, zero denominators and all eight required case crosses were verified. |
| Sampling | 96 seeded samples passed size and impossible-genotype checks. Each 10,000-offspring genotype frequency was within three percentage points of theory. Added checks for missing subgroups and unequal observed denominators. |
| Learning tasks | Reversed allele and header order, mixed superscripts and plain text, case sensitivity, invalid inputs and every candidate pairing in the five cases passed. |
| Existing simulations | All three earlier model suites passed unchanged. |
| Local headless Chrome | Library round trip, crest, stylesheet, keyboard mode selection, all 24 Explore crosses, repeated trials, reset, bars and summaries passed. Tested feedback, retry and solution reveal across all four guided examples, reciprocal tracing, a rejected case hypothesis, all eight required case crosses and independent restoration of work across investigations. Verified typed and bulk-inserted notation, selection position, deletion and insertion in the middle of a genotype, and incorrect answers retained in a draft. Chrome generated current-case and all-case PDF data. The browser test substituted the interactive print dialogue and used Chrome’s print renderer. |
| Responsive layout | No page-wide overflow at 1280, 1024, 768, 375 or 320 CSS pixels in the tested states of all four modes. Wide tables scroll locally. |

Before classroom approval, test pasting from the school device clipboard, inspect the portrait report for very long written responses, confirm that all three Investigation 4 conclusions and both Investigation 5 crosses print, and check the chromosome symbols at projection size, the probability wording, the treatment of heterozygous expression and the sensitivity of the fictional cases. Test physical tablet input, zoom, screen-reader output, complete keyboard operation, Safari, Firefox and native print pagination. Live GitHub Pages hosting was not tested.
