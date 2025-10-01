import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

interface LabeledInputProps {
  leftLabel?: string
  rightLabel?: string
  value: string | number
  onChange: (value: string) => void
  onBlur?: () => void
  className?: string
  error?: string
  disabled?: boolean
}

export function LabeledInput({
  leftLabel,
  rightLabel,
  value,
  onChange,
  onBlur,
  error,
  disabled,
}: LabeledInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    if (newValue === '' || newValue === '-' || /^-?\d*$/.test(newValue)) {
      onChange(newValue)
    }
  }
  return (
    <div>
      <Card className='p-1'>
        <div className='flex items-center gap-2'>
          {leftLabel && (
            <span className='text-muted-foreground ml-2 text-sm'>
              {leftLabel}
            </span>
          )}
          <Input
            type='text'
            value={value}
            onChange={handleChange}
            onBlur={onBlur}
            disabled={disabled}
            className='h-6 border-0 p-0 text-right text-sm shadow-none focus-visible:border-0 focus-visible:ring-0 focus-visible:outline-none dark:bg-inherit'
          />
          {rightLabel && (
            <span className='text-muted-foreground text-sm'>{rightLabel}</span>
          )}
        </div>
      </Card>
      {error && <p className='text-xs text-red-500'>{error}</p>}
    </div>
  )
}
