import Image from 'next/image'
import Link from 'next/link'

import { MissingPhotoFallback } from '@/components/site/MissingPhotoFallback'
import { Card, CardContent } from '@/components/ui/card'
import { getMediaUrl } from '@/lib/media'

type Props = {
  name: string
  href: string
  role?: string | null
  photo?: unknown
}

export function PersonCard({ name, href, role, photo }: Props) {
  const img = getMediaUrl(photo)
  return (
    <Card className="group h-full">
      <Link href={href} className="block h-full">
        <CardContent className="flex items-center gap-4 p-5">
          {img ? (
            <div className="relative size-16 shrink-0 overflow-hidden rounded-full bg-(--color-muted)">
              <Image src={img} alt="" fill sizes="64px" className="object-cover" />
            </div>
          ) : (
            <MissingPhotoFallback name={name} shape="circle" size="md" />
          )}
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-neutral-900 group-hover:text-(--color-primary)">
              {name}
            </p>
            {role ? (
              <p className="truncate text-sm text-(--color-muted-foreground)">{role}</p>
            ) : null}
          </div>
        </CardContent>
      </Link>
    </Card>
  )
}
