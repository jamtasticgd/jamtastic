import { Brush, Code, HelpCircle, Music, PenLine, Puzzle, type LucideIcon } from 'lucide-react'
import { useSkills } from '../api/skills'
import { cn } from '@/shared/lib/utils'

const SKILLS: Record<string, { icon: LucideIcon; bg: string; label: string }> = {
  art: { icon: Brush, bg: 'bg-skill-art', label: 'Arte' },
  audio: { icon: Music, bg: 'bg-skill-audio', label: 'Áudio' },
  code: { icon: Code, bg: 'bg-skill-code', label: 'Programação' },
  game_design: { icon: Puzzle, bg: 'bg-skill-game_design', label: 'Game design' },
  writing: { icon: PenLine, bg: 'bg-skill-writing', label: 'Escrita' },
}

export function useSkillName() {
  const { data } = useSkills()
  return (code: string) => data?.find((s) => s.code === code)?.name ?? SKILLS[code]?.label ?? code
}

export function SkillIcon({ code, active = true }: { code: string; active?: boolean }) {
  const skillName = useSkillName()
  const skill = SKILLS[code]
  const Icon = skill?.icon ?? HelpCircle
  const name = skillName(code)
  return (
    <span
      title={name}
      role="img"
      aria-label={name}
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-full text-ink',
        active ? (skill?.bg ?? 'bg-inactive') : 'bg-ink/10 text-ink/40',
      )}
    >
      <Icon className="size-4.5" aria-hidden />
    </span>
  )
}

export function SkillList({ skills, empty }: { skills: string[]; empty?: string }) {
  if (skills.length === 0) return empty ? <p className="text-sm text-ink/60">{empty}</p> : null
  return (
    <ul className="flex flex-wrap gap-2">
      {skills.map((code) => (
        <li key={code}>
          <SkillIcon code={code} />
        </li>
      ))}
    </ul>
  )
}

type PickerProps = {
  value: string[]
  /** Visual-only variant used by the board filter. */
  label?: string
} & (
  | { onChange: (value: string[]) => void; readOnly?: false }
  | { onChange?: undefined; readOnly: true }
)

/** Every skill as a toggle; `readOnly` shows the chosen ones without letting them change. */
export function SkillPicker({ value, onChange, label, readOnly }: PickerProps) {
  const { data: skills = [] } = useSkills()
  const toggle = (code: string) => {
    if (readOnly) return
    onChange?.(value.includes(code) ? value.filter((c) => c !== code) : [...value, code])
  }
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {skills.map((skill) => {
        const on = value.includes(skill.code)
        return (
          <button
            key={skill.code}
            type="button"
            aria-pressed={on}
            aria-disabled={readOnly || undefined}
            onClick={() => toggle(skill.code)}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-ink/15 bg-white py-1 pr-3 pl-1 text-sm transition-colors aria-pressed:border-ink/40 aria-pressed:bg-sand/60 aria-disabled:cursor-default aria-disabled:not-aria-pressed:bg-ink/5"
          >
            <SkillIcon code={skill.code} active={on} />
            {skill.name}
          </button>
        )
      })}
    </div>
  )
}
