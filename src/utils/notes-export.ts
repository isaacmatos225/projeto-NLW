import { Note } from '../types/note'
import { formatFullDate } from './date'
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
  const exportedAt = formatFullDate(new Date())
  const totalLabel = notes.length === 1 ? '1 nota' : `${notes.length} notas`

  const header = [
    'EXPERT NOTES — LISTAGEM DE NOTAS',
    `Exportado em: ${exportedAt}`,
    `Total: ${totalLabel}`,
    '========================================',
  ].join('\n')

  const items = notes.map((note, index) => {
    const title = normalizeNoteTitle(note.title) || 'Sem título'
    const lines = [
      `${index + 1}. ${title}`,
      `   Data: ${formatFullDate(note.date)}`,
    ]

    if (note.updatedAt) {
      lines.push(`   Editada em: ${formatFullDate(note.updatedAt)}`)
    }

    const indentedContent = note.content
      .split('\n')
      .map((line) => `   ${line}`)
      .join('\n')

    lines.push('', indentedContent)
    return lines.join('\n')
  })

  return `${header}\n\n${items.join('\n\n----------------------------------------\n\n')}\n`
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
    `${baseFilename ?? `expert-notes-backup-${getDateStamp()}`}.json`,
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
  const exportedAt = formatFullDate(new Date())
  const totalLabel = notes.length === 1 ? '1 nota' : `${notes.length} notas`

  let y = marginTop

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(15, 23, 42)
  doc.text('Listagem de Notas', marginX, y)
  y += 7

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(100, 116, 139)
  doc.text(`Expert Notes • Exportado em ${exportedAt} • Total: ${totalLabel}`, marginX, y)
  y += 5

  doc.setDrawColor(203, 213, 225)
  doc.setLineWidth(0.5)
  doc.line(marginX, y, pageWidth - marginX, y)
  y += 8

  notes.forEach((note, index) => {
    const title = `${index + 1}. ${normalizeNoteTitle(note.title) || 'Sem título'}`
    const titleLines: string[] = doc.splitTextToSize(title, maxWidth)
    const meta = note.updatedAt
      ? `Criada em ${formatFullDate(note.date)} • Editada em ${formatFullDate(note.updatedAt)}`
      : `Criada em ${formatFullDate(note.date)}`
    const contentLines: string[] = doc.splitTextToSize(note.content, maxWidth)

    if (y + titleLines.length * 6 + 12 > pageHeight - marginBottom) {
      doc.addPage()
      y = marginTop
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(15, 23, 42)
    for (const line of titleLines) {
      if (y > pageHeight - marginBottom) {
        doc.addPage()
        y = marginTop
      }
      doc.text(line, marginX, y)
      y += 5.5
    }

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.setTextColor(100, 116, 139)
    doc.text(meta, marginX, y)
    y += 5

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(51, 65, 85)
    for (const line of contentLines) {
      if (y > pageHeight - marginBottom) {
        doc.addPage()
        y = marginTop
      }
      doc.text(line, marginX, y)
      y += 5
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

  doc.save(`${baseFilename ?? `listagem-${getDateStamp()}`}.pdf`)
}

export async function exportNotesAsExcel(notes: Note[], baseFilename?: string) {
  const XLSX = await import('xlsx')

  const rows = notes.map((note, index) => ({
    'Nº': index + 1,
    Título: normalizeNoteTitle(note.title) || 'Sem título',
    Conteúdo: note.content,
    'Criada em': formatFullDate(note.date),
    'Editada em': note.updatedAt ? formatFullDate(note.updatedAt) : '',
  }))

  const worksheet = XLSX.utils.json_to_sheet(rows)
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 28 },
    { wch: 56 },
    { wch: 28 },
    { wch: 28 },
  ]

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Listagem')
  XLSX.writeFile(workbook, `${baseFilename ?? `listagem-${getDateStamp()}`}.xlsx`)
}
