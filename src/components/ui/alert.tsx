import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const alertVariants = cva(
  'relative w-full rounded-md border px-4 py-3 text-sm flex gap-3 items-start',
  {
    variants: {
      variant: {
        info:
          'bg-info-50 border-info-500/30 text-info-700',
        warning:
          'bg-warning-50 border-warning-500/30 text-warning-700',
        danger:
          'bg-danger-50 border-danger-500/30 text-danger-700',
        success:
          'bg-success-50 border-success-500/30 text-success-700',
        muted:
          'bg-(--color-muted) border-(--color-border) text-(--color-muted-foreground)',
      },
    },
    defaultVariants: { variant: 'info' },
  },
)

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {}

export function Alert({ className, variant, ...props }: AlertProps) {
  return <div role="alert" className={cn(alertVariants({ variant }), className)} {...props} />
}

export function AlertTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h5 className={cn('font-semibold leading-tight tracking-tight', className)} {...props} />
  )
}

export function AlertDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <div className={cn('text-sm leading-relaxed [&_p]:m-0', className)} {...props} />
}
