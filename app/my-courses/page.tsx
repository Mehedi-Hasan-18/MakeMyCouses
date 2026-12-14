import type { Metadata } from 'next'
import { MyCourses } from '@/components/my-courses'

export const metadata: Metadata = {
  title: 'My courses — MakeMyCourse',
  description: 'Every YouTube playlist you turned into a course, with progress and the next module to watch.',
}

export default function MyCoursesPage() {
  return <MyCourses />
}
