import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type ContactInfo = {
  phone?: string | null
  email?: string | null
  address?: string | null
  websiteUrl?: string | null
  websiteLabel?: string | null
  note?: string | null
}

type Props = {
  title?: string
  contact: ContactInfo
  className?: string
}

function hasAny(c: ContactInfo): boolean {
  return Boolean(
    c.phone?.trim() ||
      c.email?.trim() ||
      c.address?.trim() ||
      c.websiteUrl?.trim() ||
      c.note?.trim(),
  )
}

function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

export function ContactBlock({ title = 'Contact', contact, className }: Props) {
  if (!hasAny(contact)) return null
  const { phone, email, address, websiteUrl, websiteLabel, note } = contact

  return (
    <section
      className={cn(
        'rounded-lg border border-(--color-border) bg-(--color-card) p-5',
        className,
      )}
      aria-labelledby="contact-block-title"
    >
      <h3
        id="contact-block-title"
        className="mb-4 text-base font-semibold text-neutral-900"
      >
        {title}
      </h3>

      <div className="space-y-3 text-sm">
        {phone ? (
          <p className="flex items-start gap-2">
            <Phone className="mt-0.5 size-4 shrink-0 text-(--color-muted-foreground)" aria-hidden />
            <a href={telHref(phone)} className="text-(--color-foreground) hover:underline">
              {phone}
            </a>
          </p>
        ) : null}

        {email ? (
          <p className="flex items-start gap-2">
            <Mail className="mt-0.5 size-4 shrink-0 text-(--color-muted-foreground)" aria-hidden />
            <a href={`mailto:${email}`} className="text-(--color-foreground) hover:underline break-all">
              {email}
            </a>
          </p>
        ) : null}

        {address ? (
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-(--color-muted-foreground)" aria-hidden />
            <span className="whitespace-pre-line text-(--color-foreground)">{address}</span>
          </p>
        ) : null}

        {note ? (
          <p className="pt-1 text-xs italic text-(--color-muted-foreground)">{note}</p>
        ) : null}
      </div>

      {websiteUrl ? (
        <div className="mt-4">
          <Button asChild size="sm" variant="secondary">
            <a href={websiteUrl} target="_blank" rel="noreferrer" className="gap-1.5">
              {websiteLabel?.trim() || 'Accéder au service'}
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </Button>
        </div>
      ) : null}
    </section>
  )
}
