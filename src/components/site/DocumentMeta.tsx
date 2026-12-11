import { Badge } from '@/components/ui/badge'
import { documentTypeLabel } from '@/lib/documents'
import { formatDateShort } from '@/lib/dates'

type Props = {
  documentType?: string | null
  sourceYear?: number | null
  publishedAt?: string | null
}

/** Méta inline (badge type · année · date). Partagé listing + détail doc. */
export function DocumentMeta({ documentType, sourceYear, publishedAt }: Props) {
  const label = documentTypeLabel(documentType)
  const date = formatDateShort(publishedAt)
  if (!label && !sourceYear && !date) return null
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-(--color-muted-foreground)">
      {label ? <Badge variant="secondary">{label}</Badge> : null}
      {sourceYear ? <span>{sourceYear}</span> : null}
      {date ? <span>· {date}</span> : null}
    </div>
  )
}
