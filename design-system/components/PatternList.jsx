import React from 'react'
import { Plus } from 'lucide-react'
import { Accordion, AccordionItem, AccordionHeader, AccordionTrigger, AccordionPanel } from '@ui-sdk/react/accordion'

const patterns = [
  ['index', 'Project index', 'Lead with one featured image. Follow it with a list of project names, disciplines and years. Use the title as the link and retain the list order when the grid folds into one column.'],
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
