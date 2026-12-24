import { useEffect, useRef, useState } from 'react'

interface QuickAddFabProps {
  onSelectText: () => void
  onSelectAudio: () => void
  shiftAboveToast: boolean
}

export function QuickAddFab({
  onSelectText,
  onSelectAudio,
  shiftAboveToast,
}: QuickAddFabProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  function handleSelectText() {
    setIsOpen(false)
    onSelectText()
  }

  function handleSelectAudio() {
    setIsOpen(false)
    onSelectAudio()
  }

  return (
    <div
      ref={containerRef}
      className={`fixed right-4 z-30 flex flex-col items-end gap-3 transition-[bottom] duration-200 sm:bottom-6 sm:right-6 ${
        shiftAboveToast ? 'bottom-20' : 'bottom-4'
      }`}
    >
      {isOpen && (
        <div
          role="menu"
          aria-label="Opções para nova nota"
          className="flex flex-col gap-1.5 rounded-lg border border-slate-700 bg-slate-800 p-2 shadow-xl min-w-[180px]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleSelectText}
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium text-slate-100 outline-none transition-colors hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            <svg
              aria-hidden="true"
              className="size-4 shrink-0 text-lime-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
            Digitar texto
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleSelectAudio}
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium text-slate-100 outline-none transition-colors hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            <svg
              aria-hidden="true"
              className="size-4 shrink-0 text-lime-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" x2="12" y1="19" y2="22" />
            </svg>
            Gravar áudio
          </button>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Fechar opções de nova nota' : 'Adicionar nova nota'}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="flex size-14 items-center justify-center rounded-full bg-lime-400 text-lime-950 shadow-lg shadow-black/40 outline-none transition-all hover:bg-lime-500 active:scale-95 focus-visible:ring-2 focus-visible:ring-lime-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
      >
        <svg
          aria-hidden="true"
          className={`size-6 transition-transform duration-150 ${
            isOpen ? 'rotate-45' : ''
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      </button>
    </div>
  )
}
