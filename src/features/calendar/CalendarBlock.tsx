import type { CSSProperties } from 'react'
import { cn } from '../../shared/utils/cn'

export type CalendarBlockVariant = 'event-blue' | 'event-green' | 'event-gray' | 'task'

export interface CalendarBlockData {
  id: string
  title: string
  meta: string
  variant: CalendarBlockVariant
  column: number
  rowStart: number
  rowEnd: number
}

export interface CalendarBlockProps {
  block: CalendarBlockData
}

const variantClasses: Record<CalendarBlockVariant, string> = {
  'event-blue': 'bg-block-event-blue-bg text-block-event-blue-text border-0',
  'event-green': 'bg-block-event-green-bg text-block-event-green-text border-0',
  'event-gray': 'bg-block-event-gray-bg text-block-event-gray-text border-0',
  task: 'bg-block-task-bg text-block-task-text border border-dashed border-block-task-border',
}

export function CalendarBlock({ block }: CalendarBlockProps) {
  const style: CSSProperties = {
    gridColumn: block.column,
    gridRow: `${block.rowStart} / ${block.rowEnd}`,
  }
  return (
    <button
      type="button"
      style={style}
      className={cn(
        'm-0.5 px-2 py-1.5 rounded-sm text-left flex flex-col gap-0.5 overflow-hidden',
        variantClasses[block.variant],
      )}
    >
      <span className="text-block-title font-semibold">{block.title}</span>
      <span className="font-mono text-mono-meta">{block.meta}</span>
    </button>
  )
}
