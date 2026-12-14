import { CoursePlayer } from '@/components/course-player'

export default async function CoursePage({ params }: { params: Promise<{ playlistId: string }> }) {
  const { playlistId } = await params
  return <CoursePlayer playlistId={playlistId} />
}
