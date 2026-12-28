import * as Dialog from '@radix-ui/react-dialog'
import {
  ChangeEvent,
  FormEvent,
  KeyboardEvent,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { NoteDialogShell } from './note-dialog-shell'
import { MAX_CONTENT_LENGTH, MAX_TITLE_LENGTH } from '../utils/notes-storage'
import { capitalizeFirstLetter, normalizeNoteTitle } from '../utils/title'

export interface NewNoteCardHandle {
  openTextEditor: () => void
  openAudioRecorder: () => void
}

interface NewNoteCardProps {
  onNoteCreated: (content: string, title?: string) => void
}

function getSpeechRecognitionErrorMessage(error: string): string | null {
  switch (error) {
    case 'aborted':
      return null
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Permissão do microfone negada. Libere o acesso nas configurações do navegador.'
    case 'no-speech':
      return 'Não entendi o que falou, tente novamente.'
    case 'audio-capture':
      return 'Nenhum microfone foi encontrado neste dispositivo.'
    case 'network':
      return 'Erro de conexão ao transcrever o áudio. Verifique sua internet.'
    default:
      return 'Não foi possível gravar o áudio. Tente novamente.'
  }
}

export const NewNoteCard = forwardRef<NewNoteCardHandle, NewNoteCardProps>(
  function NewNoteCard({ onNoteCreated }, ref) {
    const [open, setOpen] = useState(false)
    const [shouldShowOnboarding, setShouldShowOnboarding] = useState(true)
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [isRecording, setIsRecording] = useState(false)
    const [creationMode, setCreationMode] = useState<'text' | 'audio' | null>(null)
    const [recordingError, setRecordingError] = useState<string | null>(null)
    const recognitionRef = useRef<SpeechRecognition | null>(null)
    const baseContentBeforeRecordingRef = useRef('')
    const hasCapturedSpeechRef = useRef(false)
    const textareaRef = useRef<HTMLTextAreaElement | null>(null)

    function cleanupRecognition() {
      const recognition = recognitionRef.current
      if (!recognition) return

      // Limpa os callbacks antes de parar para evitar que um resultado atrasado
      // preencha o texto depois que o modal já foi fechado ou salvo.
      recognition.onresult = null
      recognition.onerror = null
      recognition.onend = null
      recognitionRef.current = null

      try {
        recognition.stop()
      } catch {
        // Ignora caso o reconhecimento já tenha sido encerrado pelo navegador.
      }
    }

    useEffect(() => {
      return () => {
        cleanupRecognition()
      }
    }, [])

    function handleStartEditor() {
      setCreationMode('text')
      setRecordingError(null)
      setShouldShowOnboarding(false)
    }

    function handleTitleChanged(event: ChangeEvent<HTMLInputElement>) {
      setTitle(event.target.value)
      setRecordingError(null)
    }

    function handleTitleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !isRecording) {
        handleSaveNote()
      } else if (event.key === 'Enter') {
        event.preventDefault()
        textareaRef.current?.focus()
      }
    }

    function handleContentChanged(event: ChangeEvent<HTMLTextAreaElement>) {
      const nextValue = event.target.value
      setContent(nextValue)
      setRecordingError(null)

      if (
        nextValue === '' &&
        title.trim() === '' &&
        !isRecording &&
        creationMode !== 'text'
      ) {
        setShouldShowOnboarding(true)
      }
    }

    function handleSaveNote(event?: FormEvent) {
      event?.preventDefault()

      const trimmedContent = content.trim()
      if (trimmedContent === '') return

      const normalizedTitle = normalizeNoteTitle(title)

      cleanupRecognition()
      setIsRecording(false)
      onNoteCreated(trimmedContent, normalizedTitle)
      setOpen(false)
      setTitle('')
      setContent('')
      setRecordingError(null)
      setShouldShowOnboarding(true)
      setCreationMode(null)
      baseContentBeforeRecordingRef.current = ''
      hasCapturedSpeechRef.current = false
    }

    function handleTextareaKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !isRecording) {
        handleSaveNote()
      }
    }

    function handleStartRecording() {
      setCreationMode('audio')

      const SpeechRecognitionAPI =
        window.SpeechRecognition || window.webkitSpeechRecognition

      if (!SpeechRecognitionAPI) {
        setRecordingError(
          'Seu navegador não suporta gravação com transcrição. Tente usar o Google Chrome ou Edge, ou digite a nota.',
        )
        return
      }

      cleanupRecognition()
      setRecordingError(null)
      setShouldShowOnboarding(false)
      setIsRecording(true)
      baseContentBeforeRecordingRef.current = content.trim()
      hasCapturedSpeechRef.current = false

      const recognition = new SpeechRecognitionAPI()

      recognition.lang = 'pt-BR'
      recognition.continuous = true
      recognition.interimResults = true

      recognition.onresult = (event) => {
        const transcription = Array.from(event.results)
          .map((result) => result[0].transcript.trim())
          .filter(Boolean)
          .join(' ')

        if (transcription) {
          hasCapturedSpeechRef.current = true
        }

        const baseText = baseContentBeforeRecordingRef.current
        if (baseText && transcription) {
          setContent(`${baseText} ${transcription}`)
        } else {
          setContent(transcription || baseText)
        }
      }

      recognition.onerror = (event) => {
        setIsRecording(false)
        cleanupRecognition()

        const message = getSpeechRecognitionErrorMessage(event.error)
        if (message) {
          setRecordingError(message)
        }
      }

      recognition.onend = () => {
        setIsRecording(false)
        recognitionRef.current = null

        if (!hasCapturedSpeechRef.current) {
          setRecordingError('Não entendi o que falou, tente novamente.')
        }
      }

      try {
        recognitionRef.current = recognition
        recognition.start()
      } catch {
        setIsRecording(false)
        cleanupRecognition()
        setRecordingError(
          'Não foi possível iniciar o microfone. Verifique se ele não está em uso por outro app.',
        )
      }
    }

    function handleStopRecording(showNoSpeechError = true) {
      setIsRecording(false)
      cleanupRecognition()

      if (showNoSpeechError && !hasCapturedSpeechRef.current) {
        setRecordingError('Não entendi o que falou, tente novamente.')
      }
    }

    function handleOpenChange(isOpen: boolean) {
      if (!isOpen) {
        handleStopRecording(false)
        setRecordingError(null)
      }

      setOpen(isOpen)
    }

    useImperativeHandle(ref, () => ({
      openTextEditor() {
        setOpen(true)
        handleStartEditor()
      },
      openAudioRecorder() {
        setOpen(true)
        handleStartRecording()
      },
    }))

    return (
      <Dialog.Root open={open} onOpenChange={handleOpenChange}>
        <NoteDialogShell>
          <form
            onSubmit={handleSaveNote}
            className="flex-1 flex flex-col min-h-0 overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-600/70 px-5 py-3 pr-14 shrink-0">
              <Dialog.Title className="text-sm font-medium text-slate-300 truncate">
                Adicionar nota
              </Dialog.Title>

              <div className="flex items-center gap-2 shrink-0">
                {creationMode === 'audio' && !shouldShowOnboarding && !isRecording && (
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className="rounded-md px-2.5 py-1.5 text-xs font-medium text-lime-400 outline-none hover:bg-slate-600/60 focus-visible:ring-2 focus-visible:ring-lime-400"
                  >
                    Gravar áudio
                  </button>
                )}

                {!shouldShowOnboarding && !isRecording && (
                  <button
                    type="submit"
                    disabled={content.trim() === ''}
                    className="rounded-md bg-lime-400 px-3 py-1.5 text-xs font-semibold text-lime-950 outline-none hover:bg-lime-500 focus-visible:ring-2 focus-visible:ring-lime-200 disabled:bg-slate-800 disabled:text-slate-500"
                  >
                    Salvar
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-5 min-h-0 overflow-hidden">
              <Dialog.Description className="sr-only">
                Crie uma nova nota com título opcional gravando áudio em português ou digitando texto.
              </Dialog.Description>

              {recordingError && (
                <p
                  role="alert"
                  className="shrink-0 rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-xs leading-5 text-red-200"
                >
                  {recordingError}
                </p>
              )}

              {shouldShowOnboarding ? (
                <p className="text-sm leading-6 text-slate-400">
                  Comece{' '}
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className="rounded font-medium text-lime-400 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-lime-400"
                  >
                    gravando uma nota
                  </button>{' '}
                  em áudio ou, se preferir,{' '}
                  <button
                    type="button"
                    onClick={handleStartEditor}
                    className="rounded font-medium text-lime-400 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-lime-400"
                  >
                    utilize apenas texto
                  </button>
                  .
                </p>
              ) : (
                <>
                  <input
                    type="text"
                    autoCapitalize="sentences"
                    value={title}
                    onChange={handleTitleChanged}
                    onBlur={() => setTitle((prev) => capitalizeFirstLetter(prev))}
                    onKeyDown={handleTitleKeyDown}
                    placeholder="Título (opcional)"
                    aria-label="Título da nota"
                    maxLength={MAX_TITLE_LENGTH}
                    className="shrink-0 w-full border-b border-slate-600/80 bg-transparent pb-2 text-base font-semibold text-slate-100 placeholder:text-slate-400 outline-none focus:border-lime-400"
                  />

                  <textarea
                    ref={textareaRef}
                    autoFocus
                    value={content}
                    onChange={handleContentChanged}
                    onKeyDown={handleTextareaKeyDown}
                    maxLength={MAX_CONTENT_LENGTH}
                    className="flex-1 min-h-0 overflow-y-auto text-base sm:text-sm leading-6 text-slate-200 placeholder:text-slate-400 bg-transparent resize-none outline-none"
                    placeholder="Escreva sua nota aqui..."
                  />
                </>
              )}
            </div>

            {isRecording && (
              <button
                type="button"
                onClick={() => handleStopRecording(true)}
                className="w-full shrink-0 bg-slate-900 py-4 text-center text-sm text-slate-300 outline-none font-medium hover:text-slate-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lime-400"
              >
                <span className="flex items-center justify-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-3 rounded-full bg-red-500 animate-pulse"
                  />
                  Gravando... clique para interromper
                </span>
              </button>
            )}
          </form>
        </NoteDialogShell>
      </Dialog.Root>
    )
  },
)
