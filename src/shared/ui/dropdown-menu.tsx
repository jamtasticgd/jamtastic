import * as Dropdown from '@radix-ui/react-dropdown-menu'
import { Check } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/utils'

export const DropdownMenu = Dropdown.Root
export const DropdownMenuTrigger = Dropdown.Trigger
export const DropdownMenuRadioGroup = Dropdown.RadioGroup

export function DropdownMenuContent({
  className,
  ...props
}: ComponentProps<typeof Dropdown.Content>) {
  return (
    <Dropdown.Portal>
      <Dropdown.Content
        align="end"
        sideOffset={8}
        className={cn(
          'z-50 min-w-48 rounded-xl border border-ink/10 bg-white p-1 shadow-lg',
          className,
        )}
        {...props}
      />
    </Dropdown.Portal>
  )
}

export function DropdownMenuItem({ className, ...props }: ComponentProps<typeof Dropdown.Item>) {
  return (
    <Dropdown.Item
      className={cn(
        'flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none data-highlighted:bg-sand/60',
        className,
      )}
      {...props}
    />
  )
}

/** One choice of a `DropdownMenuRadioGroup`, with a check on the current one. */
export function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: ComponentProps<typeof Dropdown.RadioItem>) {
  return (
    <Dropdown.RadioItem
      className={cn(
        'relative flex cursor-pointer items-center rounded-lg py-2 pr-3 pl-9 text-sm outline-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-sand/60',
        className,
      )}
      {...props}
    >
      <Dropdown.ItemIndicator className="absolute left-3">
        <Check className="size-4" aria-hidden />
      </Dropdown.ItemIndicator>
      {children}
    </Dropdown.RadioItem>
  )
}

export const DropdownMenuLabel = ({
  className,
  ...props
}: ComponentProps<typeof Dropdown.Label>) => (
  <Dropdown.Label className={cn('px-3 py-2 text-xs text-ink/60', className)} {...props} />
)

export const DropdownMenuSeparator = () => <Dropdown.Separator className="my-1 h-px bg-ink/10" />
