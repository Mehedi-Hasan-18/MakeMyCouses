import { NextResponse } from 'next/server'
import { fetchPlaylistCourse } from '@/lib/youtube'

const playlistIdPattern = /^[A-Za-z0-9_-]{10,128}$/

export async function GET(_request: Request, { params }: { params: Promise<{ playlistId: string }> }) {
  const { playlistId } = await params
  if (!playlistIdPattern.test(playlistId)) {
    return NextResponse.json({ error: 'Invalid playlist link.' }, { status: 400 })
  }

  try {
    return NextResponse.json(await fetchPlaylistCourse(playlistId), {
      headers: { 'Cache-Control': 'private, no-store' },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load this playlist right now.'
    const status = message.includes('not configured') ? 503 : 502
    return NextResponse.json({ error: message }, { status })
  }
}
