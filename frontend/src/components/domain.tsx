import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faBaby, faCheck, faCircleCheck, faFire, faGlobe, faHeartPulse, faMobileScreenButton, faPills,
  faSpinner, faStethoscope, faSyringe, faVial, faWeightScale,
} from '@fortawesome/free-solid-svg-icons'
import type { TFunction } from 'i18next'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { SPECIES_PHOTO, animalPhoto } from '../data/images'
import type { Animal, AnimalStatus, AppData, Task, TaskType } from '../data/types'
import { LANGUAGES } from '../i18n'
import { daysUntil, dueLabel, formatKES } from '../lib/format'
import { Icon } from './Icon'
import { Badge, Button, Modal, Photo, cx } from './ui'
import type { Tone } from './ui'

const STATUS_TONE: Record<AnimalStatus, Tone> = {
  healthy: 'green', lactating: 'blue', pregnant: 'purple', dry: 'stone', sick: 'red', treatment: 'amber', sold: 'stone',
}

export function StatusBadge({ status, className }: { status: AnimalStatus; className?: string }) {
  const { t } = useTranslation()
  return (
    <Badge tone={STATUS_TONE[status]} className={className}>
      <span className="size-1.5 shrink-0 aspect-square rounded-full bg-current" />
      {t(`status.${status}`)}
    </Badge>
  )
}

export function LanguageToggle({ className, dark }: { className?: string; dark?: boolean }) {
  const { i18n } = useTranslation()
  const current = i18n.resolvedLanguage ?? 'en'
  return (
    <div
      className={cx('inline-flex items-center gap-1 rounded-full p-1', dark ? 'bg-white/10' : 'border border-stone-200 bg-white', className)}
      role="group"
      aria-label="Language / Lugha"
    >
      <span className="ml-1.5 hidden min-[400px]:inline"><Icon icon={faGlobe} className={cx('text-xs', dark ? 'text-forest-200' : 'text-stone-500')} /></span>
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          onClick={() => i18n.changeLanguage(l.code)}
          aria-pressed={current === l.code}
          title={l.label}
          className={cx(
            'min-h-8 rounded-full px-3 text-xs font-bold transition-colors',
            current === l.code
              ? (dark ? 'bg-lime-accent text-forest-950' : 'bg-forest-800 text-white')
              : (dark ? 'text-forest-100 hover:bg-white/10' : 'text-stone-600 hover:bg-stone-100'),
          )}
        >
          {l.short}
        </button>
      ))}
    </div>
  )
}

const HEALTH = 'bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-200'
const BREEDING = 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200'

export const TASK_ICON: Record<TaskType, { icon: IconDefinition; cls: string }> = {
  // Two groups only: health care (brand) and breeding (violet). Status is shown by the due text, not the icon.
  vaccination: { icon: faSyringe, cls: HEALTH },
  deworming: { icon: faPills, cls: HEALTH },
  treatment: { icon: faHeartPulse, cls: HEALTH },
  vet_visit: { icon: faStethoscope, cls: HEALTH },
  weighing: { icon: faWeightScale, cls: HEALTH },
  heat_watch: { icon: faFire, cls: BREEDING },
  pregnancy_check: { icon: faVial, cls: BREEDING },
  birth: { icon: faBaby, cls: BREEDING },
}

export function taskTitle(task: Task, t: TFunction) {
  const base = t(`taskType.${task.type}`)
  return task.disease && task.type !== 'deworming' ? `${base} · ${t(`disease.${task.disease}`)}` : base
}

export function taskSubject(task: Task, animals: Animal[], t: TFunction) {
  if (task.animalId) {
    const a = animals.find((x) => x.id === task.animalId)
    if (a) return { label: a.name, photo: animalPhoto(a), href: `/animals/${a.id}` }
  }
  if (task.species) {
    return { label: t('due.allAnimals', { species: t(`species.${task.species}`) }), photo: SPECIES_PHOTO[task.species] }
  }
  return { label: '—', photo: undefined }
}

export function TaskRow({ task, data, onToggle }: { task: Task; data: AppData; onToggle: () => void }) {
  const { t } = useTranslation()
  const subject = taskSubject(task, data.animals, t)
  const d = daysUntil(task.dueDate)
  const ti = TASK_ICON[task.type]
  const due = task.done
    ? 'text-forest-700'
    : d < 0 ? 'text-red-600' : d <= 1 ? 'text-amber-700' : 'text-stone-500'
  return (
    <li className="flex items-center gap-3 py-3">
      <div className="relative shrink-0">
        <span className={cx('grid size-11 place-items-center rounded-full text-base shrink-0 aspect-square', ti.cls)}><Icon icon={ti.icon} /></span>
        {subject.photo && (
          <Photo src={subject.photo} alt="" className="absolute -bottom-1 -right-1 size-6 rounded-full border-2 border-white" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className={cx('truncate text-sm font-bold', task.done ? 'text-stone-500 line-through' : 'text-stone-900')}>{taskTitle(task, t)}</p>
        <p className="truncate text-[13px] text-stone-500">
          {subject.href ? <Link to={subject.href} className="hover:text-forest-700 hover:underline">{subject.label}</Link> : subject.label}
          <span className={cx('font-semibold', due)}> · {task.done ? t('due.done') : dueLabel(task.dueDate, t)}</span>
        </p>
      </div>
      <button
        onClick={onToggle}
        aria-label={t('due.markDone')}
        title={t('due.markDone')}
        className={cx(
          'grid size-10 shrink-0 place-items-center rounded-full border-2 text-sm transition-colors aspect-square',
          task.done ? 'border-forest-600 bg-forest-600 text-white' : 'border-stone-200 text-stone-300 hover:border-forest-500 hover:text-forest-600',
        )}
      >
        <Icon icon={faCheck} />
      </button>
    </li>
  )
}

/** Simulated M-Pesa STK push. Mount it fresh for each payment. */
export function MpesaModal({ open, amount, phone, onClose, onPaid }: {
  open: boolean; amount: number; phone: string; onClose: () => void; onPaid: (receipt: string) => void
}) {
  const { t, i18n } = useTranslation()
  const [stage, setStage] = useState<'waiting' | 'done'>('waiting')
  const [receipt, setReceipt] = useState('')

  useEffect(() => {
    if (!open) return
    const code = 'S' + Math.random().toString(36).slice(2, 11).toUpperCase()
    const id = setTimeout(() => { setReceipt(code); setStage('done') }, 2500)
    return () => clearTimeout(id)
  }, [open])

  return (
    <Modal open={open} onClose={onClose} title={t('mpesa.title')}>
      <div className="flex flex-col items-center text-center">
        {stage === 'waiting' ? (
          <>
            <div className="relative mb-5 grid size-20 place-items-center rounded-full bg-forest-50 shrink-0 aspect-square">
              <span className="absolute inset-0 animate-ping rounded-full bg-forest-200/60" />
              <Icon icon={faMobileScreenButton} className="relative text-3xl text-forest-700" />
            </div>
            <p className="mb-2 text-3xl font-extrabold tracking-tight">{formatKES(amount, i18n.language)}</p>
            <p className="mb-5 max-w-xs text-sm text-stone-600">{t('mpesa.prompt', { phone, amount: amount.toLocaleString() })}</p>
            <p className="flex items-center gap-2 text-sm font-semibold text-forest-700">
              <Icon icon={faSpinner} spin /> {t('mpesa.waiting')}
            </p>
          </>
        ) : (
          <>
            <Icon icon={faCircleCheck} className="mb-3 text-6xl text-forest-600" />
            <p className="text-xl font-extrabold">{t('mpesa.success')}</p>
            <p className="mb-6 mt-1 rounded-full bg-stone-100 px-3 py-1 font-mono text-sm text-stone-700">{t('mpesa.receipt', { code: receipt })}</p>
            <Button className="w-full" onClick={() => onPaid(receipt)}>{t('mpesa.done')}</Button>
          </>
        )}
        <p className="mt-5 text-xs text-stone-500">{t('mpesa.demo')}</p>
      </div>
    </Modal>
  )
}
