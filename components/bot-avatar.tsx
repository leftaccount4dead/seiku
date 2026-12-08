import Image from 'next/image'
import { cn } from '@/lib/utils'

export function BotAvatar({ className, label = 'Seiku avatar' }: { className?: string; label?: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      className={cn('relative isolate inline-flex size-9 shrink-0 overflow-hidden rounded-full bg-primary/10 ring-1 ring-primary/40', className)}
    >
      <Image
        src="/seiku.png"
        alt=""
        aria-hidden
        fill
        priority
        unoptimized
        sizes="56px"
        className="scale-[2.5] object-cover"
        style={{ objectPosition: '0% 42%', transformOrigin: '0% 42%' }}
      />
    </span>
  )
}
