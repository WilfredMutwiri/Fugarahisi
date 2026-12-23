import { faArrowDown, faArrowTrendUp, faArrowUp, faChartPie, faPlus, faReceipt, faWallet } from '@fortawesome/free-solid-svg-icons'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Icon } from '../components/Icon'
import { TransactionModal } from '../components/forms'
import { Button, Card, CardTitle, PageHeader, StatCard } from '../components/ui'
import type { TxCategory } from '../data/types'
import { CHART, EXPENSE_COLOR, legendText } from '../lib/chart'
import { formatKES, formatShortDate, intlLocale, today } from '../lib/format'
import { useStore } from '../store/AppStore'


export default function Finance() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { data } = useStore()
  const [adding, setAdding] = useState(false)

  const [now] = useState(() => new Date())
  const s = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const tx = data.transactions.filter((x) => x.date.startsWith(key))
      const income = tx.filter((x) => x.kind === 'income').reduce((a, x) => a + x.amount, 0)
      const expenses = tx.filter((x) => x.kind === 'expense').reduce((a, x) => a + x.amount, 0)
      return { key, label: d.toLocaleDateString(intlLocale(lang), { month: 'short' }), income, expenses, profit: income - expenses }
    })
    const thisMonth = months[months.length - 1]
    const monthKey = today().slice(0, 7)
    const byCat = new Map<TxCategory, number>()
    data.transactions
      .filter((x) => x.kind === 'expense' && x.date.startsWith(monthKey))
      .forEach((x) => byCat.set(x.category, (byCat.get(x.category) ?? 0) + x.amount))
    const pie = (Object.keys(EXPENSE_COLOR) as TxCategory[])
      .filter((cat) => byCat.has(cat))
      .map((cat) => ({ name: t(`finance.cat.${cat}`), value: byCat.get(cat) ?? 0, color: EXPENSE_COLOR[cat] ?? '#78716c' }))
    return { months, thisMonth, pie, sixMonthProfit: months.reduce((a, m) => a + m.profit, 0) }
  }, [data.transactions, lang, t, now])

  const recent = data.transactions.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10)
  const kes = (n: number) => formatKES(n, lang)
  const pieTotal = s.pie.reduce((a, p) => a + p.value, 0)

  return (
    <div className="space-y-6">
      <PageHeader title={t('finance.title')} action={<Button icon={faPlus} onClick={() => setAdding(true)}>{t('actions.addTransaction')}</Button>} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={`${t('finance.income')} · ${t('common.thisMonth')}`} value={kes(s.thisMonth.income)} icon={faArrowDown} />
        <StatCard label={`${t('finance.expenses')} · ${t('common.thisMonth')}`} value={kes(s.thisMonth.expenses)} icon={faArrowUp} tone="blue" />
        <StatCard label={`${t('finance.profit')} · ${t('common.thisMonth')}`} value={kes(s.thisMonth.profit)} icon={faWallet} tone="lime" />
        <StatCard label={`${t('finance.profit')} · ${t('finance.last6')}`} value={kes(s.sixMonthProfit)} icon={faArrowTrendUp} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle>{t('finance.last6')}</CardTitle>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={s.months} margin={{ top: 5, right: 5, left: 0, bottom: 0 }} barGap={2}>
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="label" tick={{ ...CHART.tick, fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis tick={CHART.tick} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip contentStyle={CHART.tooltip} cursor={{ fill: '#f5f4ee' }} formatter={(v) => kes(Number(v))} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} formatter={legendText} itemSorter={null} />
                <Bar isAnimationActive={false} dataKey="income" name={t('finance.income')} fill={CHART.colors.income} radius={[4, 4, 0, 0]} />
                <Bar isAnimationActive={false} dataKey="expenses" name={t('finance.expenses')} fill={CHART.colors.expense} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardTitle icon={faChartPie}>{t('finance.byCategory')}</CardTitle>
          <div className="relative h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie isAnimationActive={false} data={s.pie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={0} stroke={CHART.surface} strokeWidth={2}>
                  {s.pie.map((p) => <Cell key={p.name} fill={p.color} />)}
                </Pie>
                <Tooltip contentStyle={CHART.tooltip} formatter={(v) => kes(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="text-[11px] font-semibold text-stone-500">{t('common.total')}</p>
                <p className="text-sm font-extrabold text-stone-900">{kes(pieTotal)}</p>
              </div>
            </div>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {s.pie.map((p) => (
              <li key={p.name} className="flex items-center gap-2">
                <span className="size-2.5 shrink-0 aspect-square rounded-full" style={{ background: p.color }} />
                <span className="flex-1 font-medium text-stone-700">{p.name}</span>
                <span className="font-bold tabular-nums">{kes(p.value)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardTitle icon={faReceipt}>{t('finance.recent')}</CardTitle>
        <ul className="-my-1 divide-y divide-stone-100">
          {recent.map((x) => (
            <li key={x.id} className="flex items-center gap-3 py-3">
              <span className={`grid size-10 shrink-0 place-items-center rounded-full aspect-square ${x.kind === 'income' ? 'bg-forest-100 text-forest-700' : 'bg-stone-100 text-stone-600'}`}>
                <Icon icon={x.kind === 'income' ? faArrowDown : faArrowUp} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-stone-900">{x.description}</p>
                <p className="text-xs text-stone-500">{t(`finance.cat.${x.category}`)} · {formatShortDate(x.date, lang)}</p>
              </div>
              <span className={`text-sm font-extrabold tabular-nums ${x.kind === 'income' ? 'text-forest-700' : 'text-stone-800'}`}>
                {x.kind === 'income' ? '+' : '−'}{kes(x.amount)}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <TransactionModal open={adding} onClose={() => setAdding(false)} />
    </div>
  )
}
