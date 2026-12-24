import * as Dialog from '@radix-ui/react-dialog'
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Note } from '../types/note'
import { formatFullDate, formatRelativeDate } from '../utils/date'
import { NoteDialogShell } from './note-dialog-shell'

interface NoteCardProps {
  note: Note
  onNoteUpdated: (id: string, content: string) => void
  onNoteDeleted: (id: string) => void
}

export function NoteCard({ note, onNoteUpdated, onNoteDeleted }: NoteCardProps) {
  const [open, setOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [draftContent, setDraftContent] = useState(note.content)
  const [copied, setCopied] = useState(false)
  const copyTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    setDraftContent(note.content)
  }, [note.content])

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current)
      }
    }
  }, [])

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen)
    if (!isOpen) {
      setIsEditing(false)
      setDraftContent(note.content)
      setCopied(false)
    }
  }

  function handleStartEditing() {
    setDraftContent(note.content)
    setIsEditing(true)
  }

  function handleCancelEditing() {
    setDraftContent(note.content)
    setIsEditing(false)
  }

  function handleSaveEdit(event?: FormEvent) {
    event?.preventDefault()
    const trimmed = draftContent.trim()
    if (trimmed === '') return

    if (trimmed !== note.content) {
      onNoteUpdated(note.id, trimmed)
    }

    setIsEditing(false)
  }

  function handleTextareaKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      handleSaveEdit()
    } else if (event.key === 'Escape') {
      event.stopPropagation()
      handleCancelEditing()
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(note.content)
      setCopied(true)
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current)
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopied(false)
        copyTimeoutRef.current = null
      }, 2000)
    } catch {
      setCopied(false)
    }
  }

  const relativeDate = formatRelativeDate(note.date)
  const fullDate = formatFullDate(note.date)
  const fullUpdatedDate = note.updatedAt ? formatFullDate(note.updatedAt) : null

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger className="rounded-md text-left flex flex-col bg-slate-800 p-5 gap-3 overflow-hidden relative outline-none hover:ring-2 hover:ring-slate-600 focus-visible:ring-2 focus-visible:ring-lime-400">
        <div className="flex items-center justify-between gap-2 w-full">
          <span
            className="text-sm font-medium text-slate-300"
            title={fullUpdatedDate ? `Criada em ${fullDate} • Editada em ${fullUpdatedDate}` : fullDate}
          >
            {relativeDate}
          </span>
          {note.updatedAt && (
            <span className="text-[11px] font-medium text-slate-500">
              editada
            </span>
          )}
        </div>
        <p className="text-sm leading-6 text-slate-400 whitespace-pre-wrap break-words">
          {note.content}
        </p>

        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/60 to-black/0 pointer-events-none" />
      </Dialog.Trigger>

      <NoteDialogShell>
        {isEditing ? (
          <form onSubmit={handleSaveEdit} className="flex flex-1 flex-col min-h-0">
            <div className="flex flex-1 flex-col gap-3 p-5 overflow-y-auto">
              <Dialog.Title className="text-sm font-medium text-slate-300 pr-10">
                Editar nota
              </Dialog.Title>
              <Dialog.Description className="sr-only">
                Edite o conteúdo da nota e salve as alterações.
              </Dialog.Description>
              <textarea
                autoFocus
                value={draftContent}
                onChange={(event) => setDraftContent(event.target.value)}
                onKeyDown={handleTextareaKeyDown}
                className="text-sm leading-6 text-slate-200 placeholder:text-slate-400 bg-transparent resize-none flex-1 outline-none"
                placeholder="Escreva sua nota aqui..."
              />
            </div>

            <div className="grid grid-cols-2 border-t border-slate-600">
              <button
                type="button"
                onClick={handleCancelEditing}
                className="bg-slate-800 py-4 text-center text-sm text-slate-300 outline-none font-medium hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lime-400"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={draftContent.trim() === ''}
                className="bg-lime-400 py-4 text-center text-sm text-lime-950 outline-none font-medium hover:bg-lime-500 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lime-950 disabled:bg-slate-800 disabled:text-slate-500"
              >
                Salvar alterações
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex flex-1 flex-col gap-3 p-5 overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 pr-10">
                <div>
                  <Dialog.Title className="text-sm font-medium text-slate-300">
                    {relativeDate}
                  </Dialog.Title>
                  <p className="text-xs text-slate-400">
                    {fullDate}
                    {fullUpdatedDate ? ` • Editada em ${fullUpdatedDate}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="rounded px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-800/80 outline-none hover:bg-slate-600 hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-lime-400"
                  >
                    {copied ? 'Copiado!' : 'Copiar'}
                  </button>
                  <button
                    type="button"
                    onClick={handleStartEditing}
                    className="rounded px-2.5 py-1 text-xs font-medium text-lime-400 bg-slate-800/80 outline-none hover:bg-slate-600 focus-visible:ring-2 focus-visible:ring-lime-400"
                  >
                    Editar
                  </button>
                </div>
              </div>

              <Dialog.Description asChild>
                <p className="text-sm leading-6 text-slate-300 whitespace-pre-wrap break-words">
                  {note.content}
                </p>
              </Dialog.Description>
            </div>

            <button
              type="button"
              onClick={() => onNoteDeleted(note.id)}
              className="group w-full bg-slate-800 py-4 text-center text-sm text-slate-300 outline-none font-medium transition-colors hover:bg-slate-900/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-400"
            >
              Deseja{' '}
              <span className="text-red-400 group-hover:underline">
                apagar essa nota
              </span>
              ?
            </button>
          </>
        )}
      </NoteDialogShell>
    </Dialog.Root>
  )
}
