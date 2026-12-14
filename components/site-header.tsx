'use client'

import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen } from 'lucide-react'

type SiteHeaderProps = {
  action?: ReactNode
  bordered?: boolean
  containerClassName?: string
}

export function SiteHeader({
  action,
  bordered = false,
  containerClassName = 'mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-6 sm:px-8',
}: SiteHeaderProps) {
  const pathname = usePathname()
  const isMyCourses = pathname === '/my-courses'

  return (
    <header className={bordered ? 'border-b border-border bg-card' : undefined}>
      <div className={containerClassName}>
        <Link href="/" className="flex items-center gap-2.5" aria-label="MakeMyCourse home">
          <Image
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-0gCPCCx3MQDg4yq23dvvXNQ5eyIC5R.png"
            alt=""
            width={44}
            height={44}
            unoptimized
            className="size-11 shrink-0 object-contain"
          />
          <span className="text-[17px] font-semibold italic tracking-tight text-primary">MakeMyCourse</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          {action}
          <nav aria-label="Main navigation">
            <Link
              href="/my-courses"
              aria-current={isMyCourses ? 'page' : undefined}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                isMyCourses
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <BookOpen size={16} aria-hidden="true" /> My courses
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
