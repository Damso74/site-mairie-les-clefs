import { Mail, MapPin, Phone, Clock } from 'lucide-react'

import { LexicalRich } from '@/components/site/LexicalRich'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type Props = {
  address?: string | null
  phone?: string | null
  email?: string | null
  openingHours?: unknown
}

export function ContactCard({ address, phone, email, openingHours }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Mairie des Clefs</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5 md:grid-cols-2">
        {address ? (
          <Item icon={<MapPin className="size-4" aria-hidden />} label="Adresse">
            <p className="whitespace-pre-line text-sm">{address}</p>
          </Item>
        ) : null}
        {phone ? (
          <Item icon={<Phone className="size-4" aria-hidden />} label="Téléphone">
            <a className="text-sm hover:underline" href={`tel:${phone.replace(/\s/g, '')}`}>
              {phone}
            </a>
          </Item>
        ) : null}
        {email ? (
          <Item icon={<Mail className="size-4" aria-hidden />} label="Email">
            <a className="text-sm hover:underline" href={`mailto:${email}`}>
              {email}
            </a>
          </Item>
        ) : null}
        {openingHours ? (
          <Item icon={<Clock className="size-4" aria-hidden />} label="Horaires">
            <LexicalRich data={openingHours} className="text-sm" />
          </Item>
        ) : null}
      </CardContent>
    </Card>
  )
}

function Item({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-(--color-muted-foreground)">
        {icon}
        {label}
      </div>
      <div className="text-(--color-foreground)">{children}</div>
    </div>
  )
}
