import { RichText } from '@payloadcms/richtext-lexical/react'

import { cn } from '@/lib/utils'

/** Contenu richText Payload (Lexical sérialisé). */
export function LexicalRich({
  data,
  className,
}: {
  data: unknown
  className?: string
}) {
  if (!data || typeof data !== 'object') return null
  return (
    <div className={cn('prose-cms', className)}>
      <RichText data={data as never} />
    </div>
  )
}

export const RichTextRenderer = LexicalRich
