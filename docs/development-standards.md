# SBI3U Genetics development standards

Use this guide with the [repository instructions](../AGENTS.md) when planning, building and reviewing resources for Ontario Grade 11 University Preparation Biology.

## Plan the learning

Record the relevant Ontario SBI3U Genetics expectation, its curriculum source and a learning goal in student-friendly language. Verify the expectation before assigning a curriculum code. Flag uncertain mappings for teacher review.

Choose a question students can answer with evidence. For each interaction, identify what students will decide, observe or explain. Use Canadian English and define unfamiliar biological terms when they first appear.

| Resource | Student task | Evidence of learning |
| --- | --- | --- |
| Simulation | Predict a result, change one variable and compare trials. | Explain a pattern using recorded observations. |
| Pre-lab | Identify variables and plan measurements. | Justify a prediction and design a data table. |
| Investigation | Compare possible explanations for a genetics problem. | Support a conclusion with data and identify a limitation. |

## Describe and verify the science

Document the model's inputs, rules, assumptions, outputs and limitations. Explain relevant simplifications to students where they interpret results. Keep a record of scientific sources and any questions for teacher review.

For example, a single-locus model may assume complete dominance, equal allele segregation and random fertilization. Under those assumptions, an Aa × Aa cross gives expected genotype probabilities of 25% AA, 50% Aa and 25% aa. Explain why four offspring can have a different distribution.

Check exact probabilities against an independent calculation before rounding. Confirm that mutually exclusive outcomes covering all possibilities sum to 100%. For random trials, check that counts match the trial total and compare repeated large samples with the expected distribution. Document the sample size and tolerance used.

## Build for GitHub Pages

- Organize each activity in its own folder under the appropriate resource category. Keep activity-specific files together. Place reusable components in [shared](../shared/) and common media in [assets](../assets/).
- Prefer native HTML5 controls, CSS and modular JavaScript. Separate scientific calculations from display code so they can be tested independently. Comment on assumptions and non-obvious decisions.
- Use relative links with matching filename case. Test from a project subdirectory so links work when GitHub Pages serves the repository below a domain root.
- Avoid unnecessary dependencies. Students must be able to complete every activity without signing in, paying, supplying an API key or connecting to a backend service.

## Make activities accessible

Use consistent headings, navigation, control labels and readable type. Provide visible keyboard focus, logical tab order and touch-friendly controls. Where practical, provide keyboard alternatives to dragging. Pair colour with labels, symbols or patterns. Give diagrams text alternatives and make graph values available in a table or equivalent description.

Check contrast, zoom, narrow screens and both tablet orientations. Keep instructions, results and error messages readable as the layout changes. Explain invalid entries near the relevant control and tell students how to correct them.

## Review before classroom use

Record the following checks with the resource. Mark untested items clearly and identify unresolved questions for the reviewing teacher.

- [ ] Verify the learning goal, curriculum mapping, scientific terminology and model assumptions.
- [ ] Record expected and observed results for known cases, boundary values, empty entries and invalid inputs.
- [ ] Complete the student workflow on modern desktop and tablet browsers. Record browsers and devices tested. Check keyboard and touch input, repeated trials, reset behaviour where available, and all links.
- [ ] Confirm that the activity collects no identifiable student information. Check files, sample data and media for confidential school information, credentials and private answer keys.
- [ ] Document known limitations, outstanding issues and teacher review status. Keep confidential review materials outside the public repository.
- [ ] Summarize new and modified files. Obtain explicit approval before committing or pushing changes.
