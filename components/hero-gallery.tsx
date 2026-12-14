import Image from 'next/image'

export function HeroGallery() {
  return (
    <div className="relative w-full overflow-hidden">
      <Image
        src="/images/hero-youtube-thumbnails.png"
        alt="A glowing wall of YouTube video thumbnails fading into the dark"
        width={1376}
        height={768}
        priority
        sizes="100vw"
        className="h-[42vh] min-h-[280px] w-full object-cover object-center sm:h-[50vh] lg:h-[56vh]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background to-transparent"
      />
    </div>
  )
}
