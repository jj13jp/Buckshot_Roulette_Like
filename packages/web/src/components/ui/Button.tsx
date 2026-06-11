import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'default' | 'blood' | 'ghost' | 'item'

const VARIANT: Record<Variant, string> = {
  default:
    'bg-ash-panel border border-ash-border text-ash-text hover:border-ash-text hover:text-white',
  blood:
    'bg-blood-dim border border-blood-bright/60 text-blood-bright hover:bg-blood hover:text-white hover:animate-pulse-blood',
  ghost: 'bg-transparent text-ash-text hover:text-white',
  item: 'bg-ash-panel border border-ash-border text-ash-text hover:border-blood-bright hover:text-white',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'no-select rounded px-4 py-2 text-sm font-medium uppercase tracking-wider transition-all duration-150',
        'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-ash-panel disabled:hover:text-ash-text',
        VARIANT[variant],
        className,
      )}
      {...props}
    />
  ),
)
Button.displayName = 'Button'
