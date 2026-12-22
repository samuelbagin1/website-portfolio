# Foundations

## Reading the references

Each supplied image is a 1170 × 1463 presentation board. Some contain several device screens at different scales. The dimensions below are web design decisions. The sampled colours are representative JPEG clusters. Reading surfaces, borders and status colours have been tuned for contrast.

| Board | Visible feature | Translation into the system |
| --- | --- | --- |
| IMG_3560 | Biometric capsule and radial selection around a hand-held object | Keep the object visible. Attach a small control to the edge of the scene. |
| IMG_3561 | White capsule above a tall landscape card with one black action | Pair a short summary row with one dominant media card. |
| IMG_3562 | Two studio views of a satin ring on a neutral mount | Show variants at comparable scale and lighting. The first two gallery views use this board. |
| IMG_3563 | Pale pebble contours with fine annotation leaders | Use contour lines for diagrams and put essential labels in live HTML. |
| IMG_3564 | Narrow stack of light device cards with inset pill controls | Stack complete cards vertically on mobile and retain their insets. |
| IMG_3565 | Dark authentication study showing idle, progress, PIN and completion | Keep sequential states in the same position. Label progress and completion in words. |
| IMG_3566 | Collage of textile, landscape, product and process imagery | Vary image ratios in case studies while preserving reading order and captions. |
| IMG_3567 | Pale dashboard with a large clock, small chips and thumbnail rows | Give the primary datum the largest type. Align the trailing actions across rows. |
| IMG_3568 | Reflective object above a low landscape with open sky | Choose quiet image areas for floating glass and leave space around the subject. |
| IMG_3569 | Metallic pebble inside fine concentric contours | Pair the technical detail with the full object view. Keep decorative contours silent. |
| IMG_3570 | Translucent pearl above a dusky horizon | Use warm shadow tones and one highlight. The third gallery view uses this board. |

## Colour and theme

Use primitive names for swatches and semantic names for interfaces. Ink serves as page text on Chalk and as the canvas in dark mode. Images can carry the full earth-tone range. Interactive emphasis comes from foreground/background pairs.

| Material | Value | Source or purpose |
| --- | --- | --- |
| Ink | `#0F0F0F` | Near-black surround sampled in 3561 |
| Carbon | `#262520` | Lifted charcoal panels |
| Basalt | `#5F5B51` | Supporting type on light surfaces |
| Alloy | `#888375` | Satin midtone sampled in 3562 |
| Umber | `#A7947B` | Warm highlight cluster in 3560 |
| Clay | `#A29082` | Dusky landscape tone in 3568 |
| Mineral | `#D8D8D8` | Pale diagram field in 3563 and 3569 |
| Limestone | `#E6E3DB` | Recessed tracks and grouped controls |
| Chalk | `#F3F1EC` | Default reading surface |
| Porcelain | `#FBFAF7` | Raised cards, fields and light text on dark actions |

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| Canvas / text | Chalk / Ink | Ink / Chalk | Main reading surface |
| Card / text | Porcelain / Ink | Carbon / Chalk | Content groups and solid overlays |
| Supporting text | Basalt | `#C4BFB3` | Captions, descriptions and help |
| Structural border | `#C6C2B9` | `#4D4A42` | Card seams and separators |
| Control border | `#79766D` | `#928D81` | Field edges and outline actions |
| Focus | `#6C4D2A` | `#E9C59B` | Visible keyboard focus on solid surfaces |
| Success | `#36513E` | `#B8CFB5` | Check plus confirmation text |
| Warning | `#734D19` | `#E8C48E` | Caution icon, consequence and next action |
| Error | `#893D32` | `#FFC0B2` | Invalid field, failed request, destructive action |
| Information | `#385569` | `#B8D2E2` | Supporting status and instructions |

Measured solid-colour contrast is 16.98:1 for Ink on Chalk, 6.00:1 for Basalt on Chalk, 13.60:1 for Chalk on Carbon and 8.37:1 for dark-theme supporting text on Carbon. The control border against its field measures 4.35:1 in light mode and 4.76:1 in dark mode. Check the actual composite when a photo or translucent layer sits behind text.

## Signature

Use the portfolio’s [signature artwork](../src/assets/sign%20samuelbagin-white.png) in the navigation and footer. Preserve its 1976 × 339 proportions. Use the original white signature over dark surfaces and a solid dark rendering on light surfaces. A signature that links home needs the accessible name “Samuel Bagin home”.

## Typography and voice

| Role | Face and weight | Size and leading | Example |
| --- | --- | --- | --- |
| Display | Instrument Serif 400, optional italic phrase | 64–136 px fluid, 0.89 leading for short titles | Material language |
| Section title | Instrument Serif 400 | 36–68 px fluid, 1.03 | Selected work |
| Homepage section title | Instrument Serif 400 | 46–93 px fluid, 0.98 | Photography |
| Card title | Satoshi 700 | 18 px, 1.25 | Brushed alloy |
| Lead | Satoshi 400 | 18–24 px fluid, 1.38 | A one-sentence project introduction |
| Body | Satoshi 400 | 16 px, 1.55 | Process notes, description, forms |
| Action / navigation | Satoshi 700 buttons, 400 links | 14 px, at least 20 px line box | Save study |
| Caption / label | Satoshi 400 or 700 | 13 px, 1.5 | Medium, date, status |
| Image label | Satoshi 700 | 12 px, uppercase, 0.08em tracking | Material study |

Set paragraphs within 65ch. Use italic Instrument Serif for a short phrase in a title. Give multiline titles with diacritics room to grow and loosen the display leading when needed. Use Satoshi for numbers people compare, with tabular numerals where supported. Start each page with one descriptive H1 and keep heading order independent of type size.

Use sentence case for titles and actions. Pair verbs with objects, such as “Save study” and “Retry upload”. Errors name what happened and the action the reader can take. Limit uppercase to short categories. Labels such as “Project year” stay visible when the input contains a value.

## Grid, spacing and density

Spacing steps are 4, 8, 12, 16, 20, 24, 32, 48, 64 and 96 px at a 16 px root. Use 4–8 between icons and text, 12 between controls and supporting copy, 16 between related groups, and 24–48 inside larger cards. Reserve 64–96 for wide chapter breaks. Gutters grow from 16 to 80 px and the shell caps at 1536 px including gutters.

| Viewport | Composition | Content behaviour |
| --- | --- | --- |
| Below 640 px | One reading column, three swatches per row | Use the compact Guide menu. Place the scene below the introduction. |
| 640–959 px | Two-part hero and typography pair, single-column labs | Let captions wrap. Keep form controls and messages together. |
| 960 px and above | Two-part hero, six swatches, two-column labs | Give most of the row to the interactive content. |

Portfolio pages on phones (640 px and below) use a 22 px gutter, 16 px body text, 15–16 px for links and labels, page titles of about 42 px and section titles of about 27 px (37 px on the homepage). Phones on their side keep these sizes. Links and buttons keep a target of at least 40 px, normally 44 px. Case study text overrides the sizes stored in the Markdown theme.

Use equal-width tracks with `minmax(0,1fr)` for an index. Reflow a gallery to one column when its titles and actions collide. Let case-study media span the wide grid and keep prose on the narrower measure. Size form panels to their content so errors and translated copy can wrap.

## Shape, borders and depth

| Shape | Size | Use |
| --- | --- | --- |
| Square | 0 | Rules, grid boundaries, diagram plates |
| Small corner | 8 px | Swatches and small media |
| Editorial media | 16–18 px | Featured project artwork and paired video reel |
| Field | 14 px | Inputs and compact panels |
| Panel | 24 px | Cards and gallery frames |
| Large frame | 32 px | Feature panel with generous padding |
| Pill / disc | Full radius | Actions, tab segments, floating controls |

Use a 1 px structural seam between surfaces and the stronger control edge for an interactive outline. The focus mark is 3 px wide with a 3 px gap. On clipped media, inset the focus ring. Keep the outer field size steady when an invalid edge grows to 2 px.

Flat sections share the canvas. Use the small shadow for a control resting on a surface and the floating shadow for overlays. Glisse supplies the glass effect. The gallery adds an 84% dark backing, a translucent edge and a narrow top highlight so navigation reads on the lightest material. Provide opaque backing for reduced transparency. A CSS-only treatment can add the 14 px blur token to its solid fallback.

## Imagery, icons and motion

Frame one material per composition. The study uses a 3:2 crop, low viewpoint, directional light and one restrained highlight. Put titles and descriptions outside the frame. Give informative images descriptive alternatives and captions where context matters. Decorative repeats can have empty alternatives. Keep the full view available where cropping would omit essential detail. The two supplied boards in the guide are visual references. Public portfolio pages should use project imagery cleared for publication.

Use Lucide outline icons with a consistent stroke, normally 16 px beside a label and 20 px inside a 44 px target. Centre the icon optically. Hide decorative icons from assistive technology and name icon-only actions, such as “Next material”. Reuse each symbol for one meaning within a flow.

| Interaction | Timing | Feedback |
| --- | --- | --- |
| Press | 100 ms | Shift down 1 px |
| Hover colour or disclosure icon | 180 ms | Change background or rotate the indicator |
| Optional panel entrance | 260 ms | Short opacity transition once content is available |
| Material selection | Immediate | Change image, caption and index together |
| Reduced motion | 0 ms | Preserve the end state and its text |

Use the shared ease-out curve for short transitions. The specimen navbar uses a symmetric 680 ms GSAP morph. The homepage uses a 740 ms CSS ease-in-out transition between the same two shapes. The [motion guide](motion.md) documents the scroll-led homepage sequence and reduced-motion behavior.
