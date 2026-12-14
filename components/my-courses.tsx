'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { BookOpen, Clock3, Play, Plus, Trash2 } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { getCourseProgress, removeMyCourse, type CourseProgress, type SavedCourse } from '@/lib/my-courses'
import { useMyCourses } from '@/lib/use-my-courses'

const PAGE_SIZE = 5

export function MyCourses() {
  const courses = useMyCourses()
  const [isReady, setIsReady] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const loadMoreRef = useRef<HTMLDivElement>(null)
  const [, refreshProgress] = useState(0)

  const visibleCourses = courses.slice(0, visibleCount)
  const hasMore = visibleCount < courses.length

  const loadMore = useCallback(() => {
    setVisibleCount((count) => Math.min(count + PAGE_SIZE, courses.length))
  }, [courses.length])

  useEffect(() => {
    setIsReady(true)
    const refresh = () => refreshProgress((tick) => tick + 1)
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  useEffect(() => {
    if (!hasMore) return
    const sentinel = loadMoreRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore()
      },
      { rootMargin: '240px 0px' },
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, isReady, loadMore])

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-9 sm:px-8 sm:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-muted-foreground">YOUR LIBRARY</p>
            <h1 className="text-balance text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">My courses</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {!isReady
                ? 'Loading your courses…'
                : courses.length === 0
                  ? 'Courses you build will show up here.'
                  : `${courses.length} ${courses.length === 1 ? 'course' : 'courses'} in your library.`}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Plus size={16} aria-hidden="true" /> Add course
          </Link>
        </div>

        {!isReady ? (
          <CourseGridSkeleton />
        ) : courses.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="mt-8 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCourses.map((course) => (
              <li key={course.playlistId}>
                <CourseCard
                  course={course}
                  progress={getCourseProgress(course.playlistId, course.moduleCount)}
                  onRemove={removeMyCourse}
                />
              </li>
            ))}
          </ul>
        )}

        {isReady && hasMore && (
          <div ref={loadMoreRef} className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={loadMore}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Load more courses
            </button>
          </div>
        )}
      </div>
    </main>
  )
}

function CourseCard({
  course,
  progress,
  onRemove,
}: {
  course: SavedCourse
  progress: CourseProgress
  onRemove: (playlistId: string) => void
}) {
  const moduleLabel = `${progress.total} ${progress.total === 1 ? 'module' : 'modules'}`
  const isComplete = progress.total > 0 && progress.completed === progress.total

  return (
    <article className="group relative h-full overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-muted-foreground/30">
      <Link
        href={`/course/${encodeURIComponent(course.playlistId)}`}
        className="block h-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        <div className="relative aspect-video overflow-hidden bg-muted">
          {course.thumbnail ? (
            <Image
              src={course.thumbnail}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 92vw"
              unoptimized
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : null}
          <span className="absolute inset-0 flex items-center justify-center bg-foreground/25 opacity-0 transition-opacity group-hover:opacity-100 motion-reduce:transition-none">
            <span className="flex size-11 items-center justify-center rounded-full bg-background/90 text-foreground">
              <Play size={18} fill="currentColor" aria-hidden="true" />
            </span>
          </span>
          {isComplete && (
            <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
              Completed
            </span>
          )}
        </div>

        <div className="p-4">
          <h2 className="line-clamp-2 text-base font-semibold leading-snug tracking-tight">{course.title}</h2>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock3 size={13} aria-hidden="true" /> {moduleLabel}
          </p>

          <div className="mt-3.5 flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>
              {progress.completed} of {progress.total} completed
            </span>
            <span className="font-semibold tabular-nums text-foreground">{progress.percent}%</span>
          </div>
          <div
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-background"
            role="progressbar"
            aria-label={`${course.title} completion`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.percent}
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={() => onRemove(course.playlistId)}
        aria-label={`Remove ${course.title} from my courses`}
        title="Remove from my courses"
        className="absolute right-2.5 top-2.5 z-10 flex size-9 items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground backdrop-blur transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Trash2 size={16} aria-hidden="true" />
      </button>
    </article>
  )
}

function EmptyState() {
  return (
    <section className="mt-8 rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center sm:py-20">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted text-primary">
        <BookOpen size={24} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-semibold tracking-tight">No courses yet</h2>
      <p className="mx-auto mt-2 max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
        Paste a public YouTube playlist link and we&apos;ll turn it into a course with progress tracking.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Plus size={16} aria-hidden="true" /> Build your first course
      </Link>
    </section>
  )
}

function CourseGridSkeleton() {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading your courses">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border border-border bg-card" aria-hidden="true">
          <div className="aspect-video animate-pulse bg-muted motion-reduce:animate-none" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-4/5 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
            <div className="h-3 w-1/3 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
            <div className="h-1.5 w-full animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
          </div>
        </div>
      ))}
    </div>
  )
}
