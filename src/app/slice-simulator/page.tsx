import {
  getSlices,
  SliceSimulator,
  type SliceSimulatorParams,
} from '@slicemachine/adapter-next/simulator'
import { notFound } from 'next/navigation'

import { SliceRenderer } from '@/components/SliceRenderer'
import type { PrismicSlice } from '@/slices/slice.types'

export default async function SliceSimulatorPage({
  searchParams,
}: SliceSimulatorParams) {
  if (process.env.NODE_ENV === 'production') {
    notFound()
  }

  const { state } = await searchParams
  const slices = getSlices(state) as PrismicSlice[]
  // SliceRenderer is an async Server Component invoked as a function here.
  // oxlint-disable-next-line react/capitalized-calls
  const renderedSlices = await SliceRenderer({ slices })

  return (
    <SliceSimulator background="#05050a">
      <main className="mx-auto w-full max-w-5xl px-4 py-10 text-ink sm:px-6">
        {renderedSlices}
      </main>
    </SliceSimulator>
  )
}
