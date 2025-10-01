export function timeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)

  if (seconds < 60) return `${seconds}s`

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`

  const days = Math.floor(hours / 24)
  return `${days}d`
}

/**
 * ISO 8601 String to Date
 * @param isoString - eg: "2025-06-12T21:47:56.674Z"
 * @returns Date Object or null
 */
export function parseISODate(isoString: string): Date | null {
  const date = new Date(isoString)
  return isNaN(date.getTime()) ? null : date
}

export function convertToMinutes(timeAgo: string): number {
  const unit = timeAgo.slice(-1)
  const value = parseFloat(timeAgo.slice(0, -1))

  if (isNaN(value)) return 0

  switch (unit) {
    case 's':
      return value / 60
    case 'm':
      return value
    case 'h':
      return value * 60
    case 'd':
      return value * 1440
    default:
      return 0
  }
}

export function parseTimeAgo(timeAgo: string): number {
  const match = timeAgo.match(/^(\d+)(s|m|min|h|d)$/)

  if (!match) return NaN

  const value = Number(match[1])
  const unit = match[2]

  switch (unit) {
    case 's':
      return value
    case 'm':
    case 'min':
      return value * 60
    case 'h':
      return value * 3600
    case 'd':
      return value * 86400
    default:
      return NaN
  }
}
