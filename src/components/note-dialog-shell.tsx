import * as Dialog from '@radix-ui/react-dialog'
import { CSSProperties, ReactNode, useEffect, useState } from 'react'

interface NoteDialogShellProps {
  children: ReactNode
}

function useMobileViewportStyle(): CSSProperties | undefined {
  const [style, setStyle] = useState<CSSProperties | undefined>(undefined)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return

    function updateViewportStyle() {
      const vv = window.visualViewport
      if (!vv || window.innerWidth >= 640) {
        setStyle(undefined)
        return
      }

      setStyle({
        top: `${vv.offsetTop}px`,
        height: `${vv.height}px`,
      })
    }

    updateViewportStyle()
    viewport.addEventListener('resize', updateViewportStyle)
    viewport.addEventListener('scroll', updateViewportStyle)
    window.addEventListener('resize', updateViewportStyle)

    return () => {
      viewport.removeEventListener('resize', updateViewportStyle)
      viewport.removeEventListener('scroll', updateViewportStyle)
      window.removeEventListener('resize', updateViewportStyle)
    }
  }, [])

  return style
}

export function NoteDialogShell({ children }: NoteDialogShellProps) {
  const mobileViewportStyle = useMobileViewportStyle()

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="inset-0 fixed z-40 bg-black/60" />
      <Dialog.Content
        style={mobileViewportStyle}
        className="fixed left-0 top-0 z-50 h-[100dvh] w-full translate-x-0 translate-y-0 rounded-none bg-slate-700 flex flex-col outline-none overflow-hidden shadow-2xl sm:left-1/2 sm:top-1/2 sm:h-[60vh] sm:w-full sm:max-w-[640px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-md"
      >
        <Dialog.Close className="absolute right-0 top-0 z-10 flex h-[52px] w-11 items-center justify-center bg-slate-800 text-slate-400 outline-none hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lime-400">
          <span aria-hidden="true" className="block text-lg leading-none">
            ×
          </span>
          <span className="sr-only">Fechar</span>
        </Dialog.Close>

        {children}
      </Dialog.Content>
    </Dialog.Portal>
  )
}
