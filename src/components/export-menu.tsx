import { useEffect, useRef, useState } from 'react'

export type ExportFormat = 'listagem' | 'pdf' | 'excel' | 'json'

interface ExportMenuProps {
  disabled: boolean
  isExporting: boolean
  onSelectFormat: (format: ExportFormat) => void
  variant?: 'default' | 'compact'
  label?: string
  menuAlign?: 'left' | 'right'
}

export function ExportMenu({
  disabled,
  isExporting,
  onSelectFormat,
  variant = 'default',
  label = 'Exportar',
  menuAlign = 'right',
}: ExportMenuProps) {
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
        event.stopPropagation()
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown, true)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [isOpen])

  function handleSelect(format: ExportFormat) {
    setIsOpen(false)
    onSelectFormat(format)
  }

  const triggerClassName =
    variant === 'compact'
      ? 'flex items-center gap-1 whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-800/80 outline-none hover:bg-slate-600 hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-lime-400 disabled:cursor-not-allowed disabled:opacity-40'
      : 'flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 outline-none hover:bg-slate-800 hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-lime-400 disabled:cursor-not-allowed disabled:opacity-40'

  const menuPositionClassName =
    menuAlign === 'left'
      ? 'left-0 sm:left-auto sm:right-0'
      : 'right-0'

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled || isExporting}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={triggerClassName}
      >
        {isExporting ? 'Exportando...' : label}
        <svg
          aria-hidden="true"
          className={`size-3.5 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Opções de exportação"
          className={`absolute ${menuPositionClassName} top-full z-30 mt-2 min-w-[210px] rounded-lg border border-slate-700 bg-slate-800 p-1.5 shadow-xl`}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect('listagem')}
            className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm font-medium text-slate-100 outline-none hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            <span className="flex items-center gap-2.5">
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
                <line x1="8" x2="21" y1="6" y2="6" />
                <line x1="8" x2="21" y1="12" y2="12" />
                <line x1="8" x2="21" y1="18" y2="18" />
                <line x1="3" x2="3.01" y1="6" y2="6" />
                <line x1="3" x2="3.01" y1="12" y2="12" />
                <line x1="3" x2="3.01" y1="18" y2="18" />
              </svg>
              Listagem
            </span>
            <span className="text-[11px] font-normal text-slate-400">.txt</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect('pdf')}
            className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm font-medium text-slate-100 outline-none hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            <span className="flex items-center gap-2.5">
              <svg
                aria-hidden="true"
                className="size-4 shrink-0 text-red-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" x2="8" y1="13" y2="13" />
                <line x1="16" x2="8" y1="17" y2="17" />
              </svg>
              PDF
            </span>
            <span className="text-[11px] font-normal text-slate-400">.pdf</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect('excel')}
            className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm font-medium text-slate-100 outline-none hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            <span className="flex items-center gap-2.5">
              <svg
                aria-hidden="true"
                className="size-4 shrink-0 text-emerald-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="18" x="3" y="3" rx="2" />
                <path d="M3 9h18" />
                <path d="M3 15h18" />
                <path d="M9 3v18" />
              </svg>
              Excel
            </span>
            <span className="text-[11px] font-normal text-slate-400">.xlsx</span>
          </button>

          <div className="my-1 h-px bg-slate-700" />

          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect('json')}
            className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-xs font-medium text-slate-300 outline-none hover:bg-slate-700 hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            <span>Backup para importar</span>
            <span className="text-[11px] font-normal text-slate-400">.json</span>
          </button>
        </div>
      )}
    </div>
  )
}
