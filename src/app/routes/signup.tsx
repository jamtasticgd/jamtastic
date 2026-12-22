import { createFileRoute } from '@tanstack/react-router'
import { SignupForm } from '@/features/auth'

export const Route = createFileRoute('/signup')({ component: SignupForm })
