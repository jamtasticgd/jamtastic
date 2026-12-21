import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { PageSpinner } from '@/components/ui/spinner'
import { verifyAccount } from '@/lib/auth'
import { AuthCard } from './auth-card'

export function VerifyAccount({ verificationKey }: { verificationKey?: string }) {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(
    verificationKey ? null : 'O link de verificação está incompleto.',
  )
  const started = useRef(false)

  useEffect(() => {
    // The key is single-use: guard against StrictMode's double effect.
    if (!verificationKey || started.current) return
    started.current = true
    verifyAccount(verificationKey)
      .then(() => {
        toast.success('Conta verificada!')
        return navigate({ to: '/', replace: true })
      })
      .catch((e: Error) => setError(e.message))
  }, [verificationKey, navigate])

  if (!error) return <PageSpinner />
  return (
    <AuthCard
      title="Não foi possível verificar"
      footer={
        <Link to="/resend-verification" className="font-medium text-secondary hover:underline">
          Reenviar e-mail de verificação
        </Link>
      }
    >
      <p role="alert" className="text-sm">
        {error}
      </p>
    </AuthCard>
  )
}
