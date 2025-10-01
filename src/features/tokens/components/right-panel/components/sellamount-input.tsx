import { useState } from 'react'
import { LabeledInput } from '@/components/ui/labeled-input'

interface SellAmountInputProps {
  value: number
  onChange: (value: number) => void
  onError?: (hasError: boolean) => void
  disabled?: boolean
}

export function SellAmountInput({
  value,
  onChange,
  onError,
  disabled = false,
}: SellAmountInputProps) {
  const [error, setError] = useState<string>('')

  const validateValue = () => {
    if (value < 0) {
      setError(
        'Sell ratio should be greater than 0 and less than or equal to 100'
      )
      onChange(0)
      onError?.(true)
      return
    }

    if (value > 100) {
      setError(
        'Sell ratio should be greater than 0 and less than or equal to 100'
      )
      onChange(100) // limit to 100
      onError?.(true)
      return
    }

    setError('')
    onError?.(false)
  }

  const handleChange = (val: string) => {
    const numVal = parseInt(val)
    if (!isNaN(numVal)) {
      onChange(numVal)
    }
  }

  return (
    <LabeledInput
      leftLabel='Sell'
      rightLabel='%'
      value={value.toString()} // convert to string for input
      onChange={(val) => {
        handleChange(val)
      }}
      onBlur={() => validateValue()}
      error={error}
      disabled={disabled}
    />
  )
}
