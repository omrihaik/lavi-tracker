// The details of an event (amount, rating, crying, activity), shared by editing and adding.
import { ACTIVITIES, ML_PRESETS, RATINGS } from './labels.ts'
import { Choices } from './Sheet.tsx'
import type { LogEvent } from './types.ts'

export function EventFields({ draft, onChange }: { draft: LogEvent; onChange: (next: LogEvent) => void }) {
  if (draft.type === 'feed')
    return (
      <>
        <Choices
          options={ML_PRESETS.map((ml) => ({ value: ml, label: `${ml}` }))}
          highlight={draft.ml}
          onPick={(ml) => onChange({ ...draft, ml })}
        />
        <Choices options={RATINGS} highlight={draft.rating} onPick={(rating) => onChange({ ...draft, rating })} />
      </>
    )
  if (draft.type === 'putdown')
    return (
      <Choices
        options={[
          { value: true, label: 'עם בכי' },
          { value: false, label: 'בלי בכי' },
        ]}
        highlight={draft.crying}
        onPick={(crying) => onChange({ ...draft, crying })}
      />
    )
  if (draft.type === 'activity')
    return <Choices options={ACTIVITIES} highlight={draft.activity} onPick={(activity) => onChange({ ...draft, activity })} />
  return null
}
