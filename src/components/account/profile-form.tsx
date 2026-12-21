import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { SkillPicker } from '@/components/skills'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { applyApiError } from '@/lib/forms'
import { useUpdateMe } from '@/lib/queries'
import type { Account } from '@/lib/types'

const schema = z.object({
  name: z.string().trim().min(1, 'Informe seu nome'),
  telegram: z.string().trim(),
  skills: z.array(z.string()),
})
type Values = z.infer<typeof schema>

export function ProfileForm({ account }: { account: Account }) {
  const update = useUpdateMe()
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: account.name,
      telegram: account.telegram ?? '',
      skills: account.skills,
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await update.mutateAsync(values)
      toast.success('Perfil atualizado.')
    } catch (error) {
      const message = applyApiError(error, setError, ['name', 'telegram', 'skills'])
      if (message) toast.error(message)
    }
  })

  return (
    <Card className="space-y-5">
      <h2 className="text-lg font-bold">Perfil</h2>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label="E-mail">
          <Input value={account.email} disabled readOnly />
        </FormField>
        <FormField label="Nome" error={errors.name}>
          <Input autoComplete="name" {...register('name')} />
        </FormField>
        <FormField label="Telegram" error={errors.telegram}>
          <Input placeholder="seu_usuario" {...register('telegram')} />
        </FormField>
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Suas habilidades</p>
          <Controller
            control={control}
            name="skills"
            render={({ field }) => (
              <SkillPicker label="Suas habilidades" value={field.value} onChange={field.onChange} />
            )}
          />
        </div>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending && <Spinner className="size-4" />}
          Salvar
        </Button>
      </form>
    </Card>
  )
}
