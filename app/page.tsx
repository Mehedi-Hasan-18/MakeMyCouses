'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Link2, ListVideo, LoaderCircle } from 'lucide-react'
import { HeroGallery } from '@/components/hero-gallery'
import { SiteHeader } from '@/components/site-header'

function getPlaylistId(value: string) {
  try {
    const url = new URL(value.trim())
    const host = url.hostname.replace(/^www\./, '').toLowerCase()
    if (!['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'].includes(host)) return null
    const id = url.searchParams.get('list')
    return id && /^[A-Za-z0-9_-]{10,128}$/.test(id) ? id : null
  } catch {
    return null
  }
}

export default function HomePage() {
  const router = useRouter()
  const [playlistUrl, setPlaylistUrl] = useState('')
  const [error, setError] = useState('')
  const [isBuilding, setIsBuilding] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const playlistId = getPlaylistId(playlistUrl)
    if (!playlistId) {
      setError('Enter a valid YouTube playlist link to continue.')
      return
    }
    setError('')
    setIsBuilding(true)
    router.push(`/course/${encodeURIComponent(playlistId)}`)
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader
        action={
          <span className="hidden items-center gap-2 text-sm text-muted-foreground md:flex">
            <ListVideo size={16} /> YouTube playlist to course
          </span>
        }
      />

      <section className="mx-auto grid min-h-[calc(100svh-88px)] w-full max-w-7xl items-center gap-10 px-5 py-6 sm:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] sm:gap-8 sm:px-8 sm:py-4 lg:gap-12 lg:py-8">
        <div className="max-w-xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-medium text-muted-foreground">
            <span className="size-2 rounded-full bg-primary" />
            Learn by doing, at your own pace
          </p>
          <h1 className="max-w-xl text-balance text-4xl font-medium leading-[1.02] tracking-[-0.055em] sm:text-[2.6rem] lg:text-[4.25rem]">
            Turn any playlist into a{' '}
            <span className="relative inline-block text-primary">
              course
              <svg
                aria-hidden="true"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-[0.08em] left-0 h-[0.18em] w-full text-primary/55"
              >
                <path
                  d="M2 6C45 12 155 12 198 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  className="underline-curve"
                />
              </svg>
            </span>
            <span className="text-primary">.</span>
          </h1>
          <p className="mt-5 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Follow each lesson, keep your place, and make steady progress.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 max-w-xl">
            <label htmlFor="playlist-url" className="mb-2.5 block text-sm font-semibold">YouTube playlist link</label>
            <div className="flex flex-col gap-2 rounded-full border border-border bg-card p-2 lg:flex-row lg:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <Link2 size={19} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                  id="playlist-url"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  value={playlistUrl}
                  onChange={(event) => setPlaylistUrl(event.target.value)}
                  placeholder="https://youtube.com/playlist?list=..."
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'playlist-error' : 'playlist-help'}
                  className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/75"
                />
              </div>
              <button
                type="submit"
                disabled={isBuilding}
                aria-busy={isBuilding}
                aria-label={isBuilding ? 'Building your course' : 'Build course'}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Build course
                {isBuilding ? (
                  <LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                ) : (
                  <ArrowRight size={16} aria-hidden="true" />
                )}
              </button>
            </div>
            {error ? (
              <p id="playlist-error" className="mt-2.5 text-sm text-primary" role="alert">{error}</p>
            ) : (
              <p id="playlist-help" className="mt-2.5 text-sm text-muted-foreground">Paste a public playlist link to get started.</p>
            )}
          </form>

        </div>

        <HeroGallery />
      </section>
    </main>
  )
}
