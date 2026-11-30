// Add an event that wasn't logged at the time: any moment in the last 48 hours.
import { useState } from 'react'
import { EventFields } from './EventFields.tsx'
import { Choices, Sheet } from './Sheet.tsx'
import { addEvent } from './store.ts'
import { HOUR, formatClock, startOfToday, useNow, withClock } from './time.ts'
import { TimePicker } from './TimePicker.tsx'
import type { LogEvent, NewEvent } from './types.ts'

const WINDOW = 48 * HOUR

const TYPES: { value: NewEvent['type']; label: string }[] = [
  { value: 'sleep_start', label: 'נרדם' },
  { value: 'sleep_end', label: 'התעורר' },
  { value: 'feed', label: 'האכלה' },
  { value: 'putdown', label: 'השכבה' },
  { value: 'activity', label: 'פעילות' },
]

const DAYS = [
  { value: 0, label: 'היום' },
  { value: 1, label: 'אתמול' },
  { value: 2, label: 'שלשום' },
]

// EventFields edits a full event; these fields are only filled in when saved.
const blank = (type: NewEvent['type']) =>
  ({ id: '', at: 0, loggedBy: '', loggedAt: 0, type, ...(type === 'activity' ? { activity: 'unspecified' } : {}) }) as LogEvent

export function AddSheet({ onClose }: { onClose: () => void }) {
  const now = useNow()
  const [draft, setDraft] = useState<LogEvent | null>(null)
  const [daysAgo, setDaysAgo] = useState(0)
  const [clock, setClock] = useState('')

  if (!draft)
    return (
      <Sheet title="מה שכחנו לרשום?" onClose={onClose}>
        <Choices options={TYPES} onPick={(type) => setDraft(blank(type))} />
      </Sheet>
    )

  const day = new Date(startOfToday(now)).setDate(new Date(now).getDate() - daysAgo)
  const at = clock ? withClock(day, clock) : 0
  const tooEarly = at > 0 && at < now - WINDOW
  const tooLate = at > now
  const needsActivity = draft.type === 'activity' && draft.activity === 'unspecified'
  const valid = at > 0 && !tooEarly && !tooLate && !needsActivity

  const save = () => {
    const { id: _id, loggedBy: _by, loggedAt: _at, ...rest } = draft
    addEvent({ ...rest, at } as NewEvent)
    onClose()
  }

  return (
    <Sheet title={`הוספה: ${TYPES.find((t) => t.value === draft.type)?.label}`} onClose={onClose}>
      <Choices options={DAYS} highlight={daysAgo} onPick={setDaysAgo} />
      <TimePicker value={clock} onChange={setClock} />
      <EventFields draft={draft} onChange={setDraft} />
      <div className="sheet-actions">
        <button className="primary" disabled={!valid} onClick={save}>
          שמור
        </button>
      </div>
      {tooLate && <p className="hint">השעה עוד לא הגיעה</p>}
      {tooEarly && <p className="hint">אפשר להוסיף עד 48 שעות אחורה (מ-{formatClock(now - WINDOW)} שלשום)</p>}
      {needsActivity && clock && <p className="hint">בחרו איזו פעילות</p>}
    </Sheet>
  )
}
