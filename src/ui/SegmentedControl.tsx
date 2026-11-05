import { cn } from '../shared/utils/cn'

export interface SegmentedControlOption<T extends string> {
  value: T
  label: string
}

export interface SegmentedControlProps<T extends string> {
  label: string
  options: Array<SegmentedControlOption<T>>
  value: T
  onChange: (value: T) => void
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex gap-[3px] rounded-lg bg-bg-segmented p-[3px]"
    >
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              'h-segmented-item px-[14px] rounded-[9px] text-body text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2',
              isActive && 'bg-bg-surface text-text-primary font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.08)]',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
