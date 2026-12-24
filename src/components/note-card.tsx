import * as Dialog from '@radix-ui/react-dialog'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Note } from '../types/note'

interface NoteCardProps {
  note: Note
  onNoteDeleted: (id: string) => void
}

export function NoteCard({ note, onNoteDeleted }: NoteCardProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="rounded-md text-left flex flex-col bg-slate-800 p-5 gap-3 overflow-hidden relative outline-none hover:ring-2 hover:ring-slate-600 focus-visible:ring-2 focus-visible:ring-lime-400">
        <span className="text-sm font-medium text-slate-300">
          {formatDistanceToNow(note.date, { locale: ptBR, addSuffix: true })}
        </span>
        <p className="text-sm leading-6 text-slate-400 whitespace-pre-wrap">
          {note.content}
        </p>

        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/60 to-black/0 pointer-events-none" />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="inset-0 fixed bg-black/60" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-w-[640px] w-[calc(100%-2rem)] h-[70vh] sm:w-full sm:h-[60vh] bg-slate-700 rounded-md flex flex-col outline-none overflow-hidden">
          <Dialog.Close className="absolute right-0 top-0 bg-slate-800 p-2.5 text-slate-400 outline-none hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lime-400">
            <span aria-hidden="true" className="block text-lg leading-none">
              ×
            </span>
            <span className="sr-only">Fechar</span>
          </Dialog.Close>

          <div className="flex flex-1 flex-col gap-3 p-5 overflow-y-auto">
            <Dialog.Title className="text-sm font-medium text-slate-300 pr-8">
              {formatDistanceToNow(note.date, { locale: ptBR, addSuffix: true })}
            </Dialog.Title>
            <Dialog.Description asChild>
              <p className="text-sm leading-6 text-slate-300 whitespace-pre-wrap">
                {note.content}
              </p>
            </Dialog.Description>
          </div>

          <button
            type="button"
            onClick={() => onNoteDeleted(note.id)}
            className="group w-full bg-slate-800 py-4 text-center text-sm text-slate-300 outline-none font-medium transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-400"
          >
            Deseja{' '}
            <span className="text-red-400 group-hover:underline">
              apagar essa nota
            </span>
            ?
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
