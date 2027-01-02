# Drosophila Laboratory Orientation

SAC Science · SBI3U Genetics · Phase 5A · Formally approved

## Purpose and suggested pacing

Students practise laboratory decisions before investigating inheritance. Allow about 25 minutes. The estimate has not been timed with a class.

| Sections | Suggested time | Evidence of readiness |
|---|---:|---|
| 1–2 · Model organism and development | 4 min | Explain why flies are useful, sequence the stages and distinguish emergence from maturity. |
| 3–4 · Anatomy and traits | 7 min | Compare abdominal shape and sex combs, identify visible differences and explain when a trait cannot be scored. |
| 5–6 · Crosses and generations | 5 min | Diagnose procedural errors and distinguish a vial label from a family relationship. |
| 7 · Evidence | 3 min | Identify bias and calculate the eligible number of observations for a trait. |
| 8 · Readiness | 6 min | Complete 14 questions with feedback and retry as needed. |

Use the section links to revisit a technique. Select steps in order with buttons, use Undo to reverse a choice, and check each response. Students can use text descriptions with the specimens. No completion records are sent or saved. Reloading starts a new practice session. This is a formative resource, unsuitable for a secure assessment.

## Local review

From the repository root, if the existing preview is not running, use `node virtual-investigations/drosophila-genetics/preview.mjs`. Open [the orientation](http://127.0.0.1:8173/pre-labs/drosophila-orientation/). Use HTTP for the repository version because it imports JavaScript modules.

The page uses the shared stylesheet, crest and the laboratory's existing anatomy and vial SVG functions. Only fixed sample appearances are passed to those functions. There is no engine, storage, account, submission or network service integration. The return link points to the existing resource library. The homepage lists this resource under All resources and Pre-Laboratory Activities. After question 14 students can review seven competencies, practise again, launch the laboratory or return to the library. The laboratory manages its own resume prompt.

## Final Phase 5A refinements

Section 2 names adult emergence as eclosion. Section 7 distinguishes total fertilizations, adult offspring, recorded adults and successfully scored individuals. In the notebook example 14 adults can be scored for eyes and 12 for wings. The observed percentage uses the count with the phenotype divided by the scored count for that characteristic, multiplied by 100.

The 13 atlas entries include Brown (combined). The engine, classification list and renderer agree on this scorable combined appearance. The reference uses the existing colour palette and compresses body-region differences into one category. No mutation or inheritance outcome is added. The homepage thumbnail is a static rendering of the same adult drawing. Its test checks for drift from the source illustration.

## Scientific basis

- [Hales et al., Genetics on the Fly](https://pmc.ncbi.nlm.nih.gov/articles/PMC4649653/) and [YourGenome's fruit fly overview](https://www.yourgenome.org/theme/model-organisms-the-fruit-fly/) support use of the model organism, chromosome biology and modern research applications.
- [The Nobel Prize, Thomas Hunt Morgan](https://www.nobelprize.org/prizes/medicine/1933/morgan/facts/) documents the chromosome theory milestone.
- [Ashburner and Roote, maintenance and development](https://halfonlab.ccr.buffalo.edu/StudentResources/lab_members_readings/Maintenance_of_a_Drosophila_lab.pdf#page=6) and [the laboratory timeline](../../virtual-investigations/drosophila-genetics/LABORATORY.md) inform approximate days 1, 5 and 9 at 25 °C. The 24-hour adult wait and one established mating per female are simulation rules.
- [Carolina Drosophila Manual](https://sites.rochester.edu/larracuente/wp-content/uploads/2016/01/CarolinaDrosophilaManual0001.pdf), [sperm storage review](https://pmc.ncbi.nlm.nih.gov/articles/PMC3925388/) and [local scientific notes](../../virtual-investigations/drosophila-genetics/SCIENCE.md) inform anatomy, parent selection and the treatment of uncertain observations. Illustrations are schematic and are not a body-size measurement tool.

## Verification

Run `node --test pre-labs/drosophila-orientation/*.test.mjs virtual-investigations/drosophila-genetics/*.test.mjs` from the repository root. The eight orientation and 68 laboratory tests passed. The five existing JavaScript regression scripts passed separately.

Headless Chrome and Edge tested all 18 practice and 14 readiness items with blank, incorrect and correct attempts, retry, restart and ordering controls. Checked keyboard stage selection, radio choice, submission and focus on the next question. Tested widths of 320, 375, 568, 768, 820, 1024 and 1360 CSS pixels. Browser storage access traps recorded no local or session storage reads. The current review version should be opened through the local preview so that both destination pages resolve. Visual review sampled the opening page, sex comparison, mobile eye atlas and bristle comparison.

Before classroom use check specimen clarity on actual school devices, screen reader navigation, touch targets and timing with students. Chrome and Edge both use Chromium. Safari, Firefox, physical devices and assistive technology were not tested. No publication or Phase 5B work is included.
