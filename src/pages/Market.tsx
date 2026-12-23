import { faCircleCheck, faLocationDot, faPaperPlane, faPhone, faPlus, faRotate, faStore } from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../components/Icon'
import { ListingModal } from '../components/forms'
import { Badge, Button, Card, EmptyState, PageHeader, Tabs, cx } from '../components/ui'
import { CATEGORY_PHOTO } from '../data/images'
import type { Listing, ListingCategory } from '../data/types'
import { formatKES, formatNumber, formatShortDate } from '../lib/format'
import { useStore } from '../store/AppStore'

type View = 'browse' | 'requests' | 'mine'
const CATS: ('all' | ListingCategory)[] = ['all', 'animals', 'milk', 'eggs', 'feed', 'manure']

function ListingCard({ l, contacted, onContact }: { l: Listing; contacted: boolean; onContact: () => void }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift">
      <div className="relative overflow-hidden">
        <img src={l.photo ?? CATEGORY_PHOTO[l.category]} alt={l.title} loading="lazy" className="aspect-[16/10] w-full object-cover sm:aspect-[4/3] transition-transform duration-500 group-hover:scale-105" />
        <Badge className="absolute left-3 top-3 bg-white/95 shadow-sm">{t(`market.cat.${l.category}`)}</Badge>
        <div className="absolute bottom-3 left-3 rounded-full bg-forest-950/80 px-3 py-1 text-sm font-extrabold text-white backdrop-blur">
          {formatKES(l.price, lang)} <span className="text-xs font-medium text-forest-100">/ {t(`market.units.${l.unit}`)}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-extrabold leading-snug text-stone-900">{l.title}</h3>
        {l.description && <p className="mt-1 line-clamp-2 text-sm text-stone-600">{l.description}</p>}
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-stone-500">
          <Icon icon={faLocationDot} /> {l.location} · {l.seller} · {formatShortDate(l.posted, lang)}
        </p>
        {!l.mine && (
          <Button variant={contacted ? 'secondary' : 'primary'} icon={contacted ? faCircleCheck : faPhone} className="mt-4" disabled={contacted} onClick={onContact}>
            {t('market.contact')}
          </Button>
        )}
      </div>
    </article>
  )
}

export default function Market() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { data, notify, respondToRequest } = useStore()
  const [view, setView] = useState<View>('browse')
  const [cat, setCat] = useState<'all' | ListingCategory>('all')
  const [creating, setCreating] = useState(false)
  const [contacted, setContacted] = useState<string[]>([])

  const browse = data.listings.filter((l) => !l.mine && (cat === 'all' || l.category === cat))
  const mine = data.listings.filter((l) => l.mine)
  const contact = (id: string) => { setContacted((c) => [...c, id]); notify(t('market.contacted')) }

  return (
    <div>
      <PageHeader
        title={t('market.title')}
        action={<Button icon={faPlus} onClick={() => setCreating(true)}>{t('actions.newListing')}</Button>}
      />

      <Tabs
        value={view}
        onChange={setView}
        options={[
          { value: 'browse', label: t('market.browse') },
          { value: 'requests', label: `${t('market.requests')} · ${data.requests.length}` },
          { value: 'mine', label: `${t('market.mine')} · ${mine.length}` },
        ]}
      />

      {view === 'browse' && (
        <>
          <div className="no-scrollbar -mt-2 mb-5 flex gap-2 overflow-x-auto">
            {CATS.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={cx(
                  'flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-semibold transition-colors',
                  cat === c ? 'bg-lime-accent text-forest-950' : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:ring-forest-300',
                )}
              >
                {c === 'all'
                  ? <span className="grid size-7 place-items-center rounded-full bg-forest-800 text-xs text-white shrink-0 aspect-square"><Icon icon={faStore} /></span>
                  : <img src={CATEGORY_PHOTO[c]} alt="" className="size-7 rounded-full object-cover shrink-0 aspect-square" />}
                {c === 'all' ? t('common.all') : t(`market.cat.${c}`)}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {browse.map((l) => <ListingCard key={l.id} l={l} contacted={contacted.includes(l.id)} onContact={() => contact(l.id)} />)}
          </div>
        </>
      )}

      {view === 'requests' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.requests.map((r) => (
            <Card key={r.id} className="flex flex-col">
              <div className="flex items-start gap-3">
                <img src={CATEGORY_PHOTO[r.category]} alt="" className="size-14 shrink-0 rounded-full object-cover aspect-square" />
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-stone-900">{r.buyer}</p>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-stone-500"><Icon icon={faLocationDot} /> {r.location}</p>
                  {r.verified && <Badge tone="green" icon={faCircleCheck} className="mt-1.5">{t('market.verifiedBuyer')}</Badge>}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-stone-200">
                <div className="bg-stone-50 p-3">
                  <p className="text-xs font-medium text-stone-500">{t('market.wants')}</p>
                  <p className="font-extrabold text-stone-900">{formatNumber(r.quantity, lang)} {t(`market.units.${r.unit}`)}</p>
                  <p className="flex items-center gap-1 text-xs text-stone-500"><Icon icon={faRotate} className="text-[10px]" /> {t(`market.frequency.${r.frequency}`)} · {t(`market.cat.${r.category}`)}</p>
                </div>
                <div className="bg-stone-50 p-3">
                  <p className="text-xs font-medium text-stone-500">{t('market.offers')}</p>
                  <p className="font-extrabold text-forest-700">{formatKES(r.price, lang)}</p>
                  <p className="text-xs text-stone-500">/ {t(`market.units.${r.unit}`)}</p>
                </div>
              </div>
              <Button
                className="mt-4"
                variant={r.responded ? 'secondary' : 'primary'}
                icon={r.responded ? faCircleCheck : faPaperPlane}
                disabled={r.responded}
                onClick={() => { respondToRequest(r.id); notify(t('market.supplied')) }}
              >
                {t('market.supply')}
              </Button>
            </Card>
          ))}
        </div>
      )}

      {view === 'mine' && (
        mine.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {mine.map((l) => <ListingCard key={l.id} l={l} contacted={false} onContact={() => {}} />)}
          </div>
        ) : <EmptyState icon={faStore}>{t('market.noListings')}</EmptyState>
      )}

      <ListingModal open={creating} onClose={() => setCreating(false)} />
    </div>
  )
}
