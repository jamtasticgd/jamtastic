import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function excerpt(text: string, max = 140) {
  const clean = text.trim()
  return clean.length > max ? `${clean.slice(0, max).trimEnd()}…` : clean
}

/** Only allow same-origin paths as post-login redirect targets. */
export function safeRedirect(target: unknown, fallback = '/') {
  return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')
    ? target
    : fallback
}
