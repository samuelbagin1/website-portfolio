# Motion guide

The navigation shows the system’s motion rules in use. At the top of the page, the glass bar floats 14 px above its docked position and has rounded ends. Scroll down 24 px and it settles into a full-width bar with square corners. Return to 8 px from the top and the pill returns. The gap between thresholds keeps small trackpad movements from repeatedly switching states. [Navbar visual reference](https://mcpmarket.com/)

## Building the navbar with GSAP

1. **Define the transition with animate.** The navbar changes shape to show that it has docked. Use a 680 ms morph with GSAP’s power2.inOut ease. The live site’s CSS version uses 420 ms and changes only `clip-path` and `transform`. Keep the text at its reading size, the hit targets active and the viewport position under the reader’s control. The pill is 61 px tall and spans 85% of the dynamic viewport width. The docked bar is 65 px tall and spans the full width. [Animate](https://aiforui.dev/skills/animate)
2. **Coordinate the parts with choreograph.** Put the glass surface and the row of links on one paused timeline. At time zero, begin widening the surface and moving both layers up 14 px. Only the surface changes corner radius. The links move as a group and stay sharp. A reversal partway through plays back from the current frame. [Choreograph](https://aiforui.dev/skills/choreograph)
3. **Measure with animation-performance.** Keep the blur fixed at 16 px. Scale the decorative layer horizontally and translate the row so the surrounding content keeps its layout. Radius still needs painting and the backdrop can be expensive over moving content. In DevTools, record a threshold crossing under CPU throttling, inspect Layout, Paint and dropped frames, then repeat with backdrop blur disabled to isolate its cost. Compare against a frame budget of roughly 16.7 ms at 60 Hz or 8.3 ms at 120 Hz. [Animation performance](https://aiforui.dev/skills/animation-performance)
4. **Test the result with review-animations.** Scroll down, reverse before the transition finishes, then jump directly to an anchored section. Check for a flash, a reset to the start or a heading hidden behind the bar. Repeat with reduced motion, dark mode and the mobile menu open. With reduced motion the end state is applied immediately. Check keyboard focus and verify the text stays readable over light and dark imagery. [Review animations](https://aiforui.dev/skills/review-animations)

The timeline below shows the two tracks. In the component, the floating scale is calculated from the viewport width, and resize refreshes the endpoints. GSAP matchMedia owns setup and cleanup when motion preferences change. [GSAP timelines](https://gsap.com/docs/v3/GSAP/Timeline/) · [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/)

```js
const dock = gsap.timeline({
  paused: true,
  defaults: { duration: 0.68, ease: 'power2.inOut' },
})

dock.fromTo(surface,
  { scaleX: floatingScale, y: 14, borderRadius: 32 },
  { scaleX: 1, y: 0, borderRadius: 0 }, 0)
dock.fromTo(contentRow, { y: 14 }, { y: 0 }, 0)

function showDockedState(docked, reducedMotion) {
  if (reducedMotion) dock.progress(docked ? 1 : 0).pause()
  else if (docked) dock.play()
  else dock.reverse()
}
```

## Homepage motion

| Moment | Behavior |
| --- | --- |
| Opening hero | Dithered hands and type rest on a dark stage. Scroll flies the camera through the gap between the fingertips. Particles near the lens turn into characters. At rest the arms sway by up to 10 px over about 12 seconds and a 3 px wave shimmers through the title. |
| Orb | The cloud gathers into an orb, the camera enters it and the background lifts to paper. The orb settles beside the caption. |
| Portrait | The orb becomes a tilted ring turning around the portrait. |
| Featured project | The ring opens into a 3D knowledge graph on both sides of the card. |
| Preview reel | The graph settles into rows of ridgelines: mountains on both sides, a valley behind the videos. |
| Photography | The mountains become an orange sun and sea that meet the sunset photograph at its top edge, then fade out. |
| First load | Dots gather into the orb, open into the ring and drift apart as the finished page fades in, all with ease-in-out. It lasts at least 1.7 s once per visit; later loads leave as soon as the page is ready. |
| Loading | A small orb of dots opens into a ring and gathers again wherever data, images or videos are on their way. It waits 200 ms before it appears, draws only on screen and holds still when motion is reduced. |
| Photo preview | Fades in over 220 ms while the photograph grows from 97%, and leaves in 140 ms. |
| Photographs | Images stay still and unfiltered. Category covers scale up slightly on hover. |
| Eagle footer | Load the Three.js depth mesh when it enters view. The whole wings flex while the landscape remains nearly still. Use the original panorama when motion is reduced or WebGL is unavailable. |

Use the shared Chalk surface across the hero and biography so the light transition has no seam. Particles render behind the page and thin out around elements marked `data-particle-quiet`, so copy stays legible. Drive the main sequence from scroll position so it reverses. Ease changes to active media and keep timed fades short enough to finish after the reader pauses. Suspend the gallery and eagle render loops offscreen. With reduced motion, show the portrait, caption, poster images, static gallery dither and eagle artwork in ordinary document flow.

## Using Emil Kowalski’s skills

Choose the skill that matches the decision in front of you. Give the agent the component path, the trigger, the desired end state and a way to check the result. For this navbar, start with animate, coordinate the layers with choreograph, inspect frame cost with animation-performance, and request a final review with review-animations. These are the 19 skills listed in Emil’s catalogue on 29 November 2026. [Official skill directory](https://aiforui.dev/skills)

To make the skills available in a compatible coding agent, run the installer in the intended project and select the skills and agent there. Then name the skill in your prompt. In Claude Code, the plugin form uses commands such as `/emil:animate`. [Installation and invocation](https://github.com/emilkowalski/skills#install)

```sh
npx skills@latest add emilkowalski/skills
```

| Skill | When to use it | Example request for this system |
| --- | --- | --- |
| [ask-emil](https://aiforui.dev/skills/ask-emil) | The visual problem is clear but the next design step is uncertain. | “The glass header feels busy over project photos. Which skill should I start with, and what evidence should I bring?” |
| [animation-vocabulary](https://aiforui.dev/skills/animation-vocabulary) | You have a reference but lack precise words for the movement. | “Describe the pill docking in terms of trigger, geometry, timing and what stays fixed.” |
| [pick-ui-library](https://aiforui.dev/skills/pick-ui-library) | A proposed control needs behaviour, dependencies and maintenance evaluated. | “Compare our existing shadcn, UI SDK and Glisse options for a keyboard-accessible material picker.” |
| [prototype](https://aiforui.dev/skills/prototype) | Several interactions are plausible and need side-by-side evaluation. | “Make two switchable studies of the header, one that docks on a threshold and one tied continuously to scroll.” |
| [emil-design-eng](https://aiforui.dev/skills/emil-design-eng) | A finished control needs a craft pass across spacing, feedback and input methods. | “Inspect the gallery arrows for optical alignment, touch targets and visible keyboard focus.” |
| [animate](https://aiforui.dev/skills/animate) | One state change needs an implementation. | “In Navbar.jsx implement the floating and docked endpoints with an interruptible GSAP timeline and reduced-motion handling.” |
| [choreograph](https://aiforui.dev/skills/choreograph) | Several elements respond to one event. | “Align the glass layer and content row on the same timeline and keep all links usable throughout.” |
| [apple-design](https://aiforui.dev/skills/apple-design) | Material hierarchy, continuity or spatial relationships need clarification. | “Review how the translucent header sits above the gallery and how the solid mobile menu relates to its trigger.” |
| [gestures](https://aiforui.dev/skills/gestures) | A surface must follow a drag or swipe. | “Prototype swipe-to-advance for the gallery, including cancellation, release velocity and the existing arrow controls.” |
| [mobile-native](https://aiforui.dev/skills/mobile-native) | A web component behaves differently on a phone. | “Exercise the Guide menu on touch, check safe-area insets and confirm the email field keeps its size when focused.” |
| [animation-performance](https://aiforui.dev/skills/animation-performance) | A transition stutters or the rendering cost is uncertain. | “Profile the navbar over the photo section, compare blur on and off, and identify the largest cost in the trace.” |
| [break-ui](https://aiforui.dev/skills/break-ui) | A component is ready for awkward data and screen sizes. | “Try long translated navigation labels at 320 px, zoomed text, an empty project collection and a multiline field error.” |
| [review-animations](https://aiforui.dev/skills/review-animations) | A specific motion change is ready for a verdict. | “Review this navbar diff for timing, interruption, frequency, keyboard access and reduced motion. Cite each finding.” |
| [find-animation-opportunities](https://aiforui.dev/skills/find-animation-opportunities) | You need to decide where feedback would help. | “Walk through save, validation and gallery selection. Identify the state changes a reader might miss.” |
| [improve-animations](https://aiforui.dev/skills/improve-animations) | Inconsistencies span several routes or components. | “Audit motion across the portfolio and produce prioritised, independently testable improvement plans.” |
| [remove-animations](https://aiforui.dev/skills/remove-animations) | Repeated movement slows frequent tasks or distracts from reading. | “Inspect repeated tab changes and keyboard navigation. Remove delays that make the controls wait.” |
| [animate-expo](https://aiforui.dev/skills/animate-expo) | The implementation target is React Native or Expo. | “For an Expo companion app, map the gallery gesture to the native UI thread and test interruption during a swipe.” |
| [ask-sonner](https://aiforui.dev/skills/ask-sonner) | The task specifically involves the Sonner toast library. | “If the editor adopts Sonner, show how to update a single upload toast from pending to success or retry.” |
| [learn-taste](https://aiforui.dev/skills/learn-taste) | The designer has corrected an implementation and wants the preference captured for future work. | “Record the approved navbar treatment and the reason its type stays unscaled in our design guidance.” |
