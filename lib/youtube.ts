export type CourseVideo = {
  videoId: string
  title: string
  thumbnail: string
}

export type PlaylistCourse = {
  playlistId: string
  title: string
  videos: CourseVideo[]
}

type YouTubePage = {
  nextPageToken?: string
  items?: Array<{
    snippet?: {
      title?: string
      thumbnails?: {
        medium?: { url?: string }
        high?: { url?: string }
        default?: { url?: string }
      }
      resourceId?: { videoId?: string }
    }
  }>
}

type YouTubePlaylist = {
  items?: Array<{ snippet?: { title?: string } }>
}

export async function fetchPlaylistCourse(playlistId: string): Promise<PlaylistCourse> {
  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) throw new Error('The YouTube API is not configured for this app.')

  const playlistUrl = new URL('https://www.googleapis.com/youtube/v3/playlists')
  playlistUrl.search = new URLSearchParams({ part: 'snippet', id: playlistId, key: apiKey }).toString()
  const playlistResponse = await fetch(playlistUrl, { signal: AbortSignal.timeout(12000), cache: 'no-store' })
  const playlistData = await playlistResponse.json() as YouTubePlaylist
  if (!playlistResponse.ok) throw new Error('This playlist could not be loaded. Check that it is public and try again.')
  const title = playlistData.items?.[0]?.snippet?.title
  if (!title) throw new Error('We could not find that playlist. Check the link and try again.')

  const videos: CourseVideo[] = []
  let pageToken = ''
  do {
    const itemsUrl = new URL('https://www.googleapis.com/youtube/v3/playlistItems')
    const params = new URLSearchParams({ part: 'snippet', playlistId, maxResults: '50', key: apiKey })
    if (pageToken) params.set('pageToken', pageToken)
    itemsUrl.search = params.toString()
    const response = await fetch(itemsUrl, { signal: AbortSignal.timeout(12000), cache: 'no-store' })
    const data = await response.json() as YouTubePage
    if (!response.ok) throw new Error('Videos in this playlist could not be loaded. Check that it is public and try again.')

    for (const item of data.items ?? []) {
      const snippet = item.snippet
      const videoId = snippet?.resourceId?.videoId
      if (!videoId) continue
      videos.push({
        videoId,
        title: snippet.title || 'Untitled video',
        thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
      })
    }
    pageToken = data.nextPageToken || ''
  } while (pageToken)

  if (!videos.length) throw new Error('This playlist does not have any available videos.')
  return { playlistId, title, videos }
}
