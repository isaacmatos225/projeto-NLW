import { ChangeEvent, useEffect, useRef, useState } from 'react'
import logo from './assets/logo-nlw-expert.svg'
import { NewNoteCard } from './components/new-note-card'
import { NoteCard } from './components/note-card'
import { Note } from './types/note'

interface DeletedNoteState {
  note: Note
  index: number
}

function loadNotesFromStorage(): Note[] {
  try {
    const notesOnStorage = localStorage.getItem('notes')

    if (!notesOnStorage) {
      return []
    }

    const parsed: unknown = JSON.parse(notesOnStorage)

    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed
      .filter(
        (note): note is { id: string; date: string | number; content: string } => {
          if (typeof note !== 'object' || note === null) {
            return false
          }

          const candidate = note as Record<string, unknown>

          return (
            typeof candidate.id === 'string' &&
            typeof candidate.content === 'string' &&
            (typeof candidate.date === 'string' ||
              typeof candidate.date === 'number') &&
            !Number.isNaN(new Date(candidate.date).getTime())
          )
        },
      )
      .map((note) => ({
        id: note.id,
        content: note.content,
        date: new Date(note.date),
      }))
  } catch {
    return []
  }
}

export function App() {
  const [notes, setNotes] = useState<Note[]>(loadNotesFromStorage)
  const [search, setSearch] = useState('')
  const [deletedNote, setDeletedNote] = useState<DeletedNoteState | null>(null)
  const undoTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem('notes', JSON.stringify(notes))
    } catch {
      // Ignora erro caso o navegador bloqueie ou lote o localStorage.
    }
  }, [notes])

  useEffect(() => {
    return () => {
      if (undoTimeoutRef.current !== null) {
        window.clearTimeout(undoTimeoutRef.current)
      }
    }
  }, [])

  function clearUndoTimer() {
    if (undoTimeoutRef.current !== null) {
      window.clearTimeout(undoTimeoutRef.current)
      undoTimeoutRef.current = null
    }
  }

  function onNoteCreated(content: string) {
    const newNote: Note = {
      id: crypto.randomUUID(),
      date: new Date(),
      content,
    }

    setNotes((prevNotes) => [newNote, ...prevNotes])
  }

  function onNoteDeleted(id: string) {
    const index = notes.findIndex((note) => note.id === id)
    if (index === -1) return

    const noteToDelete = notes[index]
    setNotes((prevNotes) => prevNotes.filter((note) => note.id !== id))

    clearUndoTimer()
    setDeletedNote({ note: noteToDelete, index })

    undoTimeoutRef.current = window.setTimeout(() => {
      setDeletedNote(null)
      undoTimeoutRef.current = null
    }, 5000)
  }

  function handleUndoDelete() {
    if (!deletedNote) return

    clearUndoTimer()
    const { note, index } = deletedNote

    setNotes((prevNotes) => {
      if (prevNotes.some((item) => item.id === note.id)) {
        return prevNotes
      }

      const nextNotes = [...prevNotes]
      const targetIndex = Math.min(index, nextNotes.length)
      nextNotes.splice(targetIndex, 0, note)
      return nextNotes
    })

    setDeletedNote(null)
  }

  function handleDismissToast() {
    clearUndoTimer()
    setDeletedNote(null)
  }

  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    setSearch(event.target.value)
  }

  function handleClearSearch() {
    setSearch('')
  }

  const normalizedSearch = search.trim().toLocaleLowerCase()
  const filteredNotes =
    normalizedSearch !== ''
      ? notes.filter((note) =>
          note.content.toLocaleLowerCase().includes(normalizedSearch),
        )
      : notes

  return (
    <div className="mx-auto max-w-6xl my-6 space-y-6 px-4 pb-20 sm:my-12 sm:px-5 sm:pb-12">
      <img src={logo} alt="NLW Expert" />

      <form
        className="w-full flex items-center gap-3"
        onSubmit={(event) => event.preventDefault()}
      >
        <input
          type="text"
          value={search}
          placeholder="Busque em suas notas..."
          aria-label="Busque em suas notas"
          className="w-full bg-transparent text-2xl font-semibold tracking-tight outline-none placeholder:text-slate-500 sm:text-3xl"
          onChange={handleSearch}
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[200px] sm:gap-6 sm:auto-rows-[250px]">
        <NewNoteCard onNoteCreated={onNoteCreated} />

        {filteredNotes.map((note) => (
          <NoteCard key={note.id} note={note} onNoteDeleted={onNoteDeleted} />
        ))}
      </div>

      {notes.length === 0 && (
        <p className="text-sm text-slate-400">
          Você ainda não tem notas salvas. Clique no card acima para criar sua primeira nota por áudio ou texto.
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

      {deletedNote && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 z-50 flex items-center justify-between gap-4 rounded-md border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-slate-100 shadow-lg sm:bottom-6 sm:left-auto sm:right-6 sm:w-auto sm:min-w-[280px]"
        >
          <span>Nota apagada.</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndoDelete}
              className="rounded px-2 py-1 font-semibold text-lime-400 outline-none hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-lime-400"
            >
              Desfazer
            </button>
            <button
              type="button"
              onClick={handleDismissToast}
              aria-label="Fechar aviso"
              className="rounded px-1.5 py-1 text-slate-400 outline-none hover:bg-slate-700 hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-lime-400"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
