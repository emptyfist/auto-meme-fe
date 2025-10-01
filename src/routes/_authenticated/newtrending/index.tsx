import { createFileRoute } from '@tanstack/react-router'
import NewTrending from '@/features/newtrending'

export const Route = createFileRoute('/_authenticated/newtrending/')({
  component: NewTrending,
})
