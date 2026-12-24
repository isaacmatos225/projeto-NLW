export function normalizeSearchText(text: string): string {
  return text
    .trim()
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function matchesNoteSearch(
  note: { title?: string; content: string },
  normalizedQuery: string,
): boolean {
  if (normalizedQuery === '') {
    return true
  }

  const titleMatches =
    note.title !== undefined &&
    normalizeSearchText(note.title).includes(normalizedQuery)

  return titleMatches || normalizeSearchText(note.content).includes(normalizedQuery)
}
