import { daysFromToday as d } from '../lib/format'
import { IMG } from './images'
import type {
  Animal, AppData, BreedingEvent, EggRecord, HealthRecord, MilkRecord, Task, Transaction,
} from './types'

/** Small deterministic random generator so the demo looks the same on every reset. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

const animals: Animal[] = [
  { id: 'a1', tag: 'KMF-001', name: 'Neema', species: 'cattle', breed: 'Friesian', sex: 'female', dob: d(-5 * 365), purpose: 'dairy', status: 'lactating', weightKg: 540, photo: IMG('neema') },
  { id: 'a2', tag: 'KMF-002', name: 'Zawadi', species: 'cattle', breed: 'Friesian × Ayrshire', sex: 'female', dob: d(-4 * 365), purpose: 'dairy', status: 'lactating', weightKg: 495, photo: IMG('zawadi') },
  { id: 'a3', tag: 'KMF-003', name: 'Furaha', species: 'cattle', breed: 'Ayrshire', sex: 'female', dob: d(-6 * 365), purpose: 'dairy', status: 'treatment', weightKg: 470, photo: IMG('furaha') },
  { id: 'a4', tag: 'KMF-004', name: 'Imani', species: 'cattle', breed: 'Jersey', sex: 'female', dob: d(-3 * 365), purpose: 'dairy', status: 'lactating', weightKg: 390, photo: IMG('imani') },
  { id: 'a5', tag: 'KMF-005', name: 'Pendo', species: 'cattle', breed: 'Ayrshire', sex: 'female', dob: d(-3 * 365 - 90), purpose: 'dairy', status: 'pregnant', weightKg: 450, photo: IMG('pendo') },
  { id: 'a6', tag: 'KMF-006', name: 'Malkia', species: 'cattle', breed: 'Jersey', sex: 'female', dob: d(-7 * 365), purpose: 'dairy', status: 'dry', weightKg: 410, photo: IMG('malkia') },
  { id: 'a7', tag: 'KMF-007', name: 'Tumaini', species: 'cattle', breed: 'Friesian', sex: 'female', dob: d(-150), purpose: 'dairy', status: 'healthy', weightKg: 120, motherId: 'a1', photo: IMG('tumaini') },
  { id: 'a8', tag: 'KMF-008', name: 'Simba', species: 'cattle', breed: 'Boran', sex: 'male', dob: d(-2 * 365 - 40), purpose: 'beef', status: 'healthy', weightKg: 380, photo: IMG('simba') },
  { id: 'a9', tag: 'KMF-020', name: 'Kiki', species: 'goat', breed: 'Toggenburg', sex: 'female', dob: d(-3 * 365), purpose: 'dairy', status: 'lactating', weightKg: 52, photo: IMG('kiki') },
  { id: 'a10', tag: 'KMF-021', name: 'Shiru', species: 'goat', breed: 'Galla', sex: 'female', dob: d(-2 * 365 - 100), purpose: 'meat', status: 'healthy', weightKg: 41, photo: IMG('shiru') },
  { id: 'a11', tag: 'KMF-022', name: 'Jabali', species: 'goat', breed: 'Galla', sex: 'male', dob: d(-3 * 365 - 30), purpose: 'breeding', status: 'healthy', weightKg: 63, photo: IMG('jabali') },
  { id: 'a12', tag: 'KMF-030', name: 'Pamba', species: 'sheep', breed: 'Dorper', sex: 'female', dob: d(-2 * 365), purpose: 'meat', status: 'pregnant', weightKg: 55, photo: IMG('pamba') },
  { id: 'a13', tag: 'KMF-031', name: 'Jasiri', species: 'sheep', breed: 'Dorper', sex: 'male', dob: d(-3 * 365), purpose: 'breeding', status: 'healthy', weightKg: 78, photo: IMG('jasiri') },
  { id: 'a14', tag: 'KMF-040', name: 'Bahati', species: 'pig', breed: 'Large White', sex: 'female', dob: d(-2 * 365 - 60), purpose: 'breeding', status: 'pregnant', weightKg: 190, photo: IMG('bahati') },
  { id: 'a15', tag: 'KMF-041', name: 'Growers batch 1', species: 'pig', breed: 'Large White × Landrace', sex: 'male', dob: d(-110), purpose: 'meat', status: 'healthy', count: 8, photo: IMG('growers') },
  { id: 'a16', tag: 'KMF-P01', name: 'Kienyeji flock A', species: 'poultry', breed: 'Improved Kienyeji', sex: 'female', dob: d(-240), purpose: 'layers', status: 'healthy', count: 120, photo: IMG('kienyeji') },
  { id: 'a17', tag: 'KMF-P02', name: 'Kuroiler batch 3', species: 'poultry', breed: 'Kuroiler', sex: 'male', dob: d(-42), purpose: 'broilers', status: 'healthy', count: 200, photo: IMG('kuroiler') },
  { id: 'a18', tag: 'KMF-R01', name: 'Rabbit colony', species: 'rabbit', breed: 'New Zealand White', sex: 'female', dob: d(-300), purpose: 'meat', status: 'healthy', count: 14, photo: IMG('rabbits') },
]

const health: HealthRecord[] = [
  { id: 'h1', animalId: 'a3', date: d(-3), type: 'treatment', disease: 'mastitis', product: 'Intramammary antibiotic', vet: 'Dr. Achieng Otieno', cost: 2500, notes: 'Front-left quarter. Discard milk for 4 days.' },
  { id: 'h2', animalId: 'a1', date: d(-40), type: 'vaccination', disease: 'fmd', product: 'FMD vaccine', vet: 'Dr. Peter Mwangi', cost: 300 },
  { id: 'h3', animalId: 'a2', date: d(-40), type: 'vaccination', disease: 'fmd', product: 'FMD vaccine', vet: 'Dr. Peter Mwangi', cost: 300 },
  { id: 'h4', animalId: 'a4', date: d(-40), type: 'vaccination', disease: 'fmd', product: 'FMD vaccine', vet: 'Dr. Peter Mwangi', cost: 300 },
  { id: 'h5', animalId: 'a1', date: d(-75), type: 'deworming', disease: 'worms', product: 'Albendazole 10%', cost: 250 },
  { id: 'h6', animalId: 'a16', date: d(-60), type: 'vaccination', disease: 'newcastle', product: 'Lasota (drinking water)', cost: 600 },
  { id: 'h7', animalId: 'a9', date: d(-90), type: 'vaccination', disease: 'ppr', product: 'PPR vaccine', vet: 'Dr. Grace Njeri', cost: 150 },
  { id: 'h8', animalId: 'a14', date: d(-20), type: 'checkup', disease: 'general', vet: 'Dr. Grace Njeri', cost: 800, notes: 'Pregnancy progressing well.' },
  { id: 'h9', animalId: 'a7', date: d(-30), type: 'deworming', disease: 'worms', product: 'Levamisole', cost: 150 },
  { id: 'h10', animalId: 'a17', date: d(-28), type: 'vaccination', disease: 'gumboro', product: 'Gumboro vaccine', cost: 450 },
]

const tasks: Task[] = [
  { id: 't1', type: 'deworming', dueDate: d(-1), species: 'goat', disease: 'worms', done: false },
  { id: 't2', type: 'vaccination', dueDate: d(0), animalId: 'a16', disease: 'newcastle', done: false },
  { id: 't3', type: 'pregnancy_check', dueDate: d(1), animalId: 'a5', done: false },
  { id: 't4', type: 'vet_visit', dueDate: d(2), animalId: 'a3', disease: 'mastitis', done: false },
  { id: 't5', type: 'vaccination', dueDate: d(4), species: 'cattle', disease: 'lsd', done: false },
  { id: 't6', type: 'heat_watch', dueDate: d(5), animalId: 'a4', done: false },
  { id: 't7', type: 'birth', dueDate: d(12), animalId: 'a6', done: false },
  { id: 't8', type: 'birth', dueDate: d(20), animalId: 'a14', done: false },
  { id: 't9', type: 'weighing', dueDate: d(7), animalId: 'a17', done: false },
  { id: 't10', type: 'vaccination', dueDate: d(-6), species: 'cattle', disease: 'fmd', done: true },
  { id: 't11', type: 'deworming', dueDate: d(-10), animalId: 'a7', disease: 'worms', done: true },
]

const breeding: BreedingEvent[] = [
  { id: 'b1', animalId: 'a5', date: d(-62), type: 'heat' },
  { id: 'b2', animalId: 'a5', date: d(-61), type: 'ai', notes: 'Ayrshire bull semen (sexed)' },
  { id: 'b3', animalId: 'a6', date: d(-271), type: 'ai', notes: 'Jersey bull semen' },
  { id: 'b4', animalId: 'a6', date: d(-210), type: 'pregnancy_confirmed' },
  { id: 'b5', animalId: 'a4', date: d(-16), type: 'heat', notes: 'Mild signs — not served' },
  { id: 'b6', animalId: 'a1', date: d(-150), type: 'birth', notes: 'Heifer calf — Tumaini' },
  { id: 'b7', animalId: 'a14', date: d(-94), type: 'service', notes: 'Landrace boar' },
  { id: 'b8', animalId: 'a12', date: d(-80), type: 'service' },
]

function genMilk(): MilkRecord[] {
  const rand = seeded(42)
  const cows: { id: string; base: number }[] = [
    { id: 'a1', base: 19 }, { id: 'a2', base: 14.5 }, { id: 'a3', base: 11 },
    { id: 'a4', base: 12 }, { id: 'a9', base: 2.6 },
  ]
  const out: MilkRecord[] = []
  for (let day = 29; day >= 0; day--) {
    for (const c of cows) {
      let total = c.base * (0.92 + rand() * 0.16)
      // Furaha's yield drops when she gets mastitis 4 days ago
      if (c.id === 'a3' && day <= 4) total *= 0.45
      const morning = +(total * 0.57).toFixed(1)
      const evening = +(total * 0.43).toFixed(1)
      out.push({ id: `m-${c.id}-${day}`, animalId: c.id, date: d(-day), morning, evening })
    }
  }
  return out
}

function genEggs(): EggRecord[] {
  const rand = seeded(7)
  const out: EggRecord[] = []
  for (let day = 29; day >= 0; day--) {
    out.push({ id: `e-${day}`, flockId: 'a16', date: d(-day), count: Math.round(86 + rand() * 16) })
  }
  return out
}

function genTransactions(): Transaction[] {
  const rand = seeded(99)
  const out: Transaction[] = []
  let n = 0
  const add = (offset: number, kind: Transaction['kind'], category: Transaction['category'], amount: number, description: string) => {
    out.push({ id: `tx${n++}`, date: d(-offset), kind, category, amount: Math.round(amount), description })
  }
  for (let week = 0; week < 26; week++) {
    const o = week * 7
    add(o + 1, 'income', 'milk_sales', 17500 + rand() * 3500, 'Milk delivered to Limuru Dairy Co-op')
    add(o + 3, 'income', 'egg_sales', 3600 + rand() * 900, 'Eggs — local shops')
    add(o + 2, 'expense', 'feed', 7500 + rand() * 2500, 'Dairy meal & hay')
    if (week % 2 === 0) add(o + 4, 'expense', 'labour', 6000, 'Farm hand wages')
    if (week % 3 === 0) add(o + 5, 'expense', 'vet', 900 + rand() * 2000, 'Vet & medicines')
    if (week % 8 === 3) add(o + 6, 'income', 'animal_sales', 9000 + rand() * 9000, 'Sold goats / rabbits')
    if (week % 10 === 5) add(o + 2, 'expense', 'equipment', 3500 + rand() * 4000, 'Milk cans & feeders')
  }
  add(0, 'expense', 'vet', 2500, 'Mastitis treatment — Furaha')
  return out.sort((a, b) => b.date.localeCompare(a.date))
}

export function createMockData(): AppData {
  return {
    farmer: {
      name: 'Wanjiku',
      farm: 'Kamau Family Farm',
      location: 'Limuru, Kiambu County',
      phone: '+254 712 345 678',
    },
    animals,
    health,
    tasks,
    breeding,
    milk: genMilk(),
    eggs: genEggs(),
    vets: [
      { id: 'v1', name: 'Dr. Achieng Otieno', location: 'Limuru', distanceKm: 3.2, specialties: ['dairy', 'ai'], rating: 4.8, reviews: 126, fee: 1500, kvbNo: 'KVB/2015/0457', verified: true, availableToday: true, phone: '+254 722 000 101' },
      { id: 'v2', name: 'Dr. Peter Mwangi', location: 'Tigoni', distanceKm: 5.8, specialties: ['dairy', 'small_ruminants'], rating: 4.6, reviews: 88, fee: 1200, kvbNo: 'KVB/2012/0219', verified: true, availableToday: false, phone: '+254 722 000 102' },
      { id: 'v3', name: 'Dr. Fatuma Hassan', location: 'Kikuyu', distanceKm: 11.4, specialties: ['poultry'], rating: 4.9, reviews: 64, fee: 1000, kvbNo: 'KVB/2019/0833', verified: true, availableToday: true, phone: '+254 722 000 103' },
      { id: 'v4', name: 'Dr. Grace Njeri', location: 'Limuru', distanceKm: 2.1, specialties: ['small_ruminants', 'pigs'], rating: 4.7, reviews: 51, fee: 1000, kvbNo: 'KVB/2017/0612', verified: true, availableToday: true, phone: '+254 722 000 104' },
      { id: 'v5', name: 'Dr. James Kiprop', location: 'Kiambu Town', distanceKm: 18.7, specialties: ['dairy', 'surgery'], rating: 4.5, reviews: 39, fee: 2000, kvbNo: 'KVB/2010/0101', verified: true, availableToday: false, phone: '+254 722 000 105' },
      { id: 'v6', name: 'Samuel Mutua (Animal Health Asst.)', location: 'Lari', distanceKm: 9.3, specialties: ['ai', 'poultry'], rating: 4.2, reviews: 12, fee: 700, kvbNo: '—', verified: false, availableToday: true, phone: '+254 722 000 106' },
    ],
    appointments: [
      { id: 'ap1', vetId: 'v1', animalId: 'a3', date: d(2), reason: 'Mastitis follow-up', status: 'confirmed', paid: true, receipt: 'SLK4H7Q2XP' },
      { id: 'ap2', vetId: 'v4', animalId: 'a14', date: d(-20), reason: 'Pregnancy check', status: 'completed', paid: true, receipt: 'SKD9P3M1RT' },
    ],
    listings: [
      { id: 'l1', category: 'animals', title: 'Toggenburg dairy goat, in milk', price: 18000, unit: 'each', location: 'Nyeri', seller: 'John Maina', mine: false, posted: d(-1), photo: IMG('mk-goat'), description: 'Gives 3 litres a day. Second kidding.' },
      { id: 'l2', category: 'milk', title: 'Maziwa fresh — lita 40 kila siku', price: 55, unit: 'litre', location: 'Limuru', seller: 'Mary Wairimu', mine: false, posted: d(0), photo: IMG('mk-milk') },
      { id: 'l3', category: 'eggs', title: 'Kienyeji eggs', price: 450, unit: 'tray', location: 'Thika', seller: 'Esther Akinyi', mine: false, posted: d(-2), photo: IMG('mk-eggs') },
      { id: 'l4', category: 'animals', title: 'Dorper rams, 8 months', price: 12000, unit: 'each', location: 'Kajiado', seller: 'Lemayian Ole Sankale', mine: false, posted: d(-3), photo: IMG('mk-rams') },
      { id: 'l5', category: 'animals', title: 'Weaner piglets (Large White)', price: 4500, unit: 'each', location: 'Kiambu', seller: 'Daniel Kariuki', mine: false, posted: d(-4), photo: IMG('mk-piglets') },
      { id: 'l6', category: 'feed', title: 'Rhodes grass hay bales', price: 350, unit: 'bale', location: 'Nakuru', seller: 'Rift Feeds Ltd', mine: false, posted: d(-1), photo: IMG('mk-hay') },
      { id: 'l7', category: 'manure', title: 'Dry cow manure', price: 200, unit: 'bag', location: 'Limuru', seller: 'Peter Njoroge', mine: false, posted: d(-6), photo: IMG('mk-manure') },
      { id: 'l8', category: 'animals', title: 'Kuroiler broilers — ready in 2 weeks', price: 750, unit: 'each', location: 'Limuru', seller: 'Wanjiku', mine: true, posted: d(-2), photo: IMG('mk-broilers'), description: '200 birds, vaccinated.' },
    ],
    requests: [
      { id: 'r1', buyer: 'Limuru Dairy Farmers Co-op', verified: true, category: 'milk', quantity: 500, unit: 'litre', frequency: 'daily', price: 52, location: 'Limuru' },
      { id: 'r2', buyer: 'Green Valley Hotel', verified: true, category: 'eggs', quantity: 60, unit: 'tray', frequency: 'weekly', price: 420, location: 'Nairobi' },
      { id: 'r3', buyer: 'Kitengela Meat Traders', verified: true, category: 'animals', quantity: 10, unit: 'each', frequency: 'once', price: 9000, location: 'Kitengela' },
      { id: 'r4', buyer: 'Juja Schools Feeding Programme', verified: false, category: 'milk', quantity: 200, unit: 'litre', frequency: 'weekly', price: 58, location: 'Juja' },
    ],
    transactions: genTransactions(),
    prices: [
      { key: 'milk', price: 55, unit: 'litre', change: 2 },
      { key: 'eggs', price: 420, unit: 'tray', change: -10 },
      { key: 'goat', price: 9000, unit: 'each', change: 500 },
      { key: 'broiler', price: 750, unit: 'each', change: 0 },
    ],
  }
}
