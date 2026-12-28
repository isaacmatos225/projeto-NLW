import { Note } from '../types/note'
import { normalizeNoteTitle } from './title'

export const NOTES_STORAGE_KEY = 'notes'

interface StoredNote {
  id: string
  title?: string
  date: string | number
  updatedAt?: string | number
  content: string
}

function isValidDateValue(value: unknown): value is string | number {
  return (
    (typeof value === 'string' || typeof value === 'number') &&
    !Number.isNaN(new Date(value).getTime())
  )
}

function isStoredNote(value: unknown): value is StoredNote {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  const hasValidTitle =
    candidate.title === undefined || typeof candidate.title === 'string'
  const hasValidUpdatedAt =
    candidate.updatedAt === undefined || isValidDateValue(candidate.updatedAt)

  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim() !== '' &&
    hasValidTitle &&
    typeof candidate.content === 'string' &&
    candidate.content.trim() !== '' &&
    isValidDateValue(candidate.date) &&
    hasValidUpdatedAt
  )
}

export function parseNotes(raw: string): Note[] {
  const parsed: unknown = JSON.parse(raw)

  if (!Array.isArray(parsed)) {
    return []
  }

  const seenIds = new Set<string>()
  const validNotes: Note[] = []

  for (const item of parsed) {
    if (!isStoredNote(item) || seenIds.has(item.id)) {
      continue
    }

    const normalizedTitle = normalizeNoteTitle(item.title)

    seenIds.add(item.id)
    validNotes.push({
      id: item.id,
      ...(normalizedTitle ? { title: normalizedTitle } : {}),
      content: item.content,
      date: new Date(item.date),
      ...(item.updatedAt !== undefined
        ? { updatedAt: new Date(item.updatedAt) }
        : {}),
    })
  }

  return validNotes
}

export function loadNotesFromStorage(): Note[] {
  try {
    const notesOnStorage = localStorage.getItem(NOTES_STORAGE_KEY)

    if (!notesOnStorage) {
      return []
    }

    return parseNotes(notesOnStorage)
  } catch {
    return []
  }
}

export function saveNotesToStorage(notes: Note[]): boolean {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes))
    return true
  } catch {
    return false
  }
}

export function createNoteId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function serializeNotesForExport(notes: Note[]): string {
  return JSON.stringify(notes, null, 2)
}

export function mergeImportedNotes(
  currentNotes: Note[],
  importedNotes: Note[],
): { notes: Note[]; addedCount: number } {
  const existingIds = new Set(currentNotes.map((note) => note.id))
  const uniqueNewNotes = importedNotes.filter((note) => {
    if (existingIds.has(note.id)) {
      return false
    }
    existingIds.add(note.id)
    return true
  })

  if (uniqueNewNotes.length === 0) {
    return { notes: currentNotes, addedCount: 0 }
  }

  const merged = [...uniqueNewNotes, ...currentNotes].sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
  )

  return { notes: merged, addedCount: uniqueNewNotes.length }
}
