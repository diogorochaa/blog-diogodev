import { NextResponse } from 'next/server'

import { PostService } from '@/services'

export const revalidate = 60

export async function GET() {
  const items = await PostService.getSearchIndexWithContent()

  return NextResponse.json(
    { items },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    },
  )
}
