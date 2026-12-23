import type { TxCategory } from '../data/types'

/**
 * Shared chart styling so every chart reads as one system.
 * Multi-series colours come from a palette validated for colour-blind separation
 * (dataviz validate_palette.js, light mode on #ffffff). Single-series charts use the brand green.
 */
export const CHART = {
  grid: '#e7e5e4',
  ink: '#44403c', // legend & label text: text colour, never the series colour
  tick: { fontSize: 11, fill: '#57534e' },
  tooltip: { borderRadius: 12, border: '1px solid #e7e5e4', boxShadow: '0 8px 24px -8px rgb(16 40 28 / 0.2)', color: '#1c1917' },
  surface: '#ffffff',
  colors: {
    brand: '#247048', // single series (6.0:1 on white)
    eggs: '#b45309', // single series (5.0:1 on white)
    morning: '#257de0', // pair: PASS all checks
    evening: '#008a17',
    income: '#008a17', // pair: PASS all checks
    expense: '#257de0',
  },
}

/** Fixed colour per expense category: colour follows the entity, never its rank. */
export const EXPENSE_COLOR: Partial<Record<TxCategory, string>> = {
  feed: '#257de0',
  vet: '#f47230',
  labour: '#00b894',
  equipment: '#f2a600',
}

export const legendText = (value: string) => <span style={{ color: CHART.ink }}>{value}</span>
