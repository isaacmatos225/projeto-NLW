# Expert Notes (NLW)

Aplicação web de notas rápidas criada durante o NLW Expert, com suporte a criação por **texto** ou **gravação de áudio** (transcrição automática em português), busca em tempo real e persistência no navegador.

**Demonstração:** [imds-notes.vercel.app](https://imds-notes.vercel.app)

## Funcionalidades

- Criar notas com título opcional pelo botão flutuante **`+`** (que abre as opções **Texto** e **Áudio**).
- Digitar texto (`Ctrl/Cmd + Enter` para salvar) ou gravar áudio com transcrição em tempo real (`pt-BR`), inclusive retomando a gravação sem apagar o texto já digitado.
- Editar título e conteúdo, e copiar notas existentes diretamente no modal, exibindo data relativa e data de criação.
- Buscar notas por título ou conteúdo instantaneamente, ignorando acentos e maiúsculas/minúsculas, com contador de resultados, atalho `Esc` e botão para limpar a busca.
- Apagar notas com **multi-desfazer** (desfazer uma por uma ou todas), barra de contagem regressiva, pausa ao passar o mouse/focar e gerenciamento de foco por teclado.
- Salvamento automático no `localStorage` com validação contra dados corrompidos, deduplicação de IDs, aviso visível em caso de erro de armazenamento e sincronização entre abas.
- Exportar todas as notas ou uma nota específica como **Listagem (`.txt`)**, **PDF (`.pdf`)**, **Excel (`.xlsx`)** ou **Backup (`.json`)**, e importar backups JSON.
- Navegação acessível por teclado, HTML semântico e leitores de tela (`@radix-ui/react-dialog`).

## Tecnologias

- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Radix UI Dialog](https://www.radix-ui.com/primitives/docs/components/dialog)
- [date-fns](https://date-fns.org/)
- [jsPDF](https://github.com/parallax/jsPDF)
- [write-excel-file](https://gitlab.com/catamphetamine/write-excel-file)

## Como rodar localmente

```bash
# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

Outros scripts disponíveis:

```bash
# Gera a build de produção na pasta dist/
npm run build

# Visualiza localmente a build gerada em dist/
npm run preview
```

## Observação sobre gravação de áudio

A transcrição de voz utiliza a **Web Speech API** (`SpeechRecognition` / `webkitSpeechRecognition`), que:

- Tem melhor suporte no **Google Chrome** e **Microsoft Edge** (em navegadores sem suporte, o app exibe um aviso inline e permite criar notas por texto normalmente).
- Em produção, exige conexão **HTTPS** e permissão de acesso ao microfone.

## Estrutura do projeto

```text
src/
├── assets/
│   └── logo-notes.png
├── components/
│   ├── delete-undo-toast.tsx
│   ├── export-menu.tsx
│   ├── new-note-card.tsx
│   ├── note-card.tsx
│   ├── note-dialog-shell.tsx
│   └── quick-add-fab.tsx
├── types/
│   ├── note.ts
│   └── speech-recognition.d.ts
├── utils/
│   ├── date.ts
│   ├── notes-export.ts
│   ├── notes-storage.ts
│   └── search.ts
├── app.tsx
├── index.css
└── main.tsx
```
