import { Download, FileText, ExternalLink } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { getMediaUrl } from '@/lib/media'

const TYPE_LABELS: Record<string, string> = {
  urbanisme: 'Urbanisme',
  arrete_maire: 'Arrêté du maire',
  conseil_municipal: 'Conseil municipal',
  brochure: 'Brochure',
  convocation: 'Convocation',
  autre: 'Autre',
}

type Props = {
  title: string
  documentType?: string | null
  sourceYear?: number | null
  publishedAt?: string | null
  file?: unknown
  legacyUrl?: string | null
  importNote?: string | null
}

function formatDate(iso?: string | null) {
  if (!iso) return null
  try {
    return new Date(iso).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  } catch {
    return iso
  }
}

export function DocumentCard({
  title,
  documentType,
  sourceYear,
  publishedAt,
  file,
  legacyUrl,
  importNote,
}: Props) {
  const fileUrl = getMediaUrl(file)
  const date = formatDate(publishedAt)
  const typeLabel =
    documentType && TYPE_LABELS[documentType] ? TYPE_LABELS[documentType] : documentType ?? null

  return (
    <Card className="flex h-full flex-col">
      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
          >
            <FileText className="size-5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-semibold leading-snug text-neutral-900">
              {title}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-(--color-muted-foreground)">
              {typeLabel ? <Badge variant="secondary">{typeLabel}</Badge> : null}
              {sourceYear ? <span>{sourceYear}</span> : null}
              {date ? <span>· {date}</span> : null}
            </div>
          </div>
        </div>

        <div className="mt-auto pt-2 text-sm">
          {fileUrl ? (
            <a
              href={fileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-(--color-primary) hover:text-primary-800 hover:underline"
            >
              <Download className="size-4" aria-hidden />
              Télécharger le document
            </a>
          ) : legacyUrl ? (
            <a
              href={legacyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-(--color-primary) hover:text-primary-800 hover:underline"
            >
              <ExternalLink className="size-4" aria-hidden />
              Lien d’origine
            </a>
          ) : (
            <span className="text-(--color-muted-foreground)">
              Fichier non disponible
            </span>
          )}
          {importNote ? (
            <p className="mt-2 text-xs italic text-(--color-muted-foreground)">{importNote}</p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
