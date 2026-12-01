import React, { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ChevronDown, Moon, Sun } from 'lucide-react'
import { Button } from '../../src/components/ui/button'
import signature from '../../src/assets/sign samuelbagin-white.png'
import './navbar.css'

const sections = ['Foundations', 'Components', 'Patterns']

export function Wordmark() {
  return <img className="brand" src={signature} alt="Samuel Bagin" width="1976" height="339" />
}

function SectionLinks({ mobile = false }) {
  return <nav aria-label="Guide">
    {sections.map(label => <a key={label} href={'#' + label.toLowerCase()}>{label}</a>)}
    {mobile && <a href="#motion">Motion guide</a>}
  </nav>
}

function MobileMenu() {
  const menu = useRef(null)
  useEffect(() => {
    function dismiss(event) {
      if (!menu.current.contains(event.target)) menu.current.open = false
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [])

  return <details ref={menu} className="mobile-menu"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) menu.current.open = false }}
    onKeyDown={event => {
      if (event.key === 'Escape' && menu.current.open) {
        menu.current.open = false
        menu.current.querySelector('summary').focus()
      }
    }}
    onClick={event => {
      if (event.target.closest('a')) menu.current.open = false
    }}>
    <summary>Guide <ChevronDown size={16} aria-hidden="true" /></summary>
    <SectionLinks mobile />
  </details>
}

export function Navbar({ dark, onThemeChange }) {
  const header = useRef(null)
  const surface = useRef(null)
  const row = useRef(null)

  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add({ all: 'all', reduce: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
      const bar = header.current
      let docked = window.scrollY >= 24
      const timeline = gsap.timeline({ paused: true, defaults: { duration: 0.68, ease: 'power2.inOut' } })
      timeline.fromTo(surface.current, {
        scaleX: () => row.current.offsetWidth / bar.clientWidth,
        borderRadius: 32, y: 14, borderColor: 'var(--border)', height: () => getComputedStyle(bar).getPropertyValue('--nav-height').trim(),
      }, { scaleX: 1, borderRadius: 0, y: 0, borderColor: 'transparent', height: () => getComputedStyle(bar).getPropertyValue('--nav-docked-height').trim() }, 0)
      timeline.fromTo(row.current, { y: 14, height: () => getComputedStyle(bar).getPropertyValue('--nav-height').trim() }, { y: 0, height: () => getComputedStyle(bar).getPropertyValue('--nav-docked-height').trim() }, 0)

      function settle() {
        timeline.invalidate().progress(docked ? 1 : 0).pause()
      }
      function onScroll() {
        const next = docked ? window.scrollY > 8 : window.scrollY >= 24
        if (next === docked) return
        docked = next
        if (conditions.reduce) timeline.progress(docked ? 1 : 0).pause()
        else if (docked) timeline.play()
        else timeline.reverse()
      }
      settle()
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', settle)
      return () => {
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', settle)
      }
    })
    return () => media.revert()
  }, [])

  return <header className="mast" ref={header}>
    <div className="mast-surface" aria-hidden="true" ref={surface} />
    <div className="mast-inner" ref={row}>
      <a className="home" aria-label="samuelbagin design system, top" href="#top"><Wordmark /></a>
      <div className="desktop-nav"><SectionLinks /></div>
      <div className="mast-actions">
        <MobileMenu />
        <Button className="theme" type="button" aria-label="Dark theme" aria-pressed={dark} onClick={onThemeChange}>
          {dark ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
        </Button>
        <a className="control motion-link" href="#motion">Motion guide</a>
      </div>
    </div>
  </header>
}
