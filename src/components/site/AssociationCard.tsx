import Image from 'next/image'
import Link from 'next/link'

import { LogoFallback } from '@/components/site/LogoFallback'
import { Card, CardContent } from '@/components/ui/card'
import { getMediaUrl } from '@/lib/media'

type Props = {
  title: string
  slug: string
  logo?: unknown
}

export function AssociationCard({ title, slug, logo }: Props) {
  const img = getMediaUrl(logo)
  return (
    <Card className="group h-full">
      <Link href={`/associations/${slug}`} className="block h-full">
        <CardContent className="flex items-center gap-4 p-5">
          {img ? (
            <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-(--color-border) bg-(--color-card)">
              <Image src={img} alt="" width={56} height={56} className="object-contain" />
            </div>
          ) : (
            <LogoFallback name={title} size="md" />
          )}
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-neutral-900 group-hover:text-(--color-primary)">
              {title}
            </p>
          </div>
        </CardContent>
      </Link>
    </Card>
  )
}
