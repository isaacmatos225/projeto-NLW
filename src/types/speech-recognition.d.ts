// O TypeScript ainda não inclui tipos padrão para a Web Speech API em todos os ambientes,
// então declaramos aqui apenas o contrato utilizado pelo app.
interface SpeechRecognitionEvent {
  results: {
    length: number
    [index: number]: {
      length: number
      [index: number]: { transcript: string }
    }
  }
}

interface SpeechRecognitionErrorEvent {
  error: string
}

interface SpeechRecognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

interface Window {
  SpeechRecognition?: new () => SpeechRecognition
  webkitSpeechRecognition?: new () => SpeechRecognition
}
