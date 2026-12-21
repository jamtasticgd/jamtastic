import { z } from 'zod'

export const emailSchema = z.string().min(1, 'Informe o e-mail').pipe(z.email('E-mail inválido'))

export const passwordSchema = z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres')
