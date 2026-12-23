import { faMagnifyingGlass, faPaw, faPlus } from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { StatusBadge } from '../components/domain'
import { AnimalFormModal } from '../components/forms'
import { Button, EmptyState, Input, PageHeader, SPECIES_ORDER, Tabs } from '../components/ui'
import { animalPhoto } from '../data/images'
import type { Species } from '../data/types'
import { ageLabel } from '../lib/format'
import { useStore } from '../store/AppStore'

export default function Animals() {
  const { t } = useTranslation()
  const { data } = useStore()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const species = (params.get('species') as Species | null) ?? 'all'

  const present = SPECIES_ORDER.filter((s) => data.animals.some((a) => a.species === s))
  const q = query.trim().toLowerCase()
  const list = data.animals.filter((a) =>
    (species === 'all' || a.species === species) &&
    (!q || a.name.toLowerCase().includes(q) || a.tag.toLowerCase().includes(q) || a.breed.toLowerCase().includes(q)))

  const countFor = (s: Species | 'all') => data.animals
    .filter((a) => s === 'all' || a.species === s)
    .reduce((n, a) => n + (a.count ?? 1), 0)

  return (
    <div>
      <PageHeader
        title={t('animals.title')}
        subtitle={t('animals.subtitle', { count: countFor('all') })}
        action={<Button icon={faPlus} onClick={() => setAdding(true)}>{t('actions.addAnimal')}</Button>}
      />

      <div className="relative mb-4">
        <Icon icon={faMagnifyingGlass} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('animals.search')} className="bg-white pl-11" type="search" />
      </div>

      <Tabs
        value={species}
        onChange={(v) => setParams(v === 'all' ? {} : { species: v })}
        options={[
          { value: 'all' as const, label: `${t('common.all')} · ${countFor('all')}` },
          ...present.map((s) => ({ value: s, label: `${t(`species.${s}`)} · ${countFor(s)}` })),
        ]}
      />

      {list.length === 0 ? <EmptyState icon={faPaw}>{t('animals.empty')}</EmptyState> : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {list.map((a) => (
            <Link key={a.id} to={`/animals/${a.id}`} className="group overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift">
              <div className="relative overflow-hidden">
                <img src={animalPhoto(a)} alt={a.name} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <StatusBadge status={a.status} className="absolute left-2.5 top-2.5 shadow-sm" />
                {a.count && (
                  <span className="absolute bottom-2.5 right-2.5 rounded-full bg-black/60 px-2.5 py-0.5 text-xs font-bold text-white backdrop-blur">× {a.count}</span>
                )}
              </div>
              <div className="p-3.5 sm:p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-base font-extrabold text-stone-900">{a.name}</p>
                  <span className="shrink-0 font-mono text-[11px] font-medium text-stone-500">{a.tag}</span>
                </div>
                <p className="truncate text-[13px] text-stone-500">{a.breed}</p>
                <p className="mt-2 truncate text-xs font-semibold text-stone-600">
                  {t(`species.${a.species}`)} · {a.count ? t(`purpose.${a.purpose}`) : `${t(`sex.${a.sex}`)} · ${ageLabel(a.dob, t)}`}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <AnimalFormModal open={adding} onClose={() => setAdding(false)} />
    </div>
  )
}
