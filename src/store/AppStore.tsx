import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { createMockData } from '../data/mock'
import type {
  Animal, AppData, Appointment, EggRecord, HealthRecord, Listing, MilkRecord, Task, Transaction,
} from '../data/types'
import { today, uid } from '../lib/format'

const DATA_KEY = 'fugarahisi-demo-data-v2'
const SESSION_KEY = 'fugarahisi-session'
const SETTINGS_KEY = 'fugarahisi-settings'

interface Settings {
  smsReminders: boolean
}

interface Store {
  data: AppData
  loggedIn: boolean
  settings: Settings
  toast: string | null
  login: () => void
  logout: () => void
  notify: (msg: string) => void
  setSettings: (s: Partial<Settings>) => void
  resetDemo: () => void
  addAnimal: (a: Omit<Animal, 'id'>) => Animal
  addHealthRecord: (r: Omit<HealthRecord, 'id'>) => void
  addTask: (t: Omit<Task, 'id' | 'done'>) => void
  toggleTask: (id: string) => void
  addMilk: (r: Omit<MilkRecord, 'id'>) => void
  addEggs: (r: Omit<EggRecord, 'id'>) => void
  addAppointment: (a: Omit<Appointment, 'id'>) => void
  addListing: (l: Omit<Listing, 'id' | 'mine' | 'posted' | 'seller'>) => void
  respondToRequest: (id: string) => void
  addTransaction: (t: Omit<Transaction, 'id'>) => void
}

const Ctx = createContext<Store | null>(null)

function load<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw) as T
  } catch {
    /* corrupted storage: fall back to fresh demo data */
  }
  return fallback()
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => load(DATA_KEY, createMockData))
  const [loggedIn, setLoggedIn] = useState(() => localStorage.getItem(SESSION_KEY) === '1')
  const [settings, setSettingsState] = useState<Settings>(() => load(SETTINGS_KEY, () => ({ smsReminders: true })))
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => { localStorage.setItem(DATA_KEY, JSON.stringify(data)) }, [data])
  useEffect(() => { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)) }, [settings])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(id)
  }, [toast])

  const patch = useCallback(<K extends keyof AppData>(key: K, fn: (v: AppData[K]) => AppData[K]) => {
    setData((prev) => ({ ...prev, [key]: fn(prev[key]) }))
  }, [])

  const store = useMemo<Store>(() => ({
    data,
    loggedIn,
    settings,
    toast,
    login: () => { localStorage.setItem(SESSION_KEY, '1'); setLoggedIn(true) },
    logout: () => { localStorage.removeItem(SESSION_KEY); setLoggedIn(false) },
    notify: setToast,
    setSettings: (s) => setSettingsState((prev) => ({ ...prev, ...s })),
    resetDemo: () => setData(createMockData()),
    addAnimal: (a) => {
      const animal = { ...a, id: uid('a') }
      patch('animals', (list) => [...list, animal])
      return animal
    },
    addHealthRecord: (r) => patch('health', (list) => [{ ...r, id: uid('h') }, ...list]),
    addTask: (t) => patch('tasks', (list) => [...list, { ...t, id: uid('t'), done: false }]),
    toggleTask: (id) => patch('tasks', (list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t))),
    addMilk: (r) => patch('milk', (list) => [
      ...list.filter((m) => !(m.animalId === r.animalId && m.date === r.date)),
      { ...r, id: uid('m') },
    ]),
    addEggs: (r) => patch('eggs', (list) => [
      ...list.filter((e) => !(e.flockId === r.flockId && e.date === r.date)),
      { ...r, id: uid('e') },
    ]),
    addAppointment: (a) => patch('appointments', (list) => [{ ...a, id: uid('ap') }, ...list]),
    addListing: (l) => patch('listings', (list) => [
      { ...l, id: uid('l'), mine: true, posted: today(), seller: data.farmer.name },
      ...list,
    ]),
    respondToRequest: (id) => patch('requests', (list) => list.map((r) => (r.id === id ? { ...r, responded: true } : r))),
    addTransaction: (t) => patch('transactions', (list) => [{ ...t, id: uid('tx') }, ...list]),
  }), [data, loggedIn, settings, toast, patch])

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be used inside AppStoreProvider')
  return s
}
