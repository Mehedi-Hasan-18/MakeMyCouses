# MakeMyCourse

Turn any public YouTube playlist into a focused, self-paced course. Paste a playlist link, get an ordered list of lessons, and track your progress as you watch — all in the browser.

## Features

- **Playlist to course** — paste a YouTube playlist URL to build a course from its videos.
- **Lesson player** — watch each lesson in sequence and mark videos as complete.
- **Progress tracking** — completion state is saved per course, with a progress bar and "next lesson" flow.
- **My Courses** — every course you open is saved locally with its progress and last-opened time.
- **Dark, responsive UI** — mobile-friendly layout with an animated accent theme.

## Tech Stack

- [Next.js](https://nextjs.org/) 16 (App Router) and React 19
- TypeScript
- Tailwind CSS v4
- SWR for client-side data fetching
- YouTube Data API v3

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm
- A YouTube Data API v3 key

### Setup

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create a `.env` file in the project root and add your API key:

   ```env
   YOUTUBE_API_KEY=your_youtube_api_key
   ```

3. Start the development server:

   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Run the production build |

## Routes

| Route | Description |
| --- | --- |
| `/` | Landing page with the playlist link form |
| `/course/[playlistId]` | Course player for a playlist |
| `/my-courses` | Saved courses and their progress |
| `/api/playlists/[playlistId]` | API route that fetches playlist data from YouTube |

## Notes

- The playlist must be public for the YouTube API to return its videos.
- Courses and progress are stored in `localStorage`, so no account or database is required.
