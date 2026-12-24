import { format, formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function formatRelativeDate(date: Date): string {
  return formatDistanceToNow(date, { locale: ptBR, addSuffix: true })
}

export function formatFullDate(date: Date): string {
  return format(date, "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })
}
