import { Download, File, FileText, Image as ImageIcon, Paperclip } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { Media } from '@/payload-types'

export type AttachmentItem = {
  file?: (number | null) | Media | null
  label?: string | null
  description?: string | null
  id?: string | null
}

type Props = {
  items: AttachmentItem[]
  title?: string
  className?: string
}

function mediaOf(f: AttachmentItem['file']): Media | null {
  if (!f || typeof f !== 'object') return null
  if ('url' in f) return f as Media
  return null
}

function urlOf(media: Media | null): string | null {
  if (!media?.url) return null
  const raw = media.url
  if (raw.startsWith('/')) return raw
  try {
    const u = new URL(raw)
    return u.pathname + u.search
  } catch {
    return raw
  }
}

function iconFor(media: Media | null) {
  const mime = media?.mimeType ?? ''
  if (mime.includes('pdf')) return FileText
  if (mime.startsWith('image/')) return ImageIcon
  return File
}

function formatSize(bytes?: number | null): string | null {
  if (!bytes || bytes <= 0) return null
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`
  return `${(bytes / 1024 / 1024).toFixed(1)} Mo`
}

/** Liste des pièces jointes officielles avec bouton télécharger. */
export function AttachmentList({ items, title = 'Pièces jointes', className }: Props) {
  const valid = items.filter((it) => urlOf(mediaOf(it.file)))
  if (valid.length === 0) return null

  return (
    <section
      className={cn(
        'overflow-hidden rounded-lg border border-(--color-border) bg-(--color-card)',
        className,
      )}
      aria-labelledby="attachments-title"
    >
      <header className="flex items-start gap-3 border-b border-(--color-border) bg-(--color-muted) px-5 py-4">
        <span
          aria-hidden
          className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
        >
          <Paperclip className="size-4" />
        </span>
        <h3
          id="attachments-title"
          className="text-base font-semibold text-neutral-900"
        >
          {title}
        </h3>
      </header>

      <ul className="divide-y divide-(--color-border)">
        {valid.map((it, i) => {
          const media = mediaOf(it.file)!
          const url = urlOf(media)!
          const Icon = iconFor(media)
          const label = it.label?.trim() || media.filename || 'Document'
          const size = formatSize(media.filesize)
          return (
            <li key={it.id ?? i}>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                download={media.filename ?? undefined}
                className="group flex items-start gap-3 px-5 py-4 transition-colors hover:bg-(--color-muted)"
              >
                <span
                  aria-hidden
                  className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
                >
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-(--color-foreground) group-hover:text-(--color-primary)">
                    {label}
                  </p>
                  {it.description ? (
                    <p className="mt-0.5 text-sm text-(--color-muted-foreground)">
                      {it.description}
                    </p>
                  ) : null}
                  <p className="mt-1 inline-flex items-center gap-2 text-xs text-(--color-muted-foreground)">
                    {media.mimeType ? <span>{media.mimeType.split('/').pop()?.toUpperCase()}</span> : null}
                    {size ? <span>· {size}</span> : null}
                  </p>
                </div>
                <Download
                  className="mt-1 size-4 shrink-0 text-(--color-muted-foreground) transition-transform group-hover:text-(--color-primary)"
                  aria-hidden
                />
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
