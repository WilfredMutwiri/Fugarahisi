import { faXmark } from '@fortawesome/free-solid-svg-icons'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import type { Species } from '../data/types'
import { Icon } from './Icon'

export const SPECIES_ORDER: Species[] = ['cattle', 'goat', 'sheep', 'pig', 'poultry', 'rabbit']

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('min-w-0 rounded-3xl border border-stone-200 bg-white p-5 shadow-card', className)}>{children}</div>
}

export function CardTitle({ children, action, icon }: { children: ReactNode; action?: ReactNode; icon?: IconDefinition }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-[15px] font-bold text-stone-900">
        {icon && <Icon icon={icon} className="text-forest-600" />}
        {children}
      </h2>
      {action && <div className="shrink-0 whitespace-nowrap">{action}</div>}
    </div>
  )
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent'
const variants: Record<Variant, string> = {
  primary: 'bg-forest-800 text-white hover:bg-forest-900 active:bg-forest-950 shadow-sm',
  accent: 'bg-lime-accent text-forest-950 hover:brightness-95 shadow-sm',
  secondary: 'bg-white text-forest-800 border border-forest-200 hover:bg-forest-50',
  ghost: 'text-stone-700 hover:bg-stone-100',
  danger: 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200',
}

export function Button({
  variant = 'primary', className, children, icon, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: IconDefinition }) {
  return (
    <button
      className={cx(
        'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest-300/50 disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        className,
      )}
      {...rest}
    >
      {icon && <Icon icon={icon} />}
      {children}
    </button>
  )
}

export type Tone = 'green' | 'amber' | 'red' | 'blue' | 'stone' | 'purple'
const tones: Record<Tone, string> = {
  green: 'bg-forest-50 text-forest-700 ring-forest-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  blue: 'bg-sky-50 text-sky-800 ring-sky-200',
  stone: 'bg-stone-100 text-stone-700 ring-stone-200',
  purple: 'bg-violet-50 text-violet-800 ring-violet-200',
}

export function Badge({ tone = 'stone', children, className, icon }: { tone?: Tone; children: ReactNode; className?: string; icon?: IconDefinition }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset', tones[tone], className)}>
      {icon && <Icon icon={icon} className="text-[10px]" />}
      {children}
    </span>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-[26px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-stone-600">{subtitle}</p>}
      </div>
      {action && <div className="flex gap-2 has-[>:nth-child(2)]:w-full sm:has-[>:nth-child(2)]:w-auto">{action}</div>}
    </div>
  )
}

const statTones = {
  green: 'bg-forest-100 text-forest-700',
  amber: 'bg-amber-100 text-amber-700',
  red: 'bg-red-100 text-red-600',
  blue: 'bg-sky-100 text-sky-700',
  lime: 'bg-lime-accent text-forest-900',
}

export function StatCard({ label, value, icon, tone = 'green', hint }: {
  label: string; value: ReactNode; icon: IconDefinition; tone?: keyof typeof statTones; hint?: ReactNode
}) {
  return (
    <Card className="flex flex-col gap-2.5 p-4 sm:gap-3 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold leading-snug text-stone-600 sm:text-[13px]">{label}</p>
        <span className={cx('grid size-8 shrink-0 place-items-center rounded-full text-xs aspect-square sm:size-9 sm:text-sm', statTones[tone])}><Icon icon={icon} /></span>
      </div>
      <div className="mt-auto">
        <p className="whitespace-nowrap text-xl font-extrabold tracking-tight text-stone-900 tabular-nums sm:text-2xl">{value}</p>
        {hint && <p className="mt-0.5 text-xs font-medium leading-snug text-stone-500">{hint}</p>}
      </div>
    </Card>
  )
}

export function Tabs<T extends string>({ value, onChange, options, className }: {
  value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode; icon?: IconDefinition }[]; className?: string
}) {
  return (
    <div className={cx('no-scrollbar -mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1', className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            'inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors',
            value === o.value
              ? 'bg-forest-800 text-white shadow-sm'
              : 'border border-stone-200 bg-white text-stone-700 hover:border-forest-300 hover:text-forest-800',
          )}
        >
          {o.icon && <Icon icon={o.icon} className="text-xs" />}
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Modal({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  // Portal to <body> so transformed/animated ancestors never trap the fixed overlay.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-forest-950/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="animate-rise relative max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] bg-white p-6 shadow-lift sm:max-w-lg sm:rounded-[28px]">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-stone-200 sm:hidden" />
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-stone-900">{title}</h2>
          <button onClick={onClose} className="grid size-10 place-items-center rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200 shrink-0 aspect-square" aria-label="Close">
            <Icon icon={faXmark} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}

const inputCls = 'w-full min-h-12 rounded-2xl border border-stone-200 bg-stone-50 px-4 text-base text-stone-900 outline-none transition-colors placeholder:text-stone-500 focus:border-forest-500 focus:bg-white focus:ring-4 focus:ring-forest-500/15'

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-stone-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone-500">{hint}</span>}
    </label>
  )
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(inputCls, props.className)} />
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cx(inputCls, 'pr-8', props.className)} />
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...props} className={cx(inputCls, 'py-3', props.className)} />
}

export function EmptyState({ children, icon }: { children: ReactNode; icon?: IconDefinition }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 bg-white/60 p-10 text-center text-sm font-medium text-stone-500">
      {icon && <span className="grid size-12 place-items-center rounded-full bg-stone-100 text-lg text-stone-500 shrink-0 aspect-square"><Icon icon={icon} /></span>}
      {children}
    </div>
  )
}

/** Round photo avatar (animal, flock or product). */
export function Photo({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={cx('object-cover', className)} />
}

export function LinkButton({ children, onClick, icon }: { children: ReactNode; onClick?: () => void; icon?: IconDefinition }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1 text-sm font-semibold text-forest-700 hover:text-forest-900">
      {children}
      {icon && <Icon icon={icon} className="text-xs" />}
    </button>
  )
}
