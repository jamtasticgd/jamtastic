const pad = (n: number) => String(n).padStart(2, '0')

/** An ISO time as the value of a `datetime-local` input, in the browser's time zone. */
export function toDateTimeLocal(iso: string) {
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/** A `datetime-local` value, read in the browser's time zone, as an ISO time. */
export function fromDateTimeLocal(value: string) {
  return new Date(value).toISOString()
}
