# SBI3U Genetics pre-labs

[Genetics Resource Library](../index.html)

Complete the corresponding pre-laboratory activity before attending your scheduled laboratory investigation. Open either index.html directly or through the library. Both pages use relative paths and keep work in the current tab. Print or save as PDF before leaving. Student name and date lines are for completion on the report only.

## Lab — All About Blood

Choose **Virtual Blood Typing** before the physical lab. Four distinct unknowns are drawn from eight ABO/Rh types. Apply anti-A, anti-B and anti-Rh (anti-D), record separate or clumped cells and identify the type. Select all relevant antigens, expected ABO antibodies, compatible red cell donors and possible ABO genotypes. Use **Check answers** to revise, then explain how your observations support your choices.

A and B are carbohydrate structures on membrane glycoproteins and glycolipids. D is a protein antigen. Matching antibodies can cross-link cells. Type O lacks A and B, while Type AB normally lacks anti-A and anti-B. Rh-negative people do not naturally possess anti-D but exposure can lead to sensitization. The model tests D presence only. See the NCBI chapters on [ABO](https://www.ncbi.nlm.nih.gov/sites/books/NBK2267/) and [Rh](https://www.ncbi.nlm.nih.gov/sites/books/NBK2269/).

For this simplified red blood cell exercise, donor A, B and D markers must be a subset of the recipient’s markers. This does not model plasma transfusions, weak reactions or other blood group systems. Actual transfusions require further checks. See Canadian Blood Services on [compatibility](https://www.blood.ca/en/hospital-services/inventory-ordering/ordering/compatibility-and-substitutions) and [pre-transfusion testing](https://professionaleducation.blood.ca/en/transfusion/clinical-guide/pre-transfusion-testing).

Switch samples freely during the session. **Print / Save Blood Typing Report** includes all four samples and the student’s own responses, including mistakes. Print before resetting or reloading. Reset asks for confirmation after work begins. Teachers should review explanations and discuss differences between idealized wells and classroom observations.

[Open Virtual Blood Typing](virtual-blood-typing/index.html). A sample counts as complete after correct selections and a written explanation. Teachers review explanations. The activity shares the ABO model and well illustrations with Simulation 03. The forensic cases stay in that simulation.

## Lab — Build-a-Bird

[Open The Pigeon Breeder](pigeon-breeder/index.html). Compare seven traits, review the inheritance table and follow sex chromosomes into gametes. The seven-question check accepts retries. Resetting it leaves the cross intact. The report includes the latest choices and separate completion indicators for the check and investigation.

Only dilution requires a cross. Enter ZD, Zd and W with the correct case. Build the square, check seven percentages, reveal the solution and run a trial. Complete four explanations. The shared Simulation 04 engine separates this scenario from the five Genetic Counsellor investigations. Printed calculations are student entries. Predictions and explanations require teacher review.

### Classroom conventions

Utah’s [Build-a-Bird key, page 4](https://teach.genetics.utah.edu/content/pigeons/build-a-bird.pdf#page=4) supplies C/c, the W series, F/f, S/s and R/r. W with an allele superscript denotes wing pattern. An unmarked W is a sex chromosome. The key’s single F/f model simplifies the [interaction of multiple genes](https://learn.genetics.utah.edu/content/pigeons/footfeathering/). We use named [major colour alleles](https://learn.genetics.utah.edu/content/pigeons/color/) and SAC’s Zᴰ/Zᵈ convention for [dilution](https://learn.genetics.utah.edu/content/pigeons/dilute/). See also [Spread](https://learn.genetics.utah.edu/content/pigeons/spread/) and [recessive red](https://learn.genetics.utah.edu/content/pigeons/recessivered/). Compare these conventions with the departmental key before release. The local SVGs illustrate selected differences and omit breed variation.

### Verification

From the repository root, run `node pre-labs/pages.test.js` and each simulation’s model.test.js with Node. Local Chrome checks covered all eight blood types, progress, quiz retries and reset, square validation, student reports and PDF rendering. Review long responses, tablet input, screen readers and classroom print settings on school devices.
