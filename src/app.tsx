import { ChangeEvent, KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react'
import logo from './assets/logo-notes.png'
import { DeleteUndoToast } from './components/delete-undo-toast'
import { ExportFormat, ExportMenu } from './components/export-menu'
import { NewNoteCard, NewNoteCardHandle } from './components/new-note-card'
import { NoteCard } from './components/note-card'
import { QuickAddFab } from './components/quick-add-fab'
import { Note } from './types/note'
import {
  exportNotesAsExcel,
  exportNotesAsJson,
  exportNotesAsList,
  exportNotesAsPdf,
} from './utils/notes-export'
import {
  MAX_IMPORT_FILE_SIZE_BYTES,
  NOTES_STORAGE_KEY,
  createNoteId,
  loadNotesFromStorage,
  mergeImportedNotes,
  parseNotes,
  saveNotesToStorage,
} from './utils/notes-storage'
import { matchesNoteSearch, normalizeSearchText } from './utils/search'
import { normalizeNoteTitle } from './utils/title'

interface DeletedNoteState {
  note: Note
  index: number
}

const UNDO_TIMEOUT_MS = 6000

export function App() {
  const [notes, setNotes] = useState<Note[]>(loadNotesFromStorage)
  const [search, setSearch] = useState('')
  const [deletedHistory, setDeletedHistory] = useState<DeletedNoteState[]>([])
  const [undoResetToken, setUndoResetToken] = useState(0)
  const [undoFocusTrigger, setUndoFocusTrigger] = useState(0)
  const [storageError, setStorageError] = useState<string | null>(null)
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)
  const [isImportError, setIsImportError] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  const hasMountedRef = useRef(false)
  const notesRef = useRef<Note[]>(notes)
  const deletedHistoryRef = useRef<DeletedNoteState[]>(deletedHistory)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const newNoteCardRef = useRef<NewNoteCardHandle | null>(null)
  const feedbackTimeoutRef = useRef<number | null>(null)

  notesRef.current = notes
  deletedHistoryRef.current = deletedHistory

  const showFeedback = useCallback((message: string, isError = false) => {
    setFeedbackMessage(message)
    setIsImportError(isError)

    if (feedbackTimeoutRef.current !== null) {
      window.clearTimeout(feedbackTimeoutRef.current)
    }

    feedbackTimeoutRef.current = window.setTimeout(() => {
      setFeedbackMessage(null)
      feedbackTimeoutRef.current = null
    }, 3500)
  }, [])

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }

    const saved = saveNotesToStorage(notes)
    if (!saved) {
      setStorageError(
        'Não foi possível salvar suas notas no navegador. O armazenamento pode estar bloqueado ou cheio.',
      )
    } else {
      setStorageError(null)
    }
  }, [notes])

  useEffect(() => {
    function handleStorageSync(event: StorageEvent) {
      if (event.key !== NOTES_STORAGE_KEY && event.key !== null) {
        return
      }

      setNotes(loadNotesFromStorage())
    }

    window.addEventListener('storage', handleStorageSync)
    return () => window.removeEventListener('storage', handleStorageSync)
  }, [])

  useEffect(() => {
    return () => {
      if (feedbackTimeoutRef.current !== null) {
        window.clearTimeout(feedbackTimeoutRef.current)
      }
    }
  }, [])

  function onNoteCreated(content: string, title?: string) {
    const normalizedTitle = normalizeNoteTitle(title)
    const newNote: Note = {
      id: createNoteId(),
      ...(normalizedTitle ? { title: normalizedTitle } : {}),
      date: new Date(),
      content,
    }

    setNotes((prevNotes) => [newNote, ...prevNotes])
  }

  function onNoteUpdated(id: string, content: string, title?: string) {
    const normalizedTitle = normalizeNoteTitle(title)
    setNotes((prevNotes) =>
      prevNotes.map((note) => {
        if (note.id !== id) return note

        const rest = { ...note }
        delete rest.title
        return {
          ...rest,
          ...(normalizedTitle ? { title: normalizedTitle } : {}),
          content,
          updatedAt: new Date(),
        }
      }),
    )
    showFeedback('Nota atualizada.')
  }

  function onNoteDeleted(id: string) {
    const currentNotes = notesRef.current
    const index = currentNotes.findIndex((note) => note.id === id)
    if (index === -1) return

    const noteToDelete = currentNotes[index]
    setNotes((prevNotes) => prevNotes.filter((note) => note.id !== id))
    setDeletedHistory((prevHistory) => [
      ...prevHistory,
      { note: noteToDelete, index },
    ])
    setUndoResetToken((token) => token + 1)
    setUndoFocusTrigger((trigger) => trigger + 1)
  }

  function handleUndoLast() {
    const currentHistory = deletedHistoryRef.current
    if (currentHistory.length === 0) return

    const lastDeleted = currentHistory[currentHistory.length - 1]
    const remaining = currentHistory.slice(0, -1)

    setNotes((prevNotes) => {
      if (prevNotes.some((item) => item.id === lastDeleted.note.id)) {
        return prevNotes
      }

      const nextNotes = [...prevNotes]
      const targetIndex = Math.min(lastDeleted.index, nextNotes.length)
      nextNotes.splice(targetIndex, 0, lastDeleted.note)
      return nextNotes
    })

    setDeletedHistory(remaining)
    if (remaining.length > 0) {
      setUndoResetToken((token) => token + 1)
    } else {
      showFeedback('Nota restaurada.')
      searchInputRef.current?.focus()
    }
  }

  function handleUndoAll() {
    const currentHistory = deletedHistoryRef.current
    if (currentHistory.length === 0) return

    const toRestore = [...currentHistory].reverse()
    setNotes((prevNotes) => {
      const nextNotes = [...prevNotes]
      for (const item of toRestore) {
        if (nextNotes.some((note) => note.id === item.note.id)) {
          continue
        }
        const targetIndex = Math.min(item.index, nextNotes.length)
        nextNotes.splice(targetIndex, 0, item.note)
      }
      return nextNotes
    })

    setDeletedHistory([])
    showFeedback(
      currentHistory.length === 1
        ? 'Nota restaurada.'
        : `${currentHistory.length} notas restauradas.`,
    )
    searchInputRef.current?.focus()
  }

  const handleDismissUndo = useCallback((restoreFocus = false) => {
    setDeletedHistory([])
    if (restoreFocus) {
      searchInputRef.current?.focus()
    }
  }, [])

  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    setSearch(event.target.value)
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && search !== '') {
      setSearch('')
    }
  }

  function handleClearSearch() {
    setSearch('')
    searchInputRef.current?.focus()
  }

  async function handleExportNotes(format: ExportFormat) {
    if (notes.length === 0) {
      showFeedback('Não há notas para exportar.')
      return
    }

    setIsExporting(true)
    try {
      switch (format) {
        case 'listagem':
          exportNotesAsList(notes)
          showFeedback('Listagem exportada em TXT.')
          break
        case 'pdf':
          await exportNotesAsPdf(notes)
          showFeedback('Listagem exportada em PDF.')
          break
        case 'excel':
          await exportNotesAsExcel(notes)
          showFeedback('Listagem exportada em Excel.')
          break
        case 'json':
          exportNotesAsJson(notes)
          showFeedback('Backup exportado em JSON.')
          break
      }
    } catch {
      showFeedback('Não foi possível exportar as notas. Tente novamente.', true)
    } finally {
      setIsExporting(false)
    }
  }

  function handleImportClick() {
    fileInputRef.current?.click()
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!file.name.toLocaleLowerCase('pt-BR').endsWith('.json')) {
      showFeedback('Selecione apenas arquivos de backup com extensão .json.', true)
      return
    }

    if (file.size > MAX_IMPORT_FILE_SIZE_BYTES) {
      showFeedback('Arquivo muito grande. O limite para importação é 2 MB.', true)
      return
    }

    try {
      const raw = await file.text()
      const imported = parseNotes(raw)

      if (imported.length === 0) {
        showFeedback('Nenhuma nota válida encontrada no arquivo.', true)
        return
      }

      const { notes: mergedNotes, addedCount, limitReached } =
        mergeImportedNotes(notesRef.current, imported)

      setNotes(mergedNotes)
      if (addedCount === 0 && limitReached) {
        showFeedback('Limite máximo de notas atingido. Apague algumas antes de importar.', true)
      } else if (addedCount === 0) {
        showFeedback('Todas as notas do arquivo já estavam salvas.')
      } else if (limitReached) {
        showFeedback(
          `${addedCount} nota(s) importada(s). Algumas ficaram de fora por atingir o limite máximo.`,
        )
      } else {
        showFeedback(
          addedCount === 1
            ? '1 nota importada.'
            : `${addedCount} notas importadas.`,
        )
      }
    } catch {
      showFeedback('Arquivo inválido. Selecione um backup JSON válido.', true)
    }
  }

  const normalizedSearch = normalizeSearchText(search)
  const filteredNotes =
    normalizedSearch !== ''
      ? notes.filter((note) => matchesNoteSearch(note, normalizedSearch))
      : notes

  return (
    <div className="mx-auto max-w-6xl my-6 space-y-6 px-4 pb-20 sm:my-12 sm:px-5 sm:pb-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <img src={logo} alt="notes" className="h-7 w-auto sm:h-8" />
          <h1 className="sr-only">Notes</h1>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
            aria-label="Selecionar arquivo de backup JSON"
          />

          <button
            type="button"
            onClick={handleImportClick}
            className="rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 outline-none hover:bg-slate-800 hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            Importar
          </button>

          <ExportMenu
            disabled={notes.length === 0}
            isExporting={isExporting}
            onSelectFormat={handleExportNotes}
          />
        </div>
      </header>

      <main className="space-y-6">
        <form
          className="w-full flex items-center gap-3"
          onSubmit={(event) => event.preventDefault()}
        >
          <input
            ref={searchInputRef}
            type="text"
            value={search}
            placeholder="Busque em suas notas..."
            aria-label="Busque em suas notas"
            className="w-full bg-transparent text-2xl font-semibold tracking-tight outline-none placeholder:text-slate-500 sm:text-3xl"
            onChange={handleSearch}
            onKeyDown={handleSearchKeyDown}
          />

          {search !== '' && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="shrink-0 rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-400 outline-none hover:bg-slate-800 hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-lime-400"
              aria-label="Limpar busca"
            >
              Limpar
            </button>
          )}
        </form>

        <div className="h-px bg-slate-700" />

        {storageError && (
          <div
            role="alert"
            className="rounded-md border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200 flex items-start justify-between gap-4"
          >
            <p>{storageError}</p>
            <button
              type="button"
              onClick={() => handleExportNotes('json')}
              className="shrink-0 rounded px-2 py-1 text-xs font-semibold text-red-100 underline outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-red-300"
            >
              Exportar backup
            </button>
          </div>
        )}

        {feedbackMessage && (
          <p
            role="status"
            aria-live="polite"
            className={`rounded-md border px-4 py-2.5 text-sm ${
              isImportError
                ? 'border-red-400/40 bg-red-500/10 text-red-200'
                : 'border-lime-400/30 bg-lime-400/10 text-lime-200'
            }`}
          >
            {feedbackMessage}
          </p>
        )}

        {normalizedSearch !== '' && filteredNotes.length > 0 && (
          <p className="text-xs text-slate-400">
            {filteredNotes.length === 1
              ? '1 nota encontrada.'
              : `${filteredNotes.length} notas encontradas.`}
          </p>
        )}

        {filteredNotes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[200px] sm:gap-6 sm:auto-rows-[250px]">
            {filteredNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onNoteUpdated={onNoteUpdated}
                onNoteDeleted={onNoteDeleted}
              />
            ))}
          </div>
        )}

        {notes.length === 0 && (
          <p className="text-sm text-slate-400">
            Você ainda não tem notas salvas. Clique no botão + para criar sua primeira nota por áudio ou texto.
          </p>
        )}

        {notes.length > 0 &&
          normalizedSearch !== '' &&
          filteredNotes.length === 0 && (
            <div className="rounded-md border border-slate-700/80 bg-slate-800/50 p-5 text-sm text-slate-300 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p>
                Nenhuma nota encontrada para{' '}
                <span className="font-semibold text-slate-100">
                  “{search.trim()}”
                </span>
                .
              </p>
              <button
                type="button"
                onClick={handleClearSearch}
                className="self-start rounded-md bg-slate-700 px-3 py-1.5 font-medium text-slate-100 outline-none hover:bg-slate-600 focus-visible:ring-2 focus-visible:ring-lime-400 sm:self-auto"
              >
                Limpar busca
              </button>
            </div>
          )}
      </main>

      <NewNoteCard ref={newNoteCardRef} onNoteCreated={onNoteCreated} />

      <QuickAddFab
        onSelectText={() => newNoteCardRef.current?.openTextEditor()}
        onSelectAudio={() => newNoteCardRef.current?.openAudioRecorder()}
        shiftAboveToast={deletedHistory.length > 0}
      />

      {deletedHistory.length > 0 && (
        <DeleteUndoToast
          deletedCount={deletedHistory.length}
          resetToken={undoResetToken}
          durationMs={UNDO_TIMEOUT_MS}
          focusTrigger={undoFocusTrigger}
          onUndoLast={handleUndoLast}
          onUndoAll={handleUndoAll}
          onDismiss={handleDismissUndo}
        />
      )}
    </div>
  )
}
