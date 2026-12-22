# Implementation and maintenance

## Choose an entry point

| Entry | Scope |
| --- | --- |
| [Shared tokens](../src/design-system/tokens.css) | CSS custom properties scoped to a `.samuelbagin` element. The app and specimen import the same source. Set `data-theme="dark"` on that same element to switch themes. |
| `fonts.css` | Satoshi from the portfolio assets and Instrument Serif from the specimen’s local dependency. Includes Latin and Latin Extended for Instrument Serif. |
| `controls.css` | Button variants, visible focus, field and validation styles for reuse outside the guide. |
| `components/Action.jsx` | Forwards props and ref to the portfolio’s shadcn Button. Supports default, secondary, outline, ghost, destructive and icon actions. |
| `main.jsx` and `specimen.css` | The reference site, its layout, gallery, lab and theme toggle. |
| `package-lock.json` | Exact dependency graph for the isolated React 19 specimen. |

### Homepage implementations

| Pattern | Source |
| --- | --- |
| Homepage layout, featured project and photography | [App.js](../src/App.js) and [home.css](../src/landing/home.css) |
| Scroll-scrubbed hero and particle world | [LandingHero.jsx](../src/landing/LandingHero.jsx), [particleWorld.js](../src/landing/particleWorld.js) and [particleShapes.js](../src/landing/particleShapes.js) |
| Ribbed glass image reveal | [GlassImage.jsx](../src/components/GlassImage.jsx) and [glassRenderer.js](../src/components/glassRenderer.js) |
| Links and buttons with arrows | [Action.jsx](../src/components/Action.jsx) |
| Photo field and paired video previews | [GalleryDither.jsx](../src/landing/GalleryDither.jsx) and [HomeReel.jsx](../src/landing/HomeReel.jsx) |
| Footer and progressive 3D enhancement | [HomeFooter.jsx](../src/landing/HomeFooter.jsx), [EaglePanorama.jsx](../src/landing/EaglePanorama.jsx) and [eagleDepth.js](../src/landing/eagleDepth.js) |

Run the homepage and the isolated specimen as separate checks. On the homepage, test the particle sequence going down and back up, verify that each card’s link stays reachable, and inspect the gallery and footer with reduced motion enabled. In the specimen, confirm the expanded pattern catalogue works by keyboard and that the navbar docks flush at both viewport edges.

### Theme an existing portfolio component

The portfolio uses Tailwind 3 and its colour utilities already read CSS variables such as `var(--primary)`. The system supplies complete CSS colours. Both the tokens and control recipes work with React 18. For a production CRA route, place the files you adopt under `src/` so the CRA source boundary can resolve them. Adjust the relative component and font paths to their new locations. For the font stylesheet, install the Fontsource dependency in the consuming package or serve its licensed font files locally.

```jsx
import { Button } from './components/ui/button'
import { Input } from './components/ui/input'
import './design-system/tokens.css'
import './design-system/controls.css'

export function SearchProjects() {
  return (
    <form className="samuelbagin" data-theme="light" action="/develop" method="get">
      <label htmlFor="project-query">Project name</label>
      <Input className="field" id="project-query" name="q" />
      <Button type="submit" className="control">Search projects</Button>
    </form>
  )
}
```

The form illustrates component composition. Wire its destination and query handling to the consuming app’s search flow. For an icon action, use a 44 px icon variant and provide a name. For navigation, use Button’s `asChild` with a real link. Apply the theme at the document root when dialogs render under `body`, or explicitly provide a themed portal host. A scoped theme on the page content cannot style a portal mounted outside that subtree.

### How tokens resolve

1. **Primitive** describes a material or a measurement, such as `--ink` or `--space-5`.
2. **Semantic** assigns a job, such as `--primary`, `--muted-foreground` or `--control-border`. Theme overrides live here.
3. **Component** expresses an implementation decision, such as `--button-padding: var(--space-5)` or `--panel-radius: var(--radius-panel)`.

Read a foreground and its background as a pair. The existing portfolio uses `--input` as a field fill. The field recipe explicitly applies `--control-border` to its outline. For an inline error, use `--destructive` on a light error surface. Reserve `--destructive-foreground` for text on the solid destructive fill. [shadcn theming](https://ui.shadcn.com/docs/theming)

## Libraries and design workflows

| Source | Application here | Ownership boundary |
| --- | --- | --- |
| [shadcn/ui](https://ui.shadcn.com/docs/components) | Existing local Button, Input, Card and Tabs render the component lab. The Action wrapper adds the material variants. | The component owns its semantics and ref. Scoped CSS owns the dimensions, colours and radii. |
| [Vercel UI SDK](https://github.com/vercel-labs/ui) | PatternList uses the React accordion parts backed by core. Its open headings and panels remain associated. | The SDK owns disclosure behaviour. The installed beta React adapter requires React 19. Keep the preview isolated when consuming tokens in the React 18 app. |
| [GSAP](https://gsap.com/docs/v3/) | Navbar docks and undocks on a single reversible GSAP timeline. | Use [the motion guide](motion.md) for implementation, profiling and review. |
| [Glisse](https://github.com/0kzh/glisse) | MaterialStudy uses Glass for the floating navigation surface over the reference images. Buttons inside own the navigation. | Glisse supplies the material. The gallery owns the current study, caption and contrast backing. |
| [Benji Taylor’s Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow) | The specimen stages one action at reading size. Select a view, see the new material, read its caption. The narrow layout moves the scene below the title. | Authoring guidance for framing, responsive composition and interaction. |
| [shadcn/improve](https://github.com/shadcn/improve) | The adoption review below uses scoped evidence, a concrete change and a verifiable result. | Maintainer audit and planning workflow. Its scope can be limited to a component or branch. |

### An adoption review using improve

**Finding.** The existing `src/components/ui/alert.jsx` destructive variant pairs `bg-destructive-muted` with `text-destructive-foreground`. Under the new light theme that puts pale text on a pale error panel. The inline error example uses the semantic error colour.

**Change when adopting alerts.** In the consuming theme, pair the tinted background with the error colour for text and icons. Keep the paired destructive foreground for a filled delete button. Limit the change to alerts using the material theme and review their dark appearance too.

**Acceptance.** Render one static and one dynamically inserted error in each theme. Read the message at normal size and check text contrast at 4.5:1 or better. The light error colour on the tinted surface measures 6.11:1. Confirm that only the newly inserted urgent message announces as an alert.

Maintainers using the agent skills can run `/improve branch` before adopting a group of components and use Stageshow when preparing a new interactive example. The specimen package contains the runtime libraries. The two authoring workflows are documented here.

## Accessibility and release checks

Use WCAG 2.2 AA as the target. Normal text needs 4.5:1 contrast, large text 3:1, and essential control boundaries and states 3:1 against adjacent colours. The system uses 44 px interactive targets as its design default. Validate labels, associations, keyboard behaviour, reflow and zoom in context. [W3C WCAG quick reference](https://www.w3.org/WAI/WCAG22/quickref/)

| Check | Pass condition |
| --- | --- |
| Keyboard | Skip link reaches main. Every action can be reached, activated and left. An opened overlay returns focus to a useful location. |
| Screen reader | Controls have meaningful names, required fields expose their state, changes are announced once, and decorative icons stay silent. |
| Mobile / zoom | At 320 CSS px and 200% text zoom, labels wrap, titles are readable and ordinary content needs one scroll axis. |
| Themes | In both themes, text, focus and control outlines meet their contrast targets. Error and selection have a cue besides colour. |
| Motion / transparency | Reduced motion removes transitions. The glass control stays legible with blur disabled, on both bright and dark pixels. |
| Forms | Invalid submission retains values and points to the field. Pending, success, error and retry each have distinct messaging. |
| Images | The reserved area matches the final aspect ratio. Informative images have useful alternatives and the crop preserves the subject. |

## Maintaining the system

Start a change with the user task and the component it affects. Reuse an existing semantic role where its meaning matches. Add a token to `tokens.css` only when a repeated decision needs a shared name. For a new component, record anatomy, sizes, variants, keyboard behaviour, focus management and error or empty states. Add a specimen that includes the most consequential state transition.

Change the recipe, specimen and catalogue together. Build the guide, exercise the affected interactions, check its narrow and wide layouts and recompute any changed colour pairs. Document a renamed token, changed default or removed variant with its replacement before releasing it. Handle dependency upgrades separately from visual changes so a reviewer can identify the source of regressions.

The local checks for this edition exercised Chromium’s desktop and mobile-width layouts, theme switching, gallery navigation, keyboard tabs and disclosure, email validation and reduced-motion timing. An automated axe scan in Chromium found zero WCAG A/AA violations under its WCAG 2.0 A, 2.0 AA and 2.1 AA rule tags in each of the three component tabs in both themes. Screen-reader speech and Safari rendering require separate checks when adopting the system into live routes.
