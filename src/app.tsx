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
  // As notas agora ficam em estado: quando a lista mudar,
  // o React redesenha a tela sozinho.
  // Começa sem nenhuma nota: só aparecem as que você criar.
  const [notes, setNotes] = useState<Note[]>([])

  const [search, setSearch] = useState('')

  function onNoteCreated(content: string) {
    const newNote = {
      id: crypto.randomUUID(),
      date: new Date(),
      content,
    }

    // A nota nova entra no começo da lista.
    setNotes((previousNotes) => [newNote, ...previousNotes])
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
    <div className="mx-auto max-w-6xl my-12 space-y-6 px-5">
      <img src={logo} alt="NLW Espert" />

      <form className="w-full">
        <input
          type="text"
          placeholder="Busque em suas notas..."
          className="w-full bg-transparent text-3xl font-semibold tracking-tight outline-none placeholder:text-slate-500"
          onChange={handleSearch}
        />
      </form>

      <div className="h-px bg-slate-700" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[250px]">
        <NewNoteCard onNoteCreated={onNoteCreated} />

        {filteredNotes.map((note) => (
          <NoteCard key={note.id} note={note} />
        ))}
      </div>
    </div>
  )
}
