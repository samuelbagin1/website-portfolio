# samuelbagin

samuelbagin is Samuel Bagin’s portfolio design system. Its paper and charcoal canvases, capsule controls and metal studies come from eleven reference boards. Satoshi sets the interface. Instrument Serif gives project titles an editorial voice.

**Open [the interactive specimen](dist/index.html)** to compare the materials, switch themes, try the component states and explore the page patterns. The built file includes its fonts, images and scripts and opens offline.

| If you are choosing… | Start here |
| --- | --- |
| Colours, typography, icons, layout, shape, imagery or motion | [Foundations and visual reference analysis](foundations.md) |
| A control, interaction state or page pattern | [Component and pattern catalogue](components.md) |
| A GSAP transition or an Emil Kowalski skill | [Motion guide and skill directory](motion.md) |
| An integration path or release check | [Implementation and maintenance](implementation.md) |
| Exact CSS values and theme aliases | [Design tokens](tokens.css) |
| Working component examples | [Glisse media stage](components/MaterialStudy.jsx) · [shadcn component lab](components/ComponentLab.jsx) · [UI SDK accordion](components/PatternList.jsx) |

## Run the specimen

From the portfolio root, with the portfolio dependencies installed, use Node 22.12 or later in the Node 22 line. The specimen has its own package and lockfile.

```sh
npm ci --prefix design-system
npm run dev --prefix design-system
```

Open the local address printed by Vite. To regenerate the portable edition, run this command from the same directory.

```sh
npm run build --prefix design-system
```

The source entry is `index.html`. The portable edition is `dist/index.html`. The build reads Satoshi, icons and shadcn components from the portfolio. Instrument Serif is bundled locally through Fontsource.

## Structure

The guide uses the distinction between style decisions, reusable controls and complete user tasks found in GOV.UK. Its semantic tokens and per-component implementation and accessibility guidance follow the structure of USWDS. The visual values and portfolio patterns are specific to this project. [GOV.UK Design System](https://design-system.service.gov.uk/) · [U.S. Web Design System](https://designsystem.digital.gov/)
