import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown } from 'lucide-react'
import { Navbar, Wordmark } from './components/Navbar'
import Markdown from 'markdown-to-jsx'
import motionGuide from './motion.md?raw'
import { MaterialStudy } from './components/MaterialStudy'
import { ComponentLab } from './components/ComponentLab'
import { PatternList } from './components/PatternList'
import './fonts.css'
import './tokens.css'
import './controls.css'
import './specimen.css'

const palette = [
  ['Ink', '--ink'], ['Basalt', '--basalt'], ['Alloy', '--alloy'],
  ['Umber', '--umber'], ['Mineral', '--mineral'], ['Chalk', '--chalk'],
]

function Palette() {
  const [values, setValues] = useState({})
  const readPalette = React.useCallback(node => {
    if (!node) return
    const style = getComputedStyle(node)
    setValues(Object.fromEntries(palette.map(([, token]) => [token, style.getPropertyValue(token).trim()])))
  }, [])
  return <ul className="palette" ref={readPalette}>{palette.map(([name, token]) =>
    <li key={token}><div className="swatch" style={{ background: 'var(' + token + ')' }} />
      <strong>{name}</strong><code>{values[token]}</code></li>)}</ul>
}

function App() {
  const [dark, setDark] = useState(false)
  return <div className="samuelbagin" id="top" data-theme={dark ? 'dark' : 'light'}>
    <a className="skip" href="#main">Skip to guide</a>
    <Navbar dark={dark} onThemeChange={() => setDark(value => !value)} />
    <div className="shell">
      <main id="main" tabIndex="-1">
        <section className="intro" aria-labelledby="intro-title">
          <div className="intro-copy">
            <p className="kicker"><span className="material-dot" aria-hidden="true" />Portfolio design system</p>
            <h1 id="intro-title">Material<br /><em>language.</em></h1>
            <p className="lede">A working guide to soft metal, quiet surfaces and tactile controls for Samuel Bagin’s portfolio.</p>
            <a className="control hero-link" href="#foundations">Explore foundations <ArrowDown aria-hidden="true" /></a>
          </div>
          <MaterialStudy />
        </section>
        <section className="chapter" id="foundations">
          <div className="section-head"><h2>Foundations</h2><p>Warm neutrals carry the interface. Reflective materials belong to the imagery.</p></div>
          <h3 className="subhead">Material palette</h3><Palette />
          <div className="type-grid">
            <article className="type-card sans"><span className="kicker">Interface type</span><h3>Satoshi</h3><p>Labels, navigation and body copy</p><small>Regular 400 · Bold 700</small></article>
            <article className="type-card serif"><span className="kicker">Editorial type</span><h3>Instrument <em>Serif</em></h3><p>Project titles and display accents</p><small>Regular 400 · Italic 400</small></article>
          </div>
          <div className="rules-grid">
            <article><h3>Shape</h3><div className="shape-samples" aria-hidden="true"><i /><i /><i /></div><p>14 px fields · 24 px panels · full capsules</p></article>
            <article><h3>Spacing</h3><div className="space-samples" aria-hidden="true">{[1,2,3,4,6,8].map(n => <i key={n} style={{width:'var(--space-' + n + ')'}} />)}</div><p>4 px base · 16 px groups · 24 px sections within cards</p></article>
            <article><h3>Surface</h3><div className="surface-samples" aria-hidden="true"><i /><i /></div><p>1 px seams · soft lift for floating controls</p></article>
          </div>
        </section>
        <section className="chapter split" id="components">
          <div className="section-head"><h2>Components</h2><p>Try the controls with a pointer or keyboard. Switch themes to compare their states.</p></div><ComponentLab />
        </section>
        <section className="chapter split" id="patterns">
          <div className="section-head"><h2>Patterns</h2><p>How the elements fit together across the portfolio.</p></div><PatternList />
        </section>
        <section className="chapter motion-guide" id="motion" aria-label="Motion guide">
          <Markdown options={{ overrides: {
            h1: { component: 'h2' },
            h2: { component: 'h3' },
            pre: { props: { tabIndex: 0, role: 'region', 'aria-label': 'Code example' } },
          } }}>{motionGuide}</Markdown>
        </section>
      </main>
      <footer><Wordmark /><a href="#top">Back to top ↑</a></footer>
    </div>
  </div>
}
createRoot(document.getElementById('root')).render(<App />)
