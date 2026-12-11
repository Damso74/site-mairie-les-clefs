'use client'

import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import type { NavItem } from '@/components/site/SiteHeader'
import { cn } from '@/lib/utils'

type Props = { items: NavItem[] }

export function DesktopNav({ items }: Props) {
  return (
    <nav aria-label="Navigation principale" className="hidden md:block">
      <ul className="flex items-center gap-1">
        {items.map((item, i) => (
          <li key={i} className="relative">
            {item.children?.length ? (
              <NavDropdown item={item} />
            ) : (
              <Link
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noreferrer' : undefined}
                className="inline-flex items-center rounded-md px-3 py-2 text-sm font-medium text-(--color-foreground) hover:bg-(--color-muted)"
              >
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}

function NavDropdown({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const menuId = useId()

  function cancelClose() {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }

  function scheduleClose() {
    cancelClose()
    closeTimer.current = setTimeout(() => setOpen(false), 120)
  }

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    function onClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  useEffect(() => () => cancelClose(), [])

  function onBlurCapture(e: React.FocusEvent<HTMLDivElement>) {
    if (!wrapperRef.current) return
    const next = e.relatedTarget as Node | null
    if (!next || !wrapperRef.current.contains(next)) {
      setOpen(false)
    }
  }

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onMouseEnter={() => {
        cancelClose()
        setOpen(true)
      }}
      onMouseLeave={scheduleClose}
      onFocus={() => {
        cancelClose()
        setOpen(true)
      }}
      onBlurCapture={onBlurCapture}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-(--color-foreground) hover:bg-(--color-muted)',
          open && 'bg-(--color-muted)',
        )}
      >
        {item.label}
        <ChevronDown
          className={cn('size-4 transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>
      <div
        id={menuId}
        role="menu"
        aria-label={item.label}
        hidden={!open}
        className={cn(
          'absolute left-0 top-full z-40 mt-1 min-w-56 rounded-md border border-(--color-border) bg-(--color-card) p-1 shadow-lg',
        )}
      >
        <ul className="flex flex-col">
          <li>
            <Link
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noreferrer' : undefined}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-sm px-3 py-2 text-sm font-semibold text-(--color-foreground) hover:bg-(--color-muted)"
            >
              {`Voir tout — ${item.label}`}
            </Link>
          </li>
          <li aria-hidden>
            <hr className="my-1 border-(--color-border)" />
          </li>
          {item.children?.map((child, i) => (
            <li key={i}>
              <Link
                href={child.href}
                target={child.external ? '_blank' : undefined}
                rel={child.external ? 'noreferrer' : undefined}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex rounded-sm px-3 py-2 text-sm text-(--color-foreground) hover:bg-(--color-muted)"
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
