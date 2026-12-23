import {
  faArrowRight, faArrowTrendDown, faArrowTrendUp, faBottleDroplet, faCalendarCheck, faCow, faEgg, faPlus,
  faStethoscope, faStore, faTriangleExclamation, faWallet,
} from '@fortawesome/free-solid-svg-icons'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Icon } from '../components/Icon'
import { TaskRow } from '../components/domain'
import { AnimalFormModal, EggFormModal, MilkFormModal } from '../components/forms'
import { Card, CardTitle, SPECIES_ORDER, StatCard } from '../components/ui'
import { IMG, SPECIES_PHOTO } from '../data/images'
import { daysFromToday, formatKES, formatNumber, formatShortDate, intlLocale, today } from '../lib/format'
import { CHART } from '../lib/chart'
import { useStore } from '../store/AppStore'


export default function Dashboard() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { data, toggleTask } = useStore()
  const navigate = useNavigate()
  const [modal, setModal] = useState<'animal' | 'milk' | 'eggs' | null>(null)

  const s = useMemo(() => {
    const now = today()
    const month = now.slice(0, 7)
    const active = data.animals.filter((a) => a.status !== 'sold')
    const totalAnimals = active.reduce((n, a) => n + (a.count ?? 1), 0)
    const milkOn = (d: string) => data.milk.filter((m) => m.date === d).reduce((n, m) => n + m.morning + m.evening, 0)
    const milkToday = milkOn(now)
    const milkYesterday = milkOn(daysFromToday(-1))
    const eggsToday = data.eggs.filter((e) => e.date === now).reduce((n, e) => n + e.count, 0)
    const attention = active.filter((a) => a.status === 'sick' || a.status === 'treatment').length
    const overdue = data.tasks.filter((x) => !x.done && x.dueDate < now).length
    const dueToday = data.tasks.filter((x) => !x.done && x.dueDate <= now).length
    const profit = data.transactions.filter((x) => x.date.startsWith(month)).reduce((n, x) => n + (x.kind === 'income' ? x.amount : -x.amount), 0)
    const herd = SPECIES_ORDER.map((sp) => ({
      species: sp,
      count: active.filter((a) => a.species === sp).reduce((n, a) => n + (a.count ?? 1), 0),
    })).filter((h) => h.count > 0)
    const trend = Array.from({ length: 14 }, (_, i) => {
      const date = daysFromToday(i - 13)
      return { label: formatShortDate(date, lang), litres: +milkOn(date).toFixed(1) }
    })
    return { totalAnimals, milkToday, milkYesterday, eggsToday, attention, overdue, dueToday, profit, herd, trend }
  }, [data, lang])

  const [now] = useState(() => new Date())
  const upcoming = data.tasks.filter((x) => !x.done).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5)
  const hour = now.getHours()
  const greet = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
  const milkDelta = s.milkYesterday ? ((s.milkToday - s.milkYesterday) / s.milkYesterday) * 100 : 0

  const quick = [
    { label: t('actions.recordMilk'), icon: faBottleDroplet, onClick: () => setModal('milk') },
    { label: t('actions.recordEggs'), icon: faEgg, onClick: () => setModal('eggs') },
    { label: t('actions.addAnimal'), icon: faPlus, onClick: () => setModal('animal') },
    { label: t('actions.bookVet'), icon: faStethoscope, onClick: () => navigate('/vets') },
    { label: t('actions.sell'), icon: faStore, onClick: () => navigate('/market') },
  ]

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-forest-900 text-white shadow-lift">
        <img src={IMG('hero')} alt="" className="absolute inset-0 size-full object-cover object-[center_65%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/70 to-forest-950/25" />
        <div className="relative flex min-h-[230px] flex-col justify-end gap-5 p-5 sm:p-8 md:min-h-[300px] lg:min-h-[320px] md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-forest-100">
              {now.toLocaleDateString(intlLocale(lang), { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              {t(`greeting.${greet}`, { name: data.farmer.name })}
            </h1>
            <p className="mt-1 text-sm text-forest-100">{data.farmer.farm}<span className="hidden sm:inline"> · {data.farmer.location}</span></p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/health" className="flex items-center gap-2 rounded-full border border-white/15 bg-forest-950/75 px-4 py-2 text-sm font-semibold backdrop-blur-md hover:bg-forest-950/90">
              <Icon icon={faCalendarCheck} className="text-lime-accent" /> {t('dashboard.dueToday', { count: s.dueToday })}
            </Link>
            <Link to="/production" className="flex items-center gap-2 rounded-full border border-white/15 bg-forest-950/75 px-4 py-2 text-sm font-semibold backdrop-blur-md hover:bg-forest-950/90">
              <Icon icon={faBottleDroplet} className="text-lime-accent" /> {t('dashboard.litres', { value: formatNumber(s.milkToday, lang, 1) })}
            </Link>
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <div className="grid grid-cols-5 gap-1 rounded-3xl border border-stone-200/70 bg-white p-2 shadow-card sm:gap-3 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
          {quick.map((q) => (
            <button
              key={q.label}
              onClick={q.onClick}
              className="group flex min-w-0 flex-col items-center gap-2 rounded-2xl px-0.5 py-2 text-center text-[11px] font-bold leading-tight text-stone-800 transition-all sm:min-h-[104px] sm:items-start sm:justify-between sm:gap-3 sm:rounded-3xl sm:border sm:border-stone-200/70 sm:bg-white sm:p-4 sm:text-left sm:text-sm sm:shadow-card sm:hover:-translate-y-0.5 sm:hover:shadow-lift"
            >
              <span className="grid size-11 shrink-0 aspect-square place-items-center rounded-full bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-200 transition-colors group-hover:bg-forest-800 group-hover:text-lime-accent group-hover:ring-forest-800"><Icon icon={q.icon} /></span>
              {q.label}
            </button>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={t('dashboard.totalAnimals')} value={formatNumber(s.totalAnimals, lang)} icon={faCow} tone="lime" hint={t('dashboard.speciesCount', { count: s.herd.length })} />
        <StatCard
          label={t('dashboard.milkToday')}
          value={t('dashboard.litres', { value: formatNumber(s.milkToday, lang, 1) })}
          icon={faBottleDroplet}
          tone="blue"
          hint={
            <span className={milkDelta >= 0 ? 'text-forest-700' : 'text-red-600'}>
              <Icon icon={milkDelta >= 0 ? faArrowTrendUp : faArrowTrendDown} /> {formatNumber(Math.abs(milkDelta), lang, 1)}% {t('dashboard.vsYesterday')}
            </span>
          }
        />
        <StatCard
          label={t('dashboard.needAttention')}
          value={s.attention}
          icon={faTriangleExclamation}
          tone={s.attention ? 'red' : 'green'}
          hint={s.overdue ? t('dashboard.overdueTasks', { count: s.overdue }) : undefined}
        />
        <StatCard label={t('dashboard.monthProfit')} value={formatKES(s.profit, lang)} icon={faWallet} tone={s.profit >= 0 ? 'green' : 'red'} hint={`${t('production.eggs')}: ${formatNumber(s.eggsToday, lang)} ${t('common.today').toLowerCase()}`} />
      </section>

      {/* Chart + tasks */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardTitle action={<Link to="/production" className="text-sm font-semibold text-forest-700 hover:text-forest-900">{t('common.viewAll')} <Icon icon={faArrowRight} className="text-xs" /></Link>}>
            {t('dashboard.milkTrend')}
          </CardTitle>
          <div className="h-60 lg:h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={s.trend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="milkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#247048" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#247048" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="label" tick={CHART.tick} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={16} />
                <YAxis tick={CHART.tick} tickLine={false} axisLine={false} />
                <Tooltip formatter={(v) => [`${v} L`, t('production.milk')]} contentStyle={CHART.tooltip} />
                <Area isAnimationActive={false} type="monotone" dataKey="litres" stroke={CHART.colors.brand} strokeWidth={2} fill="url(#milkFill)" activeDot={{ r: 5, fill: CHART.colors.brand, stroke: CHART.surface, strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardTitle action={<Link to="/health" className="text-sm font-semibold text-forest-700 hover:text-forest-900">{t('common.viewAll')} <Icon icon={faArrowRight} className="text-xs" /></Link>}>
            {t('dashboard.upcoming')}
          </CardTitle>
          {upcoming.length ? (
            <ul className="-my-3 divide-y divide-stone-100">
              {upcoming.map((task) => <TaskRow key={task.id} task={task} data={data} onToggle={() => toggleTask(task.id)} />)}
            </ul>
          ) : <p className="text-sm text-stone-500">{t('dashboard.noTasks')}</p>}
        </Card>
      </section>

      {/* Herd */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-stone-900">{t('dashboard.herd')}</h2>
          <Link to="/animals" className="text-sm font-semibold text-forest-700 hover:text-forest-900">{t('common.viewAll')} <Icon icon={faArrowRight} className="text-xs" /></Link>
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-6">
          {s.herd.map((h) => (
            <Link key={h.species} to={`/animals?species=${h.species}`} className="group relative overflow-hidden rounded-2xl shadow-card sm:rounded-3xl">
              <img src={SPECIES_PHOTO[h.species]} alt="" loading="lazy" className="aspect-square w-full sm:aspect-[4/5] object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-2.5 text-white sm:p-3">
                <p className="text-lg font-extrabold leading-tight tabular-nums sm:text-2xl">{h.count}</p>
                <p className="text-xs font-semibold sm:text-sm">{t(`species.${h.species}`)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Prices */}
      <Card>
        <CardTitle icon={faStore}>{t('dashboard.marketPrices')}</CardTitle>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {data.prices.map((p) => (
            <li key={p.key} className="rounded-2xl bg-stone-50 p-4">
              <p className="text-xs font-semibold text-stone-500">{t(`prices.${p.key}`)}</p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-stone-900">{formatKES(p.price, lang)}</p>
              <div className="mt-1 flex items-center justify-between text-xs text-stone-500">
                <span>/ {t(`market.units.${p.unit}`)}</span>
                {p.change !== 0 && (
                  <span className={`rounded-full px-2 py-0.5 font-bold ${p.change > 0 ? 'bg-forest-100 text-forest-700' : 'bg-red-100 text-red-600'}`}>
                    <Icon icon={p.change > 0 ? faArrowTrendUp : faArrowTrendDown} /> {Math.abs(p.change)}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <AnimalFormModal open={modal === 'animal'} onClose={() => setModal(null)} />
      <MilkFormModal open={modal === 'milk'} onClose={() => setModal(null)} />
      <EggFormModal open={modal === 'eggs'} onClose={() => setModal(null)} />
    </div>
  )
}
