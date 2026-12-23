export type Species = 'cattle' | 'goat' | 'sheep' | 'pig' | 'poultry' | 'rabbit'
export type Purpose = 'dairy' | 'beef' | 'meat' | 'layers' | 'broilers' | 'breeding'
export type Sex = 'female' | 'male'
export type AnimalStatus = 'healthy' | 'sick' | 'treatment' | 'pregnant' | 'lactating' | 'dry' | 'sold'

export interface Animal {
  id: string
  tag: string
  name: string
  species: Species
  breed: string
  sex: Sex
  dob: string
  purpose: Purpose
  status: AnimalStatus
  weightKg?: number
  /** For flocks / groups (e.g. poultry batches). Individual animals leave this empty. */
  count?: number
  motherId?: string
  /** Photo URL. Falls back to a species photo when empty. */
  photo?: string
}

export type Disease =
  | 'fmd' | 'lsd' | 'ecf' | 'newcastle' | 'gumboro' | 'ppr' | 'anthrax'
  | 'mastitis' | 'worms' | 'asf' | 'fowl_typhoid' | 'general'

export type RecordType = 'vaccination' | 'deworming' | 'treatment' | 'checkup'

export interface HealthRecord {
  id: string
  animalId: string
  date: string
  type: RecordType
  disease: Disease
  product?: string
  vet?: string
  cost: number
  notes?: string
}

export type TaskType =
  | 'vaccination' | 'deworming' | 'heat_watch' | 'pregnancy_check'
  | 'birth' | 'vet_visit' | 'treatment' | 'weighing'

export interface Task {
  id: string
  type: TaskType
  dueDate: string
  /** A single animal, or a whole species group when `species` is set instead. */
  animalId?: string
  species?: Species
  disease?: Disease
  done: boolean
}

export type BreedingType = 'heat' | 'ai' | 'service' | 'pregnancy_confirmed' | 'birth'

export interface BreedingEvent {
  id: string
  animalId: string
  date: string
  type: BreedingType
  notes?: string
}

export interface MilkRecord {
  id: string
  animalId: string
  date: string
  morning: number
  evening: number
}

export interface EggRecord {
  id: string
  flockId: string
  date: string
  count: number
}

export type VetSpecialty = 'dairy' | 'poultry' | 'small_ruminants' | 'pigs' | 'ai' | 'surgery'

export interface Vet {
  id: string
  name: string
  location: string
  distanceKm: number
  specialties: VetSpecialty[]
  rating: number
  reviews: number
  fee: number
  kvbNo: string
  verified: boolean
  availableToday: boolean
  phone: string
}

export interface Appointment {
  id: string
  vetId: string
  animalId?: string
  date: string
  reason: string
  status: 'pending' | 'confirmed' | 'completed'
  paid: boolean
  receipt?: string
}

export type ListingCategory = 'animals' | 'milk' | 'eggs' | 'feed' | 'manure'
export type Unit = 'each' | 'litre' | 'tray' | 'bale' | 'bag' | 'kg'

export interface Listing {
  id: string
  category: ListingCategory
  title: string
  price: number
  unit: Unit
  location: string
  seller: string
  mine: boolean
  posted: string
  description?: string
  photo?: string
}

export interface BuyerRequest {
  id: string
  buyer: string
  verified: boolean
  category: ListingCategory
  quantity: number
  unit: Unit
  frequency: 'daily' | 'weekly' | 'once'
  price: number
  location: string
  responded?: boolean
}

export type TxCategory =
  | 'milk_sales' | 'egg_sales' | 'animal_sales'
  | 'feed' | 'vet' | 'labour' | 'equipment'

export interface Transaction {
  id: string
  date: string
  kind: 'income' | 'expense'
  category: TxCategory
  amount: number
  description: string
}

export interface MarketPrice {
  key: 'milk' | 'eggs' | 'goat' | 'broiler'
  price: number
  unit: Unit
  change: number
}

export interface Farmer {
  name: string
  farm: string
  location: string
  phone: string
}

export interface AppData {
  farmer: Farmer
  animals: Animal[]
  health: HealthRecord[]
  tasks: Task[]
  breeding: BreedingEvent[]
  milk: MilkRecord[]
  eggs: EggRecord[]
  vets: Vet[]
  appointments: Appointment[]
  listings: Listing[]
  requests: BuyerRequest[]
  transactions: Transaction[]
  prices: MarketPrice[]
}
