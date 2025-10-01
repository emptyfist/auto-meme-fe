import { useEffect, useState } from 'react'
import { useTokenStore } from '@/lib/stores/tokenStore'
import { MemePrice } from '@/components/ui/meme-price'

export function MarketPrice() {
  const marketInfo = useTokenStore((s) => s.tokenData?.marketInfo)
  const [prev, setPrev] = useState<number | null>(null)
  const price = marketInfo?.price ?? 0
  // detect to modify
  const [color, setColor] = useState('text-muted-foreground')
  useEffect(() => {
    if (prev === null) {
      setPrev(price)
      setColor('text-muted-foreground')
    } else if (price > prev) {
      setColor('text-green-700 dark:text-green-500')
      setPrev(price)
    } else if (price < prev) {
      setColor('text-red-500')
      setPrev(price)
    } else {
      setColor('text-muted-foreground')
    }
    // eslint-disable-next-line
  }, [price])

  if (!marketInfo) return null

  return (
    <div className='border-x px-7'>
      <MemePrice value={price} color={color} symbol='$' zeroCut={2} />
    </div>
  )
}
