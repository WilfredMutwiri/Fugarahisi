import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  Disease, ListingCategory, Purpose, RecordType, Sex, Species, TaskType, TxCategory, Unit,
} from '../data/types'
import { today } from '../lib/format'
import { useStore } from '../store/AppStore'
import { faCheck } from '@fortawesome/free-solid-svg-icons'
import { CATEGORY_PHOTO, SPECIES_PHOTO } from '../data/images'
import { Icon } from './Icon'
import { Button, Field, Input, Modal, SPECIES_ORDER, Select, Textarea, cx } from './ui'

const PURPOSES: Record<Species, Purpose[]> = {
  cattle: ['dairy', 'beef', 'breeding'],
  goat: ['dairy', 'meat', 'breeding'],
  sheep: ['meat', 'breeding'],
  pig: ['meat', 'breeding'],
  poultry: ['layers', 'broilers', 'breeding'],
  rabbit: ['meat', 'breeding'],
}
const GROUP_SPECIES: Species[] = ['poultry', 'rabbit']
const DISEASES: Disease[] = ['general', 'fmd', 'lsd', 'ecf', 'mastitis', 'worms', 'anthrax', 'ppr', 'newcastle', 'gumboro', 'fowl_typhoid', 'asf']

function FormActions({ onCancel }: { onCancel: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="mt-6 flex gap-3">
      <Button type="button" variant="ghost" className="flex-1" onClick={onCancel}>{t('common.cancel')}</Button>
      <Button type="submit" className="flex-1">{t('common.save')}</Button>
    </div>
  )
}

interface ModalProps { open: boolean; onClose: () => void }

export function AnimalFormModal({ open, onClose }: ModalProps) {
  const { t } = useTranslation()
  const { addAnimal, notify, data } = useStore()
  const [species, setSpecies] = useState<Species>('cattle')
  const isGroup = GROUP_SPECIES.includes(species)

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const prefix = { cattle: '0', goat: '2', sheep: '3', pig: '4', poultry: 'P', rabbit: 'R' }[species]
    addAnimal({
      tag: (f.get('tag') as string) || `KMF-${prefix}${String(data.animals.length + 1).padStart(2, '0')}`,
      name: f.get('name') as string,
      species,
      breed: f.get('breed') as string,
      sex: f.get('sex') as Sex,
      dob: f.get('dob') as string,
      purpose: f.get('purpose') as Purpose,
      status: 'healthy',
      weightKg: f.get('weight') ? Number(f.get('weight')) : undefined,
      count: isGroup ? Number(f.get('count')) || 1 : undefined,
    })
    notify(t('animals.added'))
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('actions.addAnimal')}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <span className="mb-2 block text-sm font-medium text-stone-700">{t('animals.species')}</span>
          <div className="grid grid-cols-3 gap-2">
            {SPECIES_ORDER.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => setSpecies(s)}
                aria-pressed={species === s}
                className={cx(
                  'group relative overflow-hidden rounded-2xl ring-2 transition-all',
                  species === s ? 'ring-forest-600' : 'ring-transparent hover:ring-stone-300',
                )}
              >
                <img src={SPECIES_PHOTO[s]} alt="" className="aspect-[4/3] w-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-2 text-left text-xs font-bold text-white">{t(`species.${s}`)}</span>
                {species === s && (
                  <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-lime-accent text-[11px] text-forest-950 shrink-0 aspect-square"><Icon icon={faCheck} /></span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('animals.name')}><Input name="name" required /></Field>
          <Field label={`${t('animals.tag')} (${t('common.optional')})`}><Input name="tag" placeholder="KMF-…" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('animals.breed')}><Input name="breed" required /></Field>
          <Field label={t('animals.purpose')}>
            <Select name="purpose" key={species}>
              {PURPOSES[species].map((p) => <option key={p} value={p}>{t(`purpose.${p}`)}</option>)}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('animals.sex')}>
            <Select name="sex">
              <option value="female">{t('sex.female')}</option>
              <option value="male">{t('sex.male')}</option>
            </Select>
          </Field>
          <Field label={t('animals.dob')}><Input type="date" name="dob" required max={today()} /></Field>
        </div>
        {isGroup ? (
          <Field label={t('animals.count')}><Input type="number" name="count" min={1} required inputMode="numeric" /></Field>
        ) : (
          <Field label={`${t('animals.weight')} (${t('common.optional')})`}><Input type="number" name="weight" min={0} inputMode="decimal" /></Field>
        )}
        <FormActions onCancel={onClose} />
      </form>
    </Modal>
  )
}

export function MilkFormModal({ open, onClose, animalId }: ModalProps & { animalId?: string }) {
  const { t } = useTranslation()
  const { data, addMilk, notify } = useStore()
  const milkers = data.animals.filter((a) => a.purpose === 'dairy' && a.status === 'lactating' || a.id === animalId)

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    addMilk({
      animalId: f.get('animal') as string,
      date: f.get('date') as string,
      morning: Number(f.get('morning')) || 0,
      evening: Number(f.get('evening')) || 0,
    })
    notify(t('production.saved'))
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('actions.recordMilk')}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('health.animal')}>
          <Select name="animal" defaultValue={animalId}>
            {milkers.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.tag})</option>)}
          </Select>
        </Field>
        <Field label={t('common.date')}><Input type="date" name="date" defaultValue={today()} max={today()} required /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('production.morning')}><Input type="number" name="morning" step="0.1" min={0} inputMode="decimal" required /></Field>
          <Field label={t('production.evening')}><Input type="number" name="evening" step="0.1" min={0} inputMode="decimal" /></Field>
        </div>
        <FormActions onCancel={onClose} />
      </form>
    </Modal>
  )
}

export function EggFormModal({ open, onClose }: ModalProps) {
  const { t } = useTranslation()
  const { data, addEggs, notify } = useStore()
  const flocks = data.animals.filter((a) => a.purpose === 'layers')

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    addEggs({ flockId: f.get('flock') as string, date: f.get('date') as string, count: Number(f.get('count')) || 0 })
    notify(t('production.saved'))
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('actions.recordEggs')}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('production.flock')}>
          <Select name="flock">
            {flocks.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </Select>
        </Field>
        <Field label={t('common.date')}><Input type="date" name="date" defaultValue={today()} max={today()} required /></Field>
        <Field label={t('production.eggCount')}><Input type="number" name="count" min={0} inputMode="numeric" required /></Field>
        <FormActions onCancel={onClose} />
      </form>
    </Modal>
  )
}

export function HealthRecordModal({ open, onClose, animalId }: ModalProps & { animalId?: string }) {
  const { t } = useTranslation()
  const { data, addHealthRecord, notify } = useStore()

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    addHealthRecord({
      animalId: f.get('animal') as string,
      date: f.get('date') as string,
      type: f.get('type') as RecordType,
      disease: f.get('disease') as Disease,
      product: (f.get('product') as string) || undefined,
      vet: (f.get('vet') as string) || undefined,
      cost: Number(f.get('cost')) || 0,
      notes: (f.get('notes') as string) || undefined,
    })
    notify(t('toast.saved'))
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('actions.addRecord')}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('health.animal')}>
          <Select name="animal" defaultValue={animalId}>
            {data.animals.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.tag})</option>)}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('common.type')}>
            <Select name="type">
              {(['vaccination', 'deworming', 'treatment', 'checkup'] as RecordType[]).map((r) => (
                <option key={r} value={r}>{t(`recordType.${r}`)}</option>
              ))}
            </Select>
          </Field>
          <Field label={t('common.date')}><Input type="date" name="date" defaultValue={today()} max={today()} required /></Field>
        </div>
        <Field label={t('health.disease')}>
          <Select name="disease">
            {DISEASES.map((d) => <option key={d} value={d}>{t(`disease.${d}`)}</option>)}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={`${t('health.vet')} (${t('common.optional')})`}>
            <Select name="vet">
              <option value="">{t('common.none')}</option>
              {data.vets.map((v) => <option key={v.id} value={v.name}>{v.name}</option>)}
            </Select>
          </Field>
          <Field label={t('health.cost')}><Input type="number" name="cost" min={0} inputMode="numeric" defaultValue={0} /></Field>
        </div>
        <Field label={`${t('common.notes')} (${t('common.optional')})`}><Textarea name="notes" /></Field>
        <FormActions onCancel={onClose} />
      </form>
    </Modal>
  )
}

export function ReminderModal({ open, onClose }: ModalProps) {
  const { t } = useTranslation()
  const { data, addTask, notify } = useStore()

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const target = f.get('target') as string
    const disease = f.get('disease') as string
    addTask({
      type: f.get('type') as TaskType,
      dueDate: f.get('date') as string,
      animalId: target.startsWith('animal:') ? target.slice(7) : undefined,
      species: target.startsWith('species:') ? (target.slice(8) as Species) : undefined,
      disease: disease ? (disease as Disease) : undefined,
    })
    notify(t('toast.saved'))
    onClose()
  }

  const speciesPresent = SPECIES_ORDER.filter((s) => data.animals.some((a) => a.species === s))

  return (
    <Modal open={open} onClose={onClose} title={t('actions.addReminder')}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('common.type')}>
          <Select name="type">
            {(['vaccination', 'deworming', 'heat_watch', 'pregnancy_check', 'birth', 'vet_visit', 'treatment', 'weighing'] as TaskType[]).map((k) => (
              <option key={k} value={k}>{t(`taskType.${k}`)}</option>
            ))}
          </Select>
        </Field>
        <Field label={t('health.animal')}>
          <Select name="target">
            <optgroup label={t('health.allOfSpecies')}>
              {speciesPresent.map((s) => (
                <option key={s} value={`species:${s}`}>{t('due.allAnimals', { species: t(`species.${s}`) })}</option>
              ))}
            </optgroup>
            <optgroup label={t('nav.animals')}>
              {data.animals.map((a) => <option key={a.id} value={`animal:${a.id}`}>{a.name}</option>)}
            </optgroup>
          </Select>
        </Field>
        <Field label={`${t('health.disease')} (${t('common.optional')})`}>
          <Select name="disease">
            <option value="">{t('common.none')}</option>
            {DISEASES.map((d) => <option key={d} value={d}>{t(`disease.${d}`)}</option>)}
          </Select>
        </Field>
        <Field label={t('health.dueDate')}><Input type="date" name="date" min={today()} defaultValue={today()} required /></Field>
        <FormActions onCancel={onClose} />
      </form>
    </Modal>
  )
}

const CATEGORY_UNIT: Record<ListingCategory, Unit> = { animals: 'each', milk: 'litre', eggs: 'tray', feed: 'bale', manure: 'bag' }

export function ListingModal({ open, onClose, defaultTitle }: ModalProps & { defaultTitle?: string }) {
  const { t } = useTranslation()
  const { data, addListing, notify } = useStore()
  const [category, setCategory] = useState<ListingCategory>('animals')

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    addListing({
      category,
      title: f.get('title') as string,
      price: Number(f.get('price')) || 0,
      unit: f.get('unit') as Unit,
      location: f.get('location') as string,
      description: (f.get('description') as string) || undefined,
      photo: CATEGORY_PHOTO[category],
    })
    notify(t('market.published'))
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('actions.newListing')}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('market.category')}>
          <Select value={category} onChange={(e) => setCategory(e.target.value as ListingCategory)}>
            {(Object.keys(CATEGORY_UNIT) as ListingCategory[]).map((c) => (
              <option key={c} value={c}>{t(`market.cat.${c}`)}</option>
            ))}
          </Select>
        </Field>
        <Field label={t('market.listingTitle')}><Input name="title" required defaultValue={defaultTitle} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('market.price')}><Input type="number" name="price" min={0} inputMode="numeric" required /></Field>
          <Field label={t('market.unit')}>
            <Select name="unit" key={category} defaultValue={CATEGORY_UNIT[category]}>
              {(['each', 'litre', 'tray', 'bale', 'bag', 'kg'] as Unit[]).map((u) => <option key={u} value={u}>{t(`market.units.${u}`)}</option>)}
            </Select>
          </Field>
        </div>
        <Field label={t('market.location')}><Input name="location" defaultValue={data.farmer.location.split(',')[0]} required /></Field>
        <Field label={`${t('market.description')} (${t('common.optional')})`}><Textarea name="description" /></Field>
        <FormActions onCancel={onClose} />
      </form>
    </Modal>
  )
}

const TX_CATS: Record<'income' | 'expense', TxCategory[]> = {
  income: ['milk_sales', 'egg_sales', 'animal_sales'],
  expense: ['feed', 'vet', 'labour', 'equipment'],
}

export function TransactionModal({ open, onClose }: ModalProps) {
  const { t } = useTranslation()
  const { addTransaction, notify } = useStore()
  const [kind, setKind] = useState<'income' | 'expense'>('expense')

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    addTransaction({
      kind,
      category: f.get('category') as TxCategory,
      amount: Number(f.get('amount')) || 0,
      date: f.get('date') as string,
      description: f.get('description') as string,
    })
    notify(t('toast.saved'))
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('actions.addTransaction')}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label={t('finance.kind')}>
          {(['income', 'expense'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              aria-pressed={kind === k}
              className={`min-h-12 rounded-2xl border-2 text-sm font-semibold ${kind === k ? (k === 'income' ? 'border-forest-600 bg-forest-50 text-forest-800' : 'border-red-500 bg-red-50 text-red-700') : 'border-stone-200 text-stone-600'}`}
            >
              {t(`finance.${k === 'income' ? 'income' : 'expenses'}`)}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('finance.category')}>
            <Select name="category" key={kind}>
              {TX_CATS[kind].map((c) => <option key={c} value={c}>{t(`finance.cat.${c}`)}</option>)}
            </Select>
          </Field>
          <Field label={t('finance.amount')}><Input type="number" name="amount" min={1} inputMode="numeric" required /></Field>
        </div>
        <Field label={t('common.date')}><Input type="date" name="date" defaultValue={today()} max={today()} required /></Field>
        <Field label={t('finance.description')}><Input name="description" required /></Field>
        <FormActions onCancel={onClose} />
      </form>
    </Modal>
  )
}
