import { useState } from 'react'
import logo from './assets/Logo-nlw-espert.svg'
import { NewNoteCard } from './componets/new-note-card'
import { NoteCard } from './componets/note-card'

interface Note {
  id: string
  date: Date
  content: string
}
export function App() {
  // As notas ficam em estado e são salvas no localStorage:
  // ao abrir o app, lê as que já estavam guardadas no navegador.
  const [notes, setNotes] = useState<Note[]>(() => {
    const notesOnStorage = localStorage.getItem('notes')

    if (!notesOnStorage) {
      return []
    }

    try {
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
  })

  const [search, setSearch] = useState('')

  function onNoteCreated(content: string) {
    const newNote = {
      id: crypto.randomUUID(),
      date: new Date(),
      content,
    }

    // A nota nova entra no começo da lista e a lista é salva
    // no localStorage para não sumir ao recarregar a página.
    const notesArray = [newNote, ...notes]

    setNotes(notesArray)

    localStorage.setItem('notes', JSON.stringify(notesArray))
  }

  function onNoteDeleted(id: string) {
    // Filtra a lista mantendo só as notas com id diferente
    // do que foi apagado, e salva a lista nova no localStorage.
    const notesArray = notes.filter((note) => note.id !== id)

    setNotes(notesArray)

    localStorage.setItem('notes', JSON.stringify(notesArray))
  }

  function handleSearch(event: React.ChangeEvent<HTMLInputElement>) {
    setSearch(event.target.value)
  }

  // Se tiver texto na busca, mostra só as notas que contêm esse texto.
  const filteredNotes =
    search !== ''
      ? notes.filter((note) =>
          note.content.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
        )
      : notes

  return (
    <div className="mx-auto max-w-6xl my-6 space-y-6 px-4 sm:my-12 sm:px-5">
      <img src={logo} alt="NLW Espert" />

      <form
        className="w-full"
        onSubmit={(event) => event.preventDefault()}
      >
        <input
          type="text"
          placeholder="Busque em suas notas..."
          className="w-full bg-transparent text-2xl font-semibold tracking-tight outline-none placeholder:text-slate-500 sm:text-3xl"
          onChange={handleSearch}
        />
      </form>

      <div className="h-px bg-slate-700" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[200px] sm:gap-6 sm:auto-rows-[250px]">
        <NewNoteCard onNoteCreated={onNoteCreated} />

        {filteredNotes.map((note) => (
          <NoteCard key={note.id} note={note} onNoteDeleted={onNoteDeleted} />
        ))}
      </div>
    </div>
  )
}
