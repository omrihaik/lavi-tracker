// FR-7: change an event's time or details, or delete it.
import { useState } from 'react'
import { EventFields } from './EventFields.tsx'
import { describe } from './labels.ts'
import { Sheet } from './Sheet.tsx'
import { removeEvent, updateEvent } from './store.ts'
import { formatClock, withClock } from './time.ts'
import { TimePicker } from './TimePicker.tsx'
import type { LogEvent } from './types.ts'

export function EditSheet({ event, onClose }: { event: LogEvent; onClose: () => void }) {
  const [draft, setDraft] = useState<LogEvent>(event)
  const [clock, setClock] = useState(formatClock(event.at))

  const save = () => {
    updateEvent({ ...draft, at: withClock(event.at, clock) })
    onClose()
  }
  const remove = () => {
    removeEvent(event.id)
    onClose()
  }

  return (
    <Sheet title={describe(draft)} onClose={onClose}>
      <TimePicker value={clock} onChange={setClock} />

      <EventFields draft={draft} onChange={setDraft} />

      <div className="sheet-actions">
        <button className="primary" disabled={!clock} onClick={save}>
          שמור
        </button>
        <button className="danger" onClick={remove}>
          מחק
        </button>
      </div>
    </Sheet>
  )
}
