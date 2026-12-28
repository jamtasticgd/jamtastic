import { i18n } from '@/shared/i18n'
import { useTranslation } from 'react-i18next'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Check, Download } from 'lucide-react'
import { useState, type ReactNode } from 'react'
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
import { useSaveJam } from '../api/jam-mutations'
import { fromDateTimeLocal, toDateTimeLocal } from '../model/dates'
import type { JamInput } from '../model/types'

const schema = z
  .object({
    itch_io_url: z.string().trim(),
    name: z
      .string()
      .trim()
      .min(1, { error: () => i18n.t('jam.form.nameMissing') }),
    theme: z.string().trim(),
    description: z.string().trim(),
    starts_at: z.string().min(1, { error: () => i18n.t('jam.form.startsAtMissing') }),
    ends_at: z.string().min(1, { error: () => i18n.t('jam.form.endsAtMissing') }),
  })
  .refine((v) => !v.starts_at || !v.ends_at || new Date(v.ends_at) > new Date(v.starts_at), {
    path: ['ends_at'],
    error: () => i18n.t('jam.form.endsBeforeStart'),
  })
type Values = z.infer<typeof schema>

const FIELDS = ['itch_io_url', 'name', 'theme', 'description', 'starts_at', 'ends_at'] as const

interface Props {
  /** The jam to change; without it the form creates one. */
  jam?: JamEvent
  onSaved: (jam: JamEvent) => void
  extraActions?: ReactNode
}

export function JamForm({ jam, onSaved, extraActions }: Props) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const save = useSaveJam(jam?.slug)
  const [importing, setImporting] = useState(false)
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors, dirtyFields },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      itch_io_url: jam?.itch_io_url ?? '',
      name: jam?.name ?? '',
      theme: jam?.theme ?? '',
      description: jam?.description ?? '',
      starts_at: jam ? toDateTimeLocal(jam.starts_at) : '',
      ends_at: jam ? toDateTimeLocal(jam.ends_at) : '',
    },
  })

  const importFromItchIO = async () => {
    const url = getValues('itch_io_url').trim()
    if (!url) {
      setError('itch_io_url', { type: 'manual', message: t('jam.form.itchIOMissing') })
      return
    }
    clearErrors('itch_io_url')
    setImporting(true)
    try {
      const imported = await queryClient.fetchQuery(ItchIO.jamQuery(url))
      const options = { shouldValidate: true, shouldDirty: true }
      setValue('itch_io_url', imported.url, options)
      setValue('name', imported.name, options)
      setValue('starts_at', toDateTimeLocal(imported.starts_at), options)
      setValue('ends_at', toDateTimeLocal(imported.ends_at), options)
      toast.success(t('jam.form.imported'))
    } catch (error) {
      setError('itch_io_url', {
        type: 'server',
        message: error instanceof ApiError ? error.message : t('errors.generic'),
      })
    } finally {
      setImporting(false)
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    const input: JamInput = {
      name: values.name,
      theme: values.theme || null,
      description: values.description || null,
      starts_at: fromDateTimeLocal(values.starts_at),
      ends_at: fromDateTimeLocal(values.ends_at),
      itch_io_url: values.itch_io_url || null,
    }
    // An edit sends only what changed, so it doesn't undo what another admin saved meanwhile.
    const changed = FIELDS.filter((field) => dirtyFields[field])
    if (jam && changed.length === 0) {
      onSaved(jam)
      return
    }
    try {
      const saved = await save.mutateAsync(
        jam ? Object.fromEntries(changed.map((field) => [field, input[field]])) : input,
      )
      toast.success(jam ? t('jam.form.updated') : t('jam.form.created'))
      onSaved(saved)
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
            label={t('jam.form.itchIO')}
            error={errors.itch_io_url}
            hint={t('jam.form.itchIOHint')}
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
          {t('jam.form.search')}
        </Button>
      </div>
      <FormField label={t('jam.form.name')} error={errors.name}>
        <Input {...register('name')} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label={t('jam.form.startsAt')} error={errors.starts_at}>
          <Input type="datetime-local" step={1} {...register('starts_at')} />
        </FormField>
        <FormField label={t('jam.form.endsAt')} error={errors.ends_at}>
          <Input type="datetime-local" step={1} {...register('ends_at')} />
        </FormField>
      </div>
      <FormField label={t('jam.form.theme')} error={errors.theme} hint={t('jam.form.themeHint')}>
        <Input {...register('theme')} />
      </FormField>
      <FormField
        label={t('jam.form.description')}
        error={errors.description}
        hint={t('jam.form.descriptionHint')}
      >
        <Textarea rows={5} {...register('description')} />
      </FormField>
      <div className="flex justify-end gap-2">
        {extraActions}
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? (
            <Spinner className="size-4" />
          ) : (
            <Check className="size-4" aria-hidden />
          )}
          {jam ? t('common.update') : t('jam.form.create')}
        </Button>
      </div>
    </form>
  )
}
