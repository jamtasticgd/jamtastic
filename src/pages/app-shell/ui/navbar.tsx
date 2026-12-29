import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from '@tanstack/react-router'
import { CalendarCog, CalendarPlus, LogOut, ShieldCheck, User, Users } from 'lucide-react'
import { useMe } from '@/entities/account'
import { logout, useIsAuthenticated } from '@/shared/api/session'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

export function Navbar() {
  const { t } = useTranslation()
  const authenticated = useIsAuthenticated()
  const { data: me } = useMe()
  const navigate = useNavigate()

  return (
    <header className="bg-primary shadow-sm">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" aria-label="Jamtastic">
          <img src="/images/jamtastic-white-logo.png" alt="Jamtastic" className="h-9 w-auto" />
        </Link>
        <div className="flex items-center gap-2">
          {authenticated ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full bg-white/30"
                    aria-label={me ? t('nav.userMenuOf', { name: me.name }) : t('nav.userMenu')}
                  >
                    <User className="size-5" aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onSelect={() => navigate({ to: '/me' })}>
                    <User className="size-4" aria-hidden /> {t('nav.profile')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => navigate({ to: '/me/teams' })}>
                    <Users className="size-4" aria-hidden /> {t('nav.myTeams')}
                  </DropdownMenuItem>
                  {me?.admin && (
                    <>
                      <DropdownMenuItem onSelect={() => navigate({ to: '/jams' })}>
                        <CalendarCog className="size-4" aria-hidden /> {t('nav.manageJams')}
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => navigate({ to: '/jams/new' })}>
                        <CalendarPlus className="size-4" aria-hidden /> {t('nav.newJam')}
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => navigate({ to: '/admin' })}>
                        <ShieldCheck className="size-4" aria-hidden /> {t('nav.admin')}
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={async () => {
                      await logout()
                      await navigate({ to: '/' })
                    }}
                  >
                    <LogOut className="size-4" aria-hidden /> {t('nav.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">{t('nav.login')}</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/signup">{t('nav.signup')}</Link>
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
