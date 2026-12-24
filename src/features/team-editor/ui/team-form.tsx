import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { SkillPicker } from '@/entities/skill'
import { Button } from '@/shared/ui/button'
import { FormField } from '@/shared/ui/form-field'
import { Input, Textarea } from '@/shared/ui/input'
import { Check } from 'lucide-react'
import { Spinner } from '@/shared/ui/spinner'
import { applyApiError } from '@/shared/lib/forms'
import { teamRef, type TeamDetail } from '@/entities/team'
import { useSaveTeam } from '../api/team-mutations'

const schema = z.object({
  name: z.string().trim().min(1, 'Informe o nome do time'),
  description: z.string().trim().min(1, 'Descreva o time'),
  approve_new_members: z.boolean(),
  closed: z.boolean(),
  skills: z.array(z.string()),
})
type Values = z.infer<typeof schema>

interface Props {
  team?: TeamDetail
  /** When creating: the slug of the jam the team is made for. */
  jamSlug?: string
  onSaved: (team: TeamDetail) => void
  children?: ReactNode
  extraActions?: ReactNode
}

function Switch({ label, ...props }: { label: string } & React.ComponentProps<'input'>) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm">
      <input type="checkbox" role="switch" className="peer sr-only" {...props} />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-full bg-ink/25 transition-colors peer-checked:bg-secondary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-secondary after:absolute after:top-0.5 after:left-0.5 after:size-6 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
      />
      {label}
    </label>
  )
}

export function TeamForm({ team, jamSlug, onSaved, children, extraActions }: Props) {
  const save = useSaveTeam(team && teamRef(team))
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: team?.name ?? '',
      description: team?.description ?? '',
      approve_new_members: team?.approve_new_members ?? true,
      closed: team?.closed ?? false,
      skills: team?.skills ?? [],
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const saved = await save.mutateAsync({ team: values, eventSlug: jamSlug })
      toast.success(team ? 'Time atualizado.' : 'Time criado.')
      onSaved(saved)
    } catch (error) {
      const message = applyApiError(error, setError, [
        'name',
        'description',
        'approve_new_members',
        'closed',
        'skills',
      ])
      if (message) toast.error(message)
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormField label="Meu time se chama" error={errors.name}>
        <Input placeholder="Dê um nome que seja a cara de vocês!" {...register('name')} />
      </FormField>
      <FormField label="Pretendemos fazer" error={errors.description}>
        <Textarea
          rows={7}
          placeholder="Descreva a ideia do jogo (se possuir), quais ferramentas vão utilizar, a experiência do time, etc..."
          {...register('description')}
        />
      </FormField>
      <div className="space-y-2">
        <p className="text-sm font-medium">E por isso procuramos pessoas com habilidades em</p>
        <Controller
          control={control}
          name="skills"
          render={({ field }) => (
            <SkillPicker
              label="Habilidades procuradas"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </div>
      <div className="space-y-3">
        <Switch
          label="Eu gostaria de aprovar as pessoas que entram no meu time"
          {...register('approve_new_members')}
        />
        {team && (
          <div>
            <Switch label="Time fechado" {...register('closed')} />
            <p className="mt-1 ml-15 text-xs text-ink/60">
              Ninguém novo pode pedir para entrar, e o time aparece no fim da lista. Pedidos já
              feitos continuam esperando sua resposta.
            </p>
          </div>
        )}
      </div>
      {children}
      <div className="flex justify-end gap-2">
        {extraActions}
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? (
            <Spinner className="size-4" />
          ) : (
            <Check className="size-4" aria-hidden />
          )}
          {team ? 'Atualizar' : 'Criar meu time!'}
        </Button>
      </div>
    </form>
  )
}
