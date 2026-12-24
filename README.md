# Expert Notes (NLW)

Aplicação web de notas rápidas criada durante o NLW Expert, com suporte a criação por **texto** ou **gravação de áudio** (transcrição automática em português), busca em tempo real e persistência no navegador.

**Demonstração:** [projeto-nlw-alpha.vercel.app](https://projeto-nlw-alpha.vercel.app)

## Funcionalidades

- Criar notas digitando texto ou gravando áudio com transcrição em tempo real (`pt-BR`).
- Buscar notas instantaneamente com botão para limpar a busca.
- Visualizar notas completas em modal com suporte a quebras de linha e rolagem interna.
- Apagar notas com opção de **Desfazer** por 5 segundos.
- Salvamento automático no `localStorage` do navegador (com validação contra dados corrompidos).
- Navegação acessível por teclado e leitores de tela (`@radix-ui/react-dialog`).

## Tecnologias

- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Radix UI Dialog](https://www.radix-ui.com/primitives/docs/components/dialog)
- [date-fns](https://date-fns.org/)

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
│   └── logo-nlw-expert.svg
├── components/
│   ├── new-note-card.tsx
│   └── note-card.tsx
├── types/
│   └── note.ts
├── app.tsx
├── index.css
└── main.tsx
```
