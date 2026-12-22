import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { Check, MailCheck } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { SkillPicker } from '@/entities/skill'
import { Button } from '@/shared/ui/button'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Spinner } from '@/shared/ui/spinner'
import { api } from '@/shared/api/client'
import { applyApiError } from '@/shared/lib/forms'
import { AuthCard } from './auth-card'
import { emailSchema, passwordSchema } from '../model/schemas'

const schema = z
  .object({
    name: z.string().trim().min(1, 'Informe seu nome'),
    email: emailSchema,
    password: passwordSchema,
    confirmation: z.string(),
    telegram: z.string().trim().optional(),
    skills: z.array(z.string()),
  })
  .refine((v) => v.password === v.confirmation, {
    path: ['confirmation'],
    message: 'As senhas não conferem',
  })
type Values = z.infer<typeof schema>

export function SignupForm() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmation: '',
      telegram: '',
      skills: [],
    },
  })

  const onSubmit = handleSubmit(async ({ name, email, password, telegram, skills }) => {
    try {
      await api('/auth/create-account', {
        method: 'POST',
        anonymous: true,
        body: { name, email, password, telegram: telegram || undefined, skills },
      })
      setSentTo(email)
    } catch (error) {
      const message = applyApiError(error, setError, [
        'name',
        'email',
        'password',
        'telegram',
        'skills',
      ])
      if (message) toast.error(message)
    }
  })

  if (sentTo) {
    return (
      <AuthCard
        title="Confirme seu e-mail"
        footer={
          <Link to="/resend-verification" className="font-medium text-secondary hover:underline">
            Não recebeu instruções de confirmação?
          </Link>
        }
      >
        <div className="flex gap-3 text-sm">
          <MailCheck className="size-6 shrink-0 text-secondary" aria-hidden />
          <p>
            Enviamos um link de verificação para <strong>{sentTo}</strong>. Abra o e-mail e clique
            no link para ativar sua conta.
          </p>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Cadastro"
      footer={
        <p>
          Já tem conta?{' '}
          <Link to="/login" className="font-medium text-secondary hover:underline">
            Entrar
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label="Nome" error={errors.name}>
          <Input autoComplete="name" {...register('name')} />
        </FormField>
        <FormField label="E-mail" error={errors.email}>
          <Input type="email" autoComplete="email" {...register('email')} />
        </FormField>
        <FormField label="Username no Telegram" error={errors.telegram}>
          <Input placeholder="seu_usuario" {...register('telegram')} />
        </FormField>
        <FormField label="Senha" error={errors.password} hint="Mínimo de 8 caracteres.">
          <Input type="password" autoComplete="new-password" {...register('password')} />
        </FormField>
        <FormField label="Confirme sua senha" error={errors.confirmation}>
          <Input type="password" autoComplete="new-password" {...register('confirmation')} />
        </FormField>
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Tenho habilidades com</p>
          <Controller
            control={control}
            name="skills"
            render={({ field }) => (
              <SkillPicker
                label="Tenho habilidades com"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <Spinner className="size-4" />
            ) : (
              <Check className="size-4" aria-hidden />
            )}
            Cadastrar
          </Button>
        </div>
      </form>
    </AuthCard>
  )
}
