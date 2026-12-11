import * as React from 'react'

import { cn } from '@/lib/utils'

type Props = React.HTMLAttributes<HTMLUListElement> & {
  cols?: 1 | 2 | 3 | 4
}

const COLS: Record<NonNullable<Props['cols']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

export function ContentGrid({ cols = 3, className, children, ...props }: Props) {
  return (
    <ul className={cn('grid gap-5 list-none p-0 m-0', COLS[cols], className)} {...props}>
      {children}
    </ul>
  )
}
