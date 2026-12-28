export function capitalizeFirstLetter(text: string): string {
  if (!text) return text

  const firstNonSpaceIndex = text.search(/\S/)
  if (firstNonSpaceIndex === -1) return text

  return (
    text.slice(0, firstNonSpaceIndex) +
    text.charAt(firstNonSpaceIndex).toLocaleUpperCase('pt-BR') +
    text.slice(firstNonSpaceIndex + 1)
  )
}

export function normalizeNoteTitle(title?: string): string | undefined {
  const trimmed = title?.trim()
  if (!trimmed) return undefined

  return capitalizeFirstLetter(trimmed)
}
