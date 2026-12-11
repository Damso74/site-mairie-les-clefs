import Link from 'next/link'
import { AlertTriangle, Info, OctagonAlert } from 'lucide-react'

import { LexicalRich } from '@/components/site/LexicalRich'
import { getPayloadInstance } from '@/lib/payload'
import type { AlertBanner as AlertBannerGlobal } from '@/payload-types'

const STYLES = {
  info: {
    bg: 'bg-info-50',
    border: 'border-info-500/40',
    text: 'text-info-700',
    Icon: Info,
  },
  warning: {
    bg: 'bg-warning-50',
    border: 'border-warning-500/40',
    text: 'text-warning-700',
    Icon: AlertTriangle,
  },
  urgent: {
    bg: 'bg-danger-50',
    border: 'border-danger-500/40',
    text: 'text-danger-700',
    Icon: OctagonAlert,
  },
} as const

export async function AlertBanner() {
  const payload = await getPayloadInstance()
  let alert: AlertBannerGlobal | null = null
  try {
    alert = (await payload.findGlobal({ slug: 'alert-banner' })) as AlertBannerGlobal
  } catch {
    return null
  }
  if (!alert?.enabled) return null

  const severity = (alert.severity ?? 'info') as keyof typeof STYLES
  const s = STYLES[severity]
  const Icon = s.Icon

  return (
    <div className={`border-b ${s.border} ${s.bg}`}>
      <div className={`container-page flex items-start gap-3 py-3 text-sm ${s.text}`}>
        <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
        <div className="flex-1">
          {alert.message ? <LexicalRich data={alert.message} /> : null}
          {alert.linkLabel && alert.linkHref ? (
            <p className="mt-1">
              <Link href={alert.linkHref} className="font-medium underline underline-offset-2">
                {alert.linkLabel}
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
