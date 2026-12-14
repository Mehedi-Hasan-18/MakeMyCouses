export type SavedCourse = {
  playlistId: string
  title: string
  thumbnail: string
  moduleCount: number
  addedAt: number
  lastOpenedAt: number
}

export const MY_COURSES_KEY = 'courseflow:courses'
export const COURSE_PROGRESS_PREFIX = 'courseflow:completed:'
const UPDATE_EVENT = 'courseflow:courses-updated'

const EMPTY_COURSES: SavedCourse[] = []

let snapshot: SavedCourse[] | null = null

function isSavedCourse(value: unknown): value is SavedCourse {
  if (!value || typeof value !== 'object') return false
  const course = value as Partial<SavedCourse>
  return (
    typeof course.playlistId === 'string' &&
    typeof course.title === 'string' &&
    typeof course.thumbnail === 'string' &&
    typeof course.moduleCount === 'number' &&
    typeof course.addedAt === 'number' &&
    typeof course.lastOpenedAt === 'number'
  )
}

function parseCourses(): SavedCourse[] {
  try {
    const raw = window.localStorage.getItem(MY_COURSES_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(isSavedCourse)
      .sort((a, b) => b.lastOpenedAt - a.lastOpenedAt)
  } catch {
    return []
  }
}

/** Cached snapshot for useSyncExternalStore. Must stay stable between writes. */
export function getCoursesSnapshot(): SavedCourse[] {
  if (typeof window === 'undefined') return EMPTY_COURSES
  if (!snapshot) snapshot = parseCourses()
  return snapshot
}

export function getServerCoursesSnapshot(): SavedCourse[] {
  return EMPTY_COURSES
}

export function subscribeToCourses(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {}

  const handleUpdate = () => {
    snapshot = null
    onChange()
  }
  const handleStorage = (event: StorageEvent) => {
    if (!event.key || event.key === MY_COURSES_KEY) handleUpdate()
    else if (event.key.startsWith(COURSE_PROGRESS_PREFIX)) onChange()
  }

  window.addEventListener(UPDATE_EVENT, handleUpdate)
  window.addEventListener('storage', handleStorage)
  return () => {
    window.removeEventListener(UPDATE_EVENT, handleUpdate)
    window.removeEventListener('storage', handleStorage)
  }
}

function writeCourses(courses: SavedCourse[]) {
  if (typeof window === 'undefined') return
  snapshot = courses
  try {
    window.localStorage.setItem(MY_COURSES_KEY, JSON.stringify(courses))
  } catch {
    // Storage can be unavailable (private mode, quota); keep the in-memory list usable.
  }
  window.dispatchEvent(new Event(UPDATE_EVENT))
}

export type CourseProgress = {
  completed: number
  total: number
  percent: number
}

export function getCourseProgress(playlistId: string, moduleCount: number): CourseProgress {
  const total = Number.isFinite(moduleCount) ? Math.max(0, Math.trunc(moduleCount)) : 0
  let completed = 0

  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(`${COURSE_PROGRESS_PREFIX}${playlistId}`)
      const ids: unknown = raw ? JSON.parse(raw) : []
      if (Array.isArray(ids)) completed = ids.filter((id): id is string => typeof id === 'string').length
    } catch {
      completed = 0
    }
  }

  completed = Math.min(completed, total)
  return { completed, total, percent: total > 0 ? Math.round((completed / total) * 100) : 0 }
}

/** Adds a course to the library, or refreshes it if it is already there. */
export function saveMyCourse(course: Omit<SavedCourse, 'addedAt' | 'lastOpenedAt'>) {
  if (typeof window === 'undefined') return
  const now = Date.now()
  const existing = getCoursesSnapshot()
  const previous = existing.find((item) => item.playlistId === course.playlistId)
  const next: SavedCourse = {
    ...course,
    addedAt: previous?.addedAt ?? now,
    lastOpenedAt: now,
  }
  writeCourses([next, ...existing.filter((item) => item.playlistId !== course.playlistId)])
}

export function removeMyCourse(playlistId: string) {
  if (typeof window === 'undefined') return
  writeCourses(getCoursesSnapshot().filter((course) => course.playlistId !== playlistId))
}
