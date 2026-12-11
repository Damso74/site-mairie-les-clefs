'use client'

import Link from 'next/link'
import * as Dialog from '@radix-ui/react-dialog'
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  FileText,
  Home,
  Landmark,
  type LucideIcon,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  Stamp,
  Users,
  X,
} from 'lucide-react'
import { useId, useState } from 'react'

import type { NavItem } from '@/components/site/SiteHeader'
import { cn } from '@/lib/utils'

/** Mapping chemin → icône. Fallback ChevronRight si le chemin n'est pas connu. */
const ICON_BY_PATH: Record<string, LucideIcon> = {
  '/': Home,
  '/village': MapPin,
  '/mairie': Landmark,
  '/demarches': Stamp,
  '/associations': Users,
  '/actualites': Megaphone,
  '/agenda': Calendar,
  '/documents': FileText,
  '/contact': Mail,
}

function iconFor(href: string): LucideIcon {
  return ICON_BY_PATH[href] ?? ChevronRight
}

export function MobileNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label="Ouvrir le menu"
        className="inline-flex items-center justify-center rounded-md border border-(--color-border) bg-(--color-card) p-2 text-(--color-foreground) hover:bg-(--color-muted) md:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay
          className={cn(
            'fixed inset-0 z-40 bg-black/40 transition-opacity',
            'data-[state=open]:opacity-100 data-[state=closed]:opacity-0',
          )}
        />
        <Dialog.Content
          className={cn(
            'fixed inset-y-0 right-0 z-50 flex w-[85%] max-w-sm flex-col bg-(--color-card) shadow-lg',
            'data-[state=open]:translate-x-0 data-[state=closed]:translate-x-full',
            'transition-transform duration-200 ease-out',
          )}
        >
          <Dialog.Title className="sr-only">Navigation</Dialog.Title>
          <div className="flex items-center justify-between border-b border-(--color-border) px-5 py-4">
            <span className="text-sm font-semibold uppercase tracking-wider text-(--color-muted-foreground)">
              Menu
            </span>
            <Dialog.Close
              aria-label="Fermer"
              className="inline-flex items-center justify-center rounded-md p-2 hover:bg-(--color-muted)"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <nav className="flex-1 overflow-y-auto px-2 py-4">
            <ul className="flex flex-col">
              {items.map((item, i) =>
                item.children?.length ? (
                  <MobileAccordionItem key={i} item={item} onNavigate={close} />
                ) : (
                  <MobileLeafItem key={i} item={item} onNavigate={close} />
                ),
              )}
            </ul>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function MobileLeafItem({
  item,
  onNavigate,
}: {
  item: NavItem
  onNavigate: () => void
}) {
  const Icon = iconFor(item.href)
  return (
    <li>
      <Link
        href={item.href}
        onClick={onNavigate}
        target={item.external ? '_blank' : undefined}
        rel={item.external ? 'noreferrer' : undefined}
        className="flex items-center gap-3 rounded-md px-3 py-2.5 text-base font-medium text-(--color-foreground) hover:bg-(--color-muted)"
      >
        <span
          aria-hidden
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
        >
          <Icon className="size-4" />
        </span>
        <span className="flex-1">{item.label}</span>
      </Link>
    </li>
  )
}

function MobileAccordionItem({
  item,
  onNavigate,
}: {
  item: NavItem
  onNavigate: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const Icon = iconFor(item.href)
  const panelId = useId()

  return (
    <li>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-base font-medium text-(--color-foreground) hover:bg-(--color-muted)"
      >
        <span
          aria-hidden
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
        >
          <Icon className="size-4" />
        </span>
        <span className="flex-1">{item.label}</span>
        <ChevronDown
          className={cn('size-4 transition-transform', expanded && 'rotate-180')}
          aria-hidden
        />
      </button>
      {expanded ? (
        <ul id={panelId} className="ml-[calc(0.75rem+2.25rem+0.75rem)] flex flex-col gap-0.5 py-1">
          <li>
            <Link
              href={item.href}
              onClick={onNavigate}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noreferrer' : undefined}
              className="flex rounded-md px-3 py-2 text-sm font-semibold text-(--color-foreground) hover:bg-(--color-muted)"
            >
              {`Voir tout — ${item.label}`}
            </Link>
          </li>
          {item.children?.map((child, i) => (
            <li key={i}>
              <Link
                href={child.href}
                onClick={onNavigate}
                target={child.external ? '_blank' : undefined}
                rel={child.external ? 'noreferrer' : undefined}
                className="flex rounded-md px-3 py-2 text-sm text-(--color-foreground) hover:bg-(--color-muted)"
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  )
}
