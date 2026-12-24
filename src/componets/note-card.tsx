import * as Dialog from '@radix-ui/react-dialog'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
interface NoteCardProps{
  note: {
    id: string
    date: Date
    content: string
  }
  onNoteDeleted: (id: string) => void
}

export function NoteCard({ note, onNoteDeleted }: NoteCardProps) {
    return (
      <Dialog.Root>
        <Dialog.Trigger className="rounded-md text-left flex flex-col bg-slate-800 p-5 gap-3 overflow-hidden relative outline-none hover:ring-2 hover:ring-slate-600 focus-visible:ring-2 focus-visible:ring-lime-400">{/* "focus-visible" so mostra o css(borda verde) com o teclado. "focus" so mostra o css(borda verde) cliquando. "ring" aplica uma borda sem prejudicar o tamanho | Quando usa "flex" é preciso do "gap" para fazer distanciamento */}
          <span className="text-sm font-medium text-slate-300">
            {formatDistanceToNow(note.date, { locale: ptBR, addSuffix: true })}
          </span>
          <p className="text-sm leading-6 text-slate-400 whitespace-pre-wrap">
            {note.content}
          </p>

          <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/60 to-black/0 pointer-events-none"/>{/* "pointer-events-none" esse elemento deixa que a div não seja clikavel "bg-gradient-to-t" esse elemento faz um gradiente de baixo para cima */}
        </Dialog.Trigger>{/* "Trigger" quando cliquar trigger faz abrie o modal */}

        <Dialog.Portal>{/* basicamente importa o modal para a raiz do body */}
          <Dialog.Overlay className="inset-0 fixed bg-black/60"/>{/* É para dar a impressão de que o modal esta por cima | "inset" aplica left right top bottom ao mesmo tempo */}
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-w-[640px] w-[calc(100%-2rem)] h-[70vh] sm:w-full sm:h-[60vh] bg-slate-700 rounded-md flex flex-col outline-none overflow-hidden">{/* Mostra o conteudo do modal */}
            <Dialog.Close className="absolute right-0 top-0 bg-slate-800 p-1.5 text-slate-400 hover:text-slate-100">
              <span aria-hidden="true" className="block text-lg leading-none">
                ×
              </span>
              <span className="sr-only">Fechar</span>
            </Dialog.Close>

            <div className="flex flex-1 flex-col gap-3 p-5 overflow-y-auto">
              <Dialog.Title className="text-sm font-medium text-slate-300">
                {formatDistanceToNow(note.date, { locale:ptBR, addSuffix: true } )} {/* "note.date" mostra a data mais proxima. "locale" é um objeto que tranfoma em português. "addSuffix" coloca o prefixo 'Há' */}
              </Dialog.Title>
              <p className="text-sm leading-6 text-slate-400 whitespace-pre-wrap">
                {note.content}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNoteDeleted(note.id)}
              className="w-full bg-slate-800 py-4 text-center text-sm text-slate-300 outline-none font-medium hover:text-red-400"
            >
              Deseja <span className="text-red-400">apagar essa nota</span>?
            </button>{/* "flex-1" ocupara todo o espaço e se outro elemento precisar de espaço ele diminui o tamanho */}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    ) 
}