import { useEffect, useRef, useState } from 'react'

interface DeleteUndoToastProps {
  deletedCount: number
  resetToken: number
  durationMs: number
  focusTrigger: number
  onUndoLast: () => void
  onUndoAll: () => void
  onDismiss: (restoreFocus?: boolean) => void
}

export function DeleteUndoToast({
  deletedCount,
  resetToken,
  durationMs,
  focusTrigger,
  onUndoLast,
  onUndoAll,
  onDismiss,
}: DeleteUndoToastProps) {
  const [isPaused, setIsPaused] = useState(false)
  const undoButtonRef = useRef<HTMLButtonElement | null>(null)
  const timeoutRef = useRef<number | null>(null)
  const startedAtRef = useRef<number>(Date.now())
  const remainingMsRef = useRef<number>(durationMs)

  function clearTimer() {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  useEffect(() => {
    remainingMsRef.current = durationMs
    setIsPaused(false)
  }, [resetToken, durationMs])

  useEffect(() => {
    if (isPaused) {
      clearTimer()
      return
    }

    startedAtRef.current = Date.now()
    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null
      onDismiss(false)
    }, remainingMsRef.current)

    return clearTimer
  }, [isPaused, resetToken, onDismiss])

  useEffect(() => {
    if (focusTrigger === 0) return

    const rafId = window.requestAnimationFrame(() => {
      undoButtonRef.current?.focus()
    })

    return () => window.cancelAnimationFrame(rafId)
  }, [focusTrigger])

  function handlePause() {
    if (isPaused) return
    const elapsed = Date.now() - startedAtRef.current
    remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed)
    setIsPaused(true)
  }

  function handleResume() {
    if (!isPaused) return
    if (remainingMsRef.current <= 0) {
      onDismiss(false)
      return
    }
    setIsPaused(false)
  }

  function handleFocusCapture(event: React.FocusEvent<HTMLDivElement>) {
    try {
      if (event.target.matches(':focus-visible')) {
        handlePause()
      }
    } catch {
      handlePause()
    }
  }

  const label =
    deletedCount === 1
      ? 'Nota apagada.'
      : `${deletedCount} notas apagadas.`

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={handlePause}
      onMouseLeave={handleResume}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          handleResume()
        }
      }}
      className="fixed bottom-4 left-4 right-4 z-50 overflow-hidden rounded-md border border-slate-700 bg-slate-800 text-sm text-slate-100 shadow-lg sm:bottom-6 sm:left-auto sm:right-24 sm:w-auto sm:min-w-[300px]"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <span>{label}</span>

        <div className="flex items-center gap-1.5">
          <button
            ref={undoButtonRef}
            type="button"
            onClick={onUndoLast}
            className="rounded px-2 py-1 font-semibold text-lime-400 outline-none hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            Desfazer
          </button>

          {deletedCount > 1 && (
            <button
              type="button"
              onClick={onUndoAll}
              className="rounded px-2 py-1 text-xs font-medium text-slate-300 outline-none hover:bg-slate-700 hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-lime-400"
            >
              Todas
            </button>
          )}

          <button
            type="button"
            onClick={() => onDismiss(true)}
            aria-label="Fechar aviso"
            className="rounded px-1.5 py-1 text-slate-400 outline-none hover:bg-slate-700 hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            ×
          </button>
        </div>
      </div>

      <div
        key={resetToken}
        aria-hidden="true"
        className="h-0.5 w-full bg-lime-400/80 animate-undo-countdown"
        style={{
          animationDuration: `${durationMs}ms`,
          animationPlayState: isPaused ? 'paused' : 'running',
        }}
      />
    </div>
  )
}
