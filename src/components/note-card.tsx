import * as Dialog from '@radix-ui/react-dialog'
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Note } from '../types/note'
import { formatFullDate, formatRelativeDate, formatShortDate } from '../utils/date'
import {
  buildSingleNoteFilename,
  exportNotesAsExcel,
  exportNotesAsJson,
  exportNotesAsList,
  exportNotesAsPdf,
} from '../utils/notes-export'
import { MAX_CONTENT_LENGTH, MAX_TITLE_LENGTH } from '../utils/notes-storage'
import { capitalizeFirstLetter, normalizeNoteTitle } from '../utils/title'
import { ExportFormat, ExportMenu } from './export-menu'
import { NoteDialogShell } from './note-dialog-shell'

interface NoteCardProps {
  note: Note
  onNoteUpdated: (id: string, content: string, title?: string) => void
  onNoteDeleted: (id: string) => void
}

export function NoteCard({ note, onNoteUpdated, onNoteDeleted }: NoteCardProps) {
  const [open, setOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [draftTitle, setDraftTitle] = useState(note.title ?? '')
  const [draftContent, setDraftContent] = useState(note.content)
  const [copied, setCopied] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [exported, setExported] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)
  const copyTimeoutRef = useRef<number | null>(null)
  const exportTimeoutRef = useRef<number | null>(null)
  const editTextareaRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    setDraftTitle(note.title ?? '')
    setDraftContent(note.content)
  }, [note.title, note.content])

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current)
      }
      if (exportTimeoutRef.current !== null) {
        window.clearTimeout(exportTimeoutRef.current)
      }
    }
  }, [])

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen)
    if (!isOpen) {
      setIsEditing(false)
      setDraftTitle(note.title ?? '')
      setDraftContent(note.content)
      setCopied(false)
      setExported(false)
      setExportError(null)
    }
  }

  function handleStartEditing() {
    setDraftTitle(note.title ?? '')
    setDraftContent(note.content)
    setExportError(null)
    setIsEditing(true)
  }

  function handleCancelEditing() {
    setDraftTitle(note.title ?? '')
    setDraftContent(note.content)
    setIsEditing(false)
  }

  function handleSaveEdit(event?: FormEvent) {
    event?.preventDefault()
    const trimmedContent = draftContent.trim()
    if (trimmedContent === '') return

    const normalizedTitle = normalizeNoteTitle(draftTitle)
    const previousTitle = normalizeNoteTitle(note.title)

    if (trimmedContent !== note.content || normalizedTitle !== previousTitle) {
      onNoteUpdated(note.id, trimmedContent, normalizedTitle)
    }

    setIsEditing(false)
  }

  function handleTitleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      handleSaveEdit()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      editTextareaRef.current?.focus()
    } else if (event.key === 'Escape') {
      event.stopPropagation()
      handleCancelEditing()
    }
  }

  function handleTextareaKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      handleSaveEdit()
    } else if (event.key === 'Escape') {
      event.stopPropagation()
      handleCancelEditing()
    }
  }

  const normalizedTitle = normalizeNoteTitle(note.title)

  async function handleCopy() {
    const textToCopy = normalizedTitle
      ? `${normalizedTitle}\n\n${note.content}`
      : note.content

    try {
      await navigator.clipboard.writeText(textToCopy)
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

  async function handleExportNote(format: ExportFormat) {
    setIsExporting(true)
    setExportError(null)
    const baseFilename = buildSingleNoteFilename(note)

    try {
      switch (format) {
        case 'listagem':
          exportNotesAsList([note], baseFilename)
          break
        case 'pdf':
          await exportNotesAsPdf([note], baseFilename)
          break
        case 'excel':
          await exportNotesAsExcel([note], baseFilename)
          break
        case 'json':
          exportNotesAsJson([note], baseFilename)
          break
      }

      setExported(true)
      if (exportTimeoutRef.current !== null) {
        window.clearTimeout(exportTimeoutRef.current)
      }
      exportTimeoutRef.current = window.setTimeout(() => {
        setExported(false)
        exportTimeoutRef.current = null
      }, 2000)
    } catch {
      setExportError('Não foi possível exportar esta nota. Tente novamente.')
    } finally {
      setIsExporting(false)
    }
  }

  const relativeDate = formatRelativeDate(note.date)
  const shortDate = formatShortDate(note.date)
  const fullDate = formatFullDate(note.date)
  const displayTitle = normalizedTitle || 'Sem título'

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger className="rounded-md text-left flex flex-col bg-slate-800 p-5 gap-2 overflow-hidden relative outline-none hover:ring-2 hover:ring-slate-600 focus-visible:ring-2 focus-visible:ring-lime-400">
        <div
          className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.825rem] font-medium text-slate-400 w-full"
          title={`Criada em ${fullDate}`}
        >
          <span>{relativeDate}</span>
          <span aria-hidden="true" className="text-slate-600">
            •
          </span>
          <span>{shortDate}</span>
        </div>

        <span
          className={`shrink-0 block truncate text-[1.1rem] font-semibold leading-snug w-full ${
            normalizedTitle ? 'text-slate-100' : 'text-slate-400/80 italic font-medium'
          }`}
        >
          {displayTitle}
        </span>

        <p className="flex-1 min-h-0 overflow-hidden text-[0.9625rem] leading-[1.65rem] text-slate-400 whitespace-pre-wrap break-words w-full">
          {note.content}
        </p>

        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/60 to-black/0 pointer-events-none" />
      </Dialog.Trigger>

      <NoteDialogShell>
        {isEditing ? (
          <form
            onSubmit={handleSaveEdit}
            className="flex flex-1 flex-col min-h-0 overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-600/70 px-5 py-3 pr-14 shrink-0">
              <Dialog.Title className="text-sm font-medium text-slate-300 truncate">
                Editar nota
              </Dialog.Title>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCancelEditing}
                  className="rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-300 outline-none hover:bg-slate-600/60 hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-lime-400"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={draftContent.trim() === ''}
                  className="rounded-md bg-lime-400 px-3 py-1.5 text-xs font-semibold text-lime-950 outline-none hover:bg-lime-500 focus-visible:ring-2 focus-visible:ring-lime-200 disabled:bg-slate-800 disabled:text-slate-500"
                >
                  Salvar
                </button>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-5 min-h-0 overflow-hidden">
              <Dialog.Description className="sr-only">
                Edite o título e o conteúdo da nota e salve as alterações.
              </Dialog.Description>

              <input
                type="text"
                autoCapitalize="sentences"
                value={draftTitle}
                onChange={(event) => setDraftTitle(event.target.value)}
                onBlur={() => setDraftTitle((prev) => capitalizeFirstLetter(prev))}
                onKeyDown={handleTitleKeyDown}
                placeholder="Título (opcional)"
                aria-label="Título da nota"
                maxLength={MAX_TITLE_LENGTH}
                className="shrink-0 w-full border-b border-slate-600/80 bg-transparent pb-2 text-base font-semibold text-slate-100 placeholder:text-slate-400 outline-none focus:border-lime-400"
              />

              <textarea
                ref={editTextareaRef}
                autoFocus
                value={draftContent}
                onChange={(event) => setDraftContent(event.target.value)}
                onKeyDown={handleTextareaKeyDown}
                maxLength={MAX_CONTENT_LENGTH}
                className="flex-1 min-h-0 overflow-y-auto text-base sm:text-sm leading-6 text-slate-200 placeholder:text-slate-400 bg-transparent resize-none outline-none"
                placeholder="Escreva sua nota aqui..."
              />
            </div>
          </form>
        ) : (
          <>
            <div className="flex flex-1 flex-col gap-4 p-5 overflow-y-auto">
              <div className="flex flex-col gap-3 border-b border-slate-600/60 pb-3.5 sm:flex-row sm:items-start sm:justify-between sm:pr-12">
                <div className="min-w-0 flex-1 space-y-1 pr-12 sm:pr-0">
                  <Dialog.Title
                    className={`text-lg font-semibold leading-snug break-words ${
                      normalizedTitle ? 'text-slate-100' : 'text-slate-300 italic font-medium'
                    }`}
                  >
                    {displayTitle}
                  </Dialog.Title>
                  <p className="text-xs text-slate-400">
                    {relativeDate} • {shortDate}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-800/80 outline-none hover:bg-slate-600 hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-lime-400"
                  >
                    {copied ? 'Copiado!' : 'Copiar'}
                  </button>
                  <ExportMenu
                    disabled={false}
                    isExporting={isExporting}
                    onSelectFormat={handleExportNote}
                    variant="compact"
                    label={exported ? 'Exportado!' : 'Exportar'}
                    menuAlign="left"
                  />
                  <button
                    type="button"
                    onClick={handleStartEditing}
                    className="whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium text-lime-400 bg-slate-800/80 outline-none hover:bg-slate-600 focus-visible:ring-2 focus-visible:ring-lime-400"
                  >
                    Editar
                  </button>
                </div>
              </div>

              {exportError && (
                <p
                  role="alert"
                  className="shrink-0 rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-xs leading-5 text-red-200"
                >
                  {exportError}
                </p>
              )}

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
