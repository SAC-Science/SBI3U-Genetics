# SAC Science design standards

Use these conventions with the [development standards](development-standards.md). Start with the [simulation template](../shared/templates/simulation-template.html) and reuse [the shared stylesheet](../shared/styles.css).

## Identity

Pair the supplied [St. Andrew’s College crest](../assets/branding/sac-crest.jpg) with **SAC Science** on white. Preserve the entire square image, including all lettering. Scale both dimensions equally. Do not crop, recolour, filter or redraw it. Use the college name as the image alternative.

| CSS property | Colour | Use |
| --- | --- | --- |
| `--red` | #E63339 | Institutional rule, active underline and accents |
| `--deep` | #A51C30 | Primary controls with white labels, links on white |
| `--ink` | #242830 | Body text and footer background |
| `--paper` | #FFFFFF | Panels and header |
| `--ground` | #F4F5F7 | Page background and table headings |
| `--slate` | #426B8A | Secondary labels on white and informational accents |

Use Georgia or a serif fallback for the wordmark and page title. Use the system sans-serif stack for instructions and controls. Adjust shared spacing, maximum width and corner radius in `:root`. Keep body text at least 1rem with generous line spacing.

## Page structure

1. Start with a skip link, a white institutional header and a labelled navigation landmark. Use `.wrap` to align content and `.bar` to allow wrapping.
2. Use one main landmark and one h1. Place the course and unit, title and short description in `.hero`. The helix is decorative and conveys no model data.
3. Use `.cards` for the library. Show all resources initially. The radio filters match each article’s data-type value (1 for simulations, 2 for pre-labs, 3 for investigations). Retain visible category names. Planned resources use a plain “Coming soon” label without a link. When a resource is ready, replace its status with a descriptive link to a tested page.
4. For activities, copy the template to a folder such as `simulations/activity-name/index.html`. Keep the same directory depth or update the relative paths. Replace every prompt and remove the preview warning only after implementation and review.
5. Arrange sections in a `.stack` of `.panel` elements. Follow learning objectives and background with the workspace, evidence table, investigation, analysis and extension. End with the departmental footer.

## Components and accessibility

- Use `.objectives` and `.investigation` with explicit headings. Give `.info` and `.warning` messages a clear text label and explain any action needed.
- Use `.split` for a `.visual` figure and a `.controls` fieldset. Include a legend and visible labels. Specify units, valid ranges and current slider values. Offer numeric input for precise adjustments. Associate errors with their fields.
- Use buttons for actions and links for navigation. Reserve the filled button for the main action and `.secondary` for alternatives. Keep touch controls at least 44 CSS pixels high.
- Choose scientific colours independently. Pair them with direct labels, symbols or patterns. Provide text descriptions of diagrams and equivalent data for graphs. Include table captions and scoped headings. Put wide tables inside a labelled, keyboard-focusable `.scroll` region.
- Target contrast ratios of at least 4.5 to 1 for normal text, 3 to 1 for large text and 3 to 1 for essential graphical elements and control boundaries. Avoid white body text on primary red.
- Preserve visible focus and logical source order. Test skip navigation, Tab, Shift+Tab, arrow keys, Enter and Space as appropriate. Check screen reader labels, touch interaction and zoom before classroom use.
- The library grid changes from three columns to two at 62rem and one at 44rem. The workspace stacks at 44rem. Check both tablet orientations and 320 CSS pixels. Keep horizontal scrolling local to wide data tables.
