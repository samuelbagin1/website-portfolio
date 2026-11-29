import React, { useState } from 'react'
import { Glass } from 'glisse'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '../../src/components/ui/button'
import alloyImage from '../assets/alloy-reference.jpg'
import pearlImage from '../assets/pearl-reference.jpg'

const studies = [
  { title: 'Brushed alloy', material: 'Metal', image: alloyImage, crop: 'upright', alt: 'An upright satin metal ring casts a long shadow on a warm grey surface.' },
  { title: 'Polished alloy', material: 'Metal', image: alloyImage, crop: 'polished', alt: 'A low, oblong metal ring reflects a narrow band of light.' },
  { title: 'Suspended pearl', material: 'Glass', image: pearlImage, crop: 'pearl', alt: 'A translucent pebble floats above a dark strip of landscape.' },
]

export function MaterialStudy() {
  const [index, setIndex] = useState(0)
  const study = studies[index]
  function step(direction) {
    setIndex(value => (value + direction + studies.length) % studies.length)
  }
  return <figure className="study" aria-label="Interactive material study">
    <div className="study-stage">
      <div className={'study-image ' + study.crop} role="img" aria-label={study.alt}
        style={{ backgroundImage: 'url(' + study.image + ')' }} />
      <span className="study-tag">Material study</span>
      <Glass className="study-controls" role="group" aria-label="Study navigation">
        <Button className="study-step" type="button" aria-label="Previous material" onClick={() => step(-1)}><ArrowLeft /></Button>
        <span aria-hidden="true">{String(index + 1).padStart(2, '0')} / 03</span>
        <Button className="study-step" type="button" aria-label="Next material" onClick={() => step(1)}><ArrowRight /></Button>
      </Glass>
    </div>
    <figcaption><strong aria-live="polite">{study.title}</strong><span>{study.material} collection</span></figcaption>
  </figure>
}
