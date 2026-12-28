import { useTranslation } from 'react-i18next'
import { i18n } from '@/shared/i18n'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { PageSpinner } from '@/shared/ui/spinner'
import { verifyAccount } from '../api/auth'
import { AuthCard } from './auth-card'

export function VerifyAccount({ verificationKey }: { verificationKey?: string }) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [failure, setFailure] = useState<string | null>(null)
  const error = verificationKey ? failure : t('auth.verify.incomplete')
  const started = useRef(false)

  useEffect(() => {
    // The key is single-use: guard against StrictMode's double effect.
    if (!verificationKey || started.current) return
    started.current = true
    verifyAccount(verificationKey)
      .then(() => {
        toast.success(i18n.t('auth.verify.success'))
        return navigate({ to: '/', replace: true })
      })
      .catch((e: Error) => setFailure(e.message))
  }, [verificationKey, navigate])

  if (!error) return <PageSpinner />
  return (
    <AuthCard
      title={t('auth.verify.failed')}
      footer={
        <Link to="/resend-verification" className="font-medium text-secondary hover:underline">
          {t('auth.verify.resend')}
        </Link>
      }
    >
      <p role="alert" className="text-sm">
        {error}
      </p>
    </AuthCard>
  )
}
