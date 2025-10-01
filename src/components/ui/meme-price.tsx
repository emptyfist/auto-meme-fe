interface MemePriceProps {
  value: number | string
  fontSize?: string // e.g. '2rem', '1.5rem'
  color?: string // e.g. 'text-foreground', 'text-green-500'
  symbol?: string // e.g. '$'
  zeroCut?: number // how many zeros to collapse, default 2
}

export function MemePrice({
  value,
  fontSize = '2rem',
  color = 'text-foreground',
  symbol = '',
  zeroCut = 2,
}: MemePriceProps) {
  // Convert value to string for consistent processing
  if (value === undefined) {
    console.log('invalid price value', value)
    value = '0'
  }
  let str = typeof value === 'number' ? value.toFixed(8) : value
  let [intPart, decPart = ''] = str.split('.')

  // Calculate threshold based on zeroCut (e.g. zeroCut=2 -> threshold=0.001)
  const threshold = 1 / Math.pow(10, zeroCut + 1)
  const numericValue = parseFloat(str)

  if (numericValue >= threshold) {
    // If value above threshold, show up to 4 decimal places, trimming trailing zeros
    const trimmedDec = decPart.slice(0, 4).replace(/0+$/, '')
    return (
      <span
        className={`inline-flex items-baseline ${color}`}
        style={{ fontSize }}
      >
        {symbol}
        {intPart}
        {trimmedDec ? '.' + trimmedDec : ''}
      </span>
    )
  }

  // If value below threshold, check for leading zeros in decimal part
  let match = decPart.match(/^(0{2,})(\d+)/)
  let lower = ''
  let rest = decPart
  if (match && match[1].length >= zeroCut) {
    lower = match[1]
    rest = match[2]
  }

  return (
    <span
      className={`inline-flex items-baseline font-bold ${color}`}
      style={{ fontSize }}
    >
      {symbol}
      {intPart}.{lower && 0}
      {lower && (
        <span className='align-baseline text-[10px] font-bold'>
          {lower.length}
        </span>
      )}
      <span>{rest.slice(0, 5)}</span>
    </span>
  )
}
