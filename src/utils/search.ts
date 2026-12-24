export function normalizeSearchText(text: string): string {
  return text
    .trim()
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function matchesNoteSearch(
  content: string,
  normalizedQuery: string,
): boolean {
  if (normalizedQuery === '') {
    return true
  }

  return normalizeSearchText(content).includes(normalizedQuery)
}
