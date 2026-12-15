import { cn } from '@/utilities/ui'
import { Slot } from '@radix-ui/react-slot'
import { type VariantProps, cva } from 'class-variance-authority'
import * as React from 'react'

const buttonVariants = cva(
  "fz-btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-bold uppercase tracking-[0.08em] transition-[background-color,border-color,color,transform] duration-150 active:translate-y-px disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange/60 font-rajdhani",
  {
    variants: {
      variant: {
        default: 'fz-btn-primary bg-orange text-on-accent hover:bg-accent-hover',
        destructive: 'bg-red text-cream hover:bg-red/90',
        outline: 'fz-btn-outline border border-veil/15 bg-transparent text-cream hover:border-cream/40 hover:bg-veil/[0.04]',
        secondary: 'fz-btn-secondary bg-graphite-dark text-cream hover:bg-graphite',
        ghost: 'text-cream hover:bg-veil/[0.06]',
        link: 'fz-btn-link text-orange underline-offset-4 hover:underline font-semibold uppercase tracking-[0.06em] active:translate-y-0',
        disabled: 'bg-veil/[0.06] text-cream-dim/50 cursor-not-allowed pointer-events-none',
      },
      size: {
        clear: '',
        sm: 'px-4 py-2.5 text-[13px]',
        default: 'px-5 py-2.5 text-sm',
        lg: 'px-8 py-3.5 text-base',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ComponentProps<'button'>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button: React.FC<ButtonProps> = ({ asChild = false, className, size, variant, ...props }) => {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
