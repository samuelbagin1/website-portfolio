# Components and patterns

The [interactive lab](dist/index.html#components) exercises buttons, segmented tabs, input validation and feedback. The gallery demonstrates a glass control over imagery. The following contracts also cover components for portfolio routes and the editor. Entries marked **specified** describe adoption work for those routes.

## Actions

A primary action has a 44 px minimum height, full radius, 20 px horizontal inset and an optional 16 px icon after an 8 px gap. Give a group one primary action. An icon action has a 44 × 44 px target. Use a link for navigation and a button for a state change. The specimen’s “View patterns” is a link rendered through the local shadcn Button using `asChild`.

| Variant | Rest | Hover / press | Used for |
| --- | --- | --- | --- |
| Primary | Primary fill and paired foreground | Primary hover fill, 1 px press | Save study, submit |
| Secondary | Secondary fill and foreground | Secondary hover fill | Edit a draft beside the primary action |
| Outline | Transparent fill and control border | Accent surface | View details or open related content |
| Ghost | Foreground on transparent | Accent surface | Low-emphasis toolbar action |
| Destructive | Destructive fill and its foreground | Destructive hover fill | Confirm a deletion in its own dialog |
| Icon | Circular target and named glyph | Accent fill and visible outline | Previous, next, toggle theme |

On the portfolio, navigation actions are ghost buttons: a label and an arrow with a soft surface on hover. Cards carry the arrow alone in a 44 px circle: filled over imagery, secondary (a soft tint) beside text and centred on it. Every portfolio section opens with a back action to Portfolio. The arrow points right within the site, left to go back and up-right only when it leaves the site. On hover it slides out and a second arrow follows it in.

Focus adds a 3 px ring with a 3 px offset. A toggle exposes `aria-pressed` and leaves its accessible name stable when possible. Disabled buttons use the native `disabled` attribute and a muted surface. A pending submission preserves the label width, prevents a repeated submission and announces “Sending…”. Re-enable it on failure. Use a neighbouring explanation when an unavailable action would otherwise be puzzling.

## Fields and selection

| Component | Anatomy and dimensions | Behaviour |
| --- | --- | --- |
| Text / email input | Visible label, 48 px field, 14 px radius, help line | Link help with `aria-describedby`. Preserve input after failure. Mark invalid after validation and focus the first invalid field on submit. |
| Textarea · specified | Same frame, at least three lines with vertical resize | Use a visible label. Show a count only when a real limit applies. Keep newlines when a request fails. |
| Checkbox · specified | Square mark and a clickable label in a 44 px row | Space toggles the value. Add a distinct check mark for selected. Use a fieldset and legend for a related group. |
| Radio · specified | Circular mark with a visible centre when selected | Give the group a single name. Arrow keys change selection. Use for one choice among several. |
| Switch · specified | Track, moving thumb and persistent setting name | Use Glisse Switch for an immediately applied binary setting. Bind checked and onCheckedChange. Keep the setting name fixed. |
| Select · specified | Label, field frame, current value and chevron | Prefer a native select for a short fixed list. A custom list needs typeahead, arrows, Escape and focus return. |
| Tabs | Rounded track, active segment, linked panel | Use Radix tabs via local shadcn. Tab enters the selected item, arrows move between options, Tab continues into content. Give the group an accessible name. |
| Accordion | Heading button, disclosure indicator and associated content | UI SDK manages expanded state. Enter or Space activates. Preserve the heading hierarchy and keep essential actions outside collapsed content. |

## Surfaces, navigation and feedback

| Component | Contract | Interaction and recovery |
| --- | --- | --- |
| Media stage | One subject, aspect-ratio reservation, short caption and glass navigation | Previous/next wrap through three studies. The changed caption is announced politely and focus stays on the control. |
| Content card | 24 px radius, 20–48 px padding, solid surface and optional seam | Make the title the destination. Keep secondary action targets separate. |
| Project row · specified | Thumbnail, title, discipline/year and one trailing action | Put the text before the action in document order. At narrow widths wrap metadata below the title. |
| Header and footer | Inset glass pill at the top, full-width sticky bar after scrolling, compact Guide menu on narrow screens | Add a skip link. Keep all destinations keyboard reachable on small screens. Use aria-current on active route links. |
| Badge / status · specified | Short text and an optional status dot | Use a dot as supporting decoration. Give a removable filter its own named button. |
| Alert | Icon, short title, explanation and a recovery action when relevant | Use polite status for completion and an alert for a newly raised urgent failure. Static examples in the lab are regular content. |
| Dialog · specified | Solid popover, title, description, content, actions, dim backdrop | Use the local Radix-backed Dialog. Trap focus while open, support Escape, restore trigger focus, scroll within the viewport. |
| Destructive confirmation · specified | Name the object, consequence and explicit action | Put initial focus on Cancel for irreversible work. Return focus to a logical neighbour if the trigger disappears. |
| Loading / empty · specified | Skeleton uses final image ratio or row height. Empty message gives next step. | Mark the container busy, hide decorative placeholders, announce completion once. A failed fetch offers retry. |
| Data table · specified | Caption, column headings, row label and aligned values | Right-align comparable numbers. Use a labelled horizontal scroll region for genuinely two-dimensional data. |

For live feedback, announce the result once. If validation moves focus to a field, connect its error to the field. For success unrelated to focus, keep an existing status region mounted and update its message. Allow error content and recovery actions to remain available until the user can act.

## Portfolio patterns

**Featured project.** Lead with uncropped 16:9 artwork in a 16 px frame. Keep the title, summary and a concrete outcome in live text beneath the artwork. Use two columns on wide screens and stack them below 640 px. Centre one ghost action below the details, or align it with the text when stacked. Make the whole card a single link, with the capsule as its visual action. [Homepage implementation](../src/App.js)

**Preview reel.** Pair two equally sized 16:9 videos edge to edge inside one 18 px frame. Stack them below 640 px. Each clip links to its destination and has a named link and a trailing arrow. Decorative previews loop silently and inline when motion is enabled. Reserve the frame and provide poster art for reduced motion and unavailable playback. [Reel implementation](../src/landing/HomeReel.jsx)

**Photography.** Give the lead photograph a full-width frame with shallow scroll parallax. Place the collage below it above a decorative dither field. Keep the gallery at full opacity on exit and keep canvases outside the photo links’ hit targets. [Dither implementation](../src/landing/GalleryDither.jsx)

**Footer panorama.** Place the home signature and grouped links above a dark, bottom-aligned image. Preserve a clear reading surface across the brand and navigation columns. The mobile layout puts the two link groups side by side and hides the tagline. Render the original panorama when 3D or motion is unavailable. [Footer implementation](../src/landing/HomeFooter.jsx)

**Project index.** Follow the lead project with a consistent grid or thumbnail rows. The minimum entry contains title, discipline and year. If filters produce zero results, retain the chosen filters and offer “Clear filters”. Keep keyboard and visual order aligned at every width.

**Case study.** Order the page as project title, role/year, overview, hero media, process, outcome and next project. Use the serif face for the title and Satoshi for metadata and prose. Keep important image labels selectable. A comparison or detail shot gets its own caption. Provide playback controls and captions or transcripts when the media needs them.

**Contact.** Ask for a reply address and a message. Validate before sending, retain the draft while pending, and keep user input after failure. Show “Message sent” only after server acknowledgement. The specimen exercises local email-format validation.

**Editing and upload.** Let the author choose a file, review the preview and confirm the upload. During a request expose its status and guard against duplicate submission. Replace an optimistic preview with the saved asset after confirmation. On failure, keep the draft and expose retry. Confirm removal in an alert dialog and place focus on the next useful control afterward.
