import { faBottleDroplet, faCalendarDay, faCalendarWeek, faChartColumn, faEgg, faPlus, faTrophy } from '@fortawesome/free-solid-svg-icons'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Icon } from '../components/Icon'
import { EggFormModal, MilkFormModal } from '../components/forms'
import { Button, Card, CardTitle, PageHeader, StatCard, Tabs } from '../components/ui'
import { animalPhoto } from '../data/images'
import { CHART, legendText } from '../lib/chart'
import { daysFromToday, formatNumber, formatShortDate, today } from '../lib/format'
import { useStore } from '../store/AppStore'

type Kind = 'milk' | 'eggs'

export default function Production() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { data } = useStore()
  const [kind, setKind] = useState<Kind>('milk')
  const [modal, setModal] = useState<Kind | null>(null)

  const s = useMemo(() => {
    const now = today()
    const weekStart = daysFromToday(-6)
    const monthStart = daysFromToday(-29)
    const days30 = Array.from({ length: 30 }, (_, i) => daysFromToday(i - 29))
    const milkTotal = (from: string) => data.milk.filter((m) => m.date >= from && m.date <= now).reduce((a, m) => a + m.morning + m.evening, 0)
    const eggTotal = (from: string) => data.eggs.filter((e) => e.date >= from && e.date <= now).reduce((a, e) => a + e.count, 0)
    const milkSeries = days30.map((date) => {
      const rows = data.milk.filter((m) => m.date === date)
      return {
        label: formatShortDate(date, lang),
        morning: +rows.reduce((a, m) => a + m.morning, 0).toFixed(1),
        evening: +rows.reduce((a, m) => a + m.evening, 0).toFixed(1),
      }
    })
    const eggSeries = days30.map((date) => ({
      label: formatShortDate(date, lang),
      count: data.eggs.filter((e) => e.date === date).reduce((a, e) => a + e.count, 0),
    }))
    const perAnimal = data.animals
      .map((a) => ({
        animal: a,
        value: +data.milk.filter((m) => m.animalId === a.id && m.date >= weekStart).reduce((x, m) => x + m.morning + m.evening, 0).toFixed(1),
      }))
      .filter((x) => x.value > 0)
      .sort((a, b) => b.value - a.value)
    return {
      milk: { today: milkTotal(now), week: milkTotal(weekStart), month: milkTotal(monthStart) },
      eggs: { today: eggTotal(now), week: eggTotal(weekStart), month: eggTotal(monthStart) },
      milkSeries, eggSeries, perAnimal,
    }
  }, [data, lang])

  const totals = s[kind]
  const unit = kind === 'milk' ? t('production.litresUnit') : t('production.eggsUnit')
  const fmt = (n: number) => `${formatNumber(n, lang, 1)} ${unit}`
  const trayHint = (n: number) => (kind === 'eggs' ? t('production.trays', { count: Math.floor(n / 30) }) : undefined)
  const tone = kind === 'milk' ? 'blue' : 'amber'

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('production.title')}
        action={<Button icon={faPlus} onClick={() => setModal(kind)}>{kind === 'milk' ? t('actions.recordMilk') : t('actions.recordEggs')}</Button>}
      />
      <Tabs
        className="!mb-0"
        value={kind}
        onChange={setKind}
        options={[
          { value: 'milk', label: t('production.milk'), icon: faBottleDroplet },
          { value: 'eggs', label: t('production.eggs'), icon: faEgg },
        ]}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
        <StatCard label={t('common.today')} value={fmt(totals.today)} hint={trayHint(totals.today)} icon={faCalendarDay} tone={tone} />
        <StatCard label={t('common.thisWeek')} value={fmt(totals.week)} hint={trayHint(totals.week)} icon={faCalendarWeek} tone={tone} />
        <StatCard label={t('production.trend30')} value={fmt(totals.month)} hint={trayHint(totals.month)} icon={faChartColumn} tone={tone} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle>{t('production.trend30')}</CardTitle>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              {kind === 'milk' ? (
                <BarChart data={s.milkSeries} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={CHART.grid} />
                  <XAxis dataKey="label" tick={CHART.tick} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={20} />
                  <YAxis tick={CHART.tick} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={CHART.tooltip} cursor={{ fill: '#f5f4ee' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} formatter={legendText} itemSorter={null} />
                  <Bar isAnimationActive={false} dataKey="morning" name={t('production.morning')} stackId="m" fill={CHART.colors.morning} stroke={CHART.surface} strokeWidth={2} />
                  <Bar isAnimationActive={false} dataKey="evening" name={t('production.evening')} stackId="m" fill={CHART.colors.evening} stroke={CHART.surface} strokeWidth={2} radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <AreaChart data={s.eggSeries} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="eggFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={CHART.colors.eggs} stopOpacity={0.22} />
                      <stop offset="100%" stopColor={CHART.colors.eggs} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke={CHART.grid} />
                  <XAxis dataKey="label" tick={CHART.tick} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={20} />
                  <YAxis tick={CHART.tick} tickLine={false} axisLine={false} domain={['dataMin - 10', 'dataMax + 5']} />
                  <Tooltip contentStyle={CHART.tooltip} formatter={(v) => [v, t('production.eggCount')]} />
                  <Area isAnimationActive={false} type="monotone" dataKey="count" stroke={CHART.colors.eggs} strokeWidth={2} fill="url(#eggFill)" />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </Card>

        {kind === 'milk' ? (
          <Card>
            <CardTitle>{t('production.perAnimal')}</CardTitle>
            <ul className="space-y-3">
              {s.perAnimal.map(({ animal, value }, i) => (
                <li key={animal.id} className="flex items-center gap-3">
                  <img src={animalPhoto(animal)} alt="" className="size-10 shrink-0 rounded-full object-cover aspect-square" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                      <span className="truncate font-bold text-stone-800">
                        {animal.name} {i === 0 && <Icon icon={faTrophy} className="text-amber-500" label={t('production.topProducer')} />}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-stone-600">{formatNumber(value, lang, 1)} L</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                      <div className="h-full rounded-full bg-forest-600" style={{ width: `${(value / s.perAnimal[0].value) * 100}%` }} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <div className="space-y-4">
            {data.animals.filter((a) => a.purpose === 'layers').map((f) => {
              const week = data.eggs.filter((e) => e.flockId === f.id && e.date >= daysFromToday(-6)).reduce((x, e) => x + e.count, 0)
              const rate = f.count ? (week / 7 / f.count) * 100 : 0
              return (
                <div key={f.id} className="relative overflow-hidden rounded-3xl shadow-card">
                  <img src={animalPhoto(f)} alt="" className="h-64 w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <p className="text-sm font-semibold opacity-90">{f.name} · {t('animals.flock', { count: f.count })}</p>
                    <p className="text-5xl font-extrabold tabular-nums tracking-tight">{formatNumber(rate, lang)}%</p>
                    <p className="text-sm opacity-90">{t('production.layRate')}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <MilkFormModal open={modal === 'milk'} onClose={() => setModal(null)} />
      <EggFormModal open={modal === 'eggs'} onClose={() => setModal(null)} />
    </div>
  )
}
