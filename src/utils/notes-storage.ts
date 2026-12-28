import { Note } from '../types/note'
import { normalizeNoteTitle } from './title'

export const NOTES_STORAGE_KEY = 'notes'
export const MAX_IMPORT_FILE_SIZE_BYTES = 2 * 1024 * 1024 // 2 MB
export const MAX_NOTES_COUNT = 2000
export const MAX_TITLE_LENGTH = 120
export const MAX_CONTENT_LENGTH = 50000
const MAX_ID_LENGTH = 100
const FORBIDDEN_IDS = new Set(['__proto__', 'constructor', 'prototype'])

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

function isValidNoteId(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  return (
    trimmed !== '' &&
    trimmed.length <= MAX_ID_LENGTH &&
    !FORBIDDEN_IDS.has(trimmed) &&
    !/[\u0000-\u001F\u007F]/.test(trimmed)
  )
}

function isStoredNote(value: unknown): value is StoredNote {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }

  const candidate = value as Record<string, unknown>

  const hasValidTitle =
    candidate.title === undefined ||
    (typeof candidate.title === 'string' &&
      candidate.title.length <= MAX_TITLE_LENGTH * 2)
  const hasValidUpdatedAt =
    candidate.updatedAt === undefined || isValidDateValue(candidate.updatedAt)

  return (
    isValidNoteId(candidate.id) &&
    hasValidTitle &&
    typeof candidate.content === 'string' &&
    candidate.content.trim() !== '' &&
    candidate.content.length <= MAX_CONTENT_LENGTH &&
    isValidDateValue(candidate.date) &&
    hasValidUpdatedAt
  )
}

export function parseNotes(raw: string): Note[] {
  if (raw.length > MAX_IMPORT_FILE_SIZE_BYTES) {
    throw new Error('O arquivo excede o tamanho máximo permitido.')
  }

  const parsed: unknown = JSON.parse(raw)

  if (!Array.isArray(parsed)) {
    return []
  }

  const seenIds = new Set<string>()
  const validNotes: Note[] = []

  for (const item of parsed) {
    if (validNotes.length >= MAX_NOTES_COUNT) {
      break
    }

    if (!isStoredNote(item)) {
      continue
    }

    const id = item.id.trim()
    if (seenIds.has(id)) {
      continue
    }

    const normalizedTitle = normalizeNoteTitle(
      item.title?.slice(0, MAX_TITLE_LENGTH),
    )

    seenIds.add(id)
    validNotes.push({
      id,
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
): { notes: Note[]; addedCount: number; limitReached: boolean } {
  const existingIds = new Set(currentNotes.map((note) => note.id))
  const remainingSlots = Math.max(0, MAX_NOTES_COUNT - currentNotes.length)

  if (remainingSlots === 0) {
    return {
      notes: currentNotes,
      addedCount: 0,
      limitReached: importedNotes.some((note) => !existingIds.has(note.id)),
    }
  }

  const uniqueNewNotes: Note[] = []
  let limitReached = false

  for (const note of importedNotes) {
    if (existingIds.has(note.id)) {
      continue
    }

    if (uniqueNewNotes.length >= remainingSlots) {
      limitReached = true
      break
    }

    existingIds.add(note.id)
    uniqueNewNotes.push(note)
  }

  if (uniqueNewNotes.length === 0) {
    return { notes: currentNotes, addedCount: 0, limitReached }
  }

  const merged = [...uniqueNewNotes, ...currentNotes].sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
  )

  return { notes: merged, addedCount: uniqueNewNotes.length, limitReached }
}
