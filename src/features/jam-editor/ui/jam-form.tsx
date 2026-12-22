import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Check, Download } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import * as ItchIO from '@/entities/itch-io'
import type { JamEvent } from '@/entities/jam'
import { ApiError } from '@/shared/api/client'
import { applyApiError } from '@/shared/lib/forms'
import { Button } from '@/shared/ui/button'
import { FormField } from '@/shared/ui/form-field'
import { Input, Textarea } from '@/shared/ui/input'
import { Spinner } from '@/shared/ui/spinner'
import { useCreateJam } from '../api/jam-mutations'
import { fromDateTimeLocal, toDateTimeLocal } from '../model/dates'

const schema = z
  .object({
    itch_io_url: z.string().trim(),
    name: z.string().trim().min(1, 'Informe o nome da jam'),
    theme: z.string().trim(),
    description: z.string().trim(),
    starts_at: z.string().min(1, 'Informe quando a jam começa'),
    ends_at: z.string().min(1, 'Informe quando a jam termina'),
  })
  .refine((v) => !v.starts_at || !v.ends_at || new Date(v.ends_at) > new Date(v.starts_at), {
    path: ['ends_at'],
    message: 'O fim deve ser depois do início',
  })
type Values = z.infer<typeof schema>

const FIELDS = ['itch_io_url', 'name', 'theme', 'description', 'starts_at', 'ends_at'] as const

export function JamForm({ onSaved }: { onSaved: (jam: JamEvent) => void }) {
  const queryClient = useQueryClient()
  const create = useCreateJam()
  const [importing, setImporting] = useState(false)
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      itch_io_url: '',
      name: '',
      theme: '',
      description: '',
      starts_at: '',
      ends_at: '',
    },
  })

  const importFromItchIO = async () => {
    const url = getValues('itch_io_url').trim()
    if (!url) {
      setError('itch_io_url', { type: 'manual', message: 'Cole o link da jam no itch.io' })
      return
    }
    clearErrors('itch_io_url')
    setImporting(true)
    try {
      const jam = await queryClient.fetchQuery(ItchIO.jamQuery(url))
      const options = { shouldValidate: true, shouldDirty: true }
      setValue('itch_io_url', jam.url, options)
      setValue('name', jam.name, options)
      setValue('starts_at', toDateTimeLocal(jam.starts_at), options)
      setValue('ends_at', toDateTimeLocal(jam.ends_at), options)
      toast.success('Dados preenchidos com o itch.io. Confira antes de criar a jam.')
    } catch (error) {
      setError('itch_io_url', {
        type: 'server',
        message: error instanceof ApiError ? error.message : 'Algo deu errado. Tente novamente.',
      })
    } finally {
      setImporting(false)
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      const jam = await create.mutateAsync({
        name: values.name,
        theme: values.theme || null,
        description: values.description || null,
        starts_at: fromDateTimeLocal(values.starts_at),
        ends_at: fromDateTimeLocal(values.ends_at),
        itch_io_url: values.itch_io_url || null,
      })
      toast.success('Jam criada.')
      onSaved(jam)
    } catch (error) {
      const message = applyApiError(error, setError, FIELDS)
      if (message) toast.error(message)
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <FormField
            label="Link da jam no itch.io"
            error={errors.itch_io_url}
            hint="Opcional. Cole o link e busque para preencher o nome e as datas."
          >
            <Input
              type="url"
              inputMode="url"
              placeholder="https://itch.io/jam/..."
              {...register('itch_io_url')}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return
                event.preventDefault()
                void importFromItchIO()
              }}
            />
          </FormField>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={importFromItchIO}
          disabled={importing}
          aria-busy={importing}
          className="mt-6.5"
        >
          {importing ? <Spinner className="size-4" /> : <Download className="size-4" aria-hidden />}
          Buscar no itch.io
        </Button>
      </div>
      <FormField label="Nome" error={errors.name}>
        <Input {...register('name')} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Início" error={errors.starts_at}>
          <Input type="datetime-local" step={1} {...register('starts_at')} />
        </FormField>
        <FormField label="Fim" error={errors.ends_at}>
          <Input type="datetime-local" step={1} {...register('ends_at')} />
        </FormField>
      </div>
      <FormField
        label="Tema"
        error={errors.theme}
        hint="Opcional. Pode ficar vazio até a jam começar."
      >
        <Input {...register('theme')} />
      </FormField>
      <FormField label="Descrição" error={errors.description} hint="Opcional.">
        <Textarea rows={5} {...register('description')} />
      </FormField>
      <div className="flex justify-end">
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? (
            <Spinner className="size-4" />
          ) : (
            <Check className="size-4" aria-hidden />
          )}
          Criar jam
        </Button>
      </div>
    </form>
  )
}
