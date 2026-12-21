import { useEffect } from 'react'
import { useTerminal } from '../hooks/useTerminal'
import { portfolio } from '../data/portfolio'

function NeofetchCard() {
  const primaryRole = portfolio.experience[0]
  const domainHost = portfolio.contact.domain.replace(/^https?:\/\//, '')
  const roleLabel = portfolio.tagline.split('—')[0]?.trim() || 'CS Engineer & Systems Builder'

  return (
    <div className="flex flex-col md:flex-row gap-8 items-center my-4 p-6 bg-[#131313]/95 border border-accent-green/40 rounded-sm shadow-xl">
      <div className="relative w-44 sm:w-52 h-56 sm:h-64 shrink-0 border-2 border-accent-green/60 rounded-sm overflow-hidden shadow-2xl">
        <img
          src="/images/evinbrijesh-480.webp"
          alt={portfolio.name}
          width={480}
          height={640}
          className="w-full h-full object-cover filter grayscale contrast-125 brightness-95"
        />
        <div className="absolute inset-0 scanlines opacity-40 pointer-events-none" aria-hidden="true" />
        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-accent-green" aria-hidden="true" />
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-accent-green" aria-hidden="true" />
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-accent-green" aria-hidden="true" />
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-accent-green" aria-hidden="true" />
      </div>

      <div className="font-mono text-sm sm:text-base leading-relaxed space-y-1.5 flex-1 min-w-0">
        <div className="text-base sm:text-lg font-bold text-accent-green flex flex-wrap items-center justify-between gap-2 border-b border-surface-high pb-2 mb-3">
          <span>evin@brijesh-sys</span>
          <span className="text-xs text-amber font-mono">[ ACTIVE_PROFILE ]</span>
        </div>
        <div>
          <span className="text-accent-green font-bold">[ OS ]</span> Portfolio OS ({roleLabel})
        </div>
        {portfolio.education && (
          <div>
            <span className="text-accent-green font-bold">[ EDU ]</span>{' '}
            {portfolio.education.shortInstitution} ({portfolio.education.degree} · CGPA {portfolio.education.cgpa})
          </div>
        )}
        {primaryRole && (
          <div>
            <span className="text-accent-green font-bold">[ ROLE ]</span> {primaryRole.role} @ {primaryRole.company}
          </div>
        )}
        {portfolio.focus && (
          <div>
            <span className="text-accent-green font-bold">[ FOCUS ]</span> {portfolio.focus}
          </div>
        )}
        {portfolio.projects.map((project, idx) => {
          const label = idx === 0 ? 'FLAGSHIP' : idx === 1 ? 'HONEYPOT' : 'SYSTEM'
          return (
            <div key={project.name}>
              <span className="text-accent-green font-bold">[ {label} ]</span> {project.name} ({project.type}
              {project.badge ? ` · ${project.badge}` : ''})
            </div>
          )
        })}
        <div>
          <span className="text-accent-green font-bold">[ DOMAIN ]</span> {domainHost}
        </div>
        <div>
          <span className="text-accent-green font-bold">[ LOC ]</span> {portfolio.location}
        </div>
        <div>
          <span className="text-accent-green font-bold">[ STATUS ]</span>{' '}
          <span className="text-accent-green font-bold animate-pulse-dot">{portfolio.status}</span>
        </div>
        <div className="pt-3 flex flex-wrap gap-2">
          <span className="px-2.5 py-1 bg-red-500/20 text-red-400 text-xs rounded font-bold border border-red-500/30">AGENT_SEC</span>
          <span className="px-2.5 py-1 bg-accent-green/20 text-accent-green text-xs rounded font-bold border border-accent-green/30">HONEYPOT</span>
          <span className="px-2.5 py-1 bg-amber/20 text-amber text-xs rounded font-bold border border-amber/30">GEOSPATIAL</span>
        </div>
      </div>
    </div>
  )
}

/**
 * Renders a single structured terminal output line without raw HTML injection.
 */
function TerminalLine({ line }) {
  if (line.type === 'blank') {
    return <div className="h-4" aria-hidden="true" />
  }
  if (line.type === 'neofetch') {
    return (
      <div className="animate-term-in">
        <NeofetchCard />
      </div>
    )
  }
  if (line.type === 'spans') {
    return (
      <div className="animate-term-in whitespace-pre-wrap break-words">
        {line.parts.map((part, idx) => (
          <span key={idx} className={part.className}>
            {part.text}
          </span>
        ))}
      </div>
    )
  }
  return (
    <div className={`animate-term-in whitespace-pre-wrap break-words ${line.className || ''}`}>
      {line.text}
    </div>
  )
}

function Terminal({ exitTerminal, isTransitioning, onBootComplete }) {
  const {
    outputLines,
    currentInput,
    setCurrentInput,
    handleKeyDown,
    handleSubmit,
    bootComplete,
    statusMessage,
    outputRef,
    inputRef,
  } = useTerminal({ exitTerminal, onBootComplete })

  // Focus input when clicking non-text-selected empty space in the terminal
  const handleScreenClick = () => {
    const selection = window.getSelection()
    if (selection && selection.toString().length > 0) return
    inputRef.current?.focus()
  }

  // Support ESC key to exit terminal
  useEffect(() => {
    const handleEscKey = (e) => {
      if (e.key === 'Escape' && !isTransitioning) {
        exitTerminal()
      }
    }
    window.addEventListener('keydown', handleEscKey)
    return () => window.removeEventListener('keydown', handleEscKey)
  }, [exitTerminal, isTransitioning])

  return (
    <section
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center p-3 sm:p-4 md:p-6"
      aria-label="Interactive portfolio terminal"
    >
      {/* OUTER BEZEL */}
      <div className="relative w-full h-full max-w-7xl bg-bezel-charcoal p-4 sm:p-6 md:p-8 rounded-2xl md:rounded-bezel flex flex-col shadow-2xl">
        {/* INNER TERMINAL SCREEN */}
        <div
          className="relative flex-1 bg-screen-bg rounded-2xl md:rounded-3xl overflow-hidden screen-glow border-4 border-black/20 flex flex-col animate-flicker"
        >
          {/* SCANLINE OVERLAY */}
          <div className="absolute inset-0 scanlines z-40" aria-hidden="true" />

          {/* TERMINAL TOP BAR */}
          <header className="relative z-50 flex justify-between items-center px-4 sm:px-8 pt-4 sm:pt-6 pb-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-amber/60">
              PORTFOLIO_OS // TUI
            </span>
            <button
              type="button"
              onClick={exitTerminal}
              disabled={isTransitioning}
              aria-label="Exit terminal and return to GUI"
              className="px-4 py-2 min-h-[36px] border border-amber/40 text-amber font-mono text-[10px] uppercase tracking-widest hover:bg-amber/10 transition-colors duration-200 rounded-[0.125rem] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              [ EXIT (ESC) ]
            </button>
          </header>

          {/* MAIN TERMINAL CONTENT */}
          <main
            ref={outputRef}
            onClick={handleScreenClick}
            className="relative z-30 flex-1 px-4 sm:px-8 pb-8 overflow-y-auto terminal-text text-amber font-mono text-sm sm:text-base leading-relaxed scroll-smooth"
            aria-label="Terminal session"
          >
            <div
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              aria-label="Terminal output"
              className="space-y-1"
            >
              {outputLines.map((line, i) => (
                <TerminalLine key={i} line={line} />
              ))}
            </div>

            {/* Status announcer for non-addition events such as clear */}
            <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
              {statusMessage}
            </div>

            {/* ACCESSIBLE COMMAND PROMPT FORM — shown after boot completes */}
            {bootComplete && (
              <form
                onSubmit={handleSubmit}
                className="pt-6 sm:pt-8 flex flex-wrap sm:flex-nowrap items-center gap-x-2 gap-y-1"
              >
                <label
                  htmlFor="terminal-input"
                  className="shrink-0 select-none text-amber cursor-text"
                >
                  <span className="sr-only">Terminal command prompt </span>
                  visitor@local:~$
                </label>
                <div className="relative flex-1 min-w-[160px] flex items-center">
                  <input
                    id="terminal-input"
                    ref={inputRef}
                    type="text"
                    value={currentInput}
                    onChange={(e) => setCurrentInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    aria-describedby="terminal-hint"
                    placeholder="type 'help'..."
                    className="w-full min-h-[36px] bg-transparent border-0 p-0 text-amber placeholder:text-amber/35 caret-amber font-mono text-sm sm:text-base focus:outline-none focus-visible:ring-1 focus-visible:ring-amber/60 rounded-sm"
                    autoFocus
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    enterKeyHint="send"
                  />
                </div>
                <p id="terminal-hint" className="sr-only">
                  Type a command such as help, about, skills, projects, archive, experience, contact, status, clear, or exit and press Enter. Use Up and Down arrows for command history, or press Escape to return to the visual portfolio.
                </p>
              </form>
            )}
          </main>

          {/* CRT CURVATURE VIGNETTE */}
          <div className="absolute inset-0 crt-vignette z-40" aria-hidden="true" />
        </div>

        {/* BEZEL DECORATIVE KNOBS */}
        <div className="hidden sm:flex absolute bottom-10 right-14 gap-4 items-center" aria-hidden="true">
          <div className="w-4 h-4 rounded-full bg-[#333] shadow-inner" />
          <div className="w-4 h-4 rounded-full bg-[#333] shadow-inner" />
          <div className="w-3 h-3 rounded-full bg-amber animate-pulse-dot" style={{ boxShadow: '0 0 10px #FFB000' }} />
        </div>
      </div>
    </section>
  )
}

export default Terminal
