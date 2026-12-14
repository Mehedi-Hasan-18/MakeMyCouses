'use client'

import { useSyncExternalStore } from 'react'
import {
  getCoursesSnapshot,
  getServerCoursesSnapshot,
  subscribeToCourses,
  type SavedCourse,
} from '@/lib/my-courses'

export function useMyCourses(): SavedCourse[] {
  return useSyncExternalStore(subscribeToCourses, getCoursesSnapshot, getServerCoursesSnapshot)
}
