import React, { useId, useState } from 'react'
import { Action } from './Action'
import { Input } from '../../src/components/ui/input'
import { Card } from '../../src/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../src/components/ui/tabs'
import { ArrowUpRight, Check, CircleAlert } from 'lucide-react'

const sections = [
  ['actions', 'Actions'], ['fields', 'Form fields'], ['feedback', 'Feedback']
]

export function ComponentLab() {
  const [saved, setSaved] = useState(false)
  const [address, setAddress] = useState('')
  const [result, setResult] = useState('')
  const emailId = useId()

  function validate(event) {
    event.preventDefault()
    const field = event.currentTarget.elements.email
    if (field.validity.valid) setResult('valid')
    else {
      setResult('invalid')
      field.focus()
    }
  }
  return <Tabs className="lab" defaultValue="actions">
    <TabsList className="tab-list" aria-label="Component family">
      {sections.map(([value, label]) => <TabsTrigger key={value} className="tab" value={value}>{label}</TabsTrigger>)}
    </TabsList>
    <TabsContent className="lab-pane" value="actions">
      <Card className="sample-card">
        <h3>Capsule buttons</h3>
        <p>One filled action anchors the group. A secondary action sits beside it.</p>
        <div className="action-row">
          <Action type="button" aria-pressed={saved} onClick={() => setSaved(!saved)}>
            {saved && <Check aria-hidden="true" />}{saved ? 'Study saved' : 'Save study'}
          </Action>
          <Action asChild variant="outline"><a href="#patterns">View patterns <ArrowUpRight aria-hidden="true" /></a></Action>
          <Action disabled type="button">Unavailable</Action>
        </div>
      </Card>
    </TabsContent>
    <TabsContent className="lab-pane" value="fields">
      <Card className="sample-card"><h3>Contact field</h3>
        <form noValidate onSubmit={validate}>
          <label htmlFor={emailId}>Email address</label>
          <Input className="field" id={emailId} type="email" name="email" required autoComplete="email"
            aria-invalid={result === 'invalid'} aria-describedby={emailId + '-help'}
            value={address} onChange={event => { setAddress(event.target.value); setResult('') }} />
          <p className={'field-help ' + result} id={emailId + '-help'} aria-live="polite">
            {result === 'invalid' ? 'Enter an email address, such as name@example.com.' :
              result === 'valid' ? 'The email address has a valid format.' : 'Check the address format for a project enquiry.'}
          </p>
          <Action type="submit">Check address</Action>
        </form>
      </Card>
    </TabsContent>
    <TabsContent className="lab-pane" value="feedback">
      <Card className="sample-card"><h3>Inline messages</h3>
        <div className="notice"><Check aria-hidden="true" /><div><strong>Study saved</strong><p>The material is in your collection.</p></div></div>
        <div className="notice error"><CircleAlert aria-hidden="true" /><div><strong>Upload interrupted</strong><p>Choose your image again to retry.</p></div></div>
      </Card>
    </TabsContent>
  </Tabs>
}
