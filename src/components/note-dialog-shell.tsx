import * as Dialog from '@radix-ui/react-dialog'
import { ReactNode } from 'react'

interface NoteDialogShellProps {
  children: ReactNode
}

export function NoteDialogShell({ children }: NoteDialogShellProps) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="inset-0 fixed z-40 bg-black/60" />
      <Dialog.Content className="fixed left-1/2 top-4 z-50 -translate-x-1/2 max-w-[640px] w-[calc(100%-2rem)] h-[calc(100dvh-2rem)] max-h-[600px] sm:top-1/2 sm:-translate-y-1/2 sm:w-full sm:h-[60vh] sm:max-h-none bg-slate-700 rounded-md flex flex-col outline-none overflow-hidden shadow-2xl">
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
