import { useEffect, useState } from 'react'
import { LabeledInput } from '@/components/ui/labeled-input'

interface TPSLInputProps {
  value: number
  onChange: (value: number) => void
  onError?: (hasError: boolean) => void
  existingValues?: number[]
  disabled?: boolean
}

export function TPSLInput({
  value,
  onChange,
  onError,
  existingValues = [],
  disabled = false,
}: TPSLInputProps) {
  const [error, setError] = useState<string>('')
  const [localValue, setLocalValue] = useState<string>(value.toString())

  const validateValue = (val: string) => {
    const numVal = parseInt(val)

    if (val === '' || val === '-') {
      setError('')
      onError?.(false)
      return
    }

    if (isNaN(numVal)) {
      setError('Please Enter TP/SL ratio')
      onError?.(true)
      return
    }

    if (existingValues.includes(numVal)) {
      setError(
        numVal > 0 ? 'There is the same TP ratio' : 'There is the same SL ratio'
      )
      onError?.(true)
      return
    }

    if (numVal <= -100) {
      setLocalValue('-99')
      onChange(-99)
      setError('')
      onError?.(false)
      return
    }

    setError('')
    onError?.(false)
    onChange(numVal)
  }

  const handleChange = (val: string) => {
    // Allow empty string, minus sign, and numbers
    if (val === '' || val === '-' || /^-?\d*$/.test(val)) {
      setLocalValue(val)
      validateValue(val)
    }
  }

  const handleBlur = () => {
    // If only minus sign or empty, reset to 0
    if (localValue === '-' || localValue === '') {
      setLocalValue('0')
      onChange(0)
    }
    validateValue(localValue)
  }

  useEffect(() => {
    setLocalValue(value.toString())
  }, [value])

  return (
    <LabeledInput
      leftLabel={value < 0 ? 'SL' : 'TP'}
      rightLabel='%'
      value={localValue}
      onChange={handleChange}
      onBlur={handleBlur}
      error={error}
      disabled={disabled}
    />
  )
}
