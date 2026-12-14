import { Analytics } from '@vercel/analytics/next'
import { IBM_Plex_Sans } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-ibm-plex-sans',
})

export const metadata: Metadata = {
  title: 'MakeMyCourse — YouTube Playlist to Course',
  description: 'Turn a YouTube playlist into a focused course. Watch each module and track your progress.',
  generator: 'MakeMyCourse',
  icons: {
    icon: [
      {
        url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-0gCPCCx3MQDg4yq23dvvXNQ5eyIC5R.png',
        type: 'image/png',
        sizes: '512x512',
      },
    ],
    apple: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-0gCPCCx3MQDg4yq23dvvXNQ5eyIC5R.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#101411',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${ibmPlexSans.variable} bg-background`}>
      <body className="font-sans">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
