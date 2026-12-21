import { useState, useEffect, useRef, useCallback } from 'react'
import { portfolio } from '../data/portfolio'

const BOOT_LINES = [
  {
    type: 'spans',
    parts: [
      { text: '[ ' },
      { text: 'OK', className: 'font-bold' },
      { text: ' ] BIOS v1.4 .............. [OK]' },
    ],
  },
  {
    type: 'spans',
    parts: [
      { text: '[ ' },
      { text: 'OK', className: 'font-bold' },
      { text: ' ] MEMORY CHECK 640K ....... [OK]' },
    ],
  },
  {
    type: 'spans',
    parts: [
      { text: '[ ' },
      { text: 'OK', className: 'font-bold' },
      { text: ' ] LOADING KERNEL .......... [OK]' },
    ],
  },
  {
    type: 'spans',
    parts: [
      { text: '[ ' },
      { text: 'OK', className: 'font-bold' },
      { text: ' ] MOUNTING /dev/portfolio . [OK]' },
    ],
  },
  { type: 'blank' },
  {
    type: 'spans',
    parts: [
      { text: 'PORTFOLIO OS', className: 'font-bold' },
      { text: ' — Ready.' },
    ],
  },
  { type: 'text', text: 'Unauthorized access is recorded.' },
  { type: 'text', text: "Type 'help' or 'about' for commands, or 'exit' (or ESC) to return to GUI." },
]

function textLine(text, className) {
  return { type: 'text', text, className }
}

function spansLine(...parts) {
  return { type: 'spans', parts }
}

function blankLine() {
  return { type: 'blank' }
}

export function useTerminal({ exitTerminal, onBootComplete }) {
  const [outputLines, setOutputLines] = useState([])
  const [currentInput, setCurrentInput] = useState('')
  const [commandHistory, setCommandHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [bootComplete, setBootComplete] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')

  const outputRef = useRef(null)
  const inputRef = useRef(null)
  const streamTimeoutRef = useRef(null)

  const clearStreamTimer = useCallback(() => {
    if (streamTimeoutRef.current) {
      clearTimeout(streamTimeoutRef.current)
      streamTimeoutRef.current = null
    }
  }, [])

  // Auto-scroll on new output
  useEffect(() => {
    if (outputRef.current) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      outputRef.current.scrollTo({
        top: outputRef.current.scrollHeight,
        behavior: reducedMotion ? 'auto' : 'smooth',
      })
    }
  }, [outputLines])

  // Cleanup any active stream timer on unmount
  useEffect(() => {
    return () => clearStreamTimer()
  }, [clearStreamTimer])

  // Run boot sequence on mount — with cleanup to prevent double execution in Strict Mode
  useEffect(() => {
    setOutputLines([])
    setBootComplete(false)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      setOutputLines(BOOT_LINES)
      setBootComplete(true)
      onBootComplete?.()
      inputRef.current?.focus()
      return undefined
    }

    let timeoutId
    let i = 0

    const printLine = () => {
      if (i < BOOT_LINES.length) {
        const line = BOOT_LINES[i]
        setOutputLines(prev => [...prev, line])
        i++
        timeoutId = setTimeout(printLine, 60)
      } else {
        timeoutId = setTimeout(() => {
          setBootComplete(true)
          onBootComplete?.()
          inputRef.current?.focus()
        }, 300)
      }
    }

    timeoutId = setTimeout(printLine, 60)

    return () => {
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const streamOutput = useCallback((lines) => {
    clearStreamTimer()

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      setOutputLines(prev => [...prev, ...lines])
      return
    }

    let i = 0
    const stream = () => {
      if (i < lines.length) {
        const line = lines[i]
        setOutputLines(prev => [...prev, line])
        i++
        streamTimeoutRef.current = setTimeout(stream, 25)
      } else {
        streamTimeoutRef.current = null
      }
    }
    stream()
  }, [clearStreamTimer])

  const processCommand = useCallback((cmd) => {
    const trimmed = cmd.trim().toLowerCase()

    // Echo command safely as structured text (no raw HTML)
    setOutputLines(prev => [
      ...prev,
      spansLine(
        { text: 'visitor@local:~$ ', className: 'text-text-muted' },
        { text: cmd }
      ),
    ])

    if (trimmed !== '') {
      setCommandHistory(prev => [...prev, cmd])
      setHistoryIndex(-1)
    }

    switch (trimmed) {
      case 'help':
        streamOutput([
          textLine('Available commands:', 'font-bold'),
          blankLine(),
          spansLine({ text: '  ' }, { text: 'about', className: 'text-accent-green' }, { text: ' / ' }, { text: 'neofetch', className: 'text-accent-green' }, { text: ' / ' }, { text: 'fetch', className: 'text-accent-green' }, { text: ' — System info & active profile' }),
          spansLine({ text: '  ' }, { text: 'skills', className: 'text-accent-green' }, { text: '        — Technical skillset & toolset matrix' }),
          spansLine({ text: '  ' }, { text: 'projects', className: 'text-accent-green' }, { text: '      — Primary flagship project roster' }),
          spansLine({ text: '  ' }, { text: 'archive', className: 'text-accent-green' }, { text: '       — Secondary & archived project catalog' }),
          spansLine({ text: '  ' }, { text: 'experience', className: 'text-accent-green' }, { text: '    — Work, research & leadership history' }),
          spansLine({ text: '  ' }, { text: 'contact', className: 'text-accent-green' }, { text: '       — Contact details & links' }),
          spansLine({ text: '  ' }, { text: 'status', className: 'text-accent-green' }, { text: '        — Live telemetry & current tasks' }),
          spansLine({ text: '  ' }, { text: 'clear', className: 'text-accent-green' }, { text: '         — Clear terminal output' }),
          spansLine({ text: '  ' }, { text: 'exit', className: 'text-accent-green' }, { text: '          — Return to GUI mode' }),
        ])
        break

      case 'about':
      case 'fastfetch':
      case 'neofetch':
      case 'fetch':
        clearStreamTimer()
        setOutputLines(prev => [...prev, { type: 'neofetch' }])
        break

      case 'skills': {
        const lines = [blankLine(), textLine('TECHNICAL SKILL MATRIX', 'font-bold'), blankLine()]
        portfolio.skills.forEach(group => {
          lines.push(textLine(`  ${group.category.toUpperCase()}`, 'text-accent-green'))
          lines.push(textLine(`    ${group.items.join('  ·  ')}`))
          lines.push(blankLine())
        })
        streamOutput(lines)
        break
      }

      case 'projects': {
        const lines = [blankLine(), textLine('FEATURED FLAGSHIP PROJECTS', 'font-bold'), blankLine()]
        portfolio.projects.forEach((p, idx) => {
          const parts = [
            { text: `  0${idx + 1}. [${p.name}]`, className: 'text-accent-green' },
            { text: `  ${p.year}` },
          ]
          if (p.badge) {
            parts.push({ text: ` [${p.badge}]`, className: 'text-accent-green' })
          }
          lines.push(spansLine(...parts))
          lines.push(textLine(`     Type:  ${p.type}`))
          lines.push(textLine(`     Desc:  ${p.description}`))
          lines.push(
            spansLine(
              { text: `     Stack: ${p.tags.join(', ')}` },
              ...(p.url ? [{ text: ` (${p.url})`, className: 'text-text-dim' }] : [])
            )
          )
          lines.push(blankLine())
        })
        lines.push(textLine("  Tip: Type 'archive' to inspect secondary & specialized projects.", 'text-text-dim'))
        lines.push(blankLine())
        streamOutput(lines)
        break
      }

      case 'archive':
      case 'all': {
        const lines = [blankLine(), textLine('SECONDARY & ARCHIVED PROJECTS CATALOG', 'font-bold'), blankLine()]
        portfolio.archive.forEach((p, idx) => {
          lines.push(
            spansLine(
              { text: `  0${idx + 1}. [${p.name}]`, className: 'text-amber' },
              { text: `  ${p.year} ` },
              { text: `[${p.stamp}]`, className: 'text-accent-green' },
              ...(p.url ? [{ text: ` (${p.url})`, className: 'text-text-dim' }] : [])
            )
          )
          lines.push(textLine(`     ${p.description}`))
          lines.push(textLine(`     Stack: ${p.tags.join(' · ')}`))
          lines.push(blankLine())
        })
        streamOutput(lines)
        break
      }

      case 'experience': {
        const lines = [blankLine(), textLine('01 // WORK & RESEARCH EXPERIENCE', 'font-bold'), blankLine()]
        portfolio.experience.forEach(e => {
          lines.push(textLine(`  [ ${e.dateRange} ]`, 'text-text-dim'))
          lines.push(
            spansLine(
              { text: `  ${e.role}`, className: 'font-bold text-accent-green' },
              { text: ' @ ' },
              { text: e.company, className: 'font-bold' }
            )
          )
          lines.push(textLine(`    ${e.description}`))
          lines.push(blankLine())
        })
        if (portfolio.leadership && portfolio.leadership.length > 0) {
          lines.push(textLine('02 // CLUBS & COMMUNITY LEADERSHIP', 'font-bold'))
          lines.push(blankLine())
          portfolio.leadership.forEach(l => {
            lines.push(textLine(`  [ ${l.dateRange} ]`, 'text-text-dim'))
            lines.push(
              spansLine(
                { text: `  ${l.role}`, className: 'font-bold text-amber' },
                { text: ' @ ' },
                { text: l.company, className: 'font-bold' }
              )
            )
            lines.push(textLine(`    ${l.description}`))
            lines.push(blankLine())
          })
        }
        streamOutput(lines)
        break
      }

      case 'contact':
        streamOutput([
          blankLine(),
          textLine('INQUIRY & CONTACT PROTOCOL', 'font-bold'),
          blankLine(),
          spansLine({ text: '  Email:    ' }, { text: portfolio.contact.email, className: 'text-accent-green' }),
          spansLine({ text: '  Domain:   ' }, { text: portfolio.contact.domain, className: 'text-accent-green' }),
          spansLine({ text: '  GitHub:   ' }, { text: portfolio.contact.github, className: 'text-accent-green' }),
          spansLine({ text: '  LinkedIn: ' }, { text: portfolio.contact.linkedin, className: 'text-accent-green' }),
          spansLine({ text: '  Resume:   ' }, { text: portfolio.contact.cv, className: 'text-accent-green' }),
          blankLine(),
        ])
        break

      case 'status':
      case 'sys':
        streamOutput([
          blankLine(),
          textLine('SYSTEM TELEMETRY & LIVE READOUT', 'font-bold'),
          blankLine(),
          spansLine({ text: '  Status:             ' }, { text: portfolio.status, className: 'text-accent-green' }),
          spansLine({ text: '  Building:           ' }, { text: portfolio.about.currently.building, className: 'text-amber' }),
          textLine(`  Reading:            ${portfolio.about.currently.reading}`),
          textLine(`  Listening:          ${portfolio.about.currently.listening}`),
          blankLine(),
        ])
        break

      case 'clear':
        clearStreamTimer()
        setOutputLines([])
        setStatusMessage('Terminal output cleared.')
        break

      case 'exit':
        clearStreamTimer()
        exitTerminal()
        break

      default:
        if (trimmed) {
          streamOutput([
            textLine(`command not found: ${trimmed} — type 'help' or 'about' for available commands`),
          ])
        }
        break
    }

    setCurrentInput('')
  }, [exitTerminal, streamOutput, clearStreamTimer])

  const handleSubmit = useCallback((e) => {
    e.preventDefault()
    processCommand(currentInput)
  }, [currentInput, processCommand])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHistoryIndex(prev => {
        if (commandHistory.length === 0) return prev
        const newIndex = Math.min(prev + 1, commandHistory.length - 1)
        setCurrentInput(commandHistory[commandHistory.length - 1 - newIndex] || '')
        return newIndex
      })
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHistoryIndex(prev => {
        if (prev <= 0) {
          setCurrentInput('')
          return -1
        }
        const newIndex = prev - 1
        setCurrentInput(commandHistory[commandHistory.length - 1 - newIndex] || '')
        return newIndex
      })
    } else if (e.key === 'Escape') {
      setCurrentInput('')
    }
  }, [commandHistory])

  return {
    outputLines,
    currentInput,
    setCurrentInput,
    handleKeyDown,
    handleSubmit,
    bootComplete,
    statusMessage,
    outputRef,
    inputRef,
  }
}
