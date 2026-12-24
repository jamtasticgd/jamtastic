import { Link } from '@tanstack/react-router'
import { CalendarDays } from 'lucide-react'

/** The jam a team belongs to, linking to that jam's teams on the home page. */
export function JamLink({ jam }: { jam: { slug: string; name: string } }) {
  return (
    <Link
      to="/"
      search={{ jam: jam.slug }}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:underline"
    >
      <CalendarDays className="size-4" aria-hidden /> {jam.name}
    </Link>
  )
}
