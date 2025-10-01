// src/components/token/TokenItemSkeleton.tsx
import { MyCard } from '@/components/ui/my-card'
import { Skeleton } from '@/components/ui/skeleton'

export function TokenItemSkeleton({
  view = 'grid',
}: {
  view?: 'grid' | 'list'
}) {
  if (view === 'grid') {
    return (
      <MyCard className='border p-3'>
        <div className='flex h-20 items-stretch gap-3'>
          <div className='relative'>
            <Skeleton className='size-20 rounded-full' />
          </div>

          <div className='flex flex-1 flex-col justify-between py-1'>
            <Skeleton className='h-4 w-3/5 rounded' />
            <Skeleton className='h-3 w-2/5 rounded' />
            <Skeleton className='h-3 w-4/6 rounded' />
          </div>

          <div className='flex min-w-fit flex-col items-end justify-between text-right'>
            <Skeleton className='h-4 w-16 rounded' />
            <Skeleton className='h-8 w-16 rounded' />
          </div>
        </div>
      </MyCard>
    )
  }

  // list view skeleton
  return (
    <MyCard className='bg-card border px-3 py-2'>
      <div className='grid grid-cols-12 items-center gap-2'>
        <div className='col-span-3 flex items-center gap-2'>
          <Skeleton className='size-8 rounded-full' />
          <div className='flex-1 space-y-1'>
            <Skeleton className='h-3 w-24 rounded' />
            <Skeleton className='h-3 w-16 rounded' />
          </div>
        </div>

        <div className='col-span-1 flex justify-center'>
          <Skeleton className='h-5 w-10 rounded' />
        </div>

        <div className='col-span-2 text-center'>
          <Skeleton className='mx-auto h-4 w-16 rounded' />
        </div>

        <div className='col-span-2 hidden text-center sm:block'>
          <Skeleton className='mx-auto h-3 w-20 rounded' />
        </div>

        <div className='col-span-2 hidden text-center sm:block'>
          <Skeleton className='mx-auto h-3 w-14 rounded' />
        </div>

        <div className='col-span-1 hidden text-center sm:block'>
          <Skeleton className='mx-auto h-3 w-10 rounded' />
        </div>

        <div className='col-span-1 flex justify-end'>
          <Skeleton className='h-8 w-20 rounded' />
        </div>
      </div>
    </MyCard>
  )
}
