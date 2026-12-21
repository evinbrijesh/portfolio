import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Contact from './components/Contact'
import Footer from './components/Footer'
import CRTTransition from './components/CRTTransition'

const Terminal = lazy(() => import('./components/Terminal'))

function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function App() {
  const [terminalMode, setTerminalMode] = useState(false)
  const [phase, setPhase] = useState('idle')
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [hoveredSkill, setHoveredSkill] = useState(null)

  const timersRef = useRef([])
  const isTransitioningRef = useRef(false)

  const clearTransitionTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
  }, [])

  useEffect(() => {
    return () => clearTransitionTimers()
  }, [clearTransitionTimers])

  const scheduleSteps = useCallback((steps) => {
    clearTransitionTimers()
    let elapsed = 0
    steps.forEach(({ delay, action }) => {
      elapsed += delay
      const id = setTimeout(action, elapsed)
      timersRef.current.push(id)
    })
  }, [clearTransitionTimers])

  const enterTerminal = useCallback(() => {
    if (isTransitioningRef.current || terminalMode) return
    isTransitioningRef.current = true
    setIsTransitioning(true)

    if (prefersReducedMotion()) {
      clearTransitionTimers()
      setTerminalMode(true)
      setPhase('booting')
      return
    }

    setPhase('fadeOut')
    scheduleSteps([
      { delay: 150, action: () => setPhase('collapse') },
      { delay: 300, action: () => setPhase('black') },
      {
        delay: 200,
        action: () => {
          setTerminalMode(true)
          setPhase('terminalIn')
        },
      },
      { delay: 400, action: () => setPhase('booting') },
    ])
  }, [terminalMode, clearTransitionTimers, scheduleSteps])

  const exitTerminal = useCallback(() => {
    if (isTransitioningRef.current || !terminalMode) return
    isTransitioningRef.current = true
    setIsTransitioning(true)

    if (prefersReducedMotion()) {
      clearTransitionTimers()
      setTerminalMode(false)
      setPhase('idle')
      isTransitioningRef.current = false
      setIsTransitioning(false)
      return
    }

    setPhase('fadeOut')
    scheduleSteps([
      {
        delay: 150,
        action: () => {
          setTerminalMode(false)
          setPhase('collapse')
        },
      },
      { delay: 300, action: () => setPhase('black') },
      { delay: 200, action: () => setPhase('terminalIn') },
      {
        delay: 400,
        action: () => {
          setPhase('idle')
          isTransitioningRef.current = false
          setIsTransitioning(false)
        },
      },
    ])
  }, [terminalMode, clearTransitionTimers, scheduleSteps])

  const setReady = useCallback(() => {
    setPhase('ready')
    isTransitioningRef.current = false
    setIsTransitioning(false)
  }, [])

  // Keyboard shortcut (Ctrl+K or Cmd+K) to toggle terminal mode
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (isTransitioningRef.current) return
        if (terminalMode) {
          exitTerminal()
        } else {
          enterTerminal()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [terminalMode, enterTerminal, exitTerminal])

  if (terminalMode) {
    return (
      <CRTTransition phase={phase} mode="terminal">
        <Suspense fallback={<div className="fixed inset-0 z-[100] bg-black" />}>
          <Terminal
            exitTerminal={exitTerminal}
            isTransitioning={isTransitioning}
            onBootComplete={setReady}
          />
        </Suspense>
      </CRTTransition>
    )
  }

  return (
    <CRTTransition phase={phase} mode="gui">
      <Navbar enterTerminal={enterTerminal} isTransitioning={isTransitioning} />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <div id="about" style={{ scrollMarginTop: '100px' }}>
          <About />
        </div>
        <div id="skills" style={{ scrollMarginTop: '100px' }}>
          <Skills hoveredSkill={hoveredSkill} setHoveredSkill={setHoveredSkill} />
        </div>
        <div id="projects" style={{ scrollMarginTop: '100px' }}>
          <Projects hoveredSkill={hoveredSkill} setHoveredSkill={setHoveredSkill} />
        </div>
        <div id="experience" style={{ scrollMarginTop: '100px' }}>
          <Experience />
        </div>
        <div id="contact" style={{ scrollMarginTop: '100px' }}>
          <Contact enterTerminal={enterTerminal} isTransitioning={isTransitioning} />
        </div>
      </main>
      <Footer />
    </CRTTransition>
  )
}

export default App
