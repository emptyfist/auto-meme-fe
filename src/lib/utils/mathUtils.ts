export function formatCompactNumber(number: number, length: number): string {
  try {
    if (number === undefined) return '0'
    if (number >= 1000000000) {
      return `${(number / 1000000000).toFixed(length)}B`
    }
    if (number >= 1000000) {
      return `${(number / 1000000).toFixed(length)}M`
    }
    if (number >= 1000) {
      return `${(number / 1000).toFixed(length)}K`
    }
    return number.toFixed(length)
  } catch (e) {
    console.error(e)
  }
  return '0'
}
