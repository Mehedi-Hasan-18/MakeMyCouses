'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import useSWR from 'swr'
import { ArrowLeft, Check, CircleAlert, Clock3, Play, RotateCcw } from 'lucide-react'
import type { PlaylistCourse } from '@/lib/youtube'

type CoursePlayerProps = { playlistId: string }

async function fetchCourse(url: string): Promise<PlaylistCourse> {
  const response = await fetch(url)
  const data = await response.json()
  if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'We could not load this playlist. Please try again.')
  return data as PlaylistCourse
}

export function CoursePlayer({ playlistId }: CoursePlayerProps) {
  const { data, error } = useSWR<PlaylistCourse, Error>(`/api/playlists/${encodeURIComponent(playlistId)}`, fetchCourse, { shouldRetryOnError: false })

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
        <section className="w-full max-w-md rounded-2xl border border-border bg-card p-7 text-center sm:p-9">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-primary"><CircleAlert size={22} /></span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Couldn&apos;t load this course</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{error.message}</p>
          <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <ArrowLeft size={16} /> Try another playlist
          </Link>
        </section>
      </main>
    )
  }

  if (!data) return <CourseLoadingSkeleton />

  return <CourseContent course={data} />
}

function CourseLoadingSkeleton() {
  return (
    <main className="min-h-screen bg-background text-foreground" aria-busy="true" aria-label="Course loading">
      <p className="sr-only" role="status">Loading course content</p>
      <div aria-hidden="true">
        <header className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
            <SkeletonBlock className="h-11 w-40" />
            <SkeletonBlock className="h-9 w-28 rounded-full" />
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
          <div className="mb-7 max-w-3xl space-y-3">
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-10 w-3/4 max-w-md" />
            <SkeletonBlock className="h-4 w-40" />
          </div>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <section>
              <div className="aspect-video animate-pulse rounded-2xl bg-card motion-reduce:animate-none" />
              <div className="mt-5 flex items-center justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <SkeletonBlock className="h-6 w-2/3" />
                  <SkeletonBlock className="h-4 w-1/3" />
                </div>
                <SkeletonBlock className="h-12 w-36 rounded-full" />
              </div>
            </section>
            <aside className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="space-y-3 border-b border-border p-5">
                <SkeletonBlock className="h-5 w-2/3" />
                <SkeletonBlock className="h-3 w-1/2" />
                <SkeletonBlock className="h-2 w-full rounded-full" />
              </div>
              <div className="divide-y divide-border">
                {Array.from({ length: 5 }, (_, index) => (
                  <div key={index} className="flex items-center gap-3 p-4">
                    <SkeletonBlock className="size-12 shrink-0" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <SkeletonBlock className="h-4 w-4/5" />
                      <SkeletonBlock className="h-3 w-2/5" />
                    </div>
                    <SkeletonBlock className="size-5 shrink-0 rounded-full" />
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </main>
  )
}

function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl bg-muted motion-reduce:animate-none ${className}`} />
}

function CourseContent({ course }: { course: PlaylistCourse }) {
  const storageKey = `courseflow:completed:${course.playlistId}`
  const [activeVideoId, setActiveVideoId] = useState(course.videos[0]?.videoId ?? '')
  const [completed, setCompleted] = useState<string[]>([])
  const [progressReady, setProgressReady] = useState(false)
  const activeIndex = course.videos.findIndex((video) => video.videoId === activeVideoId)
  const activeVideo = course.videos[activeIndex] ?? course.videos[0]
  const percent = useMemo(() => course.videos.length ? Math.round((completed.length / course.videos.length) * 100) : 0, [completed.length, course.videos.length])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]')
      if (Array.isArray(saved)) setCompleted(saved.filter((id): id is string => typeof id === 'string' && course.videos.some((video) => video.videoId === id)))
    } catch {
      setCompleted([])
    } finally {
      setProgressReady(true)
    }
  }, [course.videos, storageKey])

  useEffect(() => {
    if (progressReady) localStorage.setItem(storageKey, JSON.stringify(completed))
  }, [completed, progressReady, storageKey])

  function toggleCompleted(videoId: string) {
    setCompleted((current) => current.includes(videoId) ? current.filter((id) => id !== videoId) : [...current, videoId])
  }

  function selectNext() {
    if (activeIndex < course.videos.length - 1) setActiveVideoId(course.videos[activeIndex + 1].videoId)
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="MakeMyCourse home">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-0gCPCCx3MQDg4yq23dvvXNQ5eyIC5R.png"
              alt=""
              width={44}
              height={44}
              unoptimized
              className="size-11 shrink-0 object-contain"
            />
            <span className="text-[17px] font-semibold tracking-tight">MakeMyCourse</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <ArrowLeft size={16} /> New playlist
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8 sm:py-10">
        <div className="mb-7 max-w-3xl">
          <p className="mb-2 text-sm font-medium text-muted-foreground">YOUR COURSE</p>
          <h1 className="text-balance text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">{course.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{course.videos.length} {course.videos.length === 1 ? 'module' : 'modules'}</p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section className="min-w-0" aria-label="Video player">
            <div className="overflow-hidden rounded-2xl bg-foreground shadow-sm">
              <div className="aspect-video">
                {activeVideo && (
                  <iframe
                    key={activeVideo.videoId}
                    className="size-full"
                    src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(activeVideo.videoId)}?rel=0`}
                    title={activeVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                )}
              </div>
            </div>
            {activeVideo && (
              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-muted-foreground">MODULE {String(activeIndex + 1).padStart(2, '0')}</p>
                  <h2 className="mt-1 text-xl font-semibold leading-snug tracking-tight">{activeVideo.title}</h2>
                </div>
                <button
                  onClick={() => toggleCompleted(activeVideo.videoId)}
                  aria-pressed={completed.includes(activeVideo.videoId)}
                  className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${completed.includes(activeVideo.videoId) ? 'bg-muted text-foreground' : 'bg-primary text-primary-foreground hover:opacity-90'}`}
                >
                  {completed.includes(activeVideo.videoId) ? <><Check size={17} /> Completed</> : <><Check size={17} /> Mark complete</>}
                </button>
              </div>
            )}
            {activeIndex < course.videos.length - 1 && (
              <button onClick={selectNext} className="mt-6 inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                <Play size={15} /> Next module
              </button>
            )}
          </section>

          <aside className="overflow-hidden rounded-2xl border border-border bg-card" aria-label="Course modules">
            <div className="border-b border-border px-5 py-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold tracking-tight">Course progress</h2>
                <span className="text-sm font-semibold tabular-nums">{percent}%</span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Course completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${percent}%` }} />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-sm text-muted-foreground">
                <span>{completed.length} of {course.videos.length} completed</span>
                {completed.length > 0 && (
                  <button className="inline-flex items-center gap-1.5 rounded px-1 py-0.5 hover:text-foreground" onClick={() => setCompleted([])} aria-label="Reset course progress">
                    <RotateCcw size={13} /> Reset
                  </button>
                )}
              </div>
            </div>
            <ol className="max-h-[min(65vh,640px)] divide-y divide-border overflow-y-auto">
              {course.videos.map((video, index) => {
                const isActive = video.videoId === activeVideo?.videoId
                const isComplete = completed.includes(video.videoId)
                return (
                  <li key={video.videoId} className={`flex items-center gap-3 px-4 py-3.5 transition-colors ${isActive ? 'bg-muted/70' : 'hover:bg-muted/40'}`}>
                    <button
                      onClick={() => setActiveVideoId(video.videoId)}
                      aria-current={isActive ? 'step' : undefined}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <span className="relative h-[52px] w-[88px] shrink-0 overflow-hidden rounded-lg bg-muted">
                        <Image src={video.thumbnail} alt="" fill sizes="88px" className="object-cover" unoptimized />
                        {isActive && <span className="absolute inset-0 flex items-center justify-center bg-foreground/30 text-white"><Play size={18} fill="currentColor" /></span>}
                      </span>
                      <span className="min-w-0">
                        <span className="mb-1 block text-xs font-medium text-muted-foreground">{String(index + 1).padStart(2, '0')} <span className="px-1">·</span> <Clock3 className="mr-1 inline size-3" /> VIDEO</span>
                        <span className="line-clamp-2 text-sm font-medium leading-snug">{video.title}</span>
                      </span>
                    </button>
                    <button
                      onClick={() => toggleCompleted(video.videoId)}
                      aria-label={`${isComplete ? 'Mark incomplete' : 'Mark complete'}: ${video.title}`}
                      aria-pressed={isComplete}
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${isComplete ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:border-primary hover:text-primary'}`}
                    >
                      <Check size={15} />
                    </button>
                  </li>
                )
              })}
            </ol>
          </aside>
        </div>
      </div>
    </main>
  )
}
