import { faCommentSms, faFileMedical, faListCheck, faPlus } from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { TaskRow } from '../components/domain'
import { HealthRecordModal, ReminderModal } from '../components/forms'
import { Badge, Button, Card, CardTitle, EmptyState, PageHeader, Tabs } from '../components/ui'
import { animalPhoto } from '../data/images'
import { formatKES, formatShortDate, today } from '../lib/format'
import { useStore } from '../store/AppStore'

type View = 'upcoming' | 'overdue' | 'completed'

export default function Health() {
  const { t, i18n } = useTranslation()
  const { data, toggleTask, settings } = useStore()
  const [view, setView] = useState<View>('upcoming')
  const [modal, setModal] = useState<'reminder' | 'record' | null>(null)
  const now = today()

  const groups: Record<View, typeof data.tasks> = {
    upcoming: data.tasks.filter((x) => !x.done && x.dueDate >= now).sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    overdue: data.tasks.filter((x) => !x.done && x.dueDate < now).sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    completed: data.tasks.filter((x) => x.done).sort((a, b) => b.dueDate.localeCompare(a.dueDate)),
  }
  const records = [...data.health].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)

  return (
    <div>
      <PageHeader
        title={t('health.title')}
        action={<>
          <Button variant="secondary" className="min-w-0 flex-1 gap-1.5 whitespace-normal px-3 py-1.5 text-center text-[13px] leading-tight sm:flex-none sm:gap-2 sm:whitespace-nowrap sm:px-5 sm:text-sm" icon={faFileMedical} onClick={() => setModal('record')}>{t('actions.addRecord')}</Button>
          <Button className="min-w-0 flex-1 gap-1.5 whitespace-normal px-3 py-1.5 text-center text-[13px] leading-tight sm:flex-none sm:gap-2 sm:whitespace-nowrap sm:px-5 sm:text-sm" icon={faPlus} onClick={() => setModal('reminder')}>{t('actions.addReminder')}</Button>
        </>}
      />

      {settings.smsReminders && (
        <div className="mb-6 flex items-center gap-3 rounded-3xl bg-forest-800 p-4 text-sm font-medium text-white">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lime-accent text-forest-950 aspect-square"><Icon icon={faCommentSms} /></span>
          {t('health.smsNote')}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Tabs
            value={view}
            onChange={setView}
            options={(['upcoming', 'overdue', 'completed'] as View[]).map((v) => ({
              value: v,
              label: <>{t(`health.${v}`)} <span className={v === 'overdue' && groups.overdue.length ? 'rounded-full bg-red-500 px-1.5 text-xs text-white' : 'text-xs opacity-60'}>{groups[v].length}</span></>,
            }))}
          />
          <Card>
            {groups[view].length ? (
              <ul className="-my-3 divide-y divide-stone-100">
                {groups[view].map((task) => <TaskRow key={task.id} task={task} data={data} onToggle={() => toggleTask(task.id)} />)}
              </ul>
            ) : <EmptyState icon={faListCheck}>{t('dashboard.noTasks')}</EmptyState>}
          </Card>
        </div>

        <Card className="lg:col-span-2">
          <CardTitle icon={faFileMedical}>{t('health.recent')}</CardTitle>
          <ul className="-my-2 divide-y divide-stone-100">
            {records.map((h) => {
              const a = data.animals.find((x) => x.id === h.animalId)
              return (
                <li key={h.id} className="flex items-center gap-3 py-3">
                  {a && <img src={animalPhoto(a)} alt="" className="size-11 shrink-0 rounded-full object-cover aspect-square" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-stone-900">{t(`disease.${h.disease}`)}</p>
                    <p className="truncate text-xs text-stone-500">
                      {a ? <Link to={`/animals/${a.id}`} className="hover:underline">{a.name}</Link> : '—'} · {formatShortDate(h.date, i18n.language)} · {formatKES(h.cost, i18n.language)}
                    </p>
                  </div>
                  <Badge tone={h.type === 'treatment' ? 'amber' : h.type === 'vaccination' ? 'green' : 'blue'}>{t(`recordType.${h.type}`)}</Badge>
                </li>
              )
            })}
          </ul>
        </Card>
      </div>

      <ReminderModal open={modal === 'reminder'} onClose={() => setModal(null)} />
      <HealthRecordModal open={modal === 'record'} onClose={() => setModal(null)} />
    </div>
  )
}
