import { faArrowRight, faBell, faCow, faShieldHalved, faStethoscope, faStore } from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../components/Icon'
import { LanguageToggle } from '../components/domain'
import { Logo } from '../components/Brand'
import { Button, Field, Input } from '../components/ui'
import { IMG } from '../data/images'
import { BackgroundVideo } from '../components/BackgroundVideo'
import { useStore } from '../store/AppStore'

const CLIP = { poster: IMG('login-herd'), webm: '/video/login-herd.webm', mp4: '/video/login-herd.mp4' }

export default function Login() {
  const { t } = useTranslation()
  const { login } = useStore()
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('712 345 678')
  const [otp, setOtp] = useState('')

  const features = [
    { icon: faCow, key: 'records' },
    { icon: faBell, key: 'reminders' },
    { icon: faStethoscope, key: 'vets' },
    { icon: faStore, key: 'market' },
  ]

  function sendCode(e: FormEvent) { e.preventDefault(); setStep('otp') }
  function verify(e: FormEvent) { e.preventDefault(); if (otp.length === 4) login() }

  return (
    <div className="grid min-h-dvh bg-forest-950 lg:grid-cols-[1.1fr_1fr] lg:bg-cream">
      {/* Photo panel */}
      <div className="relative hidden overflow-hidden lg:block">
        <BackgroundVideo {...CLIP} media="(min-width: 1024px)" position="65% center" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/65 to-forest-950/45" />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <Logo light />
          <div>
            <p className="mb-8 max-w-md text-[40px] font-extrabold leading-[1.1] tracking-tight">{t('app.tagline')}</p>
            <ul className="grid max-w-lg grid-cols-2 gap-3">
              {features.map((f) => (
                <li key={f.key} className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 text-sm font-medium backdrop-blur-md">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime-accent text-forest-950 aspect-square"><Icon icon={f.icon} /></span>
                  {t(`login.features.${f.key}`)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="relative flex min-h-dvh flex-col overflow-hidden lg:min-h-0 lg:p-10">
        {/* Mobile: full-bleed photo background */}
        <BackgroundVideo {...CLIP} media="(max-width: 1023.98px)" position="72% 75%" className="bottom-[28%] lg:hidden" />
        <div className="absolute inset-x-0 top-0 bottom-[28%] bg-gradient-to-b from-forest-950/75 via-forest-950/40 to-forest-950 lg:hidden" />

        <div className="relative flex items-center justify-between p-5 sm:p-8 lg:p-0">
          <div className="lg:invisible"><Logo light /></div>
          <div className="lg:hidden"><LanguageToggle dark /></div>
          <div className="hidden lg:block"><LanguageToggle /></div>
        </div>

        <div className="relative mt-auto px-5 pb-6 pt-16 text-white sm:px-8 lg:hidden">
          <p className="max-w-sm text-[28px] font-extrabold leading-[1.15] tracking-tight">{t('app.tagline')}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {features.map((f) => (
              <span key={f.key} className="grid size-9 place-items-center rounded-full border border-white/20 bg-white/10 text-sm text-lime-accent backdrop-blur-md shrink-0 aspect-square" title={t(`login.features.${f.key}`)}>
                <Icon icon={f.icon} />
              </span>
            ))}
          </div>
        </div>

        <div className="relative rounded-t-[32px] bg-white px-6 pb-8 pt-7 shadow-[0_-12px_40px_rgba(0,0,0,0.25)] sm:px-10 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none">
        <div className="mx-auto w-full max-w-sm lg:py-10">
          <div className="mx-auto mb-6 h-1.5 w-12 rounded-full bg-stone-200 lg:hidden" aria-hidden />
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">{t('login.welcome')}</h1>
          <p className="mb-6 mt-1.5 text-stone-600 lg:mb-8">{t('login.subtitle')}</p>

          {step === 'phone' ? (
            <form onSubmit={sendCode} className="space-y-5">
              <Field label={t('login.phone')}>
                <div className="flex gap-2">
                  <span className="flex min-h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border border-stone-200 bg-white px-4 font-semibold text-stone-700">
                    🇰🇪 +254
                  </span>
                  <Input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required autoFocus />
                </div>
              </Field>
              <Button type="submit" className="min-h-12 w-full">{t('login.sendCode')} <Icon icon={faArrowRight} /></Button>
            </form>
          ) : (
            <form onSubmit={verify} className="space-y-5">
              <Field label={t('login.otpSent', { phone: `+254 ${phone.replace(/^0/, '')}` })}>
                <Input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="text-center text-2xl font-bold tracking-[0.6em]"
                  placeholder="••••"
                  autoFocus
                />
              </Field>
              <Button type="submit" className="min-h-12 w-full" disabled={otp.length !== 4}>{t('login.verify')}</Button>
              <button type="button" onClick={() => setStep('phone')} className="w-full text-sm font-semibold text-forest-700 hover:underline">
                {t('login.changeNumber')}
              </button>
            </form>
          )}
          <p className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-lime-accent/40 p-3 text-center text-sm font-medium text-forest-900">
            <Icon icon={faShieldHalved} /> {t('login.demoHint')}
          </p>
        </div>
        </div>
      </div>
    </div>
  )
}
