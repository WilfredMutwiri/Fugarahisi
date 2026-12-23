import {
  faArrowLeft, faBaby, faBottleDroplet, faCakeCandles, faDna, faFileMedical, faHashtag, faNotesMedical,
  faPlus, faStore, faTag, faVenusMars, faWeightScale,
} from '@fortawesome/free-solid-svg-icons'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Icon } from '../components/Icon'
import { StatusBadge } from '../components/domain'
import { HealthRecordModal, ListingModal, MilkFormModal } from '../components/forms'
import { Badge, Button, Card, CardTitle, EmptyState, Tabs } from '../components/ui'
import { animalPhoto } from '../data/images'
import { CHART } from '../lib/chart'
import { ageLabel, daysFromToday, dueLabel, formatDate, formatKES, formatNumber, formatShortDate } from '../lib/format'
import { useStore } from '../store/AppStore'

type Tab = 'health' | 'breeding' | 'production'

export default function AnimalDetail() {
  const { id } = useParams()
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { data } = useStore()
  const [tab, setTab] = useState<Tab>('health')
  const [modal, setModal] = useState<'health' | 'milk' | 'sell' | null>(null)
  const animal = data.animals.find((a) => a.id === id)

  const production = useMemo(() => {
    if (!animal) return null
    const days = Array.from({ length: 14 }, (_, i) => daysFromToday(i - 13))
    if (animal.purpose === 'dairy' && animal.sex === 'female') {
      const series = days.map((date) => {
        const r = data.milk.find((m) => m.animalId === animal.id && m.date === date)
        return { label: formatShortDate(date, lang), value: r ? +(r.morning + r.evening).toFixed(1) : 0 }
      })
      return series.some((x) => x.value > 0) ? { kind: 'milk' as const, series } : null
    }
    if (animal.purpose === 'layers') {
      const series = days.map((date) => ({
        label: formatShortDate(date, lang),
        value: data.eggs.find((e) => e.flockId === animal.id && e.date === date)?.count ?? 0,
      }))
      return { kind: 'eggs' as const, series }
    }
    return null
  }, [animal, data.milk, data.eggs, lang])

  if (!animal) {
    return (
      <div>
        <Link to="/animals" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-forest-700"><Icon icon={faArrowLeft} /> {t('common.back')}</Link>
        <EmptyState>{t('animals.notFound')}</EmptyState>
      </div>
    )
  }

  const health = data.health.filter((h) => h.animalId === animal.id).sort((a, b) => b.date.localeCompare(a.date))
  const breeding = data.breeding.filter((b) => b.animalId === animal.id).sort((a, b) => b.date.localeCompare(a.date))
  const birthTask = data.tasks.find((x) => x.animalId === animal.id && x.type === 'birth' && !x.done)
  const mother = animal.motherId ? data.animals.find((a) => a.id === animal.motherId) : undefined
  const offspring = data.animals.filter((a) => a.motherId === animal.id)
  const last7 = production?.series.slice(-7) ?? []
  const avg7 = last7.length ? last7.reduce((s, x) => s + x.value, 0) / last7.length : 0

  const facts: { icon: IconDefinition; label: string; value: string }[] = [
    { icon: faHashtag, label: t('animals.tag'), value: animal.tag },
    { icon: faDna, label: t('animals.breed'), value: animal.breed },
    { icon: faTag, label: t('animals.purpose'), value: t(`purpose.${animal.purpose}`) },
    animal.count
      ? { icon: faHashtag, label: t('animals.count'), value: String(animal.count) }
      : { icon: faVenusMars, label: t('animals.sex'), value: t(`sex.${animal.sex}`) },
    { icon: faCakeCandles, label: t('animals.age'), value: `${ageLabel(animal.dob, t)} · ${formatDate(animal.dob, lang)}` },
  ]
  if (animal.weightKg) facts.push({ icon: faWeightScale, label: t('animals.weight'), value: formatNumber(animal.weightKg, lang) })

  const tabs: { value: Tab; label: string }[] = [
    { value: 'health', label: t('animals.healthHistory') },
    ...(animal.count ? [] : [{ value: 'breeding' as Tab, label: t('animals.breeding') }]),
    ...(production ? [{ value: 'production' as Tab, label: t('animals.production') }] : []),
  ]
  const recordTone = (type: string) => (type === 'treatment' ? 'amber' : type === 'vaccination' ? 'green' : 'blue') as 'amber' | 'green' | 'blue'

  const info = (
    <div className="text-white">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <StatusBadge status={animal.status} />
        <Badge className="bg-white/15 text-white ring-white/25">{t(`species.${animal.species}`)}</Badge>
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">{animal.name}</h1>
      <p className="text-sm text-forest-100">{animal.breed} · {animal.tag}</p>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Photo header */}
      <section className="overflow-hidden rounded-3xl bg-forest-900 shadow-lift lg:grid lg:grid-cols-[minmax(0,440px)_1fr]">
        <div className="relative">
          <img src={animalPhoto(animal)} alt={animal.name} className="h-64 w-full object-cover sm:h-80 lg:aspect-[4/3] lg:h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/10 to-transparent lg:hidden" />
          <Link to="/animals" className="absolute left-4 top-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-white/90 px-4 text-sm font-semibold text-stone-800 shadow backdrop-blur hover:bg-white">
            <Icon icon={faArrowLeft} /> {t('animals.title')}
          </Link>
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 lg:hidden">{info}</div>
        </div>
        <div className="flex flex-col gap-6 p-4 sm:px-7 sm:pb-7 sm:pt-5 lg:justify-end lg:p-8">
          <div className="hidden lg:block">{info}</div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap [&>:nth-child(2):last-child]:col-span-2">
            <Button variant="accent" className="col-span-2" icon={faPlus} onClick={() => setModal('health')}>{t('actions.addRecord')}</Button>
            {production?.kind === 'milk' && <Button variant="secondary" className="min-w-0 gap-1.5 whitespace-normal px-3 py-1.5 text-center text-[13px] leading-tight sm:gap-2 sm:whitespace-nowrap sm:px-5 sm:text-sm" icon={faBottleDroplet} onClick={() => setModal('milk')}>{t('actions.recordMilk')}</Button>}
            <Button variant="secondary" className="min-w-0 gap-1.5 whitespace-normal px-3 py-1.5 text-center text-[13px] leading-tight sm:gap-2 sm:whitespace-nowrap sm:px-5 sm:text-sm" icon={faStore} onClick={() => setModal('sell')}>{t('animals.listForSale')}</Button>
          </div>
        </div>
      </section>

      {birthTask && (
        <div className="flex items-center gap-3 rounded-3xl bg-violet-50 p-4 text-violet-900 ring-1 ring-violet-200">
          <span className="grid size-10 place-items-center rounded-full bg-violet-100 text-violet-700 shrink-0 aspect-square"><Icon icon={faBaby} /></span>
          <p className="text-sm font-semibold">{t('animals.expectedBirth')}: {formatDate(birthTask.dueDate, lang)} · {dueLabel(birthTask.dueDate, t)}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card>
            <CardTitle>{t('animals.overview')}</CardTitle>
            <dl className="space-y-3.5">
              {facts.map((f) => (
                <div key={f.label} className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-stone-100 text-sm text-stone-500 aspect-square"><Icon icon={f.icon} /></span>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-stone-500">{f.label}</dt>
                    <dd className="truncate text-sm font-bold text-stone-900">{f.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            {(mother || offspring.length > 0) && (
              <div className="mt-5 space-y-2 border-t border-stone-100 pt-4">
                {[...(mother ? [{ a: mother, label: t('animals.mother') }] : []), ...offspring.map((o) => ({ a: o, label: t('animals.offspring') }))].map(({ a, label }) => (
                  <Link key={a.id} to={`/animals/${a.id}`} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-stone-50">
                    <img src={animalPhoto(a)} alt="" className="size-11 rounded-full object-cover shrink-0 aspect-square" />
                    <div>
                      <p className="text-xs text-stone-500">{label}</p>
                      <p className="text-sm font-bold text-forest-800">{a.name}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>
          {production && (
            <div className={`rounded-3xl p-5 ${production.kind === 'milk' ? 'bg-sky-50 text-sky-900' : 'bg-amber-50 text-amber-900'}`}>
              <p className="text-sm font-semibold opacity-80">{production.kind === 'milk' ? t('animals.avgMilk') : t('animals.avgEggs')}</p>
              <p className="mt-1 text-4xl font-extrabold tabular-nums tracking-tight">
                {formatNumber(avg7, lang, 1)} <span className="text-lg">{production.kind === 'milk' ? t('production.litresUnit') : t('production.eggsUnit')}</span>
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <Tabs value={tab} onChange={setTab} options={tabs} />
          {tab === 'health' && (
            health.length ? (
              <ul className="space-y-3">
                {health.map((h) => (
                  <li key={h.id}>
                    <Card className="flex gap-4 p-4">
                      <div className="w-12 shrink-0 text-center">
                        <p className="text-lg font-extrabold leading-none text-stone-900">{new Date(h.date + 'T12:00').getDate()}</p>
                        <p className="text-xs font-semibold uppercase text-stone-500">{formatDate(h.date, lang, { month: 'short' })}</p>
                      </div>
                      <div className="min-w-0 flex-1 border-l border-stone-100 pl-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={recordTone(h.type)}>{t(`recordType.${h.type}`)}</Badge>
                          <p className="font-bold text-stone-900">{t(`disease.${h.disease}`)}</p>
                        </div>
                        {h.product && <p className="mt-1.5 flex items-center gap-2 text-sm text-stone-600"><Icon icon={faNotesMedical} className="text-stone-500" /> {h.product}</p>}
                        {h.notes && <p className="mt-1 text-sm text-stone-600">{h.notes}</p>}
                        <p className="mt-1.5 text-xs font-medium text-stone-500">{[h.vet, formatKES(h.cost, lang)].filter(Boolean).join(' · ')}</p>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            ) : <EmptyState icon={faFileMedical}>{t('animals.noRecords')}</EmptyState>
          )}

          {tab === 'breeding' && (
            breeding.length ? (
              <Card>
                <ol className="relative ml-2 space-y-6 border-l-2 border-dashed border-stone-200 pl-6">
                  {breeding.map((b) => (
                    <li key={b.id} className="relative">
                      <span className="absolute -left-[33px] top-0.5 size-4 rounded-full border-4 border-white bg-violet-500 shadow" />
                      <p className="text-xs font-semibold text-stone-500">{formatDate(b.date, lang)}</p>
                      <p className="font-bold text-stone-900">{t(`breeding.${b.type}`)}</p>
                      {b.notes && <p className="text-sm text-stone-600">{b.notes}</p>}
                    </li>
                  ))}
                </ol>
              </Card>
            ) : <EmptyState>{t('animals.noRecords')}</EmptyState>
          )}

          {tab === 'production' && production && (
            <Card>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={production.series} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke={CHART.grid} />
                    <XAxis dataKey="label" tick={CHART.tick} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={16} />
                    <YAxis tick={CHART.tick} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={CHART.tooltip} cursor={{ fill: '#f5f4ee' }} formatter={(v) => [`${v} ${production.kind === 'milk' ? 'L' : t('production.eggsUnit')}`, t(`production.${production.kind}`)]} />
                    <Bar isAnimationActive={false} dataKey="value" fill={production.kind === 'milk' ? CHART.colors.brand : CHART.colors.eggs} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </div>
      </div>

      <HealthRecordModal open={modal === 'health'} onClose={() => setModal(null)} animalId={animal.id} />
      <MilkFormModal open={modal === 'milk'} onClose={() => setModal(null)} animalId={animal.id} />
      <ListingModal open={modal === 'sell'} onClose={() => setModal(null)} defaultTitle={`${animal.breed} — ${animal.name}`} />
    </div>
  )
}
