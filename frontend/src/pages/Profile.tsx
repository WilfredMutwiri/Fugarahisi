import { faBell, faCommentSms, faGlobe, faLocationDot, faPhone, faTractor } from '@fortawesome/free-solid-svg-icons'
import { useTranslation } from 'react-i18next'
import { Icon } from '../components/Icon'
import { Card, CardTitle, PageHeader, cx } from '../components/ui'
import { IMG } from '../data/images'
import { LANGUAGES } from '../i18n'
import { useStore } from '../store/AppStore'

export default function Profile() {
  const { t, i18n } = useTranslation()
  const { data, settings, setSettings } = useStore()
  const f = data.farmer

  return (
    <div className="space-y-5">
      <PageHeader title={t('profile.title')} />

      <section className="relative overflow-hidden rounded-3xl shadow-lift">
        <img src={IMG('hero')} alt="" className="h-32 w-full object-cover object-[center_60%] sm:h-44 lg:h-52" />
        <div className="bg-white px-6 pb-6">
          <div className="relative z-10 -mt-10 mb-3 grid size-20 shrink-0 aspect-square place-items-center rounded-full border-4 border-white bg-lime-accent text-3xl font-extrabold text-forest-950 shadow-lift">{f.name[0]}</div>
          <p className="text-xl font-extrabold text-stone-900">{f.name}</p>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-stone-600">
            <span className="flex items-center gap-2"><Icon icon={faTractor} className="text-forest-600" /> {f.farm}</span>
            <span className="flex items-center gap-2"><Icon icon={faLocationDot} className="text-forest-600" /> {f.location}</span>
            <span className="flex items-center gap-2"><Icon icon={faPhone} className="text-forest-600" /> {f.phone}</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card>
        <CardTitle icon={faGlobe}>{t('profile.language')}</CardTitle>
        <div className="grid grid-cols-2 gap-3">
          {LANGUAGES.map((l) => {
            const active = i18n.resolvedLanguage === l.code
            return (
              <button
                key={l.code}
                onClick={() => i18n.changeLanguage(l.code)}
                aria-pressed={active}
                className={cx('flex min-h-16 items-center justify-center gap-3 rounded-2xl border-2 font-bold transition-colors', active ? 'border-forest-600 bg-forest-50 text-forest-800' : 'border-stone-200 text-stone-700 hover:border-stone-300')}
              >
                <span className={cx('grid size-9 place-items-center rounded-full text-xs font-extrabold shrink-0 aspect-square', active ? 'bg-forest-800 text-lime-accent' : 'bg-stone-100 text-stone-500')}>{l.short}</span>
                {l.label}
              </button>
            )
          })}
        </div>
      </Card>

      <Card className="flex flex-col">
        <CardTitle icon={faBell}>{t('profile.notifications')}</CardTitle>
        <label className="flex flex-1 cursor-pointer items-center gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-forest-100 text-forest-700 aspect-square"><Icon icon={faCommentSms} /></span>
          <div className="flex-1">
            <p className="font-bold text-stone-900">{t('profile.sms')}</p>
            <p className="text-sm text-stone-500">{t('profile.smsDesc')}</p>
          </div>
          <input type="checkbox" checked={settings.smsReminders} onChange={(e) => setSettings({ smsReminders: e.target.checked })} className="peer sr-only" />
          <span className="relative h-8 w-14 shrink-0 rounded-full bg-stone-300 transition-colors after:absolute after:left-1 after:top-1 after:size-6 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-forest-600 peer-checked:after:translate-x-6 peer-focus-visible:ring-4 peer-focus-visible:ring-forest-500/30" />
        </label>
      </Card>
      </div>

    </div>
  )
}
