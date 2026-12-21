import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { SkillPicker } from '@/components/skills'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FormField } from '@/components/ui/form-field'
import { Input, Textarea } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { applyApiError } from '@/lib/forms'
import { useSaveTeam } from '@/lib/queries'
import type { TeamDetail } from '@/lib/types'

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
  onSaved: (team: TeamDetail) => void
}

export function TeamForm({ team, onSaved }: Props) {
  const save = useSaveTeam(team?.id)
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
      approve_new_members: team?.approve_new_members ?? false,
      closed: team?.closed ?? false,
      skills: team?.skills ?? [],
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const saved = await save.mutateAsync(values)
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
    <Card className="mx-auto max-w-2xl space-y-5 p-8">
      <h1 className="text-2xl font-extrabold">{team ? 'Editar time' : 'Novo time'}</h1>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label="Nome" error={errors.name}>
          <Input {...register('name')} />
        </FormField>
        <FormField label="Descrição" error={errors.description}>
          <Textarea {...register('description')} />
        </FormField>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-4 accent-secondary"
            {...register('approve_new_members')}
          />
          <span>
            <span className="font-medium">Aprovar novos membros</span>
            <span className="block text-ink/60">
              Quem pedir para entrar ficará pendente até você aprovar.
            </span>
          </span>
        </label>
        {team && (
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-secondary"
              {...register('closed')}
            />
            <span>
              <span className="font-medium">Time fechado</span>
              <span className="block text-ink/60">
                Ninguém novo pode pedir para entrar, e o time aparece no fim da lista. Pedidos já
                feitos continuam esperando sua resposta.
              </span>
            </span>
          </label>
        )}
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Procurando</p>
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
        <Button type="submit" disabled={save.isPending}>
          {save.isPending && <Spinner className="size-4" />}
          {team ? 'Salvar' : 'Criar time'}
        </Button>
      </form>
    </Card>
  )
}
