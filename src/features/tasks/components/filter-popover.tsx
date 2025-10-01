import { useState } from 'react'
import { IconSearch, IconFilter } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface FilterValues {
  ageMin?: number
  ageMax?: number
  mktCapMin?: number
  mktCapMax?: number
  vol24hMin?: number
  vol24hMax?: number
  vol6hMin?: number
  vol6hMax?: number
  vol1hMin?: number
  vol1hMax?: number
  txCntMin?: number
  txCntMax?: number
}

interface FilterPopoverProps {
  search: string
  onSearchChange: (value: string) => void
  onFilterChange: (filters: FilterValues) => void
}

export function FilterPopover({
  search,
  onSearchChange,
  onFilterChange,
}: FilterPopoverProps) {
  const [filters, setFilters] = useState<FilterValues>({})

  const handleInputChange = (field: keyof FilterValues, value: string) => {
    const numValue = value === '' ? undefined : Number(value)
    const newFilters = { ...filters, [field]: numValue }
    setFilters(newFilters)
  }

  const handleClickApply = () => {
    onFilterChange(filters)
  }

  const handleClickReset = () => {
    const resetFilters: FilterValues = {}
    setFilters(resetFilters)
    onFilterChange(resetFilters)
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='outline'>
          <span className='flex items-center gap-1'>
            <IconFilter />
            Filter
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-100'>
        <div className='grid gap-4'>
          <div className='space-y-2'>
            <h4 className='leading-none font-medium'>Options</h4>
            <p className='text-muted-foreground text-sm'>Set the value.</p>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='search'>Search</Label>
            <div className='relative'>
              <IconSearch
                size={15}
                className='absolute top-1/2 left-2 -translate-y-1/2 stroke-slate-500'
              />
              <Input
                id='search'
                type='text'
                className='pl-8'
                placeholder='Search tokens...'
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
          </div>

          <div className='grid gap-2'>
            <div className='grid grid-cols-3 items-center gap-4'>
              <Label htmlFor='age-min'>Age</Label>
              <Input
                id='age-min'
                className='col-span-1 h-8 placeholder:text-right'
                placeholder='m'
                type='number'
                value={filters.ageMin || ''}
                onChange={(e) => handleInputChange('ageMin', e.target.value)}
              />
              <Input
                id='age-max'
                className='col-span-1 h-8 placeholder:text-right'
                placeholder='m'
                type='number'
                value={filters.ageMax || ''}
                onChange={(e) => handleInputChange('ageMax', e.target.value)}
              />
            </div>
            <div className='grid grid-cols-3 items-center gap-4'>
              <Label htmlFor='mkt-cap-min'>MKT Cap</Label>
              <Input
                id='mkt-cap-min'
                className='col-span-1 h-8 placeholder:text-right'
                placeholder='K'
                type='number'
                value={filters.mktCapMin || ''}
                onChange={(e) => handleInputChange('mktCapMin', e.target.value)}
              />
              <Input
                id='mkt-cap-max'
                className='col-span-1 h-8 placeholder:text-right'
                placeholder='K'
                type='number'
                value={filters.mktCapMax || ''}
                onChange={(e) => handleInputChange('mktCapMax', e.target.value)}
              />
            </div>
            <div className='grid grid-cols-3 items-center gap-4'>
              <Label htmlFor='vol-24h-min'>24h Vol</Label>
              <Input
                id='vol-24h-min'
                className='col-span-1 h-8 placeholder:text-right'
                placeholder='K'
                type='number'
                value={filters.vol24hMin || ''}
                onChange={(e) => handleInputChange('vol24hMin', e.target.value)}
              />
              <Input
                id='vol-24h-max'
                className='col-span-1 h-8 placeholder:text-right'
                placeholder='K'
                type='number'
                value={filters.vol24hMax || ''}
                onChange={(e) => handleInputChange('vol24hMax', e.target.value)}
              />
            </div>
            <div className='grid grid-cols-3 items-center gap-4'>
              <Label htmlFor='vol-6h-min'>6h Vol</Label>
              <Input
                id='vol-6h-min'
                className='col-span-1 h-8 placeholder:text-right'
                placeholder=''
                type='number'
                value={filters.vol6hMin || ''}
                onChange={(e) => handleInputChange('vol6hMin', e.target.value)}
              />
              <Input
                id='vol-6h-max'
                className='col-span-1 h-8 placeholder:text-right'
                placeholder=''
                type='number'
                value={filters.vol6hMax || ''}
                onChange={(e) => handleInputChange('vol6hMax', e.target.value)}
              />
            </div>
            <div className='grid grid-cols-3 items-center gap-4'>
              <Label htmlFor='vol-1h-min'>1h Vol</Label>
              <Input
                id='vol-1h-min'
                className='col-span-1 h-8 placeholder:text-right'
                placeholder=''
                type='number'
                value={filters.vol1hMin || ''}
                onChange={(e) => handleInputChange('vol1hMin', e.target.value)}
              />
              <Input
                id='vol-1h-max'
                className='col-span-1 h-8 placeholder:text-right'
                placeholder=''
                type='number'
                value={filters.vol1hMax || ''}
                onChange={(e) => handleInputChange('vol1hMax', e.target.value)}
              />
            </div>
            <div className='grid grid-cols-3 items-center gap-4'>
              <Label htmlFor='tx-cnt-min'>Tx cnt</Label>
              <Input
                id='tx-cnt-min'
                className='col-span-1 h-8'
                type='number'
                value={filters.txCntMin || ''}
                onChange={(e) => handleInputChange('txCntMin', e.target.value)}
              />
              <Input
                id='tx-cnt-max'
                className='col-span-1 h-8'
                type='number'
                value={filters.txCntMax || ''}
                onChange={(e) => handleInputChange('txCntMax', e.target.value)}
              />
            </div>
          </div>
          <div className='flex items-center justify-between'>
            <Button variant='outline' size='sm' onClick={handleClickReset}>
              Reset
            </Button>
            <Button
              variant='outline'
              size='sm'
              className='border border-green-300 bg-green-50 hover:bg-green-100 dark:border-green-700 dark:bg-green-950 dark:hover:bg-green-900'
              onClick={handleClickApply}
            >
              Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
