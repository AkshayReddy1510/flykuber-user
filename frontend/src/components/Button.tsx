import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'primary' | 'secondary' | 'ghost'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  to?: string
  children: ReactNode
}

const variants: Record<Variant, string> = {
  primary: 'bg-gold text-bg hover:bg-gold/90',
  secondary: 'border border-gold text-gold hover:bg-gold/10',
  ghost: 'text-muted hover:text-white',
}

export default function Button({ variant = 'primary', to, children, className = '', ...props }: ButtonProps) {
  const classes = `inline-flex items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold transition ${variants[variant]} ${className}`

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    )
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  )
}
