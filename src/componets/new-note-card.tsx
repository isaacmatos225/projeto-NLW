import * as Dialog from '@radix-ui/react-dialog'
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react'

interface NewNoteCardProps {
  onNoteCreated: (content: string) => void
}

// O TypeScript ainda não conhece a API de reconhecimento de voz do Chrome,
// então a gente descreve aqui o formato que vamos usar.
interface SpeechRecognitionEvent {
  results: {
    length: number
    [index: number]: {
      length: number
      [index: number]: { transcript: string }
    }
  }
}

interface SpeechRecognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognition
    webkitSpeechRecognition?: new () => SpeechRecognition
  }
}

export function NewNoteCard({ onNoteCreated }: NewNoteCardProps) {
  const [open, setOpen] = useState(false)
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState(true)
  const [content, setContent] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
      recognitionRef.current = null
    }
  }, [])

  function handleStartEditor() {
    setShouldShowOnboarding(false)
  }

  function handleContentChanged(event: ChangeEvent<HTMLTextAreaElement>) {
    setContent(event.target.value)

    if (event.target.value === '') {
      setShouldShowOnboarding(true)
    }
  }

  function handleSaveNote(event: FormEvent) {
    event.preventDefault()

    if (content.trim() === '') return

    // Primeiro cria o card na grade, junto com os de exemplo;
    // só depois fecha o modal e limpa o texto.
    onNoteCreated(content.trim())
    setOpen(false)
    setContent('')
    setShouldShowOnboarding(true)
  }

  function handleStartRecording() {
    const SpeechRecognitionAPI =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognitionAPI) {
      alert(
        'Infelizmente seu navegador não suporta a API de gravação. Tente o Google Chrome.',
      )
      return
    }

    setShouldShowOnboarding(false)
    setIsRecording(true)

    const recognition = new SpeechRecognitionAPI()

    recognition.lang = 'pt-BR'
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onresult = (event) => {
      const transcription = Array.from(event.results)
        .map((result) => result[0].transcript.trim())
        .filter(Boolean)
        .join(' ')

      setContent(transcription)
    }

    recognition.onerror = () => {
      setIsRecording(false)
      recognitionRef.current = null
    }

    recognition.onend = () => {
      setIsRecording(false)
      recognitionRef.current = null
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  function handleStopRecording() {
    setIsRecording(false)
    recognitionRef.current?.stop()
    recognitionRef.current = null
  }

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) {
      handleStopRecording()
    }

    setOpen(isOpen)
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger className="rounded-md bg-slate-700 p-5 space-y-3 text-left outline-none hover:ring-2 hover:ring-slate-500 focus-visible:ring-2 focus-visible:ring-lime-400">
        <span className="text-sm font-medium text-slate-200">Clique para adicionar uma Nota</span>
        <p className="text-sm leading-6 text-slate-400">
          Grave uma nota em áudio que será convertida para texto automaticamente.
        </p>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="inset-0 fixed bg-black/60" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-w-[640px] w-[calc(100%-2rem)] h-[70vh] sm:w-full sm:h-[60vh] bg-slate-700 rounded-md flex flex-col outline-none overflow-hidden">
          <Dialog.Close className="absolute right-0 top-0 bg-slate-800 p-1.5 text-slate-400 hover:text-slate-100">
            <span aria-hidden="true" className="block text-lg leading-none">
              ×
            </span>
            <span className="sr-only">Fechar</span>
          </Dialog.Close>

          <form onSubmit={handleSaveNote} className="flex-1 flex flex-col">
            <div className="flex flex-1 flex-col gap-3 p-5">
              <Dialog.Title className="text-sm font-medium text-slate-300">
                Adicionar nota
              </Dialog.Title>

              {shouldShowOnboarding ? (
                <p className="text-sm leading-6 text-slate-400">
                  Comece{' '}
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className="font-medium text-lime-400 hover:underline"
                  >
                    gravando uma nota
                  </button>{' '}
                  em áudio ou, se preferir,{' '}
                  <button
                    type="button"
                    onClick={handleStartEditor}
                    className="font-medium text-lime-400 hover:underline"
                  >
                    utilize apenas texto
                  </button>
                  .
                </p>
              ) : (
                <textarea
                  autoFocus
                  value={content}
                  onChange={handleContentChanged}
                  className="text-sm leading-6 text-slate-400 bg-transparent resize-none flex-1 outline-none"
                  placeholder="Escreva sua nota aqui..."
                />
              )}
            </div>

            {isRecording ? (
              <button
                type="button"
                onClick={handleStopRecording}
                className="w-full bg-slate-900 py-4 text-center text-sm text-slate-300 outline-none font-medium hover:text-slate-100"
              >
                <span className="flex items-center justify-center gap-2">
                  <span className="size-3 rounded-full bg-red-500 animate-pulse" />
                  Gravando... clique para interromper
                </span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={content.trim() === ''}
                className="w-full bg-lime-400 py-4 text-center text-sm text-lime-950 outline-none font-medium hover:bg-lime-500 disabled:bg-slate-800 disabled:text-slate-500"
              >
                Salvar nota
              </button>
            )}
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
