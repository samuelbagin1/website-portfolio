import React from 'react'
import { Plus } from 'lucide-react'
import { Accordion, AccordionItem, AccordionHeader, AccordionTrigger, AccordionPanel } from '@ui-sdk/react/accordion'

const patterns = [
  ['index', 'Featured project', 'Lead with uncropped artwork. Put the title, summary and outcome beneath it, then centre the outlined case-study action. The whole card is one link.'],
  ['reel', 'Preview reel', 'Pair two equal video frames edge to edge. Stack them on narrow screens. Decorative previews loop silently with motion enabled and show a static poster in reduced motion. Give each destination a named link.'],
  ['photography', 'Photography', 'Use full-width lead media, then a collage over a subdued dither field. Keep the photos fully opaque as they leave the viewport.'],
  ['footer', 'Panorama footer', 'Place the signature and two navigation groups over the eagle panorama. Keep the hills nearly still and the wings moving gently. Show the still image in reduced motion or when WebGL is unavailable.'],
  ['story', 'Case study', 'Open with the project name, role and year. Alternate full-width media with short text passages. Put captions below each image and finish with a single link to the next project.'],
  ['contact', 'Contact and recovery', 'Ask for a reply address and a message. Keep field errors beside the relevant input. Preserve the draft when sending fails and offer a retry. Show confirmation only after the server accepts the enquiry.'],
]

export function PatternList() {
  return <Accordion className="patterns" defaultValue={['index']}>
    {patterns.map(([value, title, description]) => <AccordionItem value={value} key={value}>
      <AccordionHeader><AccordionTrigger className="pattern-trigger">{title}<Plus aria-hidden="true" /></AccordionTrigger></AccordionHeader>
      <AccordionPanel className="pattern-content"><p>{description}</p></AccordionPanel>
    </AccordionItem>)}
  </Accordion>
}
