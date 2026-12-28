import { Note } from '../types/note'
import { formatShortDate } from './date'
import { serializeNotesForExport } from './notes-storage'
import { normalizeNoteTitle } from './title'

function getDateStamp(): string {
  return new Date().toISOString().slice(0, 10)
}

export function buildSingleNoteFilename(note: Note): string {
  const rawTitle = normalizeNoteTitle(note.title)
  if (!rawTitle) {
    return `nota-${getDateStamp()}`
  }

  const slug = rawTitle
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)

  return slug ? `nota-${slug}-${getDateStamp()}` : `nota-${getDateStamp()}`
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function serializeNotesAsList(notes: Note[]): string {
  if (notes.length === 1) {
    const note = notes[0]
    const title = normalizeNoteTitle(note.title) || 'Sem título'
    return `${title}\n${formatShortDate(note.date)}\n\n${note.content}\n`
  }

  const items = notes.map((note, index) => {
    const title = normalizeNoteTitle(note.title) || 'Sem título'
    const indentedContent = note.content
      .split('\n')
      .map((line) => `   ${line}`)
      .join('\n')

    return `${index + 1}. ${title}\n   ${formatShortDate(note.date)}\n\n${indentedContent}`
  })

  return `${items.join('\n\n----------------------------------------\n\n')}\n`
}

export function exportNotesAsList(notes: Note[], baseFilename?: string) {
  const text = serializeNotesAsList(notes)
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  downloadBlob(blob, `${baseFilename ?? `listagem-${getDateStamp()}`}.txt`)
}

export function exportNotesAsJson(notes: Note[], baseFilename?: string) {
  const blob = new Blob([serializeNotesForExport(notes)], {
    type: 'application/json;charset=utf-8',
  })
  downloadBlob(
    blob,
    `${baseFilename ?? `notes-backup-${getDateStamp()}`}.json`,
  )
}

export async function exportNotesAsPdf(notes: Note[], baseFilename?: string) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginX = 16
  const marginTop = 18
  const marginBottom = 18
  const maxWidth = pageWidth - marginX * 2
  const isSingleNote = notes.length === 1

  let y = marginTop

  if (!isSingleNote) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.setTextColor(15, 23, 42)
    doc.text('Listagem', marginX, y)
    y += 5

    doc.setDrawColor(203, 213, 225)
    doc.setLineWidth(0.4)
    doc.line(marginX, y, pageWidth - marginX, y)
    y += 8
  }

  notes.forEach((note, index) => {
    const noteTitle = normalizeNoteTitle(note.title) || 'Sem título'
    const title = isSingleNote ? noteTitle : `${index + 1}. ${noteTitle}`
    const titleLines: string[] = doc.splitTextToSize(title, maxWidth)
    const createdAt = formatShortDate(note.date)
    const contentLines: string[] = doc.splitTextToSize(note.content, maxWidth)

    if (y + titleLines.length * 6 + 12 > pageHeight - marginBottom) {
      doc.addPage()
      y = marginTop
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(isSingleNote ? 16 : 12)
    doc.setTextColor(15, 23, 42)
    for (const line of titleLines) {
      if (y > pageHeight - marginBottom) {
        doc.addPage()
        y = marginTop
      }
      doc.text(line, marginX, y)
      y += isSingleNote ? 7 : 5.5
    }

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(100, 116, 139)
    doc.text(createdAt, marginX, y)
    y += isSingleNote ? 6 : 5

    if (isSingleNote) {
      doc.setDrawColor(203, 213, 225)
      doc.setLineWidth(0.3)
      doc.line(marginX, y, pageWidth - marginX, y)
      y += 7
    }

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10.5)
    doc.setTextColor(51, 65, 85)
    for (const line of contentLines) {
      if (y > pageHeight - marginBottom) {
        doc.addPage()
        y = marginTop
      }
      doc.text(line, marginX, y)
      y += 5.5
    }

    y += 3
    if (index < notes.length - 1) {
      if (y + 4 > pageHeight - marginBottom) {
        doc.addPage()
        y = marginTop
      } else {
        doc.setDrawColor(226, 232, 240)
        doc.setLineWidth(0.3)
        doc.line(marginX, y, pageWidth - marginX, y)
        y += 6
      }
    }
  })

  const totalPages = doc.getNumberOfPages()
  if (totalPages > 1) {
    for (let page = 1; page <= totalPages; page++) {
      doc.setPage(page)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(148, 163, 184)
      doc.text(
        `Página ${page} de ${totalPages}`,
        pageWidth - marginX,
        pageHeight - 8,
        { align: 'right' },
      )
    }
  }

  doc.save(`${baseFilename ?? `listagem-${getDateStamp()}`}.pdf`)
}

export async function exportNotesAsExcel(notes: Note[], baseFilename?: string) {
  const XLSX = await import('xlsx')

  const rows = notes.map((note, index) => ({
    'Nº': index + 1,
    Título: normalizeNoteTitle(note.title) || 'Sem título',
    Conteúdo: note.content,
    Data: formatShortDate(note.date),
  }))

  const worksheet = XLSX.utils.json_to_sheet(rows)
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 28 },
    { wch: 56 },
    { wch: 14 },
  ]

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Listagem')
  XLSX.writeFile(workbook, `${baseFilename ?? `listagem-${getDateStamp()}`}.xlsx`)
}
