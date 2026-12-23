import type { Animal, ListingCategory, Species } from './types'

/** Openly licensed photos in /public/images. Credits: src/data/photoCredits.json */
export const IMG = (name: string) => `/images/${name}.webp`

export const SPECIES_PHOTO: Record<Species, string> = {
  cattle: IMG('sp-cattle'),
  goat: IMG('sp-goat'),
  sheep: IMG('sp-sheep'),
  pig: IMG('sp-pig'),
  poultry: IMG('sp-poultry'),
  rabbit: IMG('sp-rabbit'),
}

export const CATEGORY_PHOTO: Record<ListingCategory, string> = {
  animals: IMG('mk-goat'),
  milk: IMG('mk-milk'),
  eggs: IMG('mk-eggs'),
  feed: IMG('mk-hay'),
  manure: IMG('mk-manure'),
}

export function animalPhoto(a: Pick<Animal, 'photo' | 'species'>) {
  return a.photo ?? SPECIES_PHOTO[a.species]
}
