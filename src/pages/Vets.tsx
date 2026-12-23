import {
  faCalendarCheck, faCircleCheck, faClock, faHourglassHalf, faLocationDot, faMobileScreenButton, faPhone, faStar,
} from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../components/Icon'
import { MpesaModal } from '../components/domain'
import { Badge, Button, Card, CardTitle, EmptyState, Field, Input, Modal, PageHeader, Select, Tabs, Textarea, cx } from '../components/ui'
import { animalPhoto } from '../data/images'
import type { Appointment, Vet, VetSpecialty } from '../data/types'
import { daysFromToday, formatDate, formatKES } from '../lib/format'
import { useStore } from '../store/AppStore'

type Filter = 'all' | VetSpecialty

export default function Vets() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { data, addAppointment, notify } = useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [booking, setBooking] = useState<Vet | null>(null)
  const [pending, setPending] = useState<Omit<Appointment, 'id' | 'paid' | 'status'> | null>(null)

  const vets = data.vets
    .filter((v) => filter === 'all' || v.specialties.includes(filter))
    .sort((a, b) => Number(b.verified) - Number(a.verified) || a.distanceKm - b.distanceKm)
  const appointments = [...data.appointments].sort((a, b) => b.date.localeCompare(a.date))
  const pendingVet = pending ? data.vets.find((v) => v.id === pending.vetId) : undefined

  function submitBooking(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!booking) return
    const f = new FormData(e.currentTarget)
    setPending({ vetId: booking.id, animalId: (f.get('animal') as string) || undefined, date: f.get('date') as string, reason: f.get('reason') as string })
    setBooking(null)
  }

  const initials = (name: string) => name.replace(/^Dr\.\s*/, '').split(' ').map((p) => p[0]).slice(0, 2).join('')

  return (
    <div>
      <PageHeader title={t('vets.title')} subtitle={<><Icon icon={faLocationDot} className="text-forest-600" /> {data.farmer.location}</>} />

      <Tabs
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all' as Filter, label: t('common.all') },
          ...(['dairy', 'poultry', 'small_ruminants', 'pigs', 'ai', 'surgery'] as VetSpecialty[]).map((s) => ({ value: s, label: t(`vets.specialty.${s}`) })),
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
          {vets.map((v) => (
            <Card key={v.id} className="flex flex-col">
              <div className="flex items-start gap-3">
                <div className="relative">
                  <div className="grid size-14 shrink-0 aspect-square place-items-center rounded-full bg-forest-800 text-lg font-extrabold text-lime-accent">{initials(v.name)}</div>
                  {v.availableToday && <span className="absolute -right-0.5 -top-0.5 size-3.5 rounded-full border-2 border-white bg-forest-500" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold leading-tight text-stone-900">{v.name}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-stone-500">
                    <Icon icon={faStar} className="text-amber-400" /> <span className="font-bold text-stone-800">{v.rating}</span> · {t('vets.reviews', { count: v.reviews })}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {v.verified
                  ? <Badge tone="green" icon={faCircleCheck}>{t('vets.verified')}</Badge>
                  : <Badge tone="amber" icon={faHourglassHalf}>{t('vets.pending')}</Badge>}
                {v.specialties.map((s) => <Badge key={s}>{t(`vets.specialty.${s}`)}</Badge>)}
              </div>
              <div className="mb-5 mt-4 space-y-1.5 text-sm text-stone-600">
                <p className="flex items-center gap-2"><Icon icon={faLocationDot} className="text-stone-500" /> {v.location} · {t('vets.distance', { km: v.distanceKm })}</p>
                <p className="flex items-center gap-2">
                  <Icon icon={faClock} className="text-stone-500" />
                  <span className={v.availableToday ? 'font-semibold text-forest-700' : ''}>{v.availableToday ? t('vets.available') : t('vets.busy')}</span>
                </p>
              </div>
              <div className="mt-auto flex items-center justify-between gap-2 border-t border-stone-100 pt-4">
                <div>
                  <p className="text-xs font-medium text-stone-500">{t('vets.fee')}</p>
                  <p className="text-lg font-extrabold text-stone-900">{formatKES(v.fee, lang)}</p>
                </div>
                <div className="flex gap-2">
                  <a href={`tel:${v.phone.replace(/\s/g, '')}`} className="grid size-11 place-items-center rounded-full border border-stone-200 text-stone-600 hover:bg-stone-50 shrink-0 aspect-square" aria-label={t('vets.call')} title={t('vets.call')}>
                    <Icon icon={faPhone} />
                  </a>
                  <Button onClick={() => setBooking(v)}>{t('vets.book')}</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="h-fit lg:sticky lg:top-8">
          <CardTitle icon={faCalendarCheck}>{t('vets.myAppointments')}</CardTitle>
          {appointments.length ? (
            <ul className="space-y-3">
              {appointments.map((ap) => {
                const v = data.vets.find((x) => x.id === ap.vetId)
                const a = ap.animalId ? data.animals.find((x) => x.id === ap.animalId) : undefined
                const d = new Date(ap.date + 'T12:00')
                return (
                  <li key={ap.id} className="flex gap-3 rounded-2xl bg-stone-50 p-3">
                    <div className={cx('flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-1.5', ap.status === 'completed' ? 'bg-stone-200 text-stone-600' : 'bg-forest-800 text-white')}>
                      <span className="text-[10px] font-bold uppercase">{formatDate(ap.date, lang, { month: 'short' })}</span>
                      <span className="text-xl font-extrabold leading-none">{d.getDate()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-bold text-stone-900">{v?.name}</p>
                        <Badge tone={ap.status === 'confirmed' ? 'green' : ap.status === 'pending' ? 'amber' : 'stone'}>{t(`vets.apptStatus.${ap.status}`)}</Badge>
                      </div>
                      <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-stone-500">
                        {a && <img src={animalPhoto(a)} alt="" className="size-4 rounded-full object-cover shrink-0 aspect-square" />}
                        {a && `${a.name} · `}{ap.reason}
                      </p>
                      {ap.receipt && <p className="mt-1 flex items-center gap-1 font-mono text-[11px] font-semibold text-forest-700"><Icon icon={faMobileScreenButton} /> M-Pesa {ap.receipt}</p>}
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : <EmptyState>{t('vets.noAppointments')}</EmptyState>}
        </Card>
      </div>

      <Modal open={!!booking} onClose={() => setBooking(null)} title={booking ? t('vets.bookTitle', { name: booking.name }) : ''}>
        {booking && (
          <form onSubmit={submitBooking} className="space-y-4">
            <Field label={`${t('vets.animal')} (${t('common.optional')})`}>
              <Select name="animal">
                <option value="">{t('common.none')}</option>
                {data.animals.map((a) => <option key={a.id} value={a.id}>{a.name} · {t(`species.${a.species}`)}</option>)}
              </Select>
            </Field>
            <Field label={t('vets.visitDate')}>
              <Input type="date" name="date" min={daysFromToday(0)} defaultValue={daysFromToday(booking.availableToday ? 0 : 1)} required />
            </Field>
            <Field label={t('vets.reason')}><Textarea name="reason" placeholder={t('vets.reasonPlaceholder')} required /></Field>
            <div className="flex items-center justify-between rounded-2xl bg-forest-50 p-4 text-sm">
              <span className="font-medium text-forest-800">{t('vets.fee')}</span>
              <span className="text-lg font-extrabold text-forest-900">{formatKES(booking.fee, lang)}</span>
            </div>
            <Button type="submit" icon={faMobileScreenButton} className="min-h-12 w-full">{t('vets.payNow', { amount: booking.fee.toLocaleString() })}</Button>
          </form>
        )}
      </Modal>

      {pending && <MpesaModal
        open
        amount={pendingVet?.fee ?? 0}
        phone={data.farmer.phone}
        onClose={() => setPending(null)}
        onPaid={(receipt) => {
          addAppointment({ ...pending, status: 'confirmed', paid: true, receipt })
          notify(t('mpesa.success'))
          setPending(null)
        }}
      />}
    </div>
  )
}
