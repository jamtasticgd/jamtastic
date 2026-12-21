import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { passwordSchema } from '@/components/auth/schemas'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { applyApiError } from '@/lib/forms'
import { useChangePassword } from '@/lib/queries'

const schema = z
  .object({
    password: z.string().min(1, 'Informe a senha atual'),
    new_password: passwordSchema,
    confirmation: z.string(),
  })
  .refine((v) => v.new_password === v.confirmation, {
    path: ['confirmation'],
    message: 'As senhas não conferem',
  })
type Values = z.infer<typeof schema>

export function ChangePasswordForm() {
  const change = useChangePassword()
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = handleSubmit(async ({ password, new_password }) => {
    try {
      await change.mutateAsync({ password, new_password })
      toast.success('Senha alterada.')
      reset()
    } catch (error) {
      const message = applyApiError(error, setError, ['password', 'new_password'])
      if (message) toast.error(message)
    }
  })

  return (
    <Card className="space-y-5">
      <h2 className="text-lg font-bold">Alterar senha</h2>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label="Senha atual" error={errors.password}>
          <Input type="password" autoComplete="current-password" {...register('password')} />
        </FormField>
        <FormField label="Nova senha" error={errors.new_password}>
          <Input type="password" autoComplete="new-password" {...register('new_password')} />
        </FormField>
        <FormField label="Confirmar nova senha" error={errors.confirmation}>
          <Input type="password" autoComplete="new-password" {...register('confirmation')} />
        </FormField>
        <Button type="submit" disabled={change.isPending}>
          {change.isPending && <Spinner className="size-4" />}
          Alterar senha
        </Button>
      </form>
    </Card>
  )
}
