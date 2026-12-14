import Image from 'next/image'

const galleryImages = [
  {
    src: '/images/courseflow-study-notes.png',
    alt: 'Handwritten programming notes and diagrams beside a pencil',
    position: 'h-56 sm:h-60 lg:h-[300px]',
  },
  {
    src: '/images/courseflow-coding-laptop.png',
    alt: 'Laptop displaying an out-of-focus code editor on a dark desk',
    position: 'h-64 sm:h-72 lg:h-[420px]',
  },
  {
    src: '/images/courseflow-learner-coding.png',
    alt: 'Student learning to code with an open notebook beside a laptop',
    position: 'h-56 sm:h-60 lg:h-[300px]',
  },
]

export function HeroGallery() {
  return (
    <div className="grid grid-cols-3 items-center gap-3 sm:gap-4 lg:gap-3" role="group" aria-label="Study and programming imagery">
      {galleryImages.map((image, index) => (
        <figure key={image.src} className={`relative ${image.position} overflow-hidden rounded-2xl bg-card shadow-xl shadow-black/20`}>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 20vw, 32vw"
            priority={index === 1}
            className="object-cover"
          />
        </figure>
      ))}
    </div>
  )
}
