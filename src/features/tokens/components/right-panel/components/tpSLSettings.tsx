import { useState, useEffect } from 'react'
import { IconTrash, IconPlus } from '@tabler/icons-react'
import { TPSLSetting } from '@/lib/types/tokens'
import { Button } from '@/components/ui/button'
import { SellAmountInput } from '@/features/tokens/components/right-panel/components/sellamount-input'
import { TPSLInput } from '@/features/tokens/components/right-panel/components/tpSLInput'

export const defaultSettings: TPSLSetting[] = [
  { id: '1', ratio: 100, sellAmount: 50 },
  { id: '2', ratio: 300, sellAmount: 50 },
  { id: '3', ratio: -50, sellAmount: 100 },
]

export function TPSLSettings({
  onChange,
  disabled = false,
  value,
}: {
  onChange?: (settings: TPSLSetting[]) => void
  disabled?: boolean
  value?: TPSLSetting[]
}) {
  const [settings, setSettings] = useState<TPSLSetting[]>(value ?? defaultSettings)

  useEffect(() => {
    if (value) setSettings(value)
  }, [value])

  const updateSettings = (newSettings: TPSLSetting[]) => {
    setSettings(newSettings)
    if (onChange) onChange(newSettings)
  }

  const getExitMessage = () => {
    const tpTotal = settings
      .filter((s) => s.ratio > 0)
      .reduce((sum, s) => sum + s.sellAmount, 0)
    const slTotal = settings
      .filter((s) => s.ratio < 0)
      .reduce((sum, s) => sum + s.sellAmount, 0)

    const missing = []
    if (tpTotal < 100) missing.push(`${100 - tpTotal}% TP`)
    if (slTotal < 100) missing.push(`${100 - slTotal}% SL`)
    return missing.length > 0
      ? `${missing.join(', ')} required to exit fully`
      : ''
  }

  const handleTPSLChange = (index: number, ratio: number) => {
    const newSettings = [...settings]
    newSettings[index].ratio = ratio
    updateSettings(newSettings)
  }

  const handleSellAmountChange = (index: number, amount: number) => {
    const newSettings = [...settings]
    newSettings[index].sellAmount = amount
    updateSettings(newSettings)
  }

  return (
    <div className='space-y-1'>
      {settings.map((setting, index) => (
        <div key={setting.id} className='flex items-start gap-2'>
          <TPSLInput
            value={setting.ratio}
            onChange={(ratio) => handleTPSLChange(index, ratio)}
            existingValues={settings
              .filter((s) => s.id !== setting.id)
              .map((s) => s.ratio)}
            disabled={disabled}
          />
          <SellAmountInput
            value={setting.sellAmount}
            onChange={(amount) => handleSellAmountChange(index, amount)}
            disabled={disabled}
          />
          <Button
            variant='ghost'
            size='icon'
            onClick={() => {
              const newSettings = settings.filter((s) => s.id !== setting.id)
              updateSettings(newSettings)
            }}
            disabled={disabled}
          >
            <IconTrash className='size-4' />
          </Button>
        </div>
      ))}

      {getExitMessage() && (
        <p className='text-sm font-medium text-red-500'>{getExitMessage()}</p>
      )}

      {settings.length < 5 && (
        <Button
          variant='outline'
          className='w-full'
          onClick={() => {
            const newSettings = [
              ...settings,
              {
                id: Date.now().toString(),
                ratio: 0,
                sellAmount: 0,
              },
            ]
            updateSettings(newSettings)
          }}
          disabled={disabled}
        >
          <IconPlus className='mr-2 size-4' />
          Add
        </Button>
      )}
    </div>
  )
}
