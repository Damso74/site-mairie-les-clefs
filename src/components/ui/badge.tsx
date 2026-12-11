import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary-50 text-primary-800',
        secondary:
          'border-(--color-border) bg-(--color-muted) text-(--color-foreground)',
        success:
          'border-transparent bg-success-50 text-success-700',
        warning:
          'border-transparent bg-warning-50 text-warning-700',
        danger:
          'border-transparent bg-danger-50 text-danger-700',
        outline:
          'border-(--color-border) text-(--color-foreground)',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { badgeVariants }
